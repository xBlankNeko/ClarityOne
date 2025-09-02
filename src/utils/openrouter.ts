// OpenRouter API utility for calling Qwen2.5 72B Instruct model

const OPENROUTER_API_KEY = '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';
const MODEL_NAME = 'qwen/qwen-2.5-72b-instruct:free';
const API_URL = 'https://openrouter.ai/api/v1/chat/completions';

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
 * Call the OpenRouter API with Qwen2.5 72B Instruct model
 */
export async function callOpenRouter(
  messages: OpenRouterMessage[],
  maxTokens: number = 1000,
  temperature: number = 0.7
): Promise<string> {
  try {
    const response = await fetch(API_URL, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${OPENROUTER_API_KEY}`,
        'Content-Type': 'application/json',
        'HTTP-Referer': window.location.origin,
        'X-Title': 'ClarityOne Financial Advisor'
      },
      body: JSON.stringify({
        model: MODEL_NAME,
        messages: messages,
        max_tokens: maxTokens,
        temperature: temperature,
        stream: false
      })
    });

    if (!response.ok) {
      const errorData: OpenRouterError = await response.json();
      throw new Error(`OpenRouter API Error: ${errorData.error.message}`);
    }

    const data: OpenRouterResponse = await response.json();
    
    if (data.choices && data.choices.length > 0) {
      return data.choices[0].message.content;
    } else {
      throw new Error('No response generated from OpenRouter API');
    }
  } catch (error) {
    console.error('OpenRouter API Error:', error);
    if (error instanceof Error) {
      throw error;
    } else {
      throw new Error('Failed to call OpenRouter API');
    }
  }
}

/**
 * Generate a financial advisor response using OpenRouter API
 */
export async function generateFinancialAdvice(
  userMessage: string,
  portfolioContext?: string,
  conversationHistory?: OpenRouterMessage[]
): Promise<string> {
  const systemMessage: OpenRouterMessage = {
    role: 'system',
    content: `You are a professional wealth manager and financial advisor. Your role is to provide personalized investment recommendations and comprehensive financial guidance. Act as a trusted advisor who understands your client's unique financial situation and goals.

${portfolioContext ? `${portfolioContext}\n` : ''}

Wealth Manager Guidelines:
- Provide specific, actionable investment recommendations tailored to the client's profile
- Consider the client's risk tolerance, investment goals, and preferred asset classes
- Recommend appropriate portfolio allocations and specific investment strategies
- Explain the reasoning behind your recommendations in clear, professional language
- Include risk assessments and potential scenarios for your recommendations
- Use markdown formatting with **bold** for headings and clear structure
- Focus on long-term wealth building strategies appropriate for the client's goals
- Consider tax implications and diversification strategies
- Provide both strategic and tactical investment advice
- Be authoritative yet approachable in your communication style`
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