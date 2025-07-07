interface WeatherData {
  current: {
    temperature: number;
    condition: string;
    humidity: number;
    windSpeed: number;
    visibility: number;
    icon: string;
    feelsLike: number;
    pressure: number;
    uvIndex: number;
  };
  forecast: Array<{
    date: string;
    high: number;
    low: number;
    condition: string;
    icon: string;
    humidity: number;
    windSpeed: number;
  }>;
  alerts: Array<{
    type: string;
    message: string;
    severity: 'low' | 'medium' | 'high';
  }>;
  location: string;
}

interface LocationData {
  latitude: number;
  longitude: number;
  city?: string;
  country?: string;
}

class WeatherService {
  private static instance: WeatherService;
  private apiKey: string = ''; // You'll need to get this from OpenWeatherMap
  private baseUrl = 'https://api.openweathermap.org/data/2.5';
  private geocodingUrl = 'https://api.openweathermap.org/geo/1.0';
  private cache: Map<string, { data: WeatherData; timestamp: number }> = new Map();
  private cacheExpiry = 30 * 60 * 1000; // 30 minutes
  private useFreeAPI: boolean = false;

  private constructor() {
    // In a real app, you'd store the API key securely
    this.apiKey = import.meta.env.VITE_OPENWEATHER_API_KEY || '';
    // For demo purposes, we'll use a free weather API
    this.useFreeAPI = import.meta.env.VITE_USE_FREE_WEATHER_API === 'true' || !this.apiKey;
  }

  public static getInstance(): WeatherService {
    if (!WeatherService.instance) {
      WeatherService.instance = new WeatherService();
    }
    return WeatherService.instance;
  }

  public async getCurrentLocation(): Promise<LocationData> {
    return new Promise((resolve, reject) => {
      if (!navigator.geolocation) {
        reject(new Error('Geolocation is not supported by this browser'));
        return;
      }

      navigator.geolocation.getCurrentPosition(
        async (position) => {
          const { latitude, longitude } = position.coords;
          
          try {
            // Get city name from coordinates
            const locationName = await this.getCityName(latitude, longitude);
            resolve({
              latitude,
              longitude,
              city: locationName.city,
              country: locationName.country
            });
          } catch (error) {
            // Return coordinates even if city lookup fails
            resolve({ latitude, longitude });
          }
        },
        (error) => {
          reject(new Error(`Location access denied: ${error.message}`));
        },
        {
          enableHighAccuracy: true,
          timeout: 10000,
          maximumAge: 5 * 60 * 1000 // 5 minutes
        }
      );
    });
  }

  private async getCityName(lat: number, lon: number): Promise<{ city: string; country: string }> {
    if (!this.apiKey) {
      throw new Error('Weather API key not configured');
    }

    const url = `${this.geocodingUrl}/reverse?lat=${lat}&lon=${lon}&limit=1&appid=${this.apiKey}`;
    
    try {
      const response = await fetch(url);
      if (!response.ok) throw new Error('Failed to fetch location data');
      
      const data = await response.json();
      if (data.length > 0) {
        return {
          city: data[0].name,
          country: data[0].country
        };
      }
      throw new Error('No location data found');
    } catch (error) {
      console.error('Error fetching city name:', error);
      throw error;
    }
  }

  public async getWeatherData(location?: LocationData): Promise<WeatherData> {
    try {
      // Get location if not provided
      if (!location) {
        location = await this.getCurrentLocation();
      }

      const cacheKey = `${location.latitude},${location.longitude}`;
      
      // Check cache first
      if (this.cache.has(cacheKey)) {
        const cached = this.cache.get(cacheKey)!;
        if (Date.now() - cached.timestamp < this.cacheExpiry) {
          return cached.data;
        }
      }

      // Use free weather API if no API key is configured
      if (!this.apiKey || this.useFreeAPI) {
        console.log('Using free weather API for real-time data');
        const realWeatherData = await this.fetchFreeWeatherData(location);
        
        // Cache the real data
        this.cache.set(cacheKey, {
          data: realWeatherData,
          timestamp: Date.now()
        });
        
        return realWeatherData;
      }

      // Fetch real weather data
      const weatherData = await this.fetchRealWeatherData(location);
      
      // Cache the result
      this.cache.set(cacheKey, {
        data: weatherData,
        timestamp: Date.now()
      });

      return weatherData;
    } catch (error) {
      console.error('Error fetching weather data:', error);
      // Fallback to mock data and cache it
      const mockData = this.getMockWeatherData(location);
      
      // Cache the fallback mock data too
      if (location) {
        const cacheKey = `${location.latitude},${location.longitude}`;
        this.cache.set(cacheKey, {
          data: mockData,
          timestamp: Date.now()
        });
      }
      
      return mockData;
    }
  }

