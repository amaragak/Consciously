export interface GoogleCalendarEvent {
  id: string;
  summary: string;
  description?: string;
  start: {
    dateTime: string;
    timeZone: string;
  };
  end: {
    dateTime: string;
    timeZone: string;
  };
  location?: string;
  attendees?: Array<{
    email: string;
    displayName?: string;
    responseStatus?: string;
  }>;
  conferenceData?: {
    entryPoints?: Array<{
      entryPointType: string;
      uri: string;
      label?: string;
    }>;
  };
}

export interface GoogleCalendarConfig {
  clientId: string;
  apiKey: string;
  discoveryDocs: string[];
  scope: string;
}

export class GoogleCalendarService {
  private static instance: GoogleCalendarService;
  private accessToken: string | null = null;
  private isSignedIn = false;

  private constructor() {}

  static getInstance(): GoogleCalendarService {
    if (!GoogleCalendarService.instance) {
      GoogleCalendarService.instance = new GoogleCalendarService();
    }
    return GoogleCalendarService.instance;
  }

  async initialize(): Promise<void> {
    // Check if we already have a valid token
    const token = await this.getStoredToken();
    if (token) {
      this.accessToken = token;
      this.isSignedIn = true;
    }
  }

  async signIn(): Promise<boolean> {
    try {
      const token = await this.getAuthToken();
      if (token) {
        this.accessToken = token;
        this.isSignedIn = true;
        await this.storeToken(token);
        
        // Test the token with a simple API call
        try {
          const testResponse = await fetch('https://www.googleapis.com/calendar/v3/users/me/calendarList?maxResults=1', {
            headers: {
              'Authorization': `Bearer ${token}`
            }
          });
          console.log('Token test response:', testResponse.status);
          if (!testResponse.ok) {
            console.error('Token validation failed:', testResponse.statusText);
          }
        } catch (testError) {
          console.error('Token test failed:', testError);
        }
        
        return true;
      }
      return false;
    } catch (error) {
      console.error('Failed to sign in to Google Calendar:', error);
      return false;
    }
  }

  async signOut(): Promise<void> {
    try {
      // Remove the cached token from Chrome's identity system
      if (this.accessToken) {
        await chrome.identity.removeCachedAuthToken({ token: this.accessToken });
      }
      
      // Clear our local state
      this.accessToken = null;
      this.isSignedIn = false;
      await this.removeStoredToken();
      
      // Force Chrome to forget the OAuth session completely
      await this.clearAllCachedTokens();
      
      console.log('Successfully signed out from Google Calendar');
    } catch (error) {
      console.error('Failed to sign out from Google Calendar:', error);
    }
  }

  private async clearAllCachedTokens(): Promise<void> {
    return new Promise((resolve) => {
      // Get any remaining cached tokens and remove them
      chrome.identity.getAuthToken({ interactive: false }, (token) => {
        if (token) {
          chrome.identity.removeCachedAuthToken({ token }, () => {
            resolve();
          });
        } else {
          resolve();
        }
      });
    });
  }

  isUserSignedIn(): boolean {
    return this.isSignedIn && !!this.accessToken;
  }

  private async getAuthToken(): Promise<string | null> {
    console.log('Getting auth token...');
    return new Promise((resolve) => {
      chrome.identity.getAuthToken({ interactive: true }, function (token) {
        console.log('Auth token callback received');
        if (chrome.runtime.lastError) {
          console.error('Auth error:', chrome.runtime.lastError);
          console.error('Auth error message:', chrome.runtime.lastError.message);
          resolve(null);
        } else {
          console.log('Auth token received:', token ? 'Present' : 'Missing');
          resolve(token || null);
        }
      });
    });
  }

  private async getStoredToken(): Promise<string | null> {
    return new Promise((resolve) => {
      chrome.storage.local.get(['googleCalendarToken'], (result) => {
        resolve(result.googleCalendarToken || null);
      });
    });
  }

  private async storeToken(token: string): Promise<void> {
    return new Promise((resolve) => {
      chrome.storage.local.set({ googleCalendarToken: token }, resolve);
    });
  }

  private async removeStoredToken(): Promise<void> {
    return new Promise((resolve) => {
      chrome.storage.local.remove(['googleCalendarToken'], resolve);
    });
  }

  async getEvents(startDate: Date, endDate: Date): Promise<GoogleCalendarEvent[]> {
    if (!this.isSignedIn || !this.accessToken) {
      throw new Error('Google Calendar not signed in');
    }

    try {
      console.log('Fetching Google Calendar events...');
      console.log('Access token:', this.accessToken ? 'Present' : 'Missing');
      console.log('Token preview:', this.accessToken ? this.accessToken.substring(0, 20) + '...' : 'Missing');
      
      const url = `https://www.googleapis.com/calendar/v3/calendars/primary/events?timeMin=${startDate.toISOString()}&timeMax=${endDate.toISOString()}&singleEvents=true&orderBy=startTime`;
      console.log('API URL:', url);
      
      const response = await fetch(url, {
        headers: {
          'Authorization': `Bearer ${this.accessToken}`,
          'Content-Type': 'application/json'
        }
      });

      console.log('Response status:', response.status);
      console.log('Response status text:', response.statusText);

      if (!response.ok) {
        const errorText = await response.text();
        console.error('API Error response:', errorText);
        throw new Error(`Failed to fetch events: ${response.status} ${response.statusText}`);
      }

      const data = await response.json();
      console.log('Events fetched successfully:', data.items?.length || 0, 'events');
      console.log('First event sample:', data.items?.[0] || 'No events');
      return data.items || [];
    } catch (error) {
      console.error('Failed to fetch Google Calendar events:', error);
      throw error;
    }
  }

