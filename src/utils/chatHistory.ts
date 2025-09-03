// Chat History Management for ClarityOne Simulator
// Handles persistence of chat messages using localStorage

import { ChartData } from '@/components/ChartRenderer';

export interface ChatMessage {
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

const CHAT_HISTORY_KEY = 'clarityone_chat_history';

/**
 * Save chat messages to localStorage
 */
export function saveChatHistory(messages: ChatMessage[]): void {
  if (typeof window === 'undefined') {
    return; // Server-side rendering
  }

  try {
    localStorage.setItem(CHAT_HISTORY_KEY, JSON.stringify(messages));
  } catch (error) {
    console.error('Error saving chat history:', error);
  }
}

/**
 * Load chat messages from localStorage
 */
export function loadChatHistory(): ChatMessage[] | null {
  if (typeof window === 'undefined') {
    return null; // Server-side rendering
  }

  try {
    const stored = localStorage.getItem(CHAT_HISTORY_KEY);
    if (stored) {
      return JSON.parse(stored);
    }
  } catch (error) {
    console.error('Error loading chat history:', error);
  }
  
  return null;
}

/**
 * Clear chat history from localStorage
 */
export function clearChatHistory(): void {
  if (typeof window === 'undefined') {
    return; // Server-side rendering
  }

  try {
    localStorage.removeItem(CHAT_HISTORY_KEY);
  } catch (error) {
    console.error('Error clearing chat history:', error);
  }
}

interface Profile {
  name: string;
  money: string;
  risk: string;
  investmentGoal: string;
}

/**
 * Generate the default welcome message based on current profile
 */
export function generateWelcomeMessage(profile: Profile): ChatMessage {
  return {
    id: '1',
    type: 'ai',
    content: `Hello! I'm ClarityOne, your AI financial advisor. I provide tailored investment recommendations, portfolio analysis, and comprehensive financial guidance based on the profile you selected.\n\nCurrent Profile: ${profile.name} 
    - Portfolio Value: ${profile.money}
    - Risk Tolerance: ${profile.risk}
    - Investment Goal: ${profile.investmentGoal}\n\nHow can I assist you with your investment strategy today?`
  };
}