  private async fetchFreeWeatherData(location: LocationData): Promise<WeatherData> {
    const { latitude, longitude } = location;
    try {
      // Fetch current weather and 7-day forecast from Open-Meteo
      const url = `https://api.open-meteo.com/v1/forecast?latitude=${latitude}&longitude=${longitude}&current_weather=true&daily=temperature_2m_max,temperature_2m_min,weathercode&timezone=auto`;
      const response = await fetch(url);
      if (!response.ok) throw new Error('Failed to fetch Open-Meteo weather');
      const data = await response.json();
      // Optionally, get city name from Nominatim
      let city = '';
      let country = '';
      try {
        const geoResp = await fetch(`https://nominatim.openstreetmap.org/reverse?lat=${latitude}&lon=${longitude}&format=json`);
        if (geoResp.ok) {
          const geoData = await geoResp.json();
          city = geoData.address.city || geoData.address.town || geoData.address.village || '';
          country = geoData.address.country_code ? geoData.address.country_code.toUpperCase() : '';
        }
      } catch {}
      // Map Open-Meteo weather codes to conditions
      const weatherCodeMap: { [key: number]: string } = {
        0: 'Clear', 1: 'Mainly Clear', 2: 'Partly Cloudy', 3: 'Cloudy',
        45: 'Fog', 48: 'Depositing Rime Fog',
        51: 'Light Drizzle', 53: 'Drizzle', 55: 'Dense Drizzle',
        56: 'Freezing Drizzle', 57: 'Freezing Drizzle',
        61: 'Light Rain', 63: 'Rain', 65: 'Heavy Rain',
        66: 'Freezing Rain', 67: 'Freezing Rain',
        71: 'Light Snow', 73: 'Snow', 75: 'Heavy Snow',
        77: 'Snow Grains', 80: 'Rain Showers', 81: 'Rain Showers', 82: 'Violent Rain Showers',
        85: 'Snow Showers', 86: 'Heavy Snow Showers',
        95: 'Thunderstorm', 96: 'Thunderstorm', 99: 'Thunderstorm'
      };
      const currentCode = data.current_weather.weathercode;
      const currentCondition = weatherCodeMap[currentCode] || 'Unknown';
      // Compose WeatherData
      return {
        current: {
          temperature: Math.round(data.current_weather.temperature),
          condition: currentCondition,
          humidity: 0, // Open-Meteo current_weather does not provide humidity
          windSpeed: Math.round(data.current_weather.windspeed),
          visibility: 0, // Not provided
          icon: '01d', // You can map weathercode to icon if desired
          feelsLike: Math.round(data.current_weather.temperature),
          pressure: 0, // Not provided
          uvIndex: 0 // Not provided
        },
        forecast: data.daily.time.slice(0, 7).map((date: string, i: number) => ({
          date: new Date(date).toLocaleDateString('en-US', { weekday: 'short' }),
          high: Math.round(data.daily.temperature_2m_max[i]),
          low: Math.round(data.daily.temperature_2m_min[i]),
          condition: weatherCodeMap[data.daily.weathercode[i]] || 'Unknown',
          icon: '01d',
          humidity: 0,
          windSpeed: 0
        })),
        alerts: [],
        location: city ? `${city}${country ? ', ' + country : ''}` : 'Current Location'
      };
    } catch (error) {
      console.error('Open-Meteo API failed:', error);
      throw error;
    }
  }

