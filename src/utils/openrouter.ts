// OpenRouter API utility - now uses secure server-side API endpoint

export interface OpenRouterMessage {
  role: 'system' | 'user' | 'assistant';
  content: string;
}

export interface OpenRouterResponse {
  id: string;
  object: string;
  created: number;
  model: string;
  choices: Array<{
    index: number;
    message: {
      role: string;
      content: string;
    };
    finish_reason: string;
  }>;
  usage: {
    prompt_tokens: number;
    completion_tokens: number;
    total_tokens: number;
  };
}

export interface OpenRouterError {
  error: {
    message: string;
    type: string;
    code?: string;
  };
}

/**
 * Call the secure chat API endpoint (which handles OpenRouter calls server-side)
 */
export async function callOpenRouter(
  messages: OpenRouterMessage[],
  maxTokens: number = 1000,
  temperature: number = 0.7
): Promise<string> {
  try {
    const response = await fetch('/api/chat', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        messages,
        maxTokens,
        temperature
      })
    });

    if (!response.ok) {
      const errorData = await response.json();
      throw new Error(`Chat API Error: ${errorData.error}`);
    }

    const data = await response.json();
    return data.content;
  } catch (error) {
    console.error('Chat API Error:', error);
    if (error instanceof Error) {
      throw error;
    } else {
      throw new Error('Failed to call chat API');
    }
  }
}

/**
 * Generate a financial advisor response using secure chat API
 */
export async function generateFinancialAdvice(
  userMessage: string,
  portfolioContext?: string,
  conversationHistory?: OpenRouterMessage[]
): Promise<string> {
  
  const systemMessage: OpenRouterMessage = {
    role: 'system',
    content: ``
  };

  const messages: OpenRouterMessage[] = [
    ...(conversationHistory || []),
    {
      role: 'user',
      content: userMessage
    }
  ];

  return await callOpenRouter(messages, 1000, 0.7);
}