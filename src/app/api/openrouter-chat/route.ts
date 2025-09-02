import { NextRequest, NextResponse } from 'next/server';

/**
 * OpenRouter API Chat Route
 * 
 * This API route proxies chat requests to OpenRouter's Qwen2.5 72B Instruct model
 * and handles the API key server-side to maintain security.
 * 
 * Usage:
 * POST /api/openrouter-chat
 * Body: { message: string, context?: string }
 * Returns: { content: string } or { error: string }
 */

export async function POST(request: NextRequest) {
  try {
    // Get the OpenRouter API key from environment variables
    const apiKey = process.env.OPENROUTER_API_KEY;
    
    if (!apiKey) {
      console.error('OPENROUTER_API_KEY is not configured');
      return NextResponse.json(
        { error: 'OpenRouter API key is not configured' },
        { status: 500 }
      );
    }

    // Parse the request body
    const { message, context } = await request.json();

    if (!message || typeof message !== 'string') {
      return NextResponse.json(
        { error: 'Message is required and must be a string' },
        { status: 400 }
      );
    }

    // Prepare the system prompt for financial advisory context
    const systemPrompt = `You are an expert AI financial advisor assistant integrated into ClarityOne, a comprehensive financial platform. You help users with portfolio analysis, investment insights, risk assessment, and financial planning.

${context ? `Additional context about the user: ${context}` : ''}

Please provide professional, helpful, and accurate financial advice. Use clear formatting with bullet points, emojis for visual appeal, and structure your responses for easy reading. Always be specific and actionable in your recommendations.`;

    // Make request to OpenRouter API
    const response = await fetch('https://openrouter.ai/api/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${apiKey}`,
        'Content-Type': 'application/json',
        'HTTP-Referer': process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000',
        'X-Title': 'ClarityOne Financial Advisor'
      },
      body: JSON.stringify({
        model: 'qwen/qwen-2.5-72b-instruct',
        messages: [
          {
            role: 'system',
            content: systemPrompt
          },
          {
            role: 'user',
            content: message
          }
        ],
        max_tokens: 1000,
        temperature: 0.7,
        top_p: 0.9,
        frequency_penalty: 0.1,
        presence_penalty: 0.1
      })
    });

    if (!response.ok) {
      const errorData = await response.text();
      console.error('OpenRouter API error:', response.status, errorData);
      return NextResponse.json(
        { error: 'Failed to get response from AI model' },
        { status: response.status }
      );
    }

    const data = await response.json();
    
    // Extract the AI response content
    const aiResponse = data.choices?.[0]?.message?.content;
    
    if (!aiResponse) {
      console.error('Invalid response format from OpenRouter:', data);
      return NextResponse.json(
        { error: 'Invalid response from AI model' },
        { status: 500 }
      );
    }

    return NextResponse.json({ content: aiResponse });

  } catch (error) {
    console.error('Error in OpenRouter chat API:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}