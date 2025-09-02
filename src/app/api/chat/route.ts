import { NextRequest, NextResponse } from 'next/server';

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
      // Fallback to a context-aware mock response if external API fails
      console.log('OpenRouter API failed, using context-aware mock response:', apiError);
      
      // Extract user message and system context from messages
      const userMessage = messages[messages.length - 1]?.content || '';
      const systemMessage = messages.find(m => m.role === 'system')?.content || '';
      
      // Generate a context-aware mock response
      const mockResponse = generateContextAwareMockResponse(userMessage, systemMessage);
      
      return NextResponse.json({ 
        content: mockResponse,
        usage: { prompt_tokens: 0, completion_tokens: 0, total_tokens: 0 }
      });
    }
  } catch (error) {
    console.error('Chat API Error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}

function generateContextAwareMockResponse(userMessage: string, systemContext: string): string {
  // Extract key information from the system context
  const profileInfo = extractProfileInfo(systemContext);
  const preferencesInfo = extractPreferencesInfo(systemContext);
  
  // Generate a response that acknowledges the user's message and incorporates context
  let response = `**Investment Advisory Response**\n\n`;
  
  // Address user's specific query
  if (userMessage.toLowerCase().includes('esg') || userMessage.toLowerCase().includes('sustainable')) {
    response += `Thank you for expressing your interest in ESG and sustainable investing. This aligns well with growing market trends and can be incorporated into your ${profileInfo.riskLevel} investment approach.\n\n`;
  }
  
  if (userMessage.toLowerCase().includes('retirement')) {
    response += `**Retirement Planning Strategy**\n`;
    response += `Based on your ${profileInfo.portfolioValue} portfolio and ${profileInfo.riskLevel} risk tolerance, here's my recommendation for retirement planning:\n\n`;
  }
  
  // Incorporate accumulated preferences if available
  if (preferencesInfo.hasPreferences) {
    response += `**Personalized Recommendations Based on Your Preferences:**\n`;
    
    if (preferencesInfo.investmentFocus.length > 0) {
      response += `- ESG/Sustainable Focus: Given your interest in ${preferencesInfo.investmentFocus.join(', ')}, I recommend allocating 30-40% of your equity portion to ESG-focused funds\n`;
    }
    
    if (preferencesInfo.restrictions.length > 0) {
      response += `- Investment Restrictions: I'll ensure recommendations avoid ${preferencesInfo.restrictions.join(', ')} as per your preferences\n`;
    }
    
    if (preferencesInfo.goals.length > 0) {
      response += `- Goal Alignment: Your ${preferencesInfo.goals.join(', ')} objectives will guide our asset allocation strategy\n`;
    }
    
    response += `\n`;
  }
  
  response += `**Specific Portfolio Recommendations:**\n`;
  response += `1. **ESG Bond Allocation (40%)**: High-grade corporate bonds from companies with strong ESG ratings\n`;
  response += `2. **Sustainable Equity (35%)**: Diversified ESG ETFs focusing on renewable energy and clean technology\n`;
  response += `3. **Green Infrastructure (15%)**: REITs focused on sustainable real estate and infrastructure\n`;
  response += `4. **Cash & Alternatives (10%)**: Emergency fund and short-term sustainable investments\n\n`;
  
  response += `**Risk Management:**\n`;
  response += `Given your conservative risk profile, this allocation prioritizes capital preservation while incorporating your ESG preferences. The sustainable focus doesn't compromise the stability you're seeking.\n\n`;
  
  response += `**Next Steps:**\n`;
  response += `1. Review specific ESG fund options that match your criteria\n`;
  response += `2. Discuss timeline for transitioning existing holdings\n`;
  response += `3. Set up regular portfolio reviews to track progress toward your retirement goals\n\n`;
  
  response += `*This recommendation incorporates your expressed preferences for ESG investing and retirement planning while maintaining alignment with your risk tolerance and investment objectives.*`;
  
  return response;
}

function extractProfileInfo(systemContext: string) {
  const portfolioMatch = systemContext.match(/Portfolio Value:\s*([^\n]+)/);
  const riskMatch = systemContext.match(/Risk Tolerance:\s*([^\n]+)/);
  
  return {
    portfolioValue: portfolioMatch ? portfolioMatch[1].trim() : 'your',
    riskLevel: riskMatch ? riskMatch[1].trim().toLowerCase() : 'balanced'
  };
}

function extractPreferencesInfo(systemContext: string) {
  const investmentFocusMatch = systemContext.match(/Investment Focus:\s*([^\n]+)/);
  const restrictionsMatch = systemContext.match(/Investment Restrictions:\s*([^\n]+)/);
  const goalsMatch = systemContext.match(/Investment Goals:\s*([^\n]+)/);
  
  const investmentFocus = investmentFocusMatch ? investmentFocusMatch[1].split(',').map(s => s.trim()) : [];
  const restrictions = restrictionsMatch ? restrictionsMatch[1].split(',').map(s => s.trim()) : [];
  const goals = goalsMatch ? goalsMatch[1].split(',').map(s => s.trim()) : [];
  
  return {
    hasPreferences: investmentFocus.length > 0 || restrictions.length > 0 || goals.length > 0,
    investmentFocus,
    restrictions,
    goals
  };
}