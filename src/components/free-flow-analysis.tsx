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
  Database,
  BarChart3,
  TrendingUp,
  Lightbulb,
  Download,
  RefreshCw,
  FileText,
  ArrowLeft,
  AlertCircle
} from 'lucide-react';
import { apiClient, UploadResponse } from '../services/api';

interface Question {
  id: string;
  question: string;
  timestamp: Date;
  answer: string;
  insights: string[];
  visualizations?: string[];
}

interface FreeFlowAnalysisProps {
  uploadedFile: File;
  uploadResponse: UploadResponse;
  onBack: () => void;
}

const sampleQuestions = [
  "What are the key patterns in this dataset?",
  "Show me the correlation between variables",
  "Identify any outliers or anomalies",
  "What variables are most important for prediction?",
  "Analyze customer segments in the data",
  "Show seasonal trends if any",
  "What's the data quality score?",
  "Recommend machine learning approaches",
  "How can I improve the accuracy of my predictive models?",
  "What are the most significant factors affecting customer behavior?",
  "Can you help me understand the relationship between different variables?",
  "What insights can you provide about data distribution and statistics?"
];

export function FreeFlowAnalysis({ uploadedFile, uploadResponse, onBack }: FreeFlowAnalysisProps) {
  const [questions, setQuestions] = useState<Question[]>([]);
  const [inputValue, setInputValue] = useState('');
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [questions]);

  const askBackendQuestion = async (question: string, onStreamUpdate?: (partialAnswer: string) => void): Promise<{ answer: string; insights: string[]; visualizations: string[] }> => {
    try {
      setError(null);

      // Use streaming API for real-time responses
      return new Promise((resolve, reject) => {
        let fullAnswer = '';
        let insights: string[] = [];
        let visualizations: string[] = [];

        apiClient.askQuestionStream(
          uploadResponse.file_id,
          question,
          (chunk) => {
            // Handle streaming chunks
            if (chunk.content) {
              fullAnswer += chunk.content;
              // Call the streaming update callback to show real-time updates
              if (onStreamUpdate) {
                onStreamUpdate(fullAnswer);
              }
            }
          },
          (data) => {
            // Handle completion
            fullAnswer = data.full_answer || fullAnswer;

            // Extract insights and visualizations from the response
            if (data.eda_data) {
              insights.push('EDA analysis completed');
              visualizations.push('Exploratory data analysis charts');
            }
            if (data.ml_data) {
              insights.push('ML analysis completed');
              visualizations.push('Machine learning model results');
            }
            if (data.cardinality_data) {
              insights.push('Cardinality analysis completed');
            }

            resolve({ answer: fullAnswer, insights, visualizations });
          },
          (error) => {
            reject(error);
          }
        );
      });
    } catch (err) {
      throw err;
    }
  };

  const handleSendQuestion = async (question: string = inputValue) => {
    if (!question.trim()) return;

    setIsAnalyzing(true);
    setInputValue('');
    setError(null);

    // Add user question
    const newQuestion: Question = {
      id: Date.now().toString(),
      question: question.trim(),
      timestamp: new Date(),
      answer: '',
      insights: []
    };

    setQuestions(prev => [...prev, newQuestion]);

    try {
      const { answer, insights, visualizations } = await askBackendQuestion(
        question,
        (partialAnswer) => {
          // Update the question with streaming content
          setQuestions(prev => prev.map(q =>
            q.id === newQuestion.id
              ? { ...q, answer: partialAnswer }
              : q
          ));
        }
      );

      // Final update with complete answer and insights
      setQuestions(prev => prev.map(q =>
        q.id === newQuestion.id
          ? { ...q, answer, insights, visualizations }
          : q
      ));
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to get response');
      setQuestions(prev => prev.map(q =>
        q.id === newQuestion.id
          ? { ...q, answer: 'Sorry, I encountered an error while processing your question. Please try again.', insights: [] }
          : q
      ));
    } finally {
      setIsAnalyzing(false);
    }
  };

  const formatFileSize = (bytes: number) => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };

  return (
    <div className="h-screen bg-gradient-to-br from-green-50 via-white to-green-50 flex flex-col">
      {/* Header */}
      <div className="bg-white/80 backdrop-blur-sm border-b border-green-200 p-6">
        <div className="w-full flex items-center justify-between">
          <div className="flex items-center gap-4">
            <Button variant="outline" onClick={onBack} className="border-green-300 text-green-700 hover:bg-green-50">
              <ArrowLeft className="w-4 h-4 mr-2" />
              Back to Mode Selection
            </Button>
            <div className="h-6 border-l border-gray-300" />
            <div className="flex items-center gap-3">
              <div className="p-2 bg-blue-100 rounded-lg">
                <MessageCircle className="w-5 h-5 text-blue-600" />
              </div>
              <div>
                <h1 className="font-medium text-gray-900">Free Flow Analysis</h1>
                <p className="text-sm text-gray-600">Ask any questions about your data</p>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-4">
            <Badge variant="outline" className="border-green-300 text-green-700">
              <Database className="w-4 h-4 mr-2" />
              {uploadedFile.name}
            </Badge>
            <Badge variant="secondary">
              {formatFileSize(uploadedFile.size)}
            </Badge>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="flex-1 flex w-full">
        {/* Sample Questions Sidebar - Left Side */}
        <div className="w-80 p-6 pr-0">
          <Card className="bg-white/90 backdrop-blur-sm border-green-200 shadow-sm">
            <CardHeader className="pb-3">
              <CardTitle className="text-green-800 text-lg font-bold text-center">Sample Questions</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              {sampleQuestions.map((question: string, index: number) => (
                <Button
                  key={index}
                  variant="outline"
                  className="w-full text-left h-auto p-4 border-gray-200 hover:border-green-300 hover:bg-green-50 transition-all duration-200 shadow-sm hover:shadow-md whitespace-normal"
                  onClick={() => handleSendQuestion(question)}
                  disabled={isAnalyzing}
                >
                  <div className="text-sm text-gray-700 font-medium leading-relaxed break-words overflow-wrap-anywhere word-break-break-word">
                    {question}
                  </div>
                </Button>
              ))}
            </CardContent>
          </Card>
        </div>

        {/* Chat Area */}
        <div className="flex-1 flex flex-col p-6">
          <Card className="flex-1 bg-white/90 backdrop-blur-sm border-green-200 shadow-sm flex flex-col">
            <CardHeader className="pb-4">
              <CardTitle className="flex items-center gap-2 text-green-800 text-lg font-semibold">
                <Bot className="w-5 h-5" />
                AI Analysis Assistant
              </CardTitle>
            </CardHeader>

            <CardContent className="flex-1 flex flex-col p-0">
              {/* Error Display */}
              {error && (
                <Alert className="m-6 border-red-200 bg-red-50">
                  <AlertCircle className="w-4 h-4 text-red-600" />
                  <AlertDescription className="text-red-800">
                    {error}
                  </AlertDescription>
                </Alert>
              )}

              {/* Messages */}
              <ScrollArea className="flex-1 p-6">
                <div className="space-y-6">
                  {questions.length === 0 && (
                    <div className="text-center py-12">
                      <div className="p-6 bg-gradient-to-br from-blue-50 to-green-50 rounded-lg border border-blue-200 max-w-lg mx-auto shadow-sm">
                        <Bot className="w-10 h-10 text-blue-600 mx-auto mb-4" />
                        <h3 className="font-semibold text-blue-800 mb-3 text-lg">Ready to analyze your data!</h3>
                        <p className="text-sm text-blue-700 leading-relaxed">
                          Ask me anything about your dataset. I can help with patterns, correlations, predictions, and more.
                        </p>
                      </div>
                    </div>
                  )}

                  {questions.map((q) => (
                    <div key={q.id} className="space-y-4">
                      {/* User Question */}
                      <div className="flex justify-end">
                        <div className="flex items-start gap-3 max-w-[80%]">
                          <div className="bg-blue-600 text-white p-4 rounded-lg shadow-sm">
                            <p className="text-sm font-medium leading-relaxed break-words overflow-wrap-anywhere word-break-break-word">{q.question}</p>
                          </div>
                          <div className="w-8 h-8 rounded-full bg-blue-100 flex items-center justify-center flex-shrink-0">
                            <User className="w-4 h-4 text-blue-600" />
                          </div>
                        </div>
                      </div>

                      {/* AI Answer */}
                      <div className="flex items-start gap-3">
                        <div className="w-8 h-8 rounded-full bg-green-100 flex items-center justify-center flex-shrink-0">
                          <Bot className="w-4 h-4 text-green-600" />
                        </div>
                        <div className="flex-1 max-w-[80%]">
                          {q.answer ? (
                            <div className="space-y-3">
                              <div className="bg-white p-5 rounded-lg border border-gray-200 shadow-sm">
                                <div className="prose prose-sm max-w-none">
                                  <div className="text-gray-800 leading-relaxed font-sans">
                                    {q.answer.split('\n').map((line, index) => {
                                      // Handle bold text formatting
                                      if (line.includes('**') && line.includes('**')) {
                                        const parts = line.split('**');
                                        return (
                                          <div key={index} className="mb-2">
                                            {parts.map((part, partIndex) =>
                                              partIndex % 2 === 1 ? (
                                                <strong key={partIndex} className="font-semibold text-gray-900">{part}</strong>
                                              ) : (
                                                <span key={partIndex}>{part}</span>
                                              )
                                            )}
                                          </div>
                                        );
                                      }
                                      // Handle numbered lists
                                      if (line.match(/^\d+\./)) {
                                        return (
                                          <div key={index} className="mb-2 ml-4">
                                            <span className="font-medium text-gray-900">{line}</span>
                                          </div>
                                        );
                                      }
                                      // Handle regular lines
                                      return (
                                        <div key={index} className="mb-2">
                                          {line}
                                        </div>
                                      );
                                    })}
                                  </div>
                                </div>
                              </div>

                              {q.insights && q.insights.length > 0 && (
                                <div className="bg-green-50 p-5 rounded-lg border border-green-200 shadow-sm">
                                  <div className="flex items-center gap-2 mb-3">
                                    <Lightbulb className="w-5 h-5 text-green-600" />
                                    <span className="font-semibold text-green-800 text-base">Key Insights</span>
                                  </div>
                                  <ul className="space-y-2">
                                    {q.insights.map((insight, index) => (
                                      <li key={index} className="text-sm text-green-700 flex items-start gap-3 leading-relaxed">
                                        <span className="w-2 h-2 bg-green-500 rounded-full mt-2 flex-shrink-0" />
                                        <span className="font-medium">{insight}</span>
                                      </li>
                                    ))}
                                  </ul>
                                </div>
                              )}

                              {q.visualizations && q.visualizations.length > 0 && (
                                <div className="bg-blue-50 p-5 rounded-lg border border-blue-200 shadow-sm">
                                  <div className="flex items-center gap-2 mb-3">
                                    <BarChart3 className="w-5 h-5 text-blue-600" />
                                    <span className="font-semibold text-blue-800 text-base">Available Visualizations</span>
                                  </div>
                                  <div className="flex flex-wrap gap-2">
                                    {q.visualizations.map((viz, index) => (
                                      <Badge key={index} variant="outline" className="border-blue-300 text-blue-700 text-sm px-3 py-1 font-medium">
                                        {viz}
                                      </Badge>
                                    ))}
                                  </div>
                                </div>
                              )}
                            </div>
                          ) : (
                            <div className="bg-white p-5 rounded-lg border border-gray-200 shadow-sm">
                              <div className="flex items-center gap-3">
                                <div className="w-5 h-5 border-2 border-green-600 border-t-transparent rounded-full animate-spin" />
                                <span className="text-sm text-gray-700 font-medium">Analyzing your question...</span>
                              </div>
                            </div>
                          )}
                        </div>
                      </div>
                    </div>
                  ))}

                  {isAnalyzing && questions.length > 0 && (
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 rounded-full bg-green-100 flex items-center justify-center">
                        <Bot className="w-4 h-4 text-green-600" />
                      </div>
                      <div className="bg-gray-50 p-4 rounded-lg border">
                        <div className="flex items-center gap-2">
                          <div className="w-4 h-4 border-2 border-green-600 border-t-transparent rounded-full animate-spin" />
                          <span className="text-sm text-gray-600">Analyzing your question...</span>
                        </div>
                      </div>
                    </div>
                  )}

                  <div ref={messagesEndRef} />
                </div>
              </ScrollArea>

              {/* Input Area */}
              <div className="p-6 border-t border-gray-200">
                <div className="flex gap-3">
                  <Input
                    value={inputValue}
                    onChange={(e) => setInputValue(e.target.value)}
                    placeholder="Ask any question about your data..."
                    onKeyPress={(e) => e.key === 'Enter' && handleSendQuestion()}
                    className="flex-1"
                    disabled={isAnalyzing}
                  />
                  <Button
                    onClick={() => handleSendQuestion()}
                    disabled={!inputValue.trim() || isAnalyzing}
                    className="bg-green-600 hover:bg-green-700 text-white"
                  >
                    <Send className="w-4 h-4" />
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}