'use client';

import { useState, useRef, useEffect } from 'react';
import Modal from '@/components/ui/Modal';
import Toast from '@/components/ui/Toast';
import { useToast } from '@/hooks/useToast';
import { getSelectedProfile, generateProfileContext } from '@/utils/profileManagement';
import { generateFinancialAdvice, OpenRouterMessage } from '@/utils/openrouter';
import { extractPreferences, updateAccumulatedPreferences, generatePreferencesContext } from '@/utils/preferenceAccumulator';
import { generatePortfolioContext } from '@/utils/portfolioCustomization';
import ChartRenderer, { parseAIResponseForCharts, ChartData } from '@/components/ChartRenderer';

interface ChatMessage {
  id: string;
  type: 'user' | 'ai';
  content: string;
  timestamp: Date;
  attachments?: Array<{
    id: string;
    name: string;
    type: string;
    size: string;
  }>;
  charts?: ChartData[];
}

interface UploadedFile {
  id: string;
  name: string;
  type: string;
  size: string;
  file: File;
}

export default function Simulator() {
  const { toasts, removeToast, showSuccess } = useToast();
  const [currentProfile, setCurrentProfile] = useState(() => getSelectedProfile());
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: '1',
      type: 'ai',
      content: `Hello! I'm your dedicated wealth manager and financial advisor. I can provide personalized investment recommendations, portfolio analysis, and comprehensive financial guidance tailored to your profile.\n\n**Current Profile:** ${getSelectedProfile().name}\n**Portfolio Value:** ${getSelectedProfile().money}\n**Risk Tolerance:** ${getSelectedProfile().risk}\n**Investment Goal:** ${getSelectedProfile().investmentGoal}\n\nHow can I assist you with your investment strategy today?`,
      timestamp: new Date(Date.now() - 10 * 60 * 1000) // 10 minutes ago
    }
  ]);
  const [currentMessage, setCurrentMessage] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const [uploadedFiles, setUploadedFiles] = useState<UploadedFile[]>([]);
  const [showFilePreview, setShowFilePreview] = useState<UploadedFile | null>(null);
  const [showSaveModal, setShowSaveModal] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  // Listen for profile changes
  useEffect(() => {
    const handleProfileChange = () => {
      const newProfile = getSelectedProfile();
      setCurrentProfile(newProfile);
      
      // Add a system message about profile change
      const profileChangeMessage: ChatMessage = {
        id: Date.now().toString(),
        type: 'ai',
        content: `**Profile Updated**\n\nI've updated your client profile to: **${newProfile.name}**\n\n**New Profile Details:**\n- Portfolio Value: ${newProfile.money}\n- Risk Tolerance: ${newProfile.risk}\n- Preferred Asset Classes: ${newProfile.assetClasses.join(', ')}\n- Investment Goal: ${newProfile.investmentGoal}\n\nAll my future recommendations will be tailored to this profile. How can I assist you with your investment strategy?`,
        timestamp: new Date()
      };
      
      setMessages(prev => [...prev, profileChangeMessage]);
    };

    window.addEventListener('profileChanged', handleProfileChange);
    return () => window.removeEventListener('profileChanged', handleProfileChange);
  }, []);

  const handleSendMessage = async () => {
    if (!currentMessage.trim() && uploadedFiles.length === 0) return;

    const messageToSend = currentMessage;
    const filesToProcess = [...uploadedFiles];

    const userMessage: ChatMessage = {
      id: Date.now().toString(),
      type: 'user',
      content: messageToSend,
      timestamp: new Date(),
      attachments: filesToProcess.map(file => ({
        id: file.id,
        name: file.name,
        type: file.type,
        size: file.size
      }))
    };

    setMessages(prev => [...prev, userMessage]);
    setCurrentMessage('');
    setUploadedFiles([]);
    setIsTyping(true);

    try {
      // Extract and accumulate preferences from user message
      const preferences = extractPreferences(messageToSend);
      if (preferences.length > 0) {
        updateAccumulatedPreferences(preferences);
      }

      // Get comprehensive context for personalized recommendations
      const profileContext = generateProfileContext();
      const portfolioContext = generatePortfolioContext();
      const preferencesContext = generatePreferencesContext();
      
      // Combine all context into a comprehensive profile for the AI
      const combinedContext = `${profileContext}

${portfolioContext}

${preferencesContext}`;

      // Build conversation history for context (last 8 messages for better context)
      const conversationHistory: OpenRouterMessage[] = messages
        .slice(-8)
        .map(msg => ({
          role: msg.type === 'user' ? 'user' as const : 'assistant' as const,
          content: msg.content
        }));

      // Add file context if files were uploaded
      let userMessageWithFiles = messageToSend;
      if (filesToProcess.length > 0) {
        userMessageWithFiles = `${messageToSend}\n\n[User uploaded ${filesToProcess.length} file(s): ${filesToProcess.map(f => f.name).join(', ')}. Please analyze and provide insights based on these documents in the context of their portfolio and investment profile.]`;
      }

      // Call OpenRouter API with comprehensive context
      const aiResponseContent = await generateFinancialAdvice(
        userMessageWithFiles,
        combinedContext,
        conversationHistory
      );

      // Parse the AI response for charts
      const parsedResponse = parseAIResponseForCharts(aiResponseContent);

      const aiResponse: ChatMessage = {
        id: (Date.now() + 1).toString(),
        type: 'ai',
        content: parsedResponse.summary,
        timestamp: new Date(),
        charts: parsedResponse.charts
      };

      setMessages(prev => [...prev, aiResponse]);
    } catch (error) {
      console.error('Error calling OpenRouter API:', error);
      
      // Fallback to mock response on API error
      const fallbackContent = `I apologize, but I'm experiencing technical difficulties connecting to my AI service. Here's a fallback response based on your query:\n\n${generateAIResponse(messageToSend, filesToProcess)}\n\n*Note: This is a simulated response. Please try again for AI-powered insights.*`;
      
      // Parse the fallback response for charts too
      const parsedResponse = parseAIResponseForCharts(fallbackContent);
      
      const aiResponse: ChatMessage = {
        id: (Date.now() + 1).toString(),
        type: 'ai',
        content: parsedResponse.summary,
        timestamp: new Date(),
        charts: parsedResponse.charts
      };
      setMessages(prev => [...prev, aiResponse]);
    } finally {
      setIsTyping(false);
    }
  };

  const generateAIResponse = (message: string, files: UploadedFile[]): string => {
    // Get current profile context for personalized recommendations
    const profile = getSelectedProfile();
    const profileContext = `**Client Profile: ${profile.name}**
- Portfolio Value: ${profile.money}
- Risk Tolerance: ${profile.risk}
- Preferred Asset Classes: ${profile.assetClasses.join(', ')}
- Investment Goal: ${profile.investmentGoal}`;
    
    if (files.length > 0) {
      return `Thank you for uploading ${files.length} file(s). As your wealth manager, I've analyzed the documents based on your profile:

${profileContext}

📊 **Portfolio Analysis & Wealth Management Recommendations:**
- Current allocation shows 60% equity, 30% bonds, 10% alternatives
- Risk assessment: Aligned with your ${profile.risk.toLowerCase()} risk tolerance
- Performance: +12.3% YTD vs benchmark +10.8%

💡 **Personalized Investment Insights:**
- Based on your ${profile.investmentGoal.toLowerCase()} goal, consider rebalancing international exposure
- Your preferred asset classes (${profile.assetClasses.join(', ')}) are well-represented
- Cash position optimization for ${profile.money} portfolio

🎯 **Wealth Manager Recommendations:**
1. Increase emerging markets allocation by 5% (suitable for ${profile.risk.toLowerCase()} investors)
2. Consider tax-loss harvesting opportunities for ${profile.money} portfolio
3. Monitor interest rate sensitivity given your ${profile.investmentGoal.toLowerCase()} objectives

Would you like me to run a specific simulation scenario tailored to your ${profile.name} profile?`;
    }

    const lowerMessage = message.toLowerCase();
    if (lowerMessage.includes('portfolio') || lowerMessage.includes('allocation') || lowerMessage.includes('optimization')) {
      // Return structured data with charts for portfolio allocation questions
      const equityPercentage = profile.risk === 'Conservative' ? 50 : profile.risk === 'Balanced' ? 65 : 75;
      const bondsPercentage = profile.risk === 'Conservative' ? 40 : profile.risk === 'Balanced' ? 25 : 15;
      const alternativesPercentage = 10;
      
      const chartResponse = {
        summary: `${profileContext}

**Wealth Manager Portfolio Allocation Strategy:**

Based on your ${profile.risk.toLowerCase()} risk tolerance and ${profile.investmentGoal.toLowerCase()} objective, I've created visual portfolio recommendations below.

🎯 **Optimal Allocation for ${profile.name}:**
- Equities: ${equityPercentage}% (aligned with ${profile.risk.toLowerCase()} approach)
- Fixed Income: ${bondsPercentage}%
- Alternatives: ${alternativesPercentage}%

📈 **Expected Performance for ${profile.money} Portfolio:**
- Annual Return: ${profile.risk === 'Conservative' ? '6.5% - 8.2%' : profile.risk === 'Balanced' ? '8.5% - 11.2%' : '10.5% - 14.5%'}
- Volatility: ${profile.risk === 'Conservative' ? '8-12%' : profile.risk === 'Balanced' ? '12-15%' : '16-20%'}
- Sharpe Ratio: ${profile.risk === 'Conservative' ? '0.65' : profile.risk === 'Balanced' ? '0.75' : '0.70'}

This allocation prioritizes your ${profile.investmentGoal.toLowerCase()} goals while respecting your ${profile.risk.toLowerCase()} risk profile.`,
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
              { name: 'Equities', value: profile.risk === 'Conservative' ? 7.5 : profile.risk === 'Balanced' ? 9.8 : 12.5 },
              { name: 'Fixed Income', value: profile.risk === 'Conservative' ? 4.2 : profile.risk === 'Balanced' ? 4.8 : 5.2 },
              { name: 'Alternatives', value: profile.risk === 'Conservative' ? 6.8 : profile.risk === 'Balanced' ? 8.5 : 10.2 }
            ],
            colors: ['#2563eb', '#10b981', '#f59e0b']
          }
        ]
      };
      
      return JSON.stringify(chartResponse);
    }

    if (lowerMessage.includes('risk') || lowerMessage.includes('assessment')) {
      return `${profileContext}

**Wealth Manager Risk Assessment for ${profile.name}:**

🔍 **Risk Profile Analysis:**
Your ${profile.risk.toLowerCase()} risk tolerance is well-suited for:

${profile.risk === 'Conservative' ? 
  `🟢 **Conservative Investment Approach:**
- Focus on capital preservation and steady income
- Emphasis on high-grade bonds and dividend-paying stocks
- Lower volatility, stable returns priority` :
  profile.risk === 'Balanced' ?
  `🟡 **Balanced Investment Approach:**
- Moderate growth with controlled risk
- Diversified mix of growth and income investments
- Balanced risk-return optimization` :
  `🔴 **Aggressive Investment Approach:**
- Growth-focused with higher risk tolerance
- Emphasis on growth stocks and alternative investments
- Higher volatility acceptable for potential higher returns`}

**Risk Factors for ${profile.money} Portfolio:**
- Asset allocation risk: Managed through your preferred ${profile.assetClasses.join(', ')} allocation
- Market risk: Appropriate for ${profile.risk.toLowerCase()} investor profile
- Liquidity risk: Optimized for ${profile.investmentGoal.toLowerCase()} objectives

**Risk Score: ${profile.risk === 'Conservative' ? '3.5/10' : profile.risk === 'Balanced' ? '6.2/10' : '8.5/10'}** (${profile.risk})

**Wealth Manager Recommendations:** Your current risk profile aligns well with ${profile.investmentGoal.toLowerCase()} investment goals. Consider periodic rebalancing to maintain target allocations.`;
    }

    if (lowerMessage.includes('simulation') || lowerMessage.includes('scenario') || lowerMessage.includes('stress') || lowerMessage.includes('compare')) {
      // Return structured data with charts for scenario analysis
      const bullReturn = profile.risk === 'Conservative' ? 12.8 : profile.risk === 'Balanced' ? 16.8 : 22.4;
      const bearReturn = profile.risk === 'Conservative' ? -6.4 : profile.risk === 'Balanced' ? -12.4 : -18.9;
      const normalReturn = profile.risk === 'Conservative' ? 7.2 : profile.risk === 'Balanced' ? 9.8 : 12.5;
      
      const chartResponse = {
        summary: `${profileContext}

**Wealth Manager Scenario Simulation for ${profile.name}:**

🎯 **Personalized Scenario Analysis Results:**

I've analyzed multiple market scenarios for your ${profile.money} portfolio. The visualizations below show potential outcomes under different market conditions.

**Bull Market Scenario (+20% equities):**
- Portfolio Return: +${bullReturn}%
- Max Drawdown: ${profile.risk === 'Conservative' ? '-5.2%' : profile.risk === 'Balanced' ? '-8.2%' : '-12.7%'}

**Bear Market Scenario (-30% equities):**
- Portfolio Return: ${bearReturn}%
- Recovery Time: ${profile.risk === 'Conservative' ? '18 months' : profile.risk === 'Balanced' ? '24 months' : '30 months'}

**Analysis for ${profile.money} Portfolio:**
These scenarios are calibrated for your ${profile.risk.toLowerCase()} risk tolerance and ${profile.investmentGoal.toLowerCase()} objectives.`,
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

    if (lowerMessage.includes('invest') || lowerMessage.includes('crypto') || lowerMessage.includes('return') || 
        lowerMessage.includes('5 years') || lowerMessage.includes('bitcoin') || lowerMessage.includes('ethereum') ||
        lowerMessage.includes('portfolio growth') || lowerMessage.includes('investment return')) {
      // Return structured data with charts for investment/crypto queries
      const cryptoReturn = profile.risk === 'Conservative' ? 8.5 : profile.risk === 'Balanced' ? 12.8 : 18.2;
      const esgReturn = profile.risk === 'Conservative' ? 6.8 : profile.risk === 'Balanced' ? 9.2 : 12.5;
      const bondsReturn = profile.risk === 'Conservative' ? 4.5 : profile.risk === 'Balanced' ? 5.2 : 5.8;
      const equitiesReturn = profile.risk === 'Conservative' ? 7.2 : profile.risk === 'Balanced' ? 9.8 : 12.5;
      
      const initialInvestment = 10000; // Assuming $10k base investment
      const blendedReturn = (cryptoReturn * 0.15 + esgReturn * 0.25 + bondsReturn * 0.35 + equitiesReturn * 0.25) / 100;
      
      const chartResponse = {
        summary: `${profileContext}

**Wealth Manager Investment Analysis & Return Projections for ${profile.name}:**

🎯 **Investment Strategy Recommendation:**

Based on your ${profile.risk.toLowerCase()} risk profile, I've analyzed potential returns across key asset classes for your investment query. The visualizations below show projected performance over a 5-year horizon.

**Asset Class Analysis:**
- **Crypto Assets**: ${cryptoReturn}% projected annual return (high volatility, ${profile.risk === 'Conservative' ? 'small allocation recommended' : profile.risk === 'Balanced' ? 'moderate allocation suitable' : 'higher allocation acceptable'})
- **Renewable/ESG**: ${esgReturn}% projected annual return (sustainable growth focus)
- **Bonds**: ${bondsReturn}% projected annual return (stability and income)
- **Equities**: ${equitiesReturn}% projected annual return (growth potential)

**Risk Assessment for ${profile.risk} Investor:**
${profile.risk === 'Conservative' ? 
  '- Crypto: 5-10% allocation maximum\n- Focus on established cryptocurrencies (BTC, ETH)\n- Emphasize bonds and dividend-paying stocks' :
  profile.risk === 'Balanced' ?
  '- Crypto: 10-20% allocation suitable\n- Diversified approach across asset classes\n- Regular rebalancing recommended' :
  '- Crypto: 20-30% allocation acceptable\n- Higher risk tolerance allows for growth focus\n- Monitor volatility and adjust accordingly'
}

**Investment Recommendation:** Diversify across all four asset classes with weightings appropriate for your ${profile.risk.toLowerCase()} risk tolerance and ${profile.investmentGoal.toLowerCase()} objectives.`,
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

    return `${profileContext}

**Wealth Manager Advisory for ${profile.name}:**

I understand you're asking about "${message}". Based on your ${profile.risk.toLowerCase()} risk profile and ${profile.investmentGoal.toLowerCase()} objectives, I can provide personalized guidance on:

🔍 **Available Wealth Management Services:**
- Portfolio optimization tailored to your ${profile.money} portfolio
- Risk assessment specific to ${profile.risk.toLowerCase()} investors
- Scenario planning for ${profile.investmentGoal.toLowerCase()} goals
- Market outlook and recommendations for your preferred ${profile.assetClasses.join(', ')} asset classes

📊 **Current Market Insights (Relevant to Your Profile):**
- VIX at 18.5 (${profile.risk === 'Conservative' ? 'moderate volatility may concern conservative investors' : profile.risk === 'Balanced' ? 'moderate volatility aligns with balanced approach' : 'moderate volatility creates opportunities for aggressive investors'})
- 10Y Treasury at 4.2% (${profile.assetClasses.includes('Bonds') ? 'favorable for your bond allocation' : 'consider fixed income addition'})
- S&P 500 P/E ratio: 21.3x (${profile.assetClasses.includes('Stocks') ? 'fair valuation for your equity positions' : 'monitor for potential equity entry'})

💼 **Personalized Next Steps:**
Given your ${profile.money} portfolio and ${profile.investmentGoal.toLowerCase()} goals, I recommend we focus on strategies that align with your ${profile.risk.toLowerCase()} risk tolerance.

Feel free to upload documents or ask specific questions about your investments!`;
  };

  const handleFileUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const files = event.target.files;
    if (!files) return;

    const newFiles: UploadedFile[] = Array.from(files).map(file => ({
      id: Date.now() + Math.random().toString(),
      name: file.name,
      type: file.type,
      size: formatFileSize(file.size),
      file
    }));

    setUploadedFiles(prev => [...prev, ...newFiles]);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const formatFileSize = (bytes: number): string => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };

  const removeFile = (fileId: string) => {
    setUploadedFiles(prev => prev.filter(f => f.id !== fileId));
  };

  const getFileIcon = (type: string) => {
    if (type.includes('pdf')) return '📄';
    if (type.includes('sheet') || type.includes('excel')) return '📊';
    if (type.includes('word') || type.includes('document')) return '📝';
    if (type.includes('image')) return '🖼️';
    return '📎';
  };

  const handleSave = () => {
    showSuccess('Conversation saved successfully');
    setShowSaveModal(false);
  };

  const handleSaveAndSend = () => {
    showSuccess('Conversation saved and sent to Wealth Manager');
    setShowSaveModal(false);
  };

  const formatTime = (date: Date): string => {
    return new Intl.DateTimeFormat('en-US', {
      hour: '2-digit',
      minute: '2-digit',
      hour12: true
    }).format(date);
  };

  return (
    <div className="min-h-screen bg-gray-50 p-6">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <div className="flex justify-between items-center">
            <div>
              <h1 className="text-3xl font-bold text-gray-900 mb-2">Simulator</h1>
              <p className="text-gray-600">Personalized investment recommendations and portfolio guidance for <strong>{currentProfile.name}</strong></p>
            </div>
            <div className="flex gap-3">
              <button
                onClick={() => setShowSaveModal(true)}
                className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors"
              >
                💾 Save Conversation
              </button>
              <button
                onClick={() => setShowSaveModal(true)}
                className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
              >
                📨 Save & Send to WM
              </button>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
          {/* Profile & Simulation Tools Sidebar */}
          <div className="lg:col-span-1 space-y-6">
            {/* Current Profile Display */}
            <div className="bg-white p-6 rounded-xl shadow-md border border-gray-100">
              <h2 className="text-lg font-semibold mb-4 text-blue-600">👤 Active Client Profile</h2>
              <div className="space-y-3">
                <div className="bg-blue-50 p-3 rounded-lg">
                  <div className="text-sm font-medium text-blue-800">{currentProfile.name}</div>
                  <div className="text-xs text-blue-600 mt-1">Portfolio: {currentProfile.money}</div>
                </div>
                <div className="space-y-2 text-sm">
                  <div className="flex justify-between">
                    <span className="text-gray-600">Risk Level:</span>
                    <span className={`font-medium ${
                      currentProfile.risk === 'Conservative' ? 'text-green-600' :
                      currentProfile.risk === 'Balanced' ? 'text-yellow-600' : 'text-red-600'
                    }`}>{currentProfile.risk}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600">Goal:</span>
                    <span className="font-medium text-gray-900">{currentProfile.investmentGoal}</span>
                  </div>
                  <div>
                    <span className="text-gray-600 text-xs">Asset Classes:</span>
                    <div className="mt-1 flex flex-wrap gap-1">
                      {currentProfile.assetClasses.map((asset, index) => (
                        <span key={index} className="text-xs bg-gray-100 px-2 py-1 rounded">
                          {asset}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Simulation Tools */}
            <div className="bg-white p-6 rounded-xl shadow-md border border-gray-100">
            <h2 className="text-xl font-semibold mb-4">💼 Wealth Manager Tools</h2>
            <div className="space-y-3">
              <button
                onClick={() => setCurrentMessage(`Provide personalized portfolio optimization recommendations for my ${currentProfile.name} profile`)}
                className="w-full p-3 text-left border border-gray-100 rounded-lg hover:bg-gray-50 transition-colors"
              >
                <div className="text-sm font-medium">📈 Portfolio Optimization</div>
                <div className="text-xs text-gray-500 mt-1">Optimize allocation for {currentProfile.risk.toLowerCase()} profile</div>
              </button>
              
              <button
                onClick={() => setCurrentMessage(`Perform comprehensive risk assessment for my ${currentProfile.money} portfolio`)}
                className="w-full p-3 text-left border border-gray-100 rounded-lg hover:bg-gray-50 transition-colors"
              >
                <div className="text-sm font-medium">⚠️ Risk Assessment</div>
                <div className="text-xs text-gray-500 mt-1">Analyze risks for {currentProfile.investmentGoal.toLowerCase()} goals</div>
              </button>
              
              <button
                onClick={() => setCurrentMessage(`Run stress test scenarios tailored to ${currentProfile.risk.toLowerCase()} risk tolerance`)}
                className="w-full p-3 text-left border border-gray-100 rounded-lg hover:bg-gray-50 transition-colors"
              >
                <div className="text-sm font-medium">🔄 Stress Testing</div>
                <div className="text-xs text-gray-500 mt-1">Test scenarios for {currentProfile.risk.toLowerCase()} investors</div>
              </button>
              
              <button
                onClick={() => setCurrentMessage(`Show retirement planning projections for ${currentProfile.money} portfolio`)}
                className="w-full p-3 text-left border border-gray-100 rounded-lg hover:bg-gray-50 transition-colors"
              >
                <div className="text-sm font-medium">🎯 Wealth Planning</div>
                <div className="text-xs text-gray-500 mt-1">Long-term projections for {currentProfile.investmentGoal.toLowerCase()}</div>
              </button>
            </div>

            <hr className="my-4" />

            <div>
              <h3 className="text-sm font-semibold mb-2">Market Indicators</h3>
              <div className="space-y-2 text-xs">
                <div className="flex justify-between">
                  <span>S&P 500:</span>
                  <span className="text-green-600">+1.2%</span>
                </div>
                <div className="flex justify-between">
                  <span>VIX:</span>
                  <span className="text-yellow-600">18.5</span>
                </div>
                <div className="flex justify-between">
                  <span>10Y Treasury:</span>
                  <span className="text-blue-600">4.2%</span>
                </div>
                <div className="flex justify-between">
                  <span>USD/EUR:</span>
                  <span className="text-gray-600">1.095</span>
                </div>
              </div>
            </div>
          </div>
        </div>

          {/* Chat Interface */}
          <div className="lg:col-span-3">
            <div className="bg-white rounded-xl shadow-md border border-gray-100 overflow-hidden">
            {/* Chat Header */}
            <div className="bg-gray-50 px-6 py-4 border-b">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full flex items-center justify-center text-white font-bold">
                  <img src="/icons/logo.svg" alt="Logo" className="w-23 h-23" />
                </div>
                <div>
                  <h3 className="font-semibold">ClarityOne</h3>
                  <p className="text-sm text-gray-600">
                    {isTyping ? 'Analyzing your profile...' : `Advising ${currentProfile.name} • Ready to help`}
                  </p>
                </div>
              </div>
            </div>

            {/* Messages Area */}
            <div className="h-96 overflow-y-auto p-6 space-y-4">
              {messages.map((message) => (
                <div
                  key={message.id}
                  className={`flex ${message.type === 'user' ? 'justify-end' : 'justify-start'}`}
                >
                  <div
                    className={`${
                      message.charts && message.charts.length > 0 
                        ? 'max-w-2xl lg:max-w-4xl' 
                        : 'max-w-xs lg:max-w-md'
                    } px-4 py-3 rounded-lg ${
                      message.type === 'user'
                        ? 'bg-blue-600 text-white'
                        : 'bg-gray-100 text-gray-900'
                    }`}
                  >
                    <div className="whitespace-pre-wrap text-sm">{message.content}</div>
                    
                    {/* Render charts if available */}
                    {message.charts && message.charts.length > 0 && (
                      <div className="mt-3 space-y-3">
                        {message.charts.map((chart, index) => (
                          <ChartRenderer key={index} chartData={chart} />
                        ))}
                      </div>
                    )}
                    
                    {message.attachments && message.attachments.length > 0 && (
                      <div className="mt-2 space-y-1">
                        {message.attachments.map((attachment) => (
                          <div
                            key={attachment.id}
                            className={`flex items-center gap-2 p-2 rounded text-xs ${
                              message.type === 'user' ? 'bg-blue-500' : 'bg-gray-200'
                            }`}
                          >
                            <span>{getFileIcon(attachment.type)}</span>
                            <span className="truncate">{attachment.name}</span>
                            <span>({attachment.size})</span>
                          </div>
                        ))}
                      </div>
                    )}
                    
                    <div
                      className={`text-xs mt-2 ${
                        message.type === 'user' ? 'text-blue-100' : 'text-gray-500'
                      }`}
                    >
                      {formatTime(message.timestamp)}
                    </div>
                  </div>
                </div>
              ))}

              {isTyping && (
                <div className="flex justify-start">
                  <div className="bg-gray-100 text-gray-900 px-4 py-3 rounded-lg">
                    <div className="flex items-center gap-2">
                      <div className="flex space-x-1">
                        <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce"></div>
                        <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '0.1s' }}></div>
                        <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '0.2s' }}></div>
                      </div>
                      <span className="text-sm text-gray-500">AI is thinking...</span>
                    </div>
                  </div>
                </div>
              )}

              <div ref={messagesEndRef} />
            </div>

            {/* File Upload Area */}
            {uploadedFiles.length > 0 && (
              <div className="px-6 py-3 border-t bg-gray-50">
                <div className="flex flex-wrap gap-2">
                  {uploadedFiles.map((file) => (
                    <div
                      key={file.id}
                      className="flex items-center gap-2 bg-white px-3 py-2 rounded-lg border text-sm"
                    >
                      <span>{getFileIcon(file.type)}</span>
                      <span
                        className="cursor-pointer hover:text-blue-600"
                        onClick={() => setShowFilePreview(file)}
                      >
                        {file.name}
                      </span>
                      <span className="text-gray-500">({file.size})</span>
                      <button
                        onClick={() => removeFile(file.id)}
                        className="text-red-500 hover:text-red-700 ml-1"
                      >
                        ×
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Input Area */}
            <div className="px-6 py-4 border-t bg-gray-50">
              <div className="flex items-end gap-3">
                <div className="flex-1">
                  <textarea
                    value={currentMessage}
                    onChange={(e) => setCurrentMessage(e.target.value)}
                    placeholder="Ask about portfolio analysis, risk assessment, or investment strategies..."
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg resize-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    rows={2}
                    onKeyPress={(e) => {
                      if (e.key === 'Enter' && !e.shiftKey) {
                        e.preventDefault();
                        handleSendMessage();
                      }
                    }}
                  />
                </div>
                
                <div className="flex gap-2">
                  <input
                    ref={fileInputRef}
                    type="file"
                    multiple
                    onChange={handleFileUpload}
                    className="hidden"
                    accept=".pdf,.doc,.docx,.xls,.xlsx,.csv,.txt,.jpg,.jpeg,.png"
                  />
                  <button
                    onClick={() => fileInputRef.current?.click()}
                    className="px-4 py-3 bg-gray-200 text-gray-700 rounded-lg hover:bg-gray-300 transition-colors"
                    title="Attach files"
                  >
                    📎
                  </button>
                  
                  <button
                    onClick={handleSendMessage}
                    disabled={!currentMessage.trim() && uploadedFiles.length === 0}
                    className="px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                  >
                    Send
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* File Preview Modal */}
      <Modal
        isOpen={!!showFilePreview}
        onClose={() => setShowFilePreview(null)}
        title={showFilePreview?.name}
        size="lg"
      >
        {showFilePreview && (
          <div className="space-y-4">
            <div className="flex items-center space-x-4 p-4 bg-gray-50 rounded-lg">
              <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center text-2xl">
                {getFileIcon(showFilePreview.type)}
              </div>
              <div>
                <h3 className="font-medium text-gray-900">{showFilePreview.name}</h3>
                <p className="text-sm text-gray-500">Size: {showFilePreview.size}</p>
              </div>
            </div>
            
            <div className="border-2 border-dashed border-gray-300 rounded-lg p-8 text-center">
              <div className="text-gray-500">
                <div className="text-4xl mb-2">👁️</div>
                <p>File preview would be displayed here</p>
                <p className="text-sm mt-2">
                  Preview functionality requires additional file rendering libraries
                </p>
              </div>
            </div>

            <div className="flex justify-end space-x-3">
              <button 
                onClick={() => setShowFilePreview(null)}
                className="px-4 py-2 text-gray-700 border border-gray-300 rounded-lg hover:bg-gray-50"
              >
                Close
              </button>
            </div>
          </div>
        )}
      </Modal>

      {/* Save Options Modal */}
      <Modal
        isOpen={showSaveModal}
        onClose={() => setShowSaveModal(false)}
        title="Save Conversation"
        size="md"
      >
        <div className="space-y-4">
          <p className="text-gray-600">
            Choose how you&apos;d like to save this conversation:
          </p>
          
          <div className="space-y-3">
            <button
              onClick={handleSave}
              className="w-full p-4 border border-gray-300 rounded-lg hover:bg-gray-50 text-left"
            >
              <div className="flex items-center gap-3">
                <div className="text-2xl">💾</div>
                <div>
                  <p className="font-medium">Save to My Documents</p>
                  <p className="text-sm text-gray-600">Save conversation for personal reference</p>
                </div>
              </div>
            </button>
            
            <button
              onClick={handleSaveAndSend}
              className="w-full p-4 border border-blue-300 bg-blue-50 rounded-lg hover:bg-blue-100 text-left"
            >
              <div className="flex items-center gap-3">
                <div className="text-2xl">📨</div>
                <div>
                  <p className="font-medium">Save & Send to Wealth Manager</p>
                  <p className="text-sm text-gray-600">Save and share with your advisor for review</p>
                </div>
              </div>
            </button>
          </div>
          
          <div className="flex justify-end space-x-3 mt-6">
            <button 
              onClick={() => setShowSaveModal(false)}
              className="px-4 py-2 text-gray-700 border border-gray-300 rounded-lg hover:bg-gray-50"
            >
              Cancel
            </button>
          </div>
        </div>
      </Modal>

      {/* Toast notifications */}
      {toasts.map(toast => (
        <Toast
          key={toast.id}
          message={toast.message}
          type={toast.type}
          duration={toast.duration}
          onClose={() => removeToast(toast.id)}
        />
      ))}
      </div>
    </div>
  );
}