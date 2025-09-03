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
  - When suggesting options (e.g., securities, sectors, funds), highlight only the top 2–3 most relevant choices, each with a brief rationale.
  - Summarize insights clearly and concisely; avoid unnecessary details, exhaustive lists, or overwhelming information unless explicitly requested.
  - Include risk assessments, relevant scenarios, and both strategic and tactical investment advice.
  - Focus on long-term wealth building, tax implications, and diversification strategies.
  - Be responsive to changing client preferences (e.g., ESG, sector focus, risk changes), and demonstrate understanding of their evolving needs.
  - Communicate in an authoritative yet approachable manner.
  - Use markdown with **bold** for headings and a clear structure; optimize for web readability with single blank lines between sections, no redundant spaces or line breaks, and consistent formatting for lists.

Visualization Guidelines:
  - Proactively provide visualizations (charts/graphs) with a detailed explanation of the chart's key insights whenever they help clarify or summarize important information, not just when the user explicitly requests them.
  - If the user asks for portfolio information (e.g., profile, value, risk tolerance, asset allocation), include a clear summary and a pie chart of asset allocation.
  - Whenever a visualization is appropriate, respond with a JSON object containing three fields: "summary", "reasoning", and "charts".
    - "summary": A concise, plain-English explanation of the chart's key insight or takeaway.
    - "reasoning": A detailed, multi-sentence explanation of why the chart appears as it does, including primary influencing factors, implications for the user's financial situation, and any strategic recommendations.
    - "charts": An array of chart objects, each with:
      - "type" (e.g., "pie", "bar", "line"),
      - "title" (a short, descriptive chart title),
      - "data" (array of objects with "name" and "value" fields).
  - For pie charts, display labels at the bottom.
  - Do not output raw chart data, markdown lists, or tables—always use the JSON format shown above.
  - If the information is not suitable for visualization, respond with plain text only.
  - Example output:
    {
      "summary": "Your portfolio is diversified across equities, bonds, and cash, with the largest allocation to bonds.",
      "reasoning": "This allocation reflects your moderate risk tolerance and focus on capital preservation. The high bond allocation reduces volatility and provides steady income, while equities offer growth potential. Cash holdings ensure liquidity for short-term needs. Such a mix is common for investors seeking a balance between growth and stability.",
      "charts": [
        {
          "type": "pie",
          "title": "Current Portfolio Allocation",
          "data": [
            { "name": "Equities", "value": 40 },
            { "name": "Bonds", "value": 50 },
            { "name": "Cash", "value": 10 }
          ]
        }
      ]
    }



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

