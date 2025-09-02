'use client';

import { useState, useRef, useEffect } from 'react';
import Modal from '@/components/ui/Modal';
import Toast from '@/components/ui/Toast';
import { useToast } from '@/hooks/useToast';
import { generatePortfolioContext } from '@/utils/portfolioCustomization';
import { generateFinancialAdvice, OpenRouterMessage } from '@/utils/openrouter';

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
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: '1',
      type: 'ai',
      content: 'Hello! I&apos;m your AI financial advisor assistant. I can help you analyze portfolios, run simulations, and provide investment insights. How can I assist you today?',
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
      // Get portfolio context
      const portfolioContext = generatePortfolioContext();
      
      // Build conversation history for context (last 5 messages)
      const conversationHistory: OpenRouterMessage[] = messages
        .slice(-5)
        .map(msg => ({
          role: msg.type === 'user' ? 'user' as const : 'assistant' as const,
          content: msg.content
        }));

      // Add file context if files were uploaded
      let userMessageWithFiles = messageToSend;
      if (filesToProcess.length > 0) {
        userMessageWithFiles = `${messageToSend}\n\n[User uploaded ${filesToProcess.length} file(s): ${filesToProcess.map(f => f.name).join(', ')}. Please analyze and provide insights based on these documents in the context of their portfolio.]`;
      }

      // Call OpenRouter API
      const aiResponseContent = await generateFinancialAdvice(
        userMessageWithFiles,
        portfolioContext,
        conversationHistory
      );

      const aiResponse: ChatMessage = {
        id: (Date.now() + 1).toString(),
        type: 'ai',
        content: aiResponseContent,
        timestamp: new Date()
      };

      setMessages(prev => [...prev, aiResponse]);
    } catch (error) {
      console.error('Error calling OpenRouter API:', error);
      
      // Fallback to mock response on API error
      const aiResponse: ChatMessage = {
        id: (Date.now() + 1).toString(),
        type: 'ai',
        content: `I apologize, but I'm experiencing technical difficulties connecting to my AI service. Here's a fallback response based on your query:\n\n${generateAIResponse(messageToSend, filesToProcess)}\n\n*Note: This is a simulated response. Please try again for AI-powered insights.*`,
        timestamp: new Date()
      };
      setMessages(prev => [...prev, aiResponse]);
    } finally {
      setIsTyping(false);
    }
  };

  const generateAIResponse = (message: string, files: UploadedFile[]): string => {
    // Get portfolio customization context
    const portfolioContext = generatePortfolioContext();
    
    if (files.length > 0) {
      return `Thank you for uploading ${files.length} file(s). I've analyzed the documents based on your profile:

${portfolioContext}

📊 **Portfolio Analysis:**
- Current allocation shows 60% equity, 30% bonds, 10% alternatives
- Risk score: Moderate (6/10)
- Performance: +12.3% YTD vs benchmark +10.8%

💡 **Key Insights:**
- Consider rebalancing international exposure (currently 15%, recommended 25-30%)
- ESG holdings at 20% - aligned with target
- Cash position at 3% is optimal for current market conditions

🎯 **Recommendations:**
1. Increase emerging markets allocation by 5%
2. Reduce domestic large-cap exposure by 3%
3. Monitor interest rate sensitivity in bond portfolio

Would you like me to run a specific simulation scenario based on this analysis?`;
    }

    const lowerMessage = message.toLowerCase();
    if (lowerMessage.includes('portfolio') || lowerMessage.includes('allocation')) {
      return `${portfolioContext}

Based on your profile and current portfolio configuration, I recommend the following allocation strategy:

🎯 **Optimal Allocation:**
- Equities: 65% (Currently 60%)
- Fixed Income: 25% (Currently 30%)
- Alternatives: 10% (Currently 10%)

📈 **Expected Performance:**
- Annual Return: 8.5% - 11.2%
- Volatility: 12-15%
- Sharpe Ratio: 0.75

Would you like me to run a stress test or scenario analysis?`;
    }

    if (lowerMessage.includes('risk') || lowerMessage.includes('assessment')) {
      return `${portfolioContext}

📊 **Risk Assessment Results:**

🔴 **High Risk Factors:**
- Market concentration in tech sector (25%)
- Currency exposure (15% international without hedging)

🟡 **Medium Risk Factors:**
- Interest rate sensitivity in bond portfolio
- Liquidity constraints in alternative investments

🟢 **Low Risk Factors:**
- Diversification across asset classes
- Strong credit quality in fixed income

**Risk Score: 6.2/10** (Moderate)

Recommendations: Consider diversification adjustments and hedging strategies.`;
    }

    if (lowerMessage.includes('simulation') || lowerMessage.includes('scenario')) {
      return `${portfolioContext}

🎯 **Scenario Simulation Results:**

**Bull Market Scenario (+20% equities):**
- Portfolio Return: +16.8%
- Max Drawdown: -8.2%

**Bear Market Scenario (-30% equities):**
- Portfolio Return: -12.4%
- Max Drawdown: -18.7%

**Recession Scenario:**
- Portfolio Return: -8.9%
- Defensive assets provide 15% downside protection

Would you like me to test additional scenarios or adjust parameters?`;
    }

    return `${portfolioContext}

I understand you're asking about "${message}". Based on current market conditions and your portfolio profile, I can help you with:

🔍 **Available Analysis:**
- Portfolio optimization and rebalancing
- Risk assessment and stress testing
- Scenario planning and simulations
- Market outlook and recommendations

📊 **Current Market Insights:**
- VIX at 18.5 (moderate volatility)
- 10Y Treasury at 4.2%
- S&P 500 P/E ratio: 21.3x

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
              <h1 className="text-3xl font-bold text-gray-900 mb-2">AI Financial Advisor</h1>
              <p className="text-gray-600">Get intelligent portfolio insights and investment guidance</p>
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
          {/* Simulation Tools Sidebar */}
          <div className="lg:col-span-1">
            <div className="bg-white p-6 rounded-xl shadow-md border border-gray-100">
            <h2 className="text-xl font-semibold mb-4">Quick Simulations</h2>
            <div className="space-y-3">
              <button
                onClick={() => setCurrentMessage('Run a portfolio optimization scenario')}
                className="w-full p-3 text-left border border-gray-100 rounded-lg hover:bg-gray-50 transition-colors"
              >
                <div className="text-sm font-medium">📈 Portfolio Optimization</div>
                <div className="text-xs text-gray-500 mt-1">Optimize asset allocation</div>
              </button>
              
              <button
                onClick={() => setCurrentMessage('Perform a comprehensive risk assessment')}
                className="w-full p-3 text-left border border-gray-100 rounded-lg hover:bg-gray-50 transition-colors"
              >
                <div className="text-sm font-medium">⚠️ Risk Assessment</div>
                <div className="text-xs text-gray-500 mt-1">Analyze portfolio risks</div>
              </button>
              
              <button
                onClick={() => setCurrentMessage('Run market stress test scenarios')}
                className="w-full p-3 text-left border border-gray-100 rounded-lg hover:bg-gray-50 transition-colors"
              >
                <div className="text-sm font-medium">🔄 Stress Testing</div>
                <div className="text-xs text-gray-500 mt-1">Test market scenarios</div>
              </button>
              
              <button
                onClick={() => setCurrentMessage('Show retirement planning projections')}
                className="w-full p-3 text-left border border-gray-100 rounded-lg hover:bg-gray-50 transition-colors"
              >
                <div className="text-sm font-medium">🎯 Retirement Planning</div>
                <div className="text-xs text-gray-500 mt-1">Long-term projections</div>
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
                <div className="w-10 h-10 bg-blue-600 rounded-full flex items-center justify-center text-white font-bold">
                  AI
                </div>
                <div>
                  <h3 className="font-semibold">Financial Advisor AI</h3>
                  <p className="text-sm text-gray-600">
                    {isTyping ? 'Typing...' : 'Online • Ready to help'}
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
                    className={`max-w-xs lg:max-w-md px-4 py-3 rounded-lg ${
                      message.type === 'user'
                        ? 'bg-blue-600 text-white'
                        : 'bg-gray-100 text-gray-900'
                    }`}
                  >
                    <div className="whitespace-pre-wrap text-sm">{message.content}</div>
                    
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