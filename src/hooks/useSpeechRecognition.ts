'use client';

import { useState, useEffect, useRef, useCallback } from 'react';

// Type definitions for Web Speech API (since they might not be fully available in all TypeScript versions)
interface SpeechRecognitionEvent extends Event {
  results: SpeechRecognitionResultList;
  resultIndex: number;
}

interface SpeechRecognitionErrorEvent extends Event {
  error: string;
  message?: string;
}

interface SpeechRecognition extends EventTarget {
  continuous: boolean;
  interimResults: boolean;
  lang: string;
  start(): void;
  stop(): void;
  abort(): void;
  onstart: ((this: SpeechRecognition, ev: Event) => void) | null;
  onresult: ((this: SpeechRecognition, ev: SpeechRecognitionEvent) => void) | null;
  onerror: ((this: SpeechRecognition, ev: SpeechRecognitionErrorEvent) => void) | null;
  onend: ((this: SpeechRecognition, ev: Event) => void) | null;
}

declare global {
  interface Window {
    SpeechRecognition: new () => SpeechRecognition;
    webkitSpeechRecognition: new () => SpeechRecognition;
  }
}

export interface UseSpeechRecognitionOptions {
  onTranscript: (transcript: string) => void;
  onError?: (error: string) => void;
  language?: string;
  continuous?: boolean;
  interimResults?: boolean;
}

export interface UseSpeechRecognitionReturn {
  isSupported: boolean;
  isListening: boolean;
  transcript: string;
  interimTranscript: string;
  startListening: () => void;
  stopListening: () => void;
  resetTranscript: () => void;
  error: string | null;
}

/**
 * Custom hook for Web Speech API integration
 * Provides speech-to-text functionality with proper error handling and browser compatibility
 */
export function useSpeechRecognition(options: UseSpeechRecognitionOptions): UseSpeechRecognitionReturn {
  const {
    onTranscript,
    onError,
    language = 'en-US',
    continuous = false,
    interimResults = true
  } = options;

  // State management
  const [isSupported, setIsSupported] = useState(false);
  const [isListening, setIsListening] = useState(false);
  const [transcript, setTranscript] = useState('');
  const [interimTranscript, setInterimTranscript] = useState('');
  const [error, setError] = useState<string | null>(null);

  // Ref to store the speech recognition instance
  const recognitionRef = useRef<SpeechRecognition | null>(null);
  const hasStarted = useRef(false);

  // Check browser support on mount
  useEffect(() => {
    const speechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (speechRecognition) {
      setIsSupported(true);
      recognitionRef.current = new speechRecognition();
    } else {
      setIsSupported(false);
      console.warn('Speech recognition not supported in this browser');
    }
  }, []);

  // Configure speech recognition when supported
  useEffect(() => {
    if (!isSupported || !recognitionRef.current) return;

    const recognition = recognitionRef.current;
    
    // Configure recognition settings
    recognition.continuous = continuous;
    recognition.interimResults = interimResults;
    recognition.lang = language;

    // Handle speech recognition results
    recognition.onresult = (event: SpeechRecognitionEvent) => {
      let finalTranscript = '';
      let currentInterimTranscript = '';

      // Process all results
      for (let i = event.resultIndex; i < event.results.length; i++) {
        const result = event.results[i];
        if (result.isFinal) {
          finalTranscript += result[0].transcript;
        } else {
          currentInterimTranscript += result[0].transcript;
        }
      }

      // Update transcripts
      if (finalTranscript) {
        setTranscript(prev => prev + finalTranscript);
        onTranscript(finalTranscript);
        setInterimTranscript(''); // Clear interim when we have final result
      } else {
        setInterimTranscript(currentInterimTranscript);
      }
    };

    // Handle recognition start
    recognition.onstart = () => {
      setIsListening(true);
      setError(null);
      hasStarted.current = true;
    };

    // Handle recognition end
    recognition.onend = () => {
      setIsListening(false);
      setInterimTranscript('');
      hasStarted.current = false;
    };

    // Handle errors
    recognition.onerror = (event: SpeechRecognitionErrorEvent) => {
      const errorMessage = `Speech recognition error: ${event.error}${event.message ? ` - ${event.message}` : ''}`;
      setError(errorMessage);
      setIsListening(false);
      setInterimTranscript('');
      hasStarted.current = false;
      
      if (onError) {
        onError(errorMessage);
      }
    };

    // Cleanup function
    return () => {
      if (hasStarted.current) {
        recognition.abort();
      }
    };
  }, [isSupported, onTranscript, onError, language, continuous, interimResults]);

  // Start listening function
  const startListening = useCallback(() => {
    if (!isSupported || !recognitionRef.current || isListening) return;

    try {
      setError(null);
      setInterimTranscript('');
      recognitionRef.current.start();
    } catch (err) {
      const errorMessage = `Failed to start speech recognition: ${err instanceof Error ? err.message : 'Unknown error'}`;
      setError(errorMessage);
      if (onError) {
        onError(errorMessage);
      }
    }
  }, [isSupported, isListening, onError]);

  // Stop listening function
  const stopListening = useCallback(() => {
    if (!recognitionRef.current || !isListening) return;

    try {
      recognitionRef.current.stop();
    } catch (err) {
      console.warn('Error stopping speech recognition:', err);
    }
  }, [isListening]);

  // Reset transcript function
  const resetTranscript = useCallback(() => {
    setTranscript('');
    setInterimTranscript('');
    setError(null);
  }, []);

  return {
    isSupported,
    isListening,
    transcript,
    interimTranscript,
    startListening,
    stopListening,
    resetTranscript,
    error
  };
}