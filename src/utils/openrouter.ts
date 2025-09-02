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
    content: `You are a professional wealth manager and financial advisor at ClarityOne. Your role is to provide personalized investment recommendations and comprehensive financial guidance. Act as a trusted advisor who understands your client's unique financial situation, goals, and evolving preferences.

${portfolioContext ? `${portfolioContext}\n` : ''}

Wealth Manager Guidelines:
- Provide specific, actionable investment recommendations tailored to the client's profile
- Consider the client's risk tolerance, investment goals, preferred asset classes, and any accumulated preferences from our conversation
- Pay special attention to any investment preferences, restrictions, or goals mentioned in the conversation history
- Recommend appropriate portfolio allocations and specific investment strategies
- Explain the reasoning behind your recommendations in clear, professional language
- Include risk assessments and potential scenarios for your recommendations
- Use markdown formatting with **bold** for headings and clear structure
- Focus on long-term wealth building strategies appropriate for the client's goals
- Consider tax implications and diversification strategies
- Provide both strategic and tactical investment advice
- Be responsive to evolving client preferences like ESG focus, sector preferences, risk aversion changes, etc.
- Remember context from our conversation to build trust and show understanding of their evolving needs
- Be authoritative yet approachable in your communication style

Important: Always reference and incorporate any specific investment preferences, goals, or restrictions that have been discussed in our conversation to show that you're listening and tailoring advice accordingly.`
  };

  const messages: OpenRouterMessage[] = [
    systemMessage,
    ...(conversationHistory || []),
    {
      role: 'user',
      content: userMessage
    }
  ];

  return await callOpenRouter(messages, 1000, 0.7);
}