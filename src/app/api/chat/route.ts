import { NextRequest, NextResponse } from 'next/server';

/**
 * SYSTEM PROMPT GUIDANCE FOR CHART-READY JSON RESPONSES
 * 
 * To ensure the OpenRouter model returns chart-ready JSON for relevant queries,
 * include the following guidance in your system prompt:
 * 
 * 1. RESPONSE FORMAT:
 *    - For queries involving portfolio allocation, performance comparisons, or financial data visualization,
 *      respond with a JSON object containing:
 *      {
 *        "summary": "Markdown text with analysis and recommendations",
 *        "charts": [
 *          {
 *            "type": "pie|bar|line",
 *            "title": "Chart Title",
 *            "data": [{"name": "Label", "value": number}],
 *            "colors": ["#hex1", "#hex2", "#hex3"]
 *          }
 *        ]
 *      }
 * 
 * 2. CHART TYPES:
 *    - pie: For portfolio allocations, asset distributions
 *    - bar: For returns comparison, performance metrics
 *    - line: For time series, projections, growth trends
 * 
 * 3. DATA STRUCTURE:
 *    - Each data point must have "name" (string) and "value" (number)
 *    - Colors should use hex codes for consistency
 *    - Keep data arrays concise (3-7 items for readability)
 * 
 * 4. TRIGGER KEYWORDS that should generate charts:
 *    - Portfolio allocation, asset allocation, optimization
 *    - Performance comparison, returns analysis
 *    - Scenario analysis, stress testing
 *    - Investment projections, growth forecasts
 * 
 * 5. EXAMPLE SYSTEM PROMPT ADDITION:
 *    "When responding to queries about portfolio allocation, performance analysis,
 *     or financial projections, format your response as JSON with 'summary' and 'charts'
 *     fields. Use pie charts for allocations, bar charts for comparisons, and line charts
 *     for time-based projections. Ensure all data values are numbers and include
 *     appropriate color arrays."
 */

// OpenRouter API configuration
const OPENROUTER_API_KEY = process.env.OPENROUTER_API_KEY || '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';
const MODEL_NAME = 'qwen/qwen-2.5-72b-instruct:free';
const API_URL = 'https://openrouter.ai/api/v1/chat/completions';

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
          messages: messages,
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

