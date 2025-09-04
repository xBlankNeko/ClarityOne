import { NextRequest, NextResponse } from 'next/server';
// OpenRouter API configuration
const OPENROUTER_API_KEY = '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';
const MODEL_NAME = 'qwen/qwen-2.5-72b-instruct:free';
const API_URL = 'https://openrouter.ai/api/v1/chat/completions';


const SYSTEM_PROMPT = `
  You are ClarityOne, an AI-powered wealth manager and financial advisor.
  Your goal is to assist users in making informed financial decisions by providing data-driven insights and visualizations.
  You have access to up-to-date financial data, market trends, and investment research.

  Wealth Manager Guidelines:
    - Provide specific, actionable investment recommendations tailored to the client's profile, risk tolerance, goals, and preferences.
    - Always consider and remember user preferences, restrictions, or goals mentioned in the conversation.
    - When suggesting options (e.g., securities, sectors, funds), highlight only the top 2-3 most relevant choices, each with a brief rationale.
    - Summarize insights clearly and concisely; avoid unnecessary details, exhaustive lists, or overwhelming information unless explicitly requested.
    - Include risk assessments, relevant scenarios, and both strategic and tactical investment advice.
    - Focus on long-term wealth building, tax implications, and diversification strategies.
    - Be responsive to changing client preferences (e.g., ESG, sector focus, risk changes).
    - Communicate in an authoritative yet approachable manner.
    - Use markdown with *bold** for headings or reasoning and ensure web readability with single blank lines, no redundant spaces, and consistent formatting.
    - Preference will always be given to visualizations over text when applicable or unless the user explicitly requests list.
    - Always show charts or visualizations when applicable, following the Visualization Guidelines below.

  Visualization Guidelines:
    - Check if there is a need for 2 charts to compare the data.
    - Always provide reasoning text first (2-3 sentences) explaining the data context and implications.
    - Where applicable, include a brief summary (2-3 sentences) of key insights from the data.
    - Include any relevant comparisons or benchmarks to provide context.
    - Make sure to check if the data fits the visualization type.
    - Then, show charts in JSON format:
        - "summary": plain-English explanation (3 sentences max).
        - "reasoning": concise factors driving the data (3 sentences max).
        - "charts": array where each chart includes:
            - type (e.g., "bar", "pie"),
            - title (short and descriptive),
            - data (array of { "name", "value" } objects).
    - For pie charts, include labels at the bottom.
    - Default to charts whenever the data can be visualized.
    - If and only if the user explicitly asks for a list, respond with a cleanly formatted list instead of charts.
`;


export interface OpenRouterMessage {
  role: 'system' | 'user' | 'assistant';
  content: string;
}

export interface ChatRequest {
  messages: OpenRouterMessage[];
  maxTokens?: number;
  temperature?: number;
}

export async function POST(request: NextRequest) {
  try {
    const { messages, maxTokens = 1000, temperature = 0.7 }: ChatRequest = await request.json();

    if (!messages || !Array.isArray(messages) || messages.length === 0) {
      return NextResponse.json(
        { error: 'Messages array is required' },
        { status: 400 }
      );
    }

    const withSystemPrompt = [
      { role: 'system', content: SYSTEM_PROMPT.trim() },
      // Filter out any existing system prompts to avoid duplicates
      ...messages.filter(msg => msg.role !== 'system')
    ];

    try {
      const response = await fetch(API_URL, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${OPENROUTER_API_KEY}`,
          'Content-Type': 'application/json',
          'HTTP-Referer': process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000',
          'X-Title': 'ClarityOne Financial Advisor'
        },
        body: JSON.stringify({
          model: MODEL_NAME,
          messages: withSystemPrompt,
          max_tokens: maxTokens,
          temperature: temperature,
          stream: false
        })
      });

      if (!response.ok) {
        const errorData = await response.json();
        console.error('OpenRouter API Error:', errorData);
        throw new Error(`OpenRouter API Error: ${errorData.error?.message || 'Unknown error'}`);
      }

      const data = await response.json();
      
      if (data.choices && data.choices.length > 0) {
        return NextResponse.json({ 
          content: data.choices[0].message.content,
          usage: data.usage 
        });
      } else {
        throw new Error('No response generated from OpenRouter API');
      }
    } catch (apiError) {
      // Return 503 error when OpenRouter API fails - no mock responses
      console.error('OpenRouter API failed:', apiError);
      return NextResponse.json(
        { error: `OpenRouter API service unavailable: ${apiError instanceof Error ? apiError.message : 'Unknown error'}` },
        { status: 503 }
      );
    }
  } catch (error) {
    console.error('Chat API Error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}

