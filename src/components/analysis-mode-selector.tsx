import React from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './ui/card';
import { Button } from './ui/button';
import { Badge } from './ui/badge';
import {
  Route,
  MessageCircleQuestion,
  CheckCircle2,
  ArrowRight,
  Lightbulb,
  Target,
  Database
} from 'lucide-react';

interface AnalysisModeSelectorProps {
  uploadedFile: File;
  onSelectMode: (mode: 'guided' | 'freeflow') => void;
}

export function AnalysisModeSelector({ uploadedFile, onSelectMode }: AnalysisModeSelectorProps) {
  const formatFileSize = (bytes: number) => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-green-50 via-white to-green-50 flex items-center justify-center p-6">
      <div className="max-w-7xl w-full space-y-8">
        {/* Success Header */}
        <div className="text-center">
          <div className="flex justify-center mb-4">
            <div className="p-3 bg-green-100 rounded-full">
              <CheckCircle2 className="w-8 h-8 text-green-600" />
            </div>
          </div>
          <h1 className="text-3xl font-medium text-gray-900 mb-4">
            Dataset Successfully Uploaded!
          </h1>
          <div className="flex items-center justify-center gap-4 mb-6">
            <Badge variant="outline" className="border-green-300 text-green-700">
              <Database className="w-4 h-4 mr-2" />
              {uploadedFile.name}
            </Badge>
            <Badge variant="secondary">
              {formatFileSize(uploadedFile.size)}
            </Badge>
          </div>
          <p className="text-lg text-gray-600 max-w-2xl mx-auto">
            Choose how you'd like to analyze your data. You can follow our structured workflow or ask free-form questions.
          </p>
        </div>

        {/* Mode Selection Cards */}
        <div className="grid md:grid-cols-2 gap-8">
          {/* Guided Analysis */}
          <Card className="group hover:shadow-xl transition-all duration-300 cursor-pointer border-2 hover:border-green-300 bg-white/80 backdrop-blur-sm">
            <CardHeader className="pb-4">
              <div className="flex items-center gap-3 mb-3">
                <div className="p-2 bg-green-100 rounded-lg group-hover:bg-green-200 transition-colors">
                  <Route className="w-6 h-6 text-green-600" />
                </div>
                <div>
                  <CardTitle className="text-green-800">Guided Analysis</CardTitle>
                  <Badge className="bg-green-100 text-green-700 mt-1">Recommended</Badge>
                </div>
              </div>
              <CardDescription className="text-gray-600">
                Follow a structured 8-step workflow designed to prevent analysis paralysis and ensure comprehensive insights.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-3">
                <div className="flex items-center gap-3 text-sm text-gray-700">
                  <div className="w-5 h-5 rounded-full bg-green-100 text-green-600 flex items-center justify-center text-xs font-medium">1</div>
                  <span>Summary & Metadata Review</span>
                </div>
                <div className="flex items-center gap-3 text-sm text-gray-700">
                  <div className="w-5 h-5 rounded-full bg-green-100 text-green-600 flex items-center justify-center text-xs font-medium">2</div>
                  <span>Exploratory Data Analysis</span>
                </div>
                <div className="flex items-center gap-3 text-sm text-gray-700">
                  <div className="w-5 h-5 rounded-full bg-green-100 text-green-600 flex items-center justify-center text-xs font-medium">3</div>
                  <span>Statistical Profiling & Quality Assessment</span>
                </div>
                <div className="flex items-center gap-3 text-sm text-gray-700">
                  <div className="w-5 h-5 rounded-full bg-green-100 text-green-600 flex items-center justify-center text-xs font-medium">•••</div>
                  <span>+ 5 more comprehensive steps</span>
                </div>
              </div>

              <div className="pt-4 border-t border-gray-200">
                <div className="flex items-center gap-2 text-sm text-green-700 mb-3">
                  <Target className="w-4 h-4" />
                  <span className="font-medium">Perfect for:</span>
                </div>
                <ul className="text-sm text-gray-600 space-y-1">
                  <li>• First-time analysis of new datasets</li>
                  <li>• Comprehensive business insights</li>
                  <li>• Building ML/AI models</li>
                  <li>• Creating detailed reports for stakeholders</li>
                </ul>
              </div>

              <Button
                onClick={() => onSelectMode('guided')}
                className="w-full bg-green-600 hover:bg-green-700 text-white group-hover:shadow-lg transition-all"
              >
                Start Guided Analysis
                <ArrowRight className="w-4 h-4 ml-2" />
              </Button>
            </CardContent>
          </Card>

          {/* Free Flow Analysis */}
          <Card className="group hover:shadow-xl transition-all duration-300 cursor-pointer border-2 hover:border-blue-300 bg-white/80 backdrop-blur-sm">
            <CardHeader className="pb-4">
              <div className="flex items-center gap-3 mb-3">
                <div className="p-2 bg-blue-100 rounded-lg group-hover:bg-blue-200 transition-colors">
                  <MessageCircleQuestion className="w-6 h-6 text-blue-600" />
                </div>
                <div>
                  <CardTitle className="text-blue-800">Free Flow</CardTitle>
                  <Badge variant="outline" className="border-blue-300 text-blue-700 mt-1">Flexible</Badge>
                </div>
              </div>
              <CardDescription className="text-gray-600">
                Ask any questions about your data in natural language and get instant AI-powered insights and visualizations.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-3">
                <div className="bg-blue-50 p-3 rounded-lg border border-blue-200">
                  <div className="text-sm text-blue-800 font-medium mb-2">Example Questions:</div>
                  <div className="text-xs text-blue-700 space-y-1">
                    <div>"What are the key patterns in sales data?"</div>
                    <div>"Show me customer segments by behavior"</div>
                    <div>"Which variables predict high revenue?"</div>
                    <div>"Find outliers in the transaction data"</div>
                  </div>
                </div>
              </div>

              <div className="pt-4 border-t border-gray-200">
                <div className="flex items-center gap-2 text-sm text-blue-700 mb-3">
                  <Lightbulb className="w-4 h-4" />
                  <span className="font-medium">Perfect for:</span>
                </div>
                <ul className="text-sm text-gray-600 space-y-1">
                  <li>• Quick data exploration</li>
                  <li>• Specific hypothesis testing</li>
                  <li>• Iterative investigation</li>
                  <li>• Expert users who know what they want</li>
                </ul>
              </div>

              <Button
                onClick={() => onSelectMode('freeflow')}
                variant="outline"
                className="w-full border-blue-300 text-blue-700 hover:bg-blue-50 group-hover:shadow-lg transition-all"
              >
                Start Free Flow Analysis
                <ArrowRight className="w-4 h-4 ml-2" />
              </Button>
            </CardContent>
          </Card>
        </div>

        {/* Additional Info */}
        <div className="text-center text-sm text-gray-500">
          <p>You can switch between modes at any time during your analysis session.</p>
        </div>
      </div>
    </div>
  );
}