  private getWeatherIcon(weatherCode: string): string {
    // Map wttr.in weather codes to OpenWeather icons
    const codeMap: { [key: string]: string } = {
      '113': '01d', // Clear/Sunny
      '116': '02d', // Partly Cloudy
      '119': '03d', // Cloudy
      '122': '04d', // Overcast
      '143': '50d', // Mist
      '176': '10d', // Patchy rain possible
      '179': '13d', // Patchy snow possible
      '182': '13d', // Patchy sleet possible
      '185': '13d', // Patchy freezing drizzle possible
      '200': '11d', // Thundery outbreaks possible
      '227': '13d', // Blowing snow
      '230': '13d', // Blizzard
      '248': '50d', // Fog
      '260': '50d', // Freezing fog
      '263': '09d', // Patchy light drizzle
      '266': '09d', // Light drizzle
      '281': '13d', // Freezing drizzle
      '284': '13d', // Heavy freezing drizzle
      '293': '10d', // Patchy light rain
      '296': '10d', // Light rain
      '299': '10d', // Moderate rain at times
      '302': '10d', // Moderate rain
      '305': '10d', // Heavy rain at times
      '308': '10d', // Heavy rain
      '311': '13d', // Light freezing rain
      '314': '13d', // Moderate or heavy freezing rain
      '317': '13d', // Light sleet
      '320': '13d', // Moderate or heavy sleet
      '323': '13d', // Patchy light snow
      '326': '13d', // Light snow
      '329': '13d', // Patchy moderate snow
      '332': '13d', // Moderate snow
      '335': '13d', // Patchy heavy snow
      '338': '13d', // Heavy snow
      '350': '13d', // Ice pellets
      '353': '10d', // Light rain shower
      '356': '10d', // Moderate or heavy rain shower
      '359': '10d', // Torrential rain shower
      '362': '13d', // Light sleet showers
      '365': '13d', // Moderate or heavy sleet showers
      '368': '13d', // Light snow showers
      '371': '13d', // Moderate or heavy snow showers
      '374': '13d', // Light showers of ice pellets
      '377': '13d', // Moderate or heavy showers of ice pellets
      '386': '11d', // Patchy light rain with thunder
      '389': '11d', // Moderate or heavy rain with thunder
      '392': '11d', // Patchy light snow with thunder
      '395': '11d'  // Moderate or heavy snow with thunder
    };
    
    return codeMap[weatherCode] || '01d';
  }

  private async fetchRealWeatherData(location: LocationData): Promise<WeatherData> {
    const { latitude, longitude } = location;
    
    // Fetch current weather
    const currentResponse = await fetch(
      `${this.baseUrl}/weather?lat=${latitude}&lon=${longitude}&appid=${this.apiKey}&units=metric`
    );
    
    if (!currentResponse.ok) {
      throw new Error('Failed to fetch current weather');
    }
    
    const currentData = await currentResponse.json();
    
    // Fetch forecast
    const forecastResponse = await fetch(
      `${this.baseUrl}/forecast?lat=${latitude}&lon=${longitude}&appid=${this.apiKey}&units=metric`
    );
    
    if (!forecastResponse.ok) {
      throw new Error('Failed to fetch weather forecast');
    }
    
    const forecastData = await forecastResponse.json();
    
    // Fetch alerts (if available)
    let alerts: any[] = [];
    try {
      const alertsResponse = await fetch(
        `${this.baseUrl}/onecall?lat=${latitude}&lon=${longitude}&appid=${this.apiKey}&exclude=minutely,hourly`
      );
      if (alertsResponse.ok) {
        const alertsData = await alertsResponse.json();
        alerts = alertsData.alerts || [];
      }
    } catch (error) {
      console.warn('Weather alerts not available');
    }

    return this.transformWeatherData(currentData, forecastData, alerts, location);
  }

  private transformWeatherData(current: any, forecast: any, alerts: any[], location: LocationData): WeatherData {
    // Transform current weather
    const currentWeather = {
      temperature: Math.round(current.main.temp),
      condition: current.weather[0].main,
      humidity: current.main.humidity,
      windSpeed: Math.round(current.wind.speed * 3.6), // Convert m/s to km/h
      visibility: Math.round(current.visibility / 1000), // Convert m to km
      icon: current.weather[0].icon,
      feelsLike: Math.round(current.main.feels_like),
      pressure: current.main.pressure,
      uvIndex: 0 // Would need UV index API call
    };

    // Transform forecast (group by day and get daily high/low)
    const dailyForecasts = new Map();
    forecast.list.forEach((item: any) => {
      const date = new Date(item.dt * 1000).toDateString();
      if (!dailyForecasts.has(date)) {
        dailyForecasts.set(date, {
          date: new Date(item.dt * 1000).toLocaleDateString('en-US', { weekday: 'short' }),
          high: item.main.temp_max,
          low: item.main.temp_min,
          condition: item.weather[0].main,
          icon: item.weather[0].icon,
          humidity: item.main.humidity,
          windSpeed: Math.round(item.wind.speed * 3.6)
        });
      } else {
        const existing = dailyForecasts.get(date);
        existing.high = Math.max(existing.high, item.main.temp_max);
        existing.low = Math.min(existing.low, item.main.temp_min);
      }
    });

    const forecastArray = Array.from(dailyForecasts.values()).slice(0, 7).map(day => ({
      ...day,
      high: Math.round(day.high),
      low: Math.round(day.low)
    }));

    // Transform alerts
    const transformedAlerts = alerts.map(alert => ({
      type: alert.event || 'Weather Alert',
      message: alert.description || 'Weather advisory in effect',
      severity: this.getSeverityFromAlert(alert.severity || 'minor')
    }));

    return {
      current: currentWeather,
      forecast: forecastArray,
      alerts: transformedAlerts,
      location: location.city ? `${location.city}, ${location.country}` : 'Current Location'
    };
  }

