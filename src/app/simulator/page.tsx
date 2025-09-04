'use client';

import { useState, useRef, useEffect } from 'react';
import Modal from '@/components/ui/Modal';
import Toast from '@/components/ui/Toast';
import { useToast } from '@/hooks/useToast';
import { useSpeechRecognition } from '@/hooks/useSpeechRecognition';
import { getSelectedProfile, generateProfileContext } from '@/utils/profileManagement';
import { generateFinancialAdvice, OpenRouterMessage } from '@/utils/openrouter';
import { extractPreferences, updateAccumulatedPreferences, generatePreferencesContext } from '@/utils/preferenceAccumulator';
import { generatePortfolioContext } from '@/utils/portfolioCustomization';
import { saveChatHistory, loadChatHistory, clearChatHistory, generateWelcomeMessage } from '@/utils/chatHistory';
import ChartRenderer, { parseAIResponseForCharts, ChartData } from '@/components/ChartRenderer';
import ReactMarkdown from 'react-markdown';
import remarkBreaks from 'remark-breaks';

interface ChatMessage {
  id: string;
  type: 'user' | 'ai';
  content: string;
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
  // Initialize messages with localStorage data or default welcome message
  const [messages, setMessages] = useState<ChatMessage[]>(() => {
    const savedHistory = loadChatHistory();
    if (savedHistory && savedHistory.length > 0) {
      return savedHistory;
    }
    // Return default welcome message if no saved history
    return [generateWelcomeMessage(getSelectedProfile())];
  });
  const [currentMessage, setCurrentMessage] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const [uploadedFiles, setUploadedFiles] = useState<UploadedFile[]>([]);
  const [showFilePreview, setShowFilePreview] = useState<UploadedFile | null>(null);
  const [showSaveModal, setShowSaveModal] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Speech recognition integration
  const {
    isSupported: isSpeechSupported,
    isListening,
    startListening,
    stopListening
  } = useSpeechRecognition({
    onTranscript: (transcript: string) => {
      // Append the transcript to the current message
      setCurrentMessage(prev => prev + transcript);
    },
    onError: (error: string) => {
      console.error('Speech recognition error:', error);
      // Show user-friendly error message
      if (error.includes('not-allowed')) {
        showSuccess('Microphone access denied. Please allow microphone permissions to use voice input.');
      } else if (error.includes('no-speech')) {
        showSuccess('No speech detected. Please try speaking again.');
      } else {
        showSuccess('Speech recognition failed. Please try again.');
      }
    },
    language: 'en-US',
    continuous: false, // Stop after each phrase for better UX
    interimResults: true
  });

