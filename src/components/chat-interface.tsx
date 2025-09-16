import React, { useState, useRef, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Badge } from './ui/badge';
import { ScrollArea } from './ui/scroll-area';
import { Alert, AlertDescription } from './ui/alert';
import {
  MessageCircle,
  Send,
  Bot,
  User,
  Lightbulb,
  BarChart3,
  Target,
  Database,
  X,
  Minimize2,
  Maximize2,
  AlertCircle
} from 'lucide-react';
import { apiClient, UploadResponse } from '../services/api';

interface ChatMessage {
  id: string;
  type: 'user' | 'assistant';
  message: string;
  timestamp: Date;
  suggestions?: string[];
  actionType?: 'navigate' | 'analysis' | 'question';
  actionPayload?: any;
}

interface ChatInterfaceProps {
  onNavigate?: (stageId: string) => void;
  onRunAnalysis?: (analysisType: string, params?: any) => void;
  isMinimized?: boolean;
  onToggleMinimize?: () => void;
  onClose?: () => void;
  uploadResponse?: UploadResponse;
}

export function ChatInterface({
  onNavigate,
  onRunAnalysis,
  isMinimized = false,
  onToggleMinimize,
  onClose,
  uploadResponse
}: ChatInterfaceProps) {
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: '1',
      type: 'assistant',
      message: "Hi! I'm your AI data analysis assistant. I can help you navigate through your analysis, answer questions about your data, or run specific analyses. What would you like to explore?",
      timestamp: new Date(),
      suggestions: [
        "Show me the data quality issues",
        "What are the key patterns in my data?",
        "Jump to model exploration",
        "Analyze correlation between variables"
      ]
    }
  ]);
  const [inputValue, setInputValue] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const handleSendMessage = async (message: string = inputValue) => {
    if (!message.trim() || !uploadResponse) return;

    const userMessage: ChatMessage = {
      id: Date.now().toString(),
      type: 'user',
      message: message.trim(),
      timestamp: new Date()
    };

    setMessages(prev => [...prev, userMessage]);
    setInputValue('');
    setIsTyping(true);
    setError(null);

    // Create initial assistant message for streaming
    const assistantMessageId = (Date.now() + 1).toString();
    const initialAssistantMessage: ChatMessage = {
      id: assistantMessageId,
      type: 'assistant',
      message: '',
      timestamp: new Date()
    };

    setMessages(prev => [...prev, initialAssistantMessage]);

    try {
      // Use streaming API for real-time responses
      let fullAnswer = '';
      let suggestions: string[] = [];

      await new Promise<void>((resolve, reject) => {
        apiClient.askQuestionStream(
          uploadResponse.file_id,
          message.trim(),
          (chunk) => {
            // Handle streaming chunks - update UI in real-time
            if (chunk.content) {
              fullAnswer += chunk.content;

              // Update the assistant message with streaming content
              setMessages(prev => prev.map(msg =>
                msg.id === assistantMessageId
                  ? { ...msg, message: fullAnswer }
                  : msg
              ));
            }
          },
          (data) => {
            // Handle completion
            fullAnswer = data.full_answer || fullAnswer;

            // Generate suggestions based on response type
            if (data.intent === 'eda') {
              suggestions = ['Show correlation matrix', 'Go to statistical profiling', 'Analyze age segments'];
            } else if (data.intent === 'data_quality') {
              suggestions = ['View detailed quality report', 'Handle missing emails', 'Analyze outliers'];
            } else if (data.intent === 'ml_analysis') {
              suggestions = ['Train Random Forest', 'Compare all models', 'Feature importance'];
            } else {
              suggestions = ['Data quality check', 'Show key insights', 'Recommend models'];
            }

            // Final update with suggestions
            setMessages(prev => prev.map(msg =>
              msg.id === assistantMessageId
                ? { ...msg, message: fullAnswer, suggestions }
                : msg
            ));

            resolve();
          },
          (error) => {
            reject(error);
          }
        );
      });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to get response');

      // Update the assistant message with error
      setMessages(prev => prev.map(msg =>
        msg.id === assistantMessageId
          ? { ...msg, message: 'Sorry, I encountered an error while processing your question. Please try again.' }
          : msg
      ));
    } finally {
      setIsTyping(false);
    }
  };


  const handleSuggestionClick = (suggestion: string) => {
    handleSendMessage(suggestion);
  };

  const handleActionClick = (message: ChatMessage) => {
    if (message.actionType === 'navigate' && message.actionPayload && onNavigate) {
      onNavigate(message.actionPayload);
    } else if (message.actionType === 'analysis' && message.actionPayload && onRunAnalysis) {
      onRunAnalysis(message.actionPayload.type, message.actionPayload.params);
    }
  };

  if (isMinimized) {
    return (
      <div className="fixed bottom-4 right-4 z-50">
        <Button
          onClick={onToggleMinimize}
          className="bg-green-600 hover:bg-green-700 text-white rounded-full w-12 h-12 shadow-lg"
        >
          <MessageCircle className="w-5 h-5" />
        </Button>
      </div>
    );
  }

  return (
    <Card className="fixed bottom-4 right-4 w-96 h-[500px] z-50 shadow-2xl bg-white/95 backdrop-blur-sm border-green-200">
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between">
          <CardTitle className="flex items-center gap-2 text-green-800">
            <Bot className="w-5 h-5" />
            AI Assistant
          </CardTitle>
          <div className="flex items-center gap-1">
            {onToggleMinimize && (
              <Button variant="ghost" size="sm" onClick={onToggleMinimize}>
                <Minimize2 className="w-4 h-4" />
              </Button>
            )}
            {onClose && (
              <Button variant="ghost" size="sm" onClick={onClose}>
                <X className="w-4 h-4" />
              </Button>
            )}
          </div>
        </div>
        <Badge variant="secondary" className="bg-green-100 text-green-700 w-fit">
          Ready to help with your analysis
        </Badge>
      </CardHeader>

      <CardContent className="p-0 flex flex-col h-[380px]">
        {error && (
          <Alert className="m-4 border-red-200 bg-red-50">
            <AlertCircle className="w-4 h-4 text-red-600" />
            <AlertDescription className="text-red-800">
              {error}
            </AlertDescription>
          </Alert>
        )}

        <div className="flex-1 overflow-hidden">
          <ScrollArea className="h-full p-4">
            <div className="space-y-4 pr-2">
              {messages.map((message) => (
                <div key={message.id} className="space-y-2">
                  <div className={`flex ${message.type === 'user' ? 'justify-end' : 'justify-start'}`}>
                    <div className={`flex items-start gap-2 max-w-[85%] ${message.type === 'user' ? 'flex-row-reverse' : 'flex-row'
                      }`}>
                      <div className={`w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0 ${message.type === 'user'
                        ? 'bg-blue-100 text-blue-600'
                        : 'bg-green-100 text-green-600'
                        }`}>
                        {message.type === 'user' ? <User className="w-4 h-4" /> : <Bot className="w-4 h-4" />}
                      </div>
                      <div className={`p-3 rounded-lg ${message.type === 'user'
                        ? 'bg-blue-600 text-white'
                        : 'bg-gray-100 text-gray-800'
                        }`}>
                        <p className="text-sm whitespace-pre-wrap break-words">{message.message}</p>
                        {message.actionType && (
                          <Button
                            size="sm"
                            variant="outline"
                            className="mt-2 text-xs"
                            onClick={() => handleActionClick(message)}
                          >
                            {message.actionType === 'navigate' ? 'Go There' : 'Run Analysis'}
                          </Button>
                        )}
                      </div>
                    </div>
                  </div>

                  {message.suggestions && (
                    <div className="flex flex-wrap gap-1 ml-10">
                      {message.suggestions.map((suggestion, index) => (
                        <Button
                          key={index}
                          variant="outline"
                          size="sm"
                          className="text-xs h-6 px-2 border-green-200 text-green-700 hover:bg-green-50"
                          onClick={() => handleSuggestionClick(suggestion)}
                        >
                          {suggestion}
                        </Button>
                      ))}
                    </div>
                  )}
                </div>
              ))}

              {isTyping && (
                <div className="flex items-start gap-2">
                  <div className="w-8 h-8 rounded-full bg-green-100 text-green-600 flex items-center justify-center flex-shrink-0">
                    <Bot className="w-4 h-4" />
                  </div>
                  <div className="bg-gray-100 text-gray-800 p-3 rounded-lg">
                    <div className="flex items-center gap-1">
                      <div className="w-2 h-2 bg-green-600 rounded-full animate-bounce"></div>
                      <div className="w-2 h-2 bg-green-600 rounded-full animate-bounce" style={{ animationDelay: '0.1s' }}></div>
                      <div className="w-2 h-2 bg-green-600 rounded-full animate-bounce" style={{ animationDelay: '0.2s' }}></div>
                    </div>
                  </div>
                </div>
              )}
            </div>
            <div ref={messagesEndRef} />
          </ScrollArea>
        </div>

        <div className="p-4 border-t border-gray-200">
          <div className="flex gap-2">
            <Input
              value={inputValue}
              onChange={(e) => setInputValue(e.target.value)}
              placeholder="Ask me anything about your data..."
              onKeyPress={(e) => e.key === 'Enter' && handleSendMessage()}
              className="text-sm"
            />
            <Button
              onClick={() => handleSendMessage()}
              disabled={!inputValue.trim() || isTyping}
              className="bg-green-600 hover:bg-green-700 text-white px-3"
            >
              <Send className="w-4 h-4" />
            </Button>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}