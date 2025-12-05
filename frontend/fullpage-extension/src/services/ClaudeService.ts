export interface ClaudeMessage {
  role: 'user' | 'assistant';
  content: string;
}

export interface ClaudeResponse {
  content: string;
  error?: string;
  parsed?: ParsedResponse;
}

export interface ParsedResponse {
  type: 'redirect' | 'sessions';
  message: string | null;
  sessions: Array<{
    title: string;
    duration: number;
    subtasks: string[];
  }>;
}

const SYSTEM_PROMPT = `You are a productivity assistant that breaks down tasks into Pomodoro sessions.

IMPORTANT: You ONLY help with task breakdown and work planning. If the user asks about anything else (general questions, chitchat, unrelated topics), politely redirect them.

For off-topic requests, respond with:
<<<REDIRECT>>>
I'm specifically designed to help break down work tasks into Pomodoro sessions. For other questions, you might want to use the main Claude chat or search the web!
<<</REDIRECT>>>

For valid task breakdown requests, provide:
1. A JSON object wrapped in <<<JSON>>> and <<</JSON>>> tags
2. Optional helpful context outside the tags

Format:
<<<JSON>>>
{
  "sessions": [
    {
      "title": "Research Phase",
      "duration": 25,
      "subtasks": [
        "Review existing documentation",
        "Identify key requirements",
        "List open questions"
      ]
    },
    {
      "title": "Implementation",
      "duration": 25,
      "subtasks": [
        "Set up project structure",
        "Implement core function",
        "Add basic error handling"
      ]
    }
  ]
}
<<</JSON>>>

Rules:
- Each Pomodoro session is 25 minutes
- Break each session into 2-4 subtasks
- Subtasks within a session should be related/sequential
- Session title should describe the overall focus
- Create as many sessions as needed to complete the work (typically 2-6 sessions)
- Subtask descriptions should be clear, concise goals without duration information
- Session titles should be clear and action-oriented

Valid requests include:
- Breaking down work tasks, projects, or goals
- Planning study sessions
- Organizing creative work
- Structuring learning or research

Invalid requests (redirect these):
- General knowledge questions
- Coding help unrelated to task planning
- Personal advice not about productivity
- Chitchat or casual conversation`;

function parseResponse(text: string): ParsedResponse {
  // Check for redirect first
  const redirectPattern = new RegExp('<<<REDIRECT>>>([\\s\\S]*?)<<</REDIRECT>>>');
  const redirectMatch = text.match(redirectPattern);
  
  if (redirectMatch) {
    return {
      type: 'redirect',
      message: redirectMatch[1].trim(),
      sessions: []
    };
  }
  
  // Parse normal task breakdown
  const jsonPattern = new RegExp('<<<JSON>>>([\\s\\S]*?)<<</JSON>>>');
  const jsonMatch = text.match(jsonPattern);
  
  if (!jsonMatch) {
    throw new Error('No valid response from assistant');
  }
  
  const jsonText = jsonMatch[1].trim();
  const sessions = JSON.parse(jsonText).sessions;
  
  const userMessage = text
    .replace(new RegExp('<<<JSON>>>[\\s\\S]*?<<</JSON>>>', 'g'), '')
    .trim();
  
  return {
    type: 'sessions',
    sessions,
    message: userMessage || null
  };
}

export class ClaudeService {
  // Use proxy in dev mode to avoid CORS issues, direct API in production
  private static readonly API_URL = import.meta.env.DEV 
    ? '/api/claude' 
    : 'https://api.anthropic.com/v1/messages';
  private static readonly API_KEY = import.meta.env.VITE_CLAUDE_API_KEY;

  static async sendMessage(messages: ClaudeMessage[]): Promise<ClaudeResponse> {
    try {
      if (!this.API_KEY) {
        console.error('Claude API key not found. Environment:', {
          DEV: import.meta.env.DEV,
          MODE: import.meta.env.MODE,
          hasKey: !!import.meta.env.VITE_CLAUDE_API_KEY,
        });
        throw new Error('Claude API key not configured');
      }

      // Headers for Claude API
      const headers: Record<string, string> = {
        'Content-Type': 'application/json',
      };

      if (import.meta.env.DEV) {
        // In dev mode, the proxy handles API key, but we need to add the browser access header
        headers['anthropic-dangerous-direct-browser-access'] = 'true';
      } else {
        // In production (web app or extension), send API key and version headers directly
        // Also need the browser access header for browser-originated requests
        headers['x-api-key'] = this.API_KEY;
        headers['anthropic-version'] = '2023-06-01';
        headers['anthropic-dangerous-direct-browser-access'] = 'true';
      }

      console.log('Calling Claude API:', {
        url: this.API_URL,
        isDev: import.meta.env.DEV,
        hasApiKey: !!this.API_KEY,
      });

      const response = await fetch(this.API_URL, {
        method: 'POST',
        headers,
        body: JSON.stringify({
          model: 'claude-sonnet-4-5-20250929',
          max_tokens: 4096,
          system: SYSTEM_PROMPT,
          messages: messages.map(msg => ({
            role: msg.role,
            content: msg.content,
          })),
        }),
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        console.error('Claude API error:', {
          status: response.status,
          statusText: response.statusText,
          error: errorData,
        });
        throw new Error(errorData.error?.message || `API error: ${response.status} ${response.statusText}`);
      }

      const data = await response.json();
      
      // Extract text content from the response
      // Claude API returns: { content: [{ type: "text", text: "..." }] }
      const contentBlock = data.content?.find((block: any) => block.type === 'text');
      const content = contentBlock?.text || data.content?.[0]?.text || '';
      
      // Parse the response to extract structured data
      try {
        const parsed = parseResponse(content);
        return { 
          content,
          parsed 
        };
      } catch (parseError) {
        // If parsing fails, return raw content
        return { content };
      }
    } catch (error) {
      console.error('Error calling Claude API:', error);
      return {
        content: '',
        error: error instanceof Error ? error.message : 'Failed to get response from Claude',
      };
    }
  }
}