  // Handle microphone button click
  const handleMicrophoneClick = () => {
    if (isListening) {
      stopListening();
    } else {
      startListening();
    }
  };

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
        content: `**Profile Updated**\nI've updated your client profile to: ${newProfile.name}\n\nNew Profile Details:
        - Portfolio Value: ${newProfile.money}
        - Risk Tolerance: ${newProfile.risk}
        - Preferred Asset Classes: ${newProfile.assetClasses.join(', ')}
        - Investment Goal: ${newProfile.investmentGoal}\n\nAll my future recommendations will be tailored to this profile. How can I assist you with your investment strategy?`
      };
      
      setMessages(prev => [...prev, profileChangeMessage]);
    };

    window.addEventListener('profileChanged', handleProfileChange);
    return () => window.removeEventListener('profileChanged', handleProfileChange);
  }, []);

  // Save chat history to localStorage whenever messages change
  useEffect(() => {
    saveChatHistory(messages);
  }, [messages]);

  const handleSendMessage = async () => {
    if (!currentMessage.trim() && uploadedFiles.length === 0) return;

    const messageToSend = currentMessage;
    const filesToProcess = [...uploadedFiles];

    const userMessage: ChatMessage = {
      id: Date.now().toString(),
      type: 'user',
      content: messageToSend,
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
        charts: parsedResponse.charts
      };

      setMessages(prev => [...prev, aiResponse]);
    } catch (error) {
      console.error('Error calling OpenRouter API:', error);
      
      // Display actual error to user instead of fallback response
      let errorMessage = 'Unable to connect to AI service. Please try again later.';
      if (error instanceof Error) {
        errorMessage = error.message;
      }
      
      const errorResponse: ChatMessage = {
        id: (Date.now() + 1).toString(),
        type: 'ai',
        content: `❌ Error: ${errorMessage}

        Please check your connection and try again. If the problem persists, contact support.`,
      };
      
      setMessages(prev => [...prev, errorResponse]);
    } finally {
      setIsTyping(false);
    }
  };

  const handleClearChat = () => {
    // Clear messages from both UI and localStorage
    const welcomeMessage = generateWelcomeMessage(currentProfile);
    setMessages([welcomeMessage]);
    clearChatHistory();
    showSuccess('Chat history cleared successfully');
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
    <div className="min-h-screen bg-gray-50 p-4 lg:p-6">
      <div className="h-12 lg:h-0" />
      <div className="max-w-7xl mx-auto">
        {/* Header - responsive layout and typography */}
        <div className="mb-6 lg:mb-8">
          <div className="flex flex-col lg:flex-row lg:justify-between lg:items-center gap-4">
            <div className="min-w-0 flex-1">
              <h1 className="text-2xl lg:text-3xl font-bold text-gray-900 mb-2">Simulator</h1>
              <p className="text-sm lg:text-base text-gray-600">Personalized investment recommendations and portfolio guidance for <strong>{currentProfile.name}</strong></p>
            </div>
            <div className="flex gap-3 flex-shrink-0">
              <button
                className="px-3 lg:px-4 py-2 bg-[#3A376C] text-white rounded-lg hover:bg-blue-700 transition-colors text-sm lg:text-base"
              >
                Save Chat to PDF
              </button>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-4 gap-4 lg:gap-6">
          {/* Profile & Simulation Tools Sidebar - mobile collapsible */}
          <div className="lg:col-span-1 space-y-4 lg:space-y-6">
            {/* Current Profile Display */}
            <div className="bg-white p-4 lg:p-6 rounded-xl shadow-md border border-gray-100">
              <h2 className="text-base lg:text-lg font-semibold mb-3 lg:mb-4 text-blue-600">👤 Active Client Profile</h2>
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
                    <span className="font-medium text-gray-900 text-right">{currentProfile.investmentGoal}</span>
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
            <div className="bg-white p-4 lg:p-6 rounded-xl shadow-md border border-gray-100">
            <h2 className="text-lg lg:text-xl font-semibold mb-4">Shortcuts</h2>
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

          {/* Chat Interface - responsive height and layout */}
          <div className="lg:col-span-3">
            <div className="bg-white rounded-xl shadow-md border border-gray-100 overflow-hidden">
            {/* Chat Header */}
            <div className="bg-gray-50 px-4 lg:px-6 py-4 border-b">
              <div className="flex items-center gap-3">
                <div className="w-8 lg:w-10 h-8 lg:h-10 rounded-full flex items-center justify-center text-white font-bold flex-shrink-0">
                  <img src="/icons/logo.svg" alt="Logo" className="w-6 lg:w-8 h-6 lg:h-8" />
                </div>
                <div className="min-w-0 flex-1">
                  <h3 className="font-semibold text-sm lg:text-base">ClarityOne</h3>
                  <p className="text-xs lg:text-sm text-gray-600">
                    {isTyping ? 'Analyzing profile...' : `Ready to help`}
                  </p>
                </div>
                {/* Clear Chat Button */}
                <button
                  onClick={handleClearChat}
                  className="flex items-center gap-2 px-3 py-2 text-xs lg:text-sm text-gray-600 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                  title="Clear chat history"
                  aria-label="Clear chat history"
                >
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                  </svg>
                  <span className="hidden sm:inline">Clear Chat</span>
                </button>
              </div>
            </div>

            {/* Messages Area - responsive height */}
            <div className="h-96 lg:h-[65vh] overflow-y-auto p-4 lg:p-6 space-y-4">
              {messages.map((message) => (
                <div key={message.id}>
                  {message.type === 'user' ? (
                    /* User message - keep as chat bubble (right-aligned) */
                    <div className="flex justify-end">
                      <div className="max-w-[85%] sm:max-w-xs lg:max-w-md px-3 lg:px-4 py-2 lg:py-3 rounded-lg bg-blue-600 text-white">
                        <div className="whitespace-pre-wrap text-xs lg:text-sm break-words">{message.content}</div>
                        
                        {message.attachments && message.attachments.length > 0 && (
                          <div className="mt-2 space-y-1">
                            {message.attachments.map((attachment) => (
                              <div
                                key={attachment.id}
                                className="flex items-center gap-2 p-2 rounded text-xs bg-blue-500"
                              >
                                <span>{getFileIcon(attachment.type)}</span>
                                <span className="truncate">{attachment.name}</span>
                                <span>({attachment.size})</span>
                              </div>
                            ))}
                          </div>
                        )}
                      </div>
                    </div>
                  ) : (
                    /* AI message - full width with padding, no chat bubble */
                    <div className="w-full">
                      <div className="px-4 lg:px-6 py-4 lg:py-6">
                          <div className="text-sm lg:text-base break-words text-gray-900 leading-relaxed
                                      [&>p]:m-0 [&>p+*]:mt-2 [&>h3]:mt-4 [&>h3]:mb-2">
                            <ReactMarkdown
                              remarkPlugins={[remarkBreaks]}
                            >
                              {message.content}
                            </ReactMarkdown>
                          </div>
                        </div>
                        
                        {/* Render charts if available */}
                        {message.charts && message.charts.length > 0 && (
                          <div className="mt-6 space-y-4">
                            {message.charts.map((chart, index) => (
                              <ChartRenderer key={index} chartData={chart} />
                            ))}
                          </div>
                        )}
                    </div>
                  )}
                </div>
              ))}

              {isTyping && (
                <div className="w-full">
                  <div className="px-4 lg:px-6 py-4 lg:py-6">
                    <div className="flex items-center gap-3">
                      <div className="flex space-x-1">
                        <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce"></div>
                        <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '0.1s' }}></div>
                        <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '0.2s' }}></div>
                      </div>
                      <span className="text-sm text-gray-500">ClarityOne is thinking...</span>
                    </div>
                  </div>
                </div>
              )}

              <div ref={messagesEndRef} />
            </div>

            {/* File Upload Area - responsive padding and layout */}
            {uploadedFiles.length > 0 && (
              <div className="px-4 lg:px-6 py-3 border-t bg-gray-50">
                <div className="flex flex-wrap gap-2">
                  {uploadedFiles.map((file) => (
                    <div
                      key={file.id}
                      className="flex items-center gap-2 bg-white px-2 lg:px-3 py-2 rounded-lg border text-xs lg:text-sm"
                    >
                      <span>{getFileIcon(file.type)}</span>
                      <span
                        className="cursor-pointer hover:text-blue-600 truncate max-w-[150px] lg:max-w-none"
                        onClick={() => setShowFilePreview(file)}
                      >
                        {file.name}
                      </span>
                      <span className="text-gray-500 hidden sm:inline">({file.size})</span>
                      <button
                        onClick={() => removeFile(file.id)}
                        className="text-red-500 hover:text-red-700 ml-1 flex-shrink-0"
                      >
                        ×
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Input Area - responsive layout and sizing */}
            <div className="px-4 lg:px-6 py-4 border-t bg-gray-50">
              <div className="flex items-end gap-2 lg:gap-3">
                <div className="flex-1">
                  <textarea
                    value={currentMessage}
                    onChange={(e) => setCurrentMessage(e.target.value)}
                    placeholder="Ask about portfolio analysis, risk assessment, or investment strategies..."
                    className="w-full px-3 lg:px-4 py-2 lg:py-3 border border-gray-300 rounded-lg resize-none focus:ring-2 focus:ring-blue-500 focus:border-transparent text-sm lg:text-base"
                    rows={2}
                    onKeyPress={(e) => {
                      if (e.key === 'Enter' && !e.shiftKey) {
                        e.preventDefault();
                        handleSendMessage();
                      }
                    }}
                  />
                </div>
                
                <div className="flex gap-2 flex-shrink-0">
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
                    className="px-3 lg:px-4 py-2 lg:py-3 bg-gray-200 text-gray-700 rounded-lg hover:bg-gray-300 transition-colors text-lg lg:text-xl"
                    title="Attach files"
                    aria-label="Attach files"
                  >
                    📎
                  </button>
                  
                  {/* Speech-to-text microphone button */}
                  {isSpeechSupported && (
                    <button
                      onClick={handleMicrophoneClick}
                      className={`px-3 lg:px-4 py-2 lg:py-3 rounded-lg transition-all duration-200 text-lg lg:text-xl ${
                        isListening
                          ? 'bg-red-500 text-white hover:bg-red-600 animate-pulse'
                          : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
                      }`}
                      title={isListening ? "Stop voice input" : "Start voice input"}
                      aria-label={isListening ? "Stop voice input" : "Start voice input"}
                      aria-pressed={isListening}
                    >
                      {isListening ? '⏹️' : '🎤'}
                    </button>
                  )}
                  
                  <button
                    onClick={handleSendMessage}
                    disabled={!currentMessage.trim() && uploadedFiles.length === 0}
                    className="px-4 lg:px-6 py-2 lg:py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors text-sm lg:text-base"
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