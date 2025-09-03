import { NextRequest, NextResponse } from 'next/server';
// OpenRouter API configuration
const OPENROUTER_API_KEY = process.env.OPENROUTER_API_KEY || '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';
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

Example response:
{
  "summary": "Here is the projected value of your crypto and ESG investments over the next 5 years.",
  "charts": [
    {
      "type": "bar",
      "title": "5-Year Investment Projection",
      "data": [
        { "name": "Year 1", "value": 110000 },
        { "name": "Year 2", "value": 125000 },
        { "name": "Year 3", "value": 141000 },
        { "name": "Year 4", "value": 159000 },
        { "name": "Year 5", "value": 180000 }
      ]
    }
  ]
}

If the user's request is not suitable for a chart, respond with a plain text summary only.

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

