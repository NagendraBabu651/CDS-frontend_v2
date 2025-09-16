import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './ui/card';
import { Button } from './ui/button';
import { Badge } from './ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from './ui/tabs';
import {
  FileText,
  Download,
  Share2,
  CheckCircle2,
  Users,
  Target,
  Database,
  BarChart3,
  Settings,
  AlertCircle,
  Lightbulb,
  Copy,
  Loader2
} from 'lucide-react';
import { apiClient, UploadResponse, FilePreview } from '../services/api';

interface CollaborativeHandoffProps {
  onComplete: () => void;
  uploadResponse?: UploadResponse;
}

export function CollaborativeHandoff({ onComplete, uploadResponse }: CollaborativeHandoffProps) {
  const [isGenerating, setIsGenerating] = useState(false);
  const [isComplete, setIsComplete] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [filePreview, setFilePreview] = useState<FilePreview | null>(null);
  const [handoffData, setHandoffData] = useState<any>(null);
  const [error, setError] = useState<string | null>(null);

  const handleGenerate = () => {
    setIsGenerating(true);
    setTimeout(() => {
      setIsGenerating(false);
      setIsComplete(true);
    }, 2000);
  };

  const brdSections = {
    executive: {
      title: "Executive Summary",
      content: [
        "This Business Requirements Document outlines the implementation of a machine learning system for customer purchase prediction using the analyzed sales dataset.",
        "The recommended Random Forest model achieves 93.2% accuracy and provides clear business interpretability through feature importance analysis.",
        "Implementation timeline is estimated at 6-8 weeks for full production deployment with monitoring infrastructure."
      ]
    },
    dataOverview: {
      title: "Data Availability & Quality",
      metrics: [
        { label: "Dataset Size", value: "15,642 records, 24 variables" },
        { label: "Data Quality Score", value: "87/100 - Good" },
        { label: "Missing Data", value: "3.2% overall, manageable" },
        { label: "Data Freshness", value: "Updated daily, last update: 2024-01-15" }
      ],
      keyFindings: [
        "High-quality customer purchase data with minimal missing values",
        "Strong feature coverage including temporal, demographic, and behavioral variables",
        "Identified data quality issues in email field (10% missing) - requires business process improvement",
        "Seasonal patterns clearly visible - model should account for time-based features"
      ]
    },
    modelingPotential: {
      title: "Predictive Modeling Potential",
      models: [
        { name: "Random Forest (Recommended)", accuracy: "93.2%", complexity: "Medium", production: "Ready" },
        { name: "XGBoost (Alternative)", accuracy: "94.7%", complexity: "High", production: "Consider" },
        { name: "Linear Regression (Baseline)", accuracy: "81.4%", complexity: "Low", production: "Baseline" }
      ],
      capabilities: [
        "Purchase amount prediction with 93.2% accuracy",
        "Customer churn prediction potential identified (87% accuracy)",
        "Real-time inference capability (<1ms response time)",
        "Feature importance provides clear business insights"
      ]
    },
    kpis: {
      title: "KPIs & Outcome Variables",
      primary: [
        { kpi: "Purchase Amount Prediction Accuracy", target: ">90%", current: "93.2%" },
        { kpi: "Model Inference Latency", target: "<2ms", current: "0.8ms" },
        { kpi: "Business Value Impact", target: "15% revenue lift", current: "TBD" }
      ],
      secondary: [
        { kpi: "Customer Churn Prediction", target: ">85%", current: "87%" },
        { kpi: "Model Explainability Score", target: "High", current: "High" },
        { kpi: "Data Pipeline Reliability", target: "99.9%", current: "TBD" }
      ]
    },
    technical: {
      title: "Technical Implementation Requirements",
      infrastructure: [
        "ML Model Serving Infrastructure (recommend MLflow or similar)",
        "Real-time inference API with <2ms latency requirement",
        "Automated model retraining pipeline (monthly or performance-based triggers)",
        "Feature store for consistent data transformation",
        "Model monitoring and alerting system"
      ],
      dataRequirements: [
        "Daily data ingestion pipeline from existing sales systems",
        "Feature engineering pipeline for derived variables",
        "Data validation and quality monitoring",
        "Historical data retention policy (minimum 2 years for retraining)"
      ],
      scalingConsiderations: [
        "Current model supports up to 100k predictions/hour",
        "Horizontal scaling available through containerization",
        "Database optimization required for feature lookup tables",
        "Consider edge deployment for ultra-low latency requirements"
      ]
    }
  };

  return (
    <div className="w-full">
      <div className="space-y-6 px-6">
        {/* BRD Generation Overview */}
        <Card className="w-full bg-white/80 backdrop-blur-sm border-green-200">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-green-800">
              <FileText className="w-5 h-5" />
              Collaborative Handoff
            </CardTitle>
            <CardDescription>
              Generate comprehensive Business Requirements Document for seamless engineering handoff
            </CardDescription>
          </CardHeader>
          <CardContent className="p-6">
            {!isComplete && (
              <div className="space-y-6">
                <div className="p-6 bg-blue-50 rounded-lg border border-blue-200">
                  <div className="flex items-center gap-2 mb-3">
                    <Users className="w-5 h-5 text-blue-600" />
                    <h3 className="font-semibold text-blue-800 text-lg">Complete Analysis Documentation</h3>
                  </div>
                  <p className="text-sm text-blue-700 leading-relaxed">
                    Compile your entire analysis journey into a professional Business Requirements Document
                    that engineering teams can use to build production systems without restarting discovery.
                  </p>
                </div>

                <div className="flex justify-center">
                  <Button
                    onClick={handleGenerate}
                    disabled={isGenerating}
                    className="bg-green-600 hover:bg-green-700 text-white px-6 py-2 text-sm"
                  >
                    {isGenerating ? (
                      <>
                        <div className="w-4 h-4 mr-2 border-2 border-white border-t-transparent rounded-full animate-spin" />
                        Generating BRD...
                      </>
                    ) : (
                      <>
                        <FileText className="w-4 h-4 mr-2" />
                        Generate Business Requirements Document
                      </>
                    )}
                  </Button>
                </div>
              </div>
            )}

            {isGenerating && (
              <div className="space-y-4">
                <div className="flex items-center gap-3">
                  <div className="w-6 h-6 border-2 border-green-600 border-t-transparent rounded-full animate-spin" />
                  <span className="text-green-700">Compiling comprehensive analysis results...</span>
                </div>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Generated BRD */}
        {isComplete && (
          <>
            {/* BRD Header */}
            <Card className="bg-gradient-to-r from-green-50 to-green-100 border-green-200">
              <CardContent className="p-6">
                <div className="flex items-center justify-between mb-4">
                  <div>
                    <h2 className="text-2xl font-medium text-green-900 mb-2">
                      Business Requirements Document
                    </h2>
                    <p className="text-green-700">Customer Purchase Prediction ML System</p>
                    <div className="flex items-center gap-4 mt-2 text-sm text-green-600">
                      <span>Generated: {new Date().toLocaleDateString()}</span>
                      <span>Project: Sales Analytics ML Platform</span>
                      <Badge className="bg-green-200 text-green-800">Ready for Engineering</Badge>
                    </div>
                  </div>
                  <div className="flex gap-2">
                    <Button variant="outline" className="border-green-600 text-green-600 hover:bg-green-50">
                      <Copy className="w-4 h-4 mr-2" />
                      Copy Link
                    </Button>
                    <Button variant="outline" className="border-green-600 text-green-600 hover:bg-green-50">
                      <Share2 className="w-4 h-4 mr-2" />
                      Share
                    </Button>
                    <Button className="bg-green-600 hover:bg-green-700 text-white">
                      <Download className="w-4 h-4 mr-2" />
                      Download PDF
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* BRD Content */}
            <Card className="w-full bg-white/80 backdrop-blur-sm border-green-200">
              <CardContent className="p-6">
                <Tabs defaultValue="executive" className="w-full">
                  <TabsList className="grid w-full grid-cols-5 mb-6">
                    <TabsTrigger value="executive">Executive</TabsTrigger>
                    <TabsTrigger value="data">Data Quality</TabsTrigger>
                    <TabsTrigger value="modeling">ML Models</TabsTrigger>
                    <TabsTrigger value="kpis">KPIs</TabsTrigger>
                    <TabsTrigger value="technical">Technical</TabsTrigger>
                  </TabsList>
                  <TabsContent value="executive" className="space-y-4">
                    <div>
                      <h3 className="text-lg font-medium text-gray-900 mb-3 flex items-center gap-2">
                        <FileText className="w-5 h-5 text-green-600" />
                        {brdSections.executive.title}
                      </h3>
                      <div className="space-y-3">
                        {brdSections.executive.content.map((paragraph, index) => (
                          <p key={index} className="text-gray-700 leading-relaxed">
                            {paragraph}
                          </p>
                        ))}
                      </div>
                    </div>
                  </TabsContent>

                  <TabsContent value="data" className="space-y-4">
                    <div>
                      <h3 className="text-lg font-medium text-gray-900 mb-3 flex items-center gap-2">
                        <Database className="w-5 h-5 text-green-600" />
                        {brdSections.dataOverview.title}
                      </h3>

                      <div className="grid md:grid-cols-2 gap-6 mb-6">
                        {brdSections.dataOverview.metrics.map((metric) => (
                          <div key={metric.label} className="p-3 bg-gray-50 rounded-lg">
                            <div className="text-sm text-gray-600">{metric.label}</div>
                            <div className="font-medium text-gray-900">{metric.value}</div>
                          </div>
                        ))}
                      </div>

                      <div>
                        <h4 className="font-medium text-gray-900 mb-2">Key Findings:</h4>
                        <ul className="space-y-2">
                          {brdSections.dataOverview.keyFindings.map((finding, index) => (
                            <li key={index} className="flex items-start gap-2 text-gray-700">
                              <CheckCircle2 className="w-4 h-4 text-green-600 mt-0.5 flex-shrink-0" />
                              <span>{finding}</span>
                            </li>
                          ))}
                        </ul>
                      </div>
                    </div>
                  </TabsContent>

                  <TabsContent value="modeling" className="space-y-4">
                    <div>
                      <h3 className="text-lg font-medium text-gray-900 mb-3 flex items-center gap-2">
                        <BarChart3 className="w-5 h-5 text-green-600" />
                        {brdSections.modelingPotential.title}
                      </h3>

                      <div className="mb-6">
                        <h4 className="font-medium text-gray-900 mb-3">Model Performance Comparison:</h4>
                        <div className="space-y-3">
                          {brdSections.modelingPotential.models.map((model) => (
                            <div key={model.name} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                              <div className="flex items-center gap-3">
                                {model.name.includes('Recommended') && (
                                  <Target className="w-4 h-4 text-green-600" />
                                )}
                                <span className="font-medium">{model.name}</span>
                              </div>
                              <div className="flex items-center gap-4 text-sm">
                                <span>Accuracy: <strong>{model.accuracy}</strong></span>
                                <Badge variant="outline">{model.complexity} Complexity</Badge>
                                <Badge className={
                                  model.production === 'Ready' ? 'bg-green-100 text-green-800' :
                                    model.production === 'Consider' ? 'bg-yellow-100 text-yellow-800' :
                                      'bg-gray-100 text-gray-800'
                                }>
                                  {model.production}
                                </Badge>
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>

                      <div>
                        <h4 className="font-medium text-gray-900 mb-2">Predictive Capabilities:</h4>
                        <ul className="space-y-2">
                          {brdSections.modelingPotential.capabilities.map((capability, index) => (
                            <li key={index} className="flex items-start gap-2 text-gray-700">
                              <CheckCircle2 className="w-4 h-4 text-green-600 mt-0.5 flex-shrink-0" />
                              <span>{capability}</span>
                            </li>
                          ))}
                        </ul>
                      </div>
                    </div>
                  </TabsContent>

                  <TabsContent value="kpis" className="space-y-4">
                    <div>
                      <h3 className="text-lg font-medium text-gray-900 mb-3 flex items-center gap-2">
                        <Target className="w-5 h-5 text-green-600" />
                        {brdSections.kpis.title}
                      </h3>

                      <div className="space-y-6">
                        <div>
                          <h4 className="font-medium text-gray-900 mb-3">Primary KPIs:</h4>
                          <div className="space-y-3">
                            {brdSections.kpis.primary.map((kpi) => (
                              <div key={kpi.kpi} className="flex items-center justify-between p-3 bg-green-50 rounded-lg border border-green-200">
                                <span className="font-medium">{kpi.kpi}</span>
                                <div className="flex items-center gap-4 text-sm">
                                  <span>Target: <strong>{kpi.target}</strong></span>
                                  <span>Current: <strong className="text-green-600">{kpi.current}</strong></span>
                                </div>
                              </div>
                            ))}
                          </div>
                        </div>

                        <div>
                          <h4 className="font-medium text-gray-900 mb-3">Secondary KPIs:</h4>
                          <div className="space-y-3">
                            {brdSections.kpis.secondary.map((kpi) => (
                              <div key={kpi.kpi} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                                <span className="font-medium">{kpi.kpi}</span>
                                <div className="flex items-center gap-4 text-sm">
                                  <span>Target: <strong>{kpi.target}</strong></span>
                                  <span>Current: <strong>{kpi.current}</strong></span>
                                </div>
                              </div>
                            ))}
                          </div>
                        </div>
                      </div>
                    </div>
                  </TabsContent>

                  <TabsContent value="technical" className="space-y-4">
                    <div>
                      <h3 className="text-lg font-medium text-gray-900 mb-3 flex items-center gap-2">
                        <Settings className="w-5 h-5 text-green-600" />
                        {brdSections.technical.title}
                      </h3>

                      <div className="space-y-6">
                        <div>
                          <h4 className="font-medium text-gray-900 mb-2 flex items-center gap-2">
                            <AlertCircle className="w-4 h-4 text-blue-600" />
                            Infrastructure Requirements:
                          </h4>
                          <ul className="space-y-2">
                            {brdSections.technical.infrastructure.map((req, index) => (
                              <li key={index} className="flex items-start gap-2 text-gray-700">
                                <div className="w-1.5 h-1.5 bg-blue-500 rounded-full mt-2 flex-shrink-0"></div>
                                <span>{req}</span>
                              </li>
                            ))}
                          </ul>
                        </div>

                        <div>
                          <h4 className="font-medium text-gray-900 mb-2 flex items-center gap-2">
                            <Database className="w-4 h-4 text-green-600" />
                            Data Pipeline Requirements:
                          </h4>
                          <ul className="space-y-2">
                            {brdSections.technical.dataRequirements.map((req, index) => (
                              <li key={index} className="flex items-start gap-2 text-gray-700">
                                <div className="w-1.5 h-1.5 bg-green-500 rounded-full mt-2 flex-shrink-0"></div>
                                <span>{req}</span>
                              </li>
                            ))}
                          </ul>
                        </div>

                        <div>
                          <h4 className="font-medium text-gray-900 mb-2 flex items-center gap-2">
                            <Lightbulb className="w-4 h-4 text-yellow-600" />
                            Scaling Considerations:
                          </h4>
                          <ul className="space-y-2">
                            {brdSections.technical.scalingConsiderations.map((consideration, index) => (
                              <li key={index} className="flex items-start gap-2 text-gray-700">
                                <div className="w-1.5 h-1.5 bg-yellow-500 rounded-full mt-2 flex-shrink-0"></div>
                                <span>{consideration}</span>
                              </li>
                            ))}
                          </ul>
                        </div>
                      </div>
                    </div>
                  </TabsContent>
                </Tabs>
              </CardContent>
            </Card>

            {/* Completion */}
            <Card className="bg-gradient-to-r from-green-50 to-green-100 border-green-200">
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-4">
                    <div className="p-3 bg-green-200 rounded-full">
                      <CheckCircle2 className="w-8 h-8 text-green-700" />
                    </div>
                    <div>
                      <h3 className="text-xl font-medium text-green-900">Analysis Journey Complete!</h3>
                      <p className="text-green-700">
                        Your comprehensive BRD is ready for engineering handoff. The document includes all
                        necessary specifications for production deployment.
                      </p>
                    </div>
                  </div>
                  <Button
                    onClick={onComplete}
                    className="bg-green-600 hover:bg-green-700 text-white"
                  >
                    Complete Analysis
                    <CheckCircle2 className="w-4 h-4 ml-2" />
                  </Button>
                </div>
              </CardContent>
            </Card>
          </>
        )}
      </div>
    </div>
  );
}