  async createEvent(event: Omit<GoogleCalendarEvent, 'id'>): Promise<GoogleCalendarEvent> {
    if (!this.isSignedIn || !this.accessToken) {
      throw new Error('Google Calendar not signed in');
    }

    try {
      const url = 'https://www.googleapis.com/calendar/v3/calendars/primary/events';
      
      const response = await fetch(url, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${this.accessToken}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(event)
      });

      if (!response.ok) {
        throw new Error(`Failed to create event: ${response.statusText}`);
      }

      return await response.json();
    } catch (error) {
      console.error('Failed to create Google Calendar event:', error);
      throw error;
    }
  }

  async updateEvent(eventId: string, event: Partial<GoogleCalendarEvent>): Promise<GoogleCalendarEvent> {
    if (!this.isSignedIn || !this.accessToken) {
      throw new Error('Google Calendar not signed in');
    }

    try {
      const url = `https://www.googleapis.com/calendar/v3/calendars/primary/events/${eventId}`;
      
      const response = await fetch(url, {
        method: 'PUT',
        headers: {
          'Authorization': `Bearer ${this.accessToken}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(event)
      });

      if (!response.ok) {
        throw new Error(`Failed to update event: ${response.statusText}`);
      }

      return await response.json();
    } catch (error) {
      console.error('Failed to update Google Calendar event:', error);
      throw error;
    }
  }

  async deleteEvent(eventId: string): Promise<void> {
    if (!this.isSignedIn || !this.accessToken) {
      throw new Error('Google Calendar not signed in');
    }

    try {
      const url = `https://www.googleapis.com/calendar/v3/calendars/primary/events/${eventId}`;
      
      const response = await fetch(url, {
        method: 'DELETE',
        headers: {
          'Authorization': `Bearer ${this.accessToken}`
        }
      });

      if (!response.ok) {
        throw new Error(`Failed to delete event: ${response.statusText}`);
      }
    } catch (error) {
      console.error('Failed to delete Google Calendar event:', error);
      throw error;
    }
  }

  // Helper method to convert local task to Google Calendar event format
  convertTaskToGoogleEvent(task: any, date: string): Omit<GoogleCalendarEvent, 'id'> {
    const startDateTime = new Date(`${date}T${this.convertTimeTo24Hour(task.startTime)}`);
    const endDateTime = new Date(`${date}T${this.convertTimeTo24Hour(task.endTime)}`);

    return {
      summary: task.title,
      description: task.description || '',
      start: {
        dateTime: startDateTime.toISOString(),
        timeZone: Intl.DateTimeFormat().resolvedOptions().timeZone
      },
      end: {
        dateTime: endDateTime.toISOString(),
        timeZone: Intl.DateTimeFormat().resolvedOptions().timeZone
      },
      location: task.location || '',
      attendees: task.guests?.map((guest: string) => ({ email: guest })) || []
    };
  }

  // Helper method to convert 12-hour time to 24-hour format
  private convertTimeTo24Hour(time12h: string): string {
    const [time, modifier] = time12h.split(' ');
    let [hours, minutes] = time.split(':');
    
    if (hours === '12') {
      hours = '00';
    }
    
    if (modifier === 'PM') {
      hours = String(parseInt(hours, 10) + 12);
    }
    
    return `${hours.padStart(2, '0')}:${minutes}:00`;
  }

  // Helper method to convert Google Calendar event to local task format
  convertGoogleEventToTask(event: GoogleCalendarEvent): any {
    try {
      // Handle both dateTime and date formats from Google Calendar
      const startTime = event.start.dateTime ? new Date(event.start.dateTime) : new Date(event.start.date);
      const endTime = event.end.dateTime ? new Date(event.end.dateTime) : new Date(event.end.date);
      
      // Validate dates
      if (isNaN(startTime.getTime()) || isNaN(endTime.getTime())) {
        console.error('Invalid date format in Google Calendar event:', event);
        return null;
      }
      
      return {
        id: event.id,
        title: event.summary,
        description: event.description || '',
        startTime: startTime.toLocaleTimeString('en-US', { 
          hour: 'numeric', 
          minute: '2-digit',
          hour12: true 
        }),
        endTime: endTime.toLocaleTimeString('en-US', { 
          hour: 'numeric', 
          minute: '2-digit',
          hour12: true 
        }),
        time: `${startTime.toLocaleTimeString('en-US', { 
          hour: 'numeric', 
          minute: '2-digit',
          hour12: true 
        })}–${endTime.toLocaleTimeString('en-US', { 
          hour: 'numeric', 
          minute: '2-digit',
          hour12: true 
        })}`,
        location: event.location || '',
        guests: event.attendees?.map(attendee => attendee.email) || [],
        meetingLink: event.conferenceData?.entryPoints?.find(ep => ep.entryPointType === 'video')?.uri || '',
        type: 'Event',
        color: 'blue',
        date: startTime.toISOString().split('T')[0]
      };
    } catch (error) {
      console.error('Error converting Google Calendar event to task:', error, event);
      return null;
    }
  }
} 