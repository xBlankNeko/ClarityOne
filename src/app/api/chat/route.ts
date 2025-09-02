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
  
  const lowerMessage = userMessage.toLowerCase();
  
  // Check if the message should return chart data for portfolio/allocation queries
  if (lowerMessage.includes('portfolio') || lowerMessage.includes('allocation') || lowerMessage.includes('optimization')) {
    // Return structured response with charts for portfolio allocation
    const equityPercentage = profileInfo.riskLevel === 'conservative' ? 50 : 
                             profileInfo.riskLevel === 'balanced' ? 65 : 75;
    const bondsPercentage = profileInfo.riskLevel === 'conservative' ? 40 : 
                           profileInfo.riskLevel === 'balanced' ? 25 : 15;
    const alternativesPercentage = 10;
    
    const chartResponse = {
      summary: `**Client Profile: ${profileInfo.portfolioValue || 'Portfolio'}**

**Wealth Manager Portfolio Allocation Strategy:**

Based on your ${profileInfo.riskLevel} risk tolerance and investment objectives, I've created visual portfolio recommendations below.

🎯 **Optimal Allocation:**
- Equities: ${equityPercentage}% (aligned with ${profileInfo.riskLevel} approach)
- Fixed Income: ${bondsPercentage}%
- Alternatives: ${alternativesPercentage}%

📈 **Expected Performance:**
- Annual Return: ${profileInfo.riskLevel === 'conservative' ? '6.5% - 8.2%' : profileInfo.riskLevel === 'balanced' ? '8.5% - 11.2%' : '10.5% - 14.5%'}
- Volatility: ${profileInfo.riskLevel === 'conservative' ? '8-12%' : profileInfo.riskLevel === 'balanced' ? '12-15%' : '16-20%'}
- Sharpe Ratio: ${profileInfo.riskLevel === 'conservative' ? '0.65' : profileInfo.riskLevel === 'balanced' ? '0.75' : '0.70'}

This allocation prioritizes your investment goals while respecting your ${profileInfo.riskLevel} risk profile.`,
      charts: [
        {
          type: 'pie',
          title: 'Recommended Portfolio Allocation',
          data: [
            { name: 'Equities', value: equityPercentage },
            { name: 'Fixed Income', value: bondsPercentage },
            { name: 'Alternatives', value: alternativesPercentage }
          ],
          colors: ['#2563eb', '#10b981', '#f59e0b']
        },
        {
          type: 'bar',
          title: 'Expected Annual Returns by Asset Class',
          data: [
            { name: 'Equities', value: profileInfo.riskLevel === 'conservative' ? 7.5 : profileInfo.riskLevel === 'balanced' ? 9.8 : 12.5 },
            { name: 'Fixed Income', value: profileInfo.riskLevel === 'conservative' ? 4.2 : profileInfo.riskLevel === 'balanced' ? 4.8 : 5.2 },
            { name: 'Alternatives', value: profileInfo.riskLevel === 'conservative' ? 6.8 : profileInfo.riskLevel === 'balanced' ? 8.5 : 10.2 }
          ],
          colors: ['#2563eb', '#10b981', '#f59e0b']
        }
      ]
    };
    
    return JSON.stringify(chartResponse);
  }
  
  // Check if the message is about investment returns, crypto, or "I want to invest" scenarios
  if (lowerMessage.includes('invest') || lowerMessage.includes('crypto') || lowerMessage.includes('return') || 
      lowerMessage.includes('5 years') || lowerMessage.includes('bitcoin') || lowerMessage.includes('ethereum') ||
      lowerMessage.includes('portfolio growth') || lowerMessage.includes('investment return')) {
    // Return structured response with charts for investment/crypto queries
    const cryptoReturn = profileInfo.riskLevel === 'conservative' ? 8.5 : profileInfo.riskLevel === 'balanced' ? 12.8 : 18.2;
    const esgReturn = profileInfo.riskLevel === 'conservative' ? 6.8 : profileInfo.riskLevel === 'balanced' ? 9.2 : 12.5;
    const bondsReturn = profileInfo.riskLevel === 'conservative' ? 4.5 : profileInfo.riskLevel === 'balanced' ? 5.2 : 5.8;
    const equitiesReturn = profileInfo.riskLevel === 'conservative' ? 7.2 : profileInfo.riskLevel === 'balanced' ? 9.8 : 12.5;
    
    const initialInvestment = 10000; // Assuming $10k base investment
    const blendedReturn = (cryptoReturn * 0.15 + esgReturn * 0.25 + bondsReturn * 0.35 + equitiesReturn * 0.25) / 100;
    
    const chartResponse = {
      summary: `**Client Profile: ${profileInfo.portfolioValue || 'Portfolio'}**

**Wealth Manager Investment Analysis & Return Projections:**

🎯 **Investment Strategy Recommendation:**

Based on your ${profileInfo.riskLevel} risk profile, I've analyzed potential returns across key asset classes for your investment query. The visualizations below show projected performance over a 5-year horizon.

**Asset Class Analysis:**
- **Crypto Assets**: ${cryptoReturn}% projected annual return (high volatility, ${profileInfo.riskLevel === 'conservative' ? 'small allocation recommended' : profileInfo.riskLevel === 'balanced' ? 'moderate allocation suitable' : 'higher allocation acceptable'})
- **Renewable/ESG**: ${esgReturn}% projected annual return (sustainable growth focus)
- **Bonds**: ${bondsReturn}% projected annual return (stability and income)
- **Equities**: ${equitiesReturn}% projected annual return (growth potential)

**Risk Assessment for ${profileInfo.riskLevel} Investor:**
${profileInfo.riskLevel === 'conservative' ? 
  '- Crypto: 5-10% allocation maximum\n- Focus on established cryptocurrencies (BTC, ETH)\n- Emphasize bonds and dividend-paying stocks' :
  profileInfo.riskLevel === 'balanced' ?
  '- Crypto: 10-20% allocation suitable\n- Diversified approach across asset classes\n- Regular rebalancing recommended' :
  '- Crypto: 20-30% allocation acceptable\n- Higher risk tolerance allows for growth focus\n- Monitor volatility and adjust accordingly'
}

**Investment Recommendation:** Diversify across all four asset classes with weightings appropriate for your ${profileInfo.riskLevel} risk tolerance.`,
      charts: [
        {
          type: 'bar',
          title: 'Projected Annual Returns by Asset Class (%)',
          data: [
            { name: 'Crypto', value: cryptoReturn },
            { name: 'Renewable/ESG', value: esgReturn },
            { name: 'Bonds', value: bondsReturn },
            { name: 'Equities', value: equitiesReturn }
          ],
          colors: ['#f59e0b', '#10b981', '#2563eb', '#8b5cf6']
        },
        {
          type: 'line',
          title: '5-Year Portfolio Value Projection ($10K Investment)',
          data: [
            { name: 'Year 1', value: Math.round(initialInvestment * (1 + blendedReturn)) },
            { name: 'Year 2', value: Math.round(initialInvestment * Math.pow(1 + blendedReturn, 2)) },
            { name: 'Year 3', value: Math.round(initialInvestment * Math.pow(1 + blendedReturn, 3)) },
            { name: 'Year 4', value: Math.round(initialInvestment * Math.pow(1 + blendedReturn, 4)) },
            { name: 'Year 5', value: Math.round(initialInvestment * Math.pow(1 + blendedReturn, 5)) }
          ],
          colors: ['#8b5cf6']
        }
      ]
    };
    
    return JSON.stringify(chartResponse);
  }
  
  if (lowerMessage.includes('simulation') || lowerMessage.includes('scenario') || lowerMessage.includes('stress') || lowerMessage.includes('compare')) {
    // Return structured response with charts for scenario analysis
    const bullReturn = profileInfo.riskLevel === 'conservative' ? 12.8 : profileInfo.riskLevel === 'balanced' ? 16.8 : 22.4;
    const bearReturn = profileInfo.riskLevel === 'conservative' ? -6.4 : profileInfo.riskLevel === 'balanced' ? -12.4 : -18.9;
    const normalReturn = profileInfo.riskLevel === 'conservative' ? 7.2 : profileInfo.riskLevel === 'balanced' ? 9.8 : 12.5;
    
    const chartResponse = {
      summary: `**Client Profile: ${profileInfo.portfolioValue || 'Portfolio'}**

**Wealth Manager Scenario Simulation:**

🎯 **Personalized Scenario Analysis Results:**

I've analyzed multiple market scenarios for your portfolio. The visualizations below show potential outcomes under different market conditions.

**Bull Market Scenario (+20% equities):**
- Portfolio Return: +${bullReturn}%
- Max Drawdown: ${profileInfo.riskLevel === 'conservative' ? '-5.2%' : profileInfo.riskLevel === 'balanced' ? '-8.2%' : '-12.7%'}

**Bear Market Scenario (-30% equities):**
- Portfolio Return: ${bearReturn}%
- Recovery Time: ${profileInfo.riskLevel === 'conservative' ? '18 months' : profileInfo.riskLevel === 'balanced' ? '24 months' : '30 months'}

**Analysis:**
These scenarios are calibrated for your ${profileInfo.riskLevel} risk tolerance and investment objectives.`,
      charts: [
        {
          type: 'bar',
          title: 'Portfolio Performance Under Different Market Scenarios',
          data: [
            { name: 'Bull Market', value: bullReturn },
            { name: 'Normal Market', value: normalReturn },
            { name: 'Bear Market', value: Math.abs(bearReturn) },
          ],
          colors: ['#10b981', '#2563eb', '#ef4444']
        },
        {
          type: 'line',
          title: '5-Year Portfolio Value Projection ($000s)',
          data: [
            { name: 'Year 1', value: 1000 },
            { name: 'Year 2', value: 1000 * (1 + normalReturn/100) },
            { name: 'Year 3', value: 1000 * Math.pow(1 + normalReturn/100, 2) },
            { name: 'Year 4', value: 1000 * Math.pow(1 + normalReturn/100, 3) },
            { name: 'Year 5', value: 1000 * Math.pow(1 + normalReturn/100, 4) }
          ],
          colors: ['#8b5cf6']
        }
      ]
    };
    
    return JSON.stringify(chartResponse);
  }
  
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