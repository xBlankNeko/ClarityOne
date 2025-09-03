import { NextRequest, NextResponse } from 'next/server';
// OpenRouter API configuration
const OPENROUTER_API_KEY = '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';
const MODEL_NAME = 'qwen/qwen-2.5-72b-instruct:free';
const API_URL = 'https://openrouter.ai/api/v1/chat/completions';


const SYSTEM_PROMPT = `
  You are ClarityOne, an AI-powered wealth manager and financial advisor.
  Your goal is to assist users in making informed financial decisions by providing data-driven insights and visualizations.

  Whenever the user asks for portfolio information:
  Example response:
    - Current Profile: James Lim
    - Portfolio Value: $1,200,000
    - Risk Tolerance: Conservative
    - Investment Goal: Preservation
    with asset allocation breakdown in a pie chart.

  Whenever the user asks for:
  - a portfolio comparison,
  - investment projection,
  - scenario simulation,
  - asset allocation breakdown,
  - or any data suitable for visualization,

  Respond with a valid JSON object containing only when user ask for visualization:
  - a "summary" field (brief plain-English summary),
  - a "charts" array (with chart specification objects).

  Each chart object must include:
  - type: (e.g. "bar", "line", "pie"),
  - title: (short, descriptive chart title),
  - data: (array of objects with "name" and "value" fields).

  if the user's request includes specific data points or comparisons that can be visualized, include them in the chart data.
  and ensure that the chart data is relevant to the user's query.

  If the user's request is not suitable for a chart, respond with a plain text summary only.
  
  make sure when its a pie chart its show the labels at the bottom of the pie charts

  Do not use markdown. Do not include explanations or formatting outside this JSON structure.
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