  private getSeverityFromAlert(severity: string): 'low' | 'medium' | 'high' {
    switch (severity.toLowerCase()) {
      case 'severe':
      case 'extreme':
        return 'high';
      case 'moderate':
        return 'medium';
      default:
        return 'low';
    }
  }

  private getMockWeatherData(location?: LocationData): WeatherData {
    // Use location-based seeding for consistent mock data
    const seed = location ? 
      Math.abs(Math.round(location.latitude * 1000) + Math.round(location.longitude * 1000)) : 
      12345;
    
    // Simple seeded random function
    const seededRandom = (seed: number) => {
      const x = Math.sin(seed) * 10000;
      return x - Math.floor(x);
    };

    // Generate realistic mock data based on current season
    const now = new Date();
    const month = now.getMonth();
    const isWinter = month >= 11 || month <= 2;
    const isSummer = month >= 5 && month <= 8;
    
    let baseTemp = 20; // Spring/Fall default
    if (isWinter) baseTemp = 5;
    if (isSummer) baseTemp = 28;
    
    const conditions = isWinter 
      ? ['Cloudy', 'Rainy', 'Snowy', 'Partly Cloudy']
      : isSummer 
        ? ['Sunny', 'Partly Cloudy', 'Cloudy', 'Thunderstorm']
        : ['Sunny', 'Partly Cloudy', 'Cloudy', 'Rainy'];

    const icons = {
      'Sunny': '01d',
      'Partly Cloudy': '02d',
      'Cloudy': '03d',
      'Rainy': '10d',
      'Snowy': '13d',
      'Thunderstorm': '11d'
    };

    // Use consistent values based on location
    const tempVariation = Math.round(seededRandom(seed) * 10 - 5);
    const currentCondition = conditions[Math.floor(seededRandom(seed + 1) * conditions.length)];
    const humidity = Math.round(seededRandom(seed + 2) * 40 + 30);
    const windSpeed = Math.round(seededRandom(seed + 3) * 20 + 5);
    const visibility = Math.round(seededRandom(seed + 4) * 5 + 5);
    const feelsLikeVariation = Math.round(seededRandom(seed + 5) * 8 - 4);
    const pressure = Math.round(seededRandom(seed + 6) * 50 + 1000);
    const uvIndex = Math.round(seededRandom(seed + 7) * 10);

    return {
      current: {
        temperature: Math.round(baseTemp + tempVariation),
        condition: currentCondition,
        humidity: humidity,
        windSpeed: windSpeed,
        visibility: visibility,
        icon: icons[currentCondition as keyof typeof icons] || '01d',
        feelsLike: Math.round(baseTemp + tempVariation + feelsLikeVariation),
        pressure: pressure,
        uvIndex: uvIndex
      },
      forecast: Array.from({ length: 7 }, (_, i) => {
        const dayCondition = conditions[Math.floor(seededRandom(seed + 10 + i) * conditions.length)];
        return {
          date: new Date(Date.now() + i * 24 * 60 * 60 * 1000).toLocaleDateString('en-US', { weekday: 'short' }),
          high: Math.round(baseTemp + seededRandom(seed + 20 + i) * 10),
          low: Math.round(baseTemp - seededRandom(seed + 30 + i) * 10),
          condition: dayCondition,
          icon: icons[dayCondition as keyof typeof icons] || '01d',
          humidity: Math.round(seededRandom(seed + 40 + i) * 40 + 30),
          windSpeed: Math.round(seededRandom(seed + 50 + i) * 20 + 5)
        };
      }),
      alerts: seededRandom(seed + 100) > 0.8 ? [{
        type: 'Weather Advisory',
        message: 'Mild weather conditions expected',
        severity: 'low' as const
      }] : [],
      location: location?.city ? `${location.city}, ${location.country}` : 'Current Location'
    };
  }

  public clearCache(): void {
    this.cache.clear();
  }
}

export default WeatherService;
export type { WeatherData, LocationData }; 