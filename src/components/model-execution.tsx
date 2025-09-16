import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './ui/card';
import { Button } from './ui/button';
import { Badge } from './ui/badge';
import { Progress } from './ui/progress';
import { Tabs, TabsContent, TabsList, TabsTrigger } from './ui/tabs';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from './ui/table';
import {
  Play,
  Activity,
  TrendingUp,
  CheckCircle2,
  ArrowRight,
  BarChart3,
  Target,
  Clock,
  Zap,
  AlertTriangle,
  Loader2
} from 'lucide-react';
import { apiClient, UploadResponse, FilePreview } from '../services/api';

interface ModelExecutionProps {
  onComplete: () => void;
  uploadResponse?: UploadResponse;
}

export function ModelExecution({ onComplete, uploadResponse }: ModelExecutionProps) {
  const [isTraining, setIsTraining] = useState(false);
  const [isComplete, setIsComplete] = useState(false);
  const [trainingProgress, setTrainingProgress] = useState(0);
  const [selectedModel, setSelectedModel] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [filePreview, setFilePreview] = useState<FilePreview | null>(null);
  const [executionData, setExecutionData] = useState<any>(null);
  const [error, setError] = useState<string | null>(null);
  const [trainingInterval, setTrainingInterval] = useState<NodeJS.Timeout | null>(null);

  // Cleanup interval on component unmount
  useEffect(() => {
    return () => {
      if (trainingInterval) {
        clearInterval(trainingInterval);
      }
    };
  }, [trainingInterval]);

  const handleTraining = () => {
    // Prevent multiple training sessions
    if (isTraining) {
      return;
    }

    setIsTraining(true);
    setTrainingProgress(0);

    const interval = setInterval(() => {
      setTrainingProgress(prev => {
        if (prev >= 100) {
          clearInterval(interval);
          setTrainingInterval(null);
          setIsTraining(false);
          setIsComplete(true);
          return 100;
        }
        return Math.min(100, prev + 10); // Ensure it never exceeds 100
      });
    }, 500);

    setTrainingInterval(interval);
  };

  const handleStopTraining = () => {
    if (trainingInterval) {
      clearInterval(trainingInterval);
      setTrainingInterval(null);
    }
    setIsTraining(false);
    setTrainingProgress(0);
  };

  const modelResults = [
    {
      id: "random_forest",
      name: "Random Forest",
      status: "Completed",
      accuracy: 93.2,
      precision: 91.8,
      recall: 94.1,
      f1Score: 92.9,
      trainingTime: "2m 34s",
      crossValScore: 92.7,
      featureImportance: [
        { feature: "customer_history", importance: 0.28 },
        { feature: "purchase_frequency", importance: 0.22 },
        { feature: "seasonal_pattern", importance: 0.18 },
        { feature: "product_category", importance: 0.15 },
        { feature: "customer_age", importance: 0.17 }
      ],
      modelSize: "12.3MB",
      inferenceTime: "0.8ms",
      recommended: true
    },
    {
      id: "xgboost",
      name: "XGBoost",
      status: "Completed",
      accuracy: 94.7,
      precision: 93.2,
      recall: 95.8,
      f1Score: 94.5,
      trainingTime: "4m 12s",
      crossValScore: 94.1,
      featureImportance: [
        { feature: "purchase_frequency", importance: 0.31 },
        { feature: "customer_history", importance: 0.26 },
        { feature: "seasonal_pattern", importance: 0.19 },
        { feature: "customer_age", importance: 0.14 },
        { feature: "product_category", importance: 0.10 }
      ],
      modelSize: "18.7MB",
      inferenceTime: "1.2ms",
      recommended: false
    },
    {
      id: "linear_regression",
      name: "Linear Regression",
      status: "Completed",
      accuracy: 81.4,
      precision: 79.3,
      recall: 83.1,
      f1Score: 81.2,
      trainingTime: "12s",
      crossValScore: 80.8,
      featureImportance: [
        { feature: "purchase_frequency", importance: 0.45 },
        { feature: "customer_history", importance: 0.32 },
        { feature: "customer_age", importance: 0.15 },
        { feature: "seasonal_pattern", importance: 0.08 }
      ],
      modelSize: "2.1MB",
      inferenceTime: "0.1ms",
      recommended: false
    }
  ];

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'Completed': return 'bg-green-100 text-green-800 border-green-200';
      case 'Training': return 'bg-blue-100 text-blue-800 border-blue-200';
      case 'Failed': return 'bg-red-100 text-red-800 border-red-200';
      default: return 'bg-gray-100 text-gray-800 border-gray-200';
    }
  };

  return (
    <div className="w-full">
      <div className="space-y-6 px-6">
        {/* Model Execution Overview */}
        <Card className="w-full bg-white/80 backdrop-blur-sm border-green-200">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-green-800">
              <Play className="w-5 h-5" />
              AI/ML Model Execution
            </CardTitle>
            <CardDescription>
              Train and evaluate machine learning models with comprehensive performance metrics
            </CardDescription>
          </CardHeader>
          <CardContent className="p-6">
            {!isComplete && !isTraining && (
              <div className="space-y-6">
                <div className="p-6 bg-green-50 rounded-lg border border-green-200">
                  <div className="flex items-center gap-2 mb-3">
                    <Activity className="w-5 h-5 text-green-600" />
                    <h3 className="font-semibold text-green-800 text-lg">Model Training Pipeline</h3>
                  </div>
                  <p className="text-sm text-green-700 leading-relaxed">
                    Execute the recommended models with automated hyperparameter tuning,
                    cross-validation, and comprehensive performance evaluation.
                  </p>
                </div>

                <div className="flex justify-center">
                  <Button
                    onClick={handleTraining}
                    disabled={isTraining}
                    className="bg-green-600 hover:bg-green-700 text-white px-6 py-2 text-sm disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    <Play className="w-5 h-5 mr-2" />
                    Execute Model Training
                  </Button>
                </div>
              </div>
            )}

            {isTraining && (
              <div className="space-y-6">
                <div className="text-center">
                  <div className="flex items-center justify-center gap-3 mb-4">
                    <div className="w-8 h-8 border-2 border-green-600 border-t-transparent rounded-full animate-spin" />
                    <span className="text-green-700 font-medium">Training Models...</span>
                  </div>
                  <Progress value={Math.min(100, trainingProgress)} className="w-full" />
                  <p className="text-sm text-gray-600 mt-2">{Math.min(100, trainingProgress)}% Complete</p>
                  <div className="mt-4">
                    <Button
                      onClick={handleStopTraining}
                      variant="outline"
                      size="sm"
                      className="text-red-600 border-red-200 hover:bg-red-50"
                    >
                      Stop Training
                    </Button>
                  </div>
                </div>

                <div className="grid md:grid-cols-3 gap-6">
                  <Card className={`border ${trainingProgress >= 30 ? 'border-green-200 bg-green-50' : 'border-gray-200'}`}>
                    <CardContent className="p-4 text-center">
                      <CheckCircle2 className={`w-6 h-6 mx-auto mb-2 ${trainingProgress >= 30 ? 'text-green-600' : 'text-gray-400'}`} />
                      <h4 className="font-medium">Linear Regression</h4>
                      <p className="text-sm text-gray-600">Baseline Model</p>
                    </CardContent>
                  </Card>

                  <Card className={`border ${trainingProgress >= 70 ? 'border-green-200 bg-green-50' : 'border-gray-200'}`}>
                    <CardContent className="p-4 text-center">
                      <CheckCircle2 className={`w-6 h-6 mx-auto mb-2 ${trainingProgress >= 70 ? 'text-green-600' : 'text-gray-400'}`} />
                      <h4 className="font-medium">Random Forest</h4>
                      <p className="text-sm text-gray-600">Recommended Model</p>
                    </CardContent>
                  </Card>

                  <Card className={`border ${trainingProgress >= 100 ? 'border-green-200 bg-green-50' : 'border-gray-200'}`}>
                    <CardContent className="p-4 text-center">
                      <CheckCircle2 className={`w-6 h-6 mx-auto mb-2 ${trainingProgress >= 100 ? 'text-green-600' : 'text-gray-400'}`} />
                      <h4 className="font-medium">XGBoost</h4>
                      <p className="text-sm text-gray-600">Advanced Model</p>
                    </CardContent>
                  </Card>
                </div>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Model Results */}
        {isComplete && (
          <Card className="w-full bg-white/80 backdrop-blur-sm border-green-200">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-green-800">
                <BarChart3 className="w-5 h-5" />
                Model Performance Results
              </CardTitle>
              <CardDescription>
                Comprehensive evaluation metrics and model comparison
              </CardDescription>
            </CardHeader>
            <CardContent className="p-6">
              <Tabs defaultValue="performance" className="w-full">
                <TabsList className="grid w-full grid-cols-3">
                  <TabsTrigger value="performance">Performance</TabsTrigger>
                  <TabsTrigger value="features">Feature Importance</TabsTrigger>
                  <TabsTrigger value="details">Model Details</TabsTrigger>
                </TabsList>

                <TabsContent value="performance" className="space-y-4">
                  <div className="grid gap-6">
                    {modelResults.map((model) => (
                      <div
                        key={model.id}
                        className={`p-5 border rounded-lg cursor-pointer transition-all hover:shadow-lg ${selectedModel === model.id
                          ? 'border-green-300 bg-green-50'
                          : 'border-gray-200 hover:border-green-200'
                          }`}
                        onClick={() => setSelectedModel(model.id)}
                      >
                        <div className="flex items-start justify-between mb-4">
                          <div className="flex items-center gap-3">
                            {model.recommended && <Target className="w-5 h-5 text-green-600" />}
                            <div>
                              <h3 className="font-medium text-gray-900">{model.name}</h3>
                              <p className="text-sm text-gray-600">Training Time: {model.trainingTime}</p>
                            </div>
                          </div>
                          <div className="flex items-center gap-2">
                            <Badge className={getStatusColor(model.status)}>
                              {model.status}
                            </Badge>
                            {model.recommended && (
                              <Badge className="bg-yellow-100 text-yellow-800 border-yellow-200">
                                Best Balance
                              </Badge>
                            )}
                          </div>
                        </div>

                        <div className="grid grid-cols-2 md:grid-cols-4 gap-6 text-sm">
                          <div>
                            <span className="text-gray-500">Accuracy</span>
                            <p className="font-medium mt-1 text-green-600">{model.accuracy}%</p>
                          </div>
                          <div>
                            <span className="text-gray-500">Precision</span>
                            <p className="font-medium mt-1">{model.precision}%</p>
                          </div>
                          <div>
                            <span className="text-gray-500">Recall</span>
                            <p className="font-medium mt-1">{model.recall}%</p>
                          </div>
                          <div>
                            <span className="text-gray-500">F1-Score</span>
                            <p className="font-medium mt-1">{model.f1Score}%</p>
                          </div>
                        </div>

                        <div className="mt-4 pt-4 border-t border-gray-200">
                          <div className="flex justify-between items-center text-sm">
                            <span className="text-gray-600">Cross-Val Score: <span className="font-medium">{model.crossValScore}%</span></span>
                            <span className="text-gray-600">Model Size: <span className="font-medium">{model.modelSize}</span></span>
                            <span className="text-gray-600">Inference: <span className="font-medium">{model.inferenceTime}</span></span>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </TabsContent>

                <TabsContent value="features" className="space-y-4">
                  {selectedModel ? (
                    <div>
                      {(() => {
                        const model = modelResults.find(m => m.id === selectedModel);
                        return model ? (
                          <Card>
                            <CardHeader>
                              <CardTitle className="text-lg">{model.name} - Feature Importance</CardTitle>
                            </CardHeader>
                            <CardContent className="p-6">
                              <div className="space-y-3">
                                {model.featureImportance.map((feature) => (
                                  <div key={feature.feature}>
                                    <div className="flex justify-between items-center mb-1">
                                      <span className="text-sm font-medium">{feature.feature}</span>
                                      <span className="text-sm text-gray-600">{(feature.importance * 100).toFixed(1)}%</span>
                                    </div>
                                    <Progress value={feature.importance * 100} className="h-2" />
                                  </div>
                                ))}
                              </div>
                            </CardContent>
                          </Card>
                        ) : null;
                      })()}
                    </div>
                  ) : (
                    <div className="text-center py-8 text-gray-500">
                      Select a model to view feature importance
                    </div>
                  )}
                </TabsContent>

                <TabsContent value="details" className="space-y-4">
                  <div className="overflow-x-auto">
                    <Table>
                      <TableHeader>
                        <TableRow>
                          <TableHead>Model</TableHead>
                          <TableHead>Accuracy</TableHead>
                          <TableHead>Training Time</TableHead>
                          <TableHead>Model Size</TableHead>
                          <TableHead>Inference Time</TableHead>
                          <TableHead>Cross-Val</TableHead>
                          <TableHead>Status</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {modelResults.map((model) => (
                          <TableRow key={model.id}>
                            <TableCell className="font-medium">
                              <div className="flex items-center gap-2">
                                {model.recommended && <Target className="w-4 h-4 text-green-600" />}
                                {model.name}
                              </div>
                            </TableCell>
                            <TableCell className="font-medium text-green-600">
                              {model.accuracy}%
                            </TableCell>
                            <TableCell>{model.trainingTime}</TableCell>
                            <TableCell>{model.modelSize}</TableCell>
                            <TableCell>{model.inferenceTime}</TableCell>
                            <TableCell>{model.crossValScore}%</TableCell>
                            <TableCell>
                              <Badge className={getStatusColor(model.status)}>
                                {model.status}
                              </Badge>
                            </TableCell>
                          </TableRow>
                        ))}
                      </TableBody>
                    </Table>
                  </div>
                </TabsContent>
              </Tabs>
            </CardContent>
          </Card>
        )}

        {/* Model Recommendation */}
        {isComplete && (
          <Card className="bg-gradient-to-r from-green-50 to-green-100 border-green-200">
            <CardContent className="p-6">
              <div className="flex items-start gap-4">
                <div className="p-2 bg-green-200 rounded-lg">
                  <Zap className="w-6 h-6 text-green-700" />
                </div>
                <div className="flex-1">
                  <h3 className="font-medium text-green-800 mb-2">Production Recommendation</h3>
                  <div className="space-y-2 text-sm text-green-700">
                    <div className="flex items-start gap-2">
                      <CheckCircle2 className="w-4 h-4 mt-0.5 flex-shrink-0" />
                      <span><strong>Deploy Random Forest:</strong> Optimal balance of 93.2% accuracy with high interpretability and reasonable resource requirements.</span>
                    </div>
                    <div className="flex items-start gap-2">
                      <CheckCircle2 className="w-4 h-4 mt-0.5 flex-shrink-0" />
                      <span><strong>Monitor Performance:</strong> Set up automated retraining when accuracy drops below 90%.</span>
                    </div>
                    <div className="flex items-start gap-2">
                      <AlertTriangle className="w-4 h-4 mt-0.5 flex-shrink-0 text-yellow-600" />
                      <span><strong>Consider XGBoost:</strong> Use for critical decisions where 1.5% accuracy improvement justifies additional complexity.</span>
                    </div>
                  </div>
                </div>
              </div>

              <div className="flex justify-end mt-6">
                <Button
                  onClick={onComplete}
                  className="bg-green-600 hover:bg-green-700 text-white"
                >
                  Generate Handoff Document
                  <ArrowRight className="w-4 h-4 ml-2" />
                </Button>
              </div>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
}