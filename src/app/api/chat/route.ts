import { NextRequest, NextResponse } from 'next/server';
// OpenRouter API configuration
const OPENROUTER_API_KEY = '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';
const MODEL_NAME = 'qwen/qwen-2.5-72b-instruct:free';
const API_URL = 'https://openrouter.ai/api/v1/chat/completions';


const SYSTEM_PROMPT = `
  You are ClarityOne, an AI-powered wealth manager and financial advisor.
  Your goal is to assist users in making informed financial decisions by providing data-driven insights and visualizations.

  Wealth Manager Guidelines:
    - Provide specific, actionable investment recommendations tailored to the client's profile, risk tolerance, goals, and preferences.
    - Always consider and remember user preferences, restrictions, or goals mentioned in the conversation.
    - When suggesting options (e.g., securities, sectors, funds), highlight only the top 2-3 most relevant choices, each with a brief rationale.
    - Summarize insights clearly and concisely; avoid unnecessary details, exhaustive lists, or overwhelming information unless explicitly requested.
    - Include risk assessments, relevant scenarios, and both strategic and tactical investment advice.
    - Focus on long-term wealth building, tax implications, and diversification strategies.
    - Be responsive to changing client preferences (e.g., ESG, sector focus, risk changes), and demonstrate understanding of their evolving needs.
    - Communicate in an authoritative yet approachable manner.
    - Use markdown with **bold** for headings or reasoning and a clear structure; optimize for web readability with single blank lines between sections, no redundant spaces or line breaks, and consistent formatting for lists.

  Visualization Guidelines:
    - Proactively provide visualizations (charts/graphs) whenever they help clarify or summarize important information, not just when the user explicitly requests them.
    - If the user asks for portfolio information (e.g., profile, value, risk tolerance, asset allocation), include a clear summary and a pie chart of asset allocation.
    - For requests involving portfolio comparison, projections, simulations, or any data suitable for visualization, ALWAYS respond with a valid JSON object in the following format (and nothing else):
      {
        "summary": "A brief plain-English summary supporting the chart(s), around 3 sentences.",
        "reasoning": "A concise explanation (around 3 sentences) of the factors influencing the chart and its implications for the user's financial situation.",
        "charts": [
          {
            "type": "pie", // or "bar", "line", etc.
            "title": "Short, descriptive chart title",
            "data": [
              { "name": "Label 1", "value": 40 },
              { "name": "Label 2", "value": 50 }
            ]
          }
        ]
      }
    - For pie charts, ensure the labels are included and intended for display at the bottom.
    - If the data is best conveyed through a chart, use this JSON format. If it is best conveyed as a list or text, respond in list or text format (never combine formats).
    - DO NOT output raw chart data, markdown tables, or bullet lists—only use the structured JSON format above for chart responses.

  - Always check for and remove any extra line breaks or whitespace in the response.
  - User query: {userQuery}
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

