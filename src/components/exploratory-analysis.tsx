import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './ui/card';
import { Button } from './ui/button';
import { Badge } from './ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from './ui/tabs';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from './ui/select';
import {
  BarChart3,
  PieChart,
  LineChart,
  Zap,
  TrendingUp,
  Target,
  ArrowRight,
  Filter,
  Download,
  Eye,
  Loader2
} from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, ResponsiveContainer, PieChart as RechartsPieChart, Pie, Cell, LineChart as RechartsLineChart, Line, ScatterChart, Scatter as RechartsScatter, Tooltip } from 'recharts';
import { apiClient, UploadResponse, FilePreview } from '../services/api';

interface ExploratoryAnalysisProps {
  onComplete: () => void;
  uploadResponse?: UploadResponse;
}

export function ExploratoryAnalysis({ onComplete, uploadResponse }: ExploratoryAnalysisProps) {
  const [selectedChart, setSelectedChart] = useState('distribution');
  const [selectedVariable, setSelectedVariable] = useState('');
  const [isGenerating, setIsGenerating] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [isGeneratingAnalysis, setIsGeneratingAnalysis] = useState(false);
  const [isVariableLoading, setIsVariableLoading] = useState(false);
  const [isGeneratingEnhanced, setIsGeneratingEnhanced] = useState(false);
  const [loadingProgress, setLoadingProgress] = useState(0);
  const [filePreview, setFilePreview] = useState<FilePreview | null>(null);
  const [variables, setVariables] = useState<string[]>([]);
  const [analysisData, setAnalysisData] = useState<any>(null);
  const [error, setError] = useState<string | null>(null);

  // Load file data and generate analysis
  useEffect(() => {
    if (uploadResponse) {
      loadFileData();
    }
  }, [uploadResponse]);

  // Regenerate analysis when selected variable changes
  useEffect(() => {
    if (selectedVariable && filePreview && uploadResponse) {
      console.log('Selected variable changed to:', selectedVariable);
      generateVariableSpecificAnalysis();
    }
  }, [selectedVariable]);

  const loadFileData = async () => {
    if (!uploadResponse) {
      console.log('No upload response available');
      return;
    }

    console.log('Loading file data for file_id:', uploadResponse.file_id);

    try {
      setIsLoading(true);
      setError(null);
      setLoadingProgress(10);

      // Load file preview to get column names (use smaller sample for faster loading)
      console.log('Loading file preview...');
      const preview = await apiClient.previewFile(uploadResponse.file_id, 50);
      console.log('File preview loaded:', preview);

      setFilePreview(preview);
      setVariables(preview.columns);
      setLoadingProgress(30);

      // Set first column as default selected variable
      if (preview.columns.length > 0) {
        setSelectedVariable(preview.columns[0]);
      }

      // Generate basic analysis immediately for faster UI response
      console.log('Generating basic analysis...');
      generateBasicAnalysis();
      setLoadingProgress(60);

      // Then generate detailed analysis in background
      console.log('Generating detailed analysis in background...');
      setIsGeneratingAnalysis(true);
      await generateAnalysisData();
      setLoadingProgress(100);

    } catch (err) {
      console.error('Error loading file data:', err);
      setError(err instanceof Error ? err.message : 'Failed to load file data');
    } finally {
      setIsLoading(false);
      setIsGeneratingAnalysis(false);
    }
  };

  const generateAnalysisData = async () => {
    if (!uploadResponse) {
      console.log('No upload response for analysis data generation');
      return;
    }

    try {
      console.log('Generating analysis data locally for faster response...');
      // Skip backend API call for initial load - use local analysis for speed
      // Backend analysis can be triggered manually if needed
      generateBasicAnalysis();

      // Optional: Try backend analysis in background (non-blocking)
      setTimeout(async () => {
        try {
          console.log('Attempting backend analysis in background...');
          const response = await apiClient.askQuestion(
            uploadResponse.file_id,
            "Provide essential exploratory data analysis: dataset overview, basic distributions, and key insights"
          );

          if (response.eda_data) {
            console.log('Received enhanced analysis from backend:', response.eda_data);
            setAnalysisData(response.eda_data);
          }
        } catch (err) {
          console.log('Background backend analysis failed, keeping local analysis:', err);
          // Don't show error for background analysis failures
        }
      }, 2000); // Wait 2 seconds before trying backend

    } catch (err) {
      console.error('Failed to generate analysis data:', err);
      generateBasicAnalysis();
    }
  };

  const generateBasicAnalysis = () => {
    if (!filePreview) {
      console.log('No file preview available for basic analysis');
      return;
    }

    console.log('Generating basic analysis from file preview:', filePreview);

    // Generate basic analysis from preview data
    const basicAnalysis = {
      distribution: generateDistributionData(),
      correlation: generateCorrelationData(),
      categories: generateCategoricalData(selectedVariable || filePreview.columns[0]),
      trends: generateTrendData(selectedVariable || filePreview.columns[0]),
      insights: generateBasicInsights()
    };

    console.log('Generated basic analysis:', basicAnalysis);
    setAnalysisData(basicAnalysis);
  };

  const generateVariableSpecificAnalysis = async () => {
    if (!selectedVariable || !uploadResponse) {
      console.log('No selected variable or upload response for variable-specific analysis');
      return;
    }

    try {
      setIsVariableLoading(true);
      console.log('Generating analysis for variable:', selectedVariable);

      // Generate analysis data specific to the selected variable (immediate response)
      const variableAnalysis = {
        distribution: generateDistributionDataForVariable(selectedVariable),
        correlation: generateCorrelationDataForVariable(selectedVariable),
        categories: generateCategoricalData(selectedVariable),
        trends: generateTrendData(selectedVariable),
        insights: generateInsightsForVariable(selectedVariable)
      };

      console.log('Generated variable-specific analysis:', variableAnalysis);
      setAnalysisData(variableAnalysis);

      // Skip backend call for faster response - use local analysis only
      // Backend analysis can be added later as an optional enhancement
      console.log('Using local analysis for faster response');

    } catch (err) {
      console.error('Failed to generate variable-specific analysis:', err);
      setError(err instanceof Error ? err.message : 'Failed to generate analysis for selected variable');
    } finally {
      setIsVariableLoading(false);
    }
  };

  const generateDistributionData = () => {
    if (!filePreview) return [];

    // Generate distribution data for the first numeric column
    const numericColumns = filePreview.columns.filter(col => {
      const sampleValues = filePreview.preview.slice(0, 10).map(row => row[col]);
      return sampleValues.some(val => !isNaN(Number(val)) && val !== '');
    });

    if (numericColumns.length === 0) return [];

    const column = numericColumns[0];
    return generateDistributionDataForVariable(column);
  };

  const generateDistributionDataForVariable = (variable: string) => {
    if (!filePreview) return [];

    // Use only first 20 rows for faster processing
    const sampleSize = Math.min(20, filePreview.preview.length);
    const values = filePreview.preview.slice(0, sampleSize)
      .map(row => Number(row[variable]))
      .filter(val => !isNaN(val));

    if (values.length === 0) return [];

    const min = Math.min(...values);
    const max = Math.max(...values);
    const range = max - min;

    // Use fewer bins for faster rendering
    const binCount = Math.min(4, Math.ceil(Math.sqrt(values.length)));
    const binSize = range / binCount;

    const bins: Array<{ range: string; count: number; percentage: number }> = [];
    for (let i = 0; i < binCount; i++) {
      const binStart = min + (i * binSize);
      const binEnd = min + ((i + 1) * binSize);
      const count = values.filter(val => val >= binStart && val < binEnd).length;
      bins.push({
        range: `${binStart.toFixed(0)}-${binEnd.toFixed(0)}`,
        count,
        percentage: Math.round((count / values.length) * 100)
      });
    }

    return bins;
  };

  const generateCorrelationData = () => {
    if (!filePreview) return [];

    // Generate basic correlation data
    const numericColumns = filePreview.columns.filter(col => {
      const sampleValues = filePreview.preview.slice(0, 10).map(row => row[col]);
      return sampleValues.some(val => !isNaN(Number(val)) && val !== '');
    });

    if (numericColumns.length < 2) return [];

    const col1 = numericColumns[0];
    const col2 = numericColumns[1];
    return generateCorrelationDataForVariable(col1, col2);
  };

  const generateCorrelationDataForVariable = (variable1: string, variable2?: string) => {
    if (!filePreview) return [];

    const numericColumns = filePreview.columns.filter(col => {
      const sampleValues = filePreview.preview.slice(0, 10).map(row => row[col]);
      return sampleValues.some(val => !isNaN(Number(val)) && val !== '');
    });

    if (numericColumns.length < 2) return [];

    const col1 = variable1;
    const col2 = variable2 || numericColumns.find(col => col !== variable1) || numericColumns[1];

    // Use only first 15 rows for faster processing
    const sampleSize = Math.min(15, filePreview.preview.length);
    const values1 = filePreview.preview.slice(0, sampleSize)
      .map(row => Number(row[col1]))
      .filter(val => !isNaN(val));
    const values2 = filePreview.preview.slice(0, sampleSize)
      .map(row => Number(row[col2]))
      .filter(val => !isNaN(val));

    const minLength = Math.min(values1.length, values2.length);

    return values1.slice(0, minLength).map((val1, index) => ({
      [col1]: val1,
      [col2]: values2[index]
    }));
  };

  const generateBasicInsights = () => {
    if (!filePreview) return [];

    return [
      {
        title: "Dataset Overview",
        description: `Dataset contains ${filePreview.total_rows} rows and ${filePreview.columns.length} columns.`,
        type: "info"
      },
      {
        title: "Data Quality",
        description: "Initial analysis shows the dataset structure and basic statistics.",
        type: "info"
      }
    ];
  };

  const generateInsightsForVariable = (variable: string) => {
    if (!filePreview) return [];

    const values = filePreview.preview.map(row => Number(row[variable])).filter(val => !isNaN(val));
    const isNumeric = values.length > 0;

    const insights = [
      {
        title: "Variable Analysis",
        description: `Analyzing variable "${variable}" with ${values.length} valid values.`,
        type: "info"
      }
    ];

    if (isNumeric) {
      const min = Math.min(...values);
      const max = Math.max(...values);
      const mean = values.reduce((a, b) => a + b, 0) / values.length;

      insights.push({
        title: "Statistical Summary",
        description: `Range: ${min.toFixed(2)} - ${max.toFixed(2)}, Mean: ${mean.toFixed(2)}`,
        type: "info"
      });
    }

    return insights;
  };

  const generateCategoricalData = (variable: string) => {
    if (!filePreview) return [];

    // Get all unique values for the variable
    const values = filePreview.preview.map(row => row[variable]).filter(val => val !== null && val !== undefined && val !== '');
    const uniqueValues = [...new Set(values)];

    // Count occurrences of each value
    const categoryCounts = uniqueValues.map(value => ({
      name: String(value),
      value: values.filter(v => v === value).length,
      percentage: Math.round((values.filter(v => v === value).length / values.length) * 100)
    }));

    // Sort by count (descending) and limit to top 10
    return categoryCounts
      .sort((a, b) => b.value - a.value)
      .slice(0, 10);
  };

  const generateTrendData = (variable: string) => {
    if (!filePreview) return [];

    // Get all values for the variable (not just preview)
    const values = filePreview.preview.map(row => Number(row[variable])).filter(val => !isNaN(val));

    if (values.length === 0) return [];

    // Sort values to create a meaningful trend
    const sortedValues = [...values].sort((a, b) => a - b);

    // Create trend data points with better moving average calculation
    const trendData = sortedValues.map((value, index) => {
      let movingAverage = value;
      if (index >= 2) {
        // Calculate 3-point moving average
        const window = sortedValues.slice(Math.max(0, index - 2), index + 1);
        movingAverage = window.reduce((sum, val) => sum + val, 0) / window.length;
      }

      return {
        index: index + 1,
        value: value,
        movingAverage: Math.round(movingAverage * 100) / 100 // Round to 2 decimal places
      };
    });

    // Limit to 20 points for better visualization
    return trendData.slice(0, 20);
  };

  const handleGenerateInsights = async () => {
    setIsGenerating(true);
    try {
      await generateAnalysisData();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to generate insights');
    } finally {
      setIsGenerating(false);
    }
  };

  const handleGenerateEnhancedAnalysis = async () => {
    if (!uploadResponse) return;

    setIsGeneratingEnhanced(true);
    setError(null); // Clear any previous errors

    try {
      console.log('Generating enhanced analysis from backend...');
      const response = await apiClient.askQuestion(
        uploadResponse.file_id,
        "Provide comprehensive exploratory data analysis including distribution analysis, correlation analysis, and key insights for all variables",
        selectedVariable || undefined
      );

      console.log('Backend response:', response);

      if (response.eda_data) {
        console.log('Received enhanced analysis from backend:', response.eda_data);
        setAnalysisData(response.eda_data);
      } else if (response.answer) {
        console.log('Received answer from backend:', response.answer);
        // If we get an answer but no eda_data, try to extract what we can
        setAnalysisData({
          ...analysisData, // Keep existing data
          insights: [
            ...(analysisData?.insights || []),
            {
              title: "Enhanced Analysis",
              description: response.answer,
              type: "info"
            }
          ]
        });
      } else {
        console.log('No EDA data in response, keeping local analysis');
      }
    } catch (err) {
      console.error('Failed to generate enhanced analysis:', err);
      const errorMessage = err instanceof Error ? err.message : 'Failed to generate enhanced analysis';

      // Check if it's a JSON parsing error
      if (errorMessage.includes('JSON') || errorMessage.includes('Unexpected token')) {
        setError('Backend returned invalid response format. Using local analysis instead.');
      } else if (errorMessage.includes('timeout')) {
        setError('Analysis is taking longer than expected. Please try again or use the local analysis results.');
      } else {
        setError(errorMessage);
      }
    } finally {
      setIsGeneratingEnhanced(false);
    }
  };

  // Get data for charts from analysis or generate basic data
  const getChartData = () => {
    console.log('Getting chart data, analysisData:', analysisData);

    if (analysisData) {
      const data = {
        distribution: analysisData.distribution || [],
        correlation: analysisData.correlation || [],
        categories: analysisData.categories || [],
        trends: analysisData.trends || [],
        insights: analysisData.insights || []
      };
      console.log('Using analysis data:', data);
      return data;
    }

    // Fallback to basic analysis if no analysis data
    const fallbackData = {
      distribution: generateDistributionData(),
      correlation: generateCorrelationData(),
      categories: generateCategoricalData(selectedVariable || filePreview?.columns[0] || ''),
      trends: generateTrendData(selectedVariable || filePreview?.columns[0] || ''),
      insights: generateBasicInsights()
    };
    console.log('Using fallback data:', fallbackData);
    return fallbackData;
  };

  const chartData = getChartData();

  const renderChart = () => {
    if (isLoading || isVariableLoading) {
      return (
        <div className="flex items-center justify-center h-[300px]">
          <Loader2 className="w-8 h-8 animate-spin text-green-600" />
          <span className="ml-2 text-gray-600">
            {isVariableLoading ? `Loading analysis for ${selectedVariable}...` : 'Loading chart data...'}
          </span>
        </div>
      );
    }

    if (error && !chartData.distribution.length && !chartData.correlation.length) {
      return (
        <div className="flex flex-col items-center justify-center h-[300px] text-red-600">
          <span className="mb-2">Error loading chart data: {error}</span>
          <Button
            variant="outline"
            size="sm"
            onClick={() => {
              setError(null);
              generateBasicAnalysis();
            }}
            className="mt-2"
          >
            Use Local Analysis
          </Button>
        </div>
      );
    }

    switch (selectedChart) {
      case 'distribution':
        if (chartData.distribution.length === 0) {
          return (
            <div className="flex items-center justify-center h-[300px] text-gray-500">
              <span>No distribution data available</span>
            </div>
          );
        }
        return (
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={chartData.distribution}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="range" />
              <YAxis />
              <Bar dataKey="count" fill="#10b981" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        );

      case 'category':
        if (chartData.categories.length === 0) {
          return (
            <div className="flex items-center justify-center h-[300px] text-gray-500">
              <span>No categorical data available for this variable</span>
            </div>
          );
        }
        return (
          <div className="space-y-4">
            <ResponsiveContainer width="100%" height={250}>
              <RechartsPieChart>
                <Pie
                  data={chartData.categories}
                  cx="50%"
                  cy="50%"
                  labelLine={false}
                  label={({ name, percentage }) => `${name}: ${percentage}%`}
                  outerRadius={80}
                  fill="#8884d8"
                  dataKey="value"
                >
                  {chartData.categories.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={`hsl(${index * 40}, 70%, 50%)`} />
                  ))}
                </Pie>
                <Tooltip />
              </RechartsPieChart>
            </ResponsiveContainer>

            {/* Category breakdown table */}
            <div className="mt-4">
              <h4 className="text-sm font-medium text-gray-700 mb-2">Category Breakdown</h4>
              <div className="max-h-32 overflow-y-auto">
                <table className="w-full text-xs">
                  <thead>
                    <tr className="border-b">
                      <th className="text-left p-1">Category</th>
                      <th className="text-right p-1">Count</th>
                      <th className="text-right p-1">%</th>
                    </tr>
                  </thead>
                  <tbody>
                    {chartData.categories.map((category, index) => (
                      <tr key={index} className="border-b">
                        <td className="p-1 truncate max-w-32" title={category.name}>
                          {category.name}
                        </td>
                        <td className="text-right p-1">{category.value}</td>
                        <td className="text-right p-1">{category.percentage}%</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        );

      case 'trend':
        if (chartData.trends.length === 0) {
          return (
            <div className="flex items-center justify-center h-[300px] text-gray-500">
              <span>No trend data available for this variable</span>
            </div>
          );
        }
        return (
          <ResponsiveContainer width="100%" height={300}>
            <RechartsLineChart data={chartData.trends}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="index" />
              <YAxis />
              <Tooltip />
              <Line
                type="monotone"
                dataKey="value"
                stroke="#10b981"
                strokeWidth={2}
                dot={{ fill: '#10b981', strokeWidth: 2, r: 4 }}
                name="Value"
              />
              <Line
                type="monotone"
                dataKey="movingAverage"
                stroke="#f59e0b"
                strokeWidth={2}
                strokeDasharray="5 5"
                dot={false}
                name="Moving Average (3-point)"
              />
            </RechartsLineChart>
          </ResponsiveContainer>
        );

      case 'correlation':
        if (chartData.correlation.length === 0) {
          return (
            <div className="flex items-center justify-center h-[300px] text-gray-500">
              <span>No correlation data available</span>
            </div>
          );
        }
        const correlationKeys = Object.keys(chartData.correlation[0] || {});
        if (correlationKeys.length < 2) {
          return (
            <div className="flex items-center justify-center h-[300px] text-gray-500">
              <span>Need at least 2 numeric columns for correlation</span>
            </div>
          );
        }
        return (
          <ResponsiveContainer width="100%" height={300}>
            <ScatterChart data={chartData.correlation}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey={correlationKeys[0]} />
              <YAxis dataKey={correlationKeys[1]} />
              <RechartsScatter dataKey={correlationKeys[1]} fill="#10b981" />
            </ScatterChart>
          </ResponsiveContainer>
        );

      default:
        return null;
    }
  };

  // Show loading state if no upload response
  if (!uploadResponse) {
    return (
      <div className="w-full">
        <div className="space-y-6 px-6">
          <Card className="w-full bg-white/80 backdrop-blur-sm border-green-200">
            <CardContent className="p-6">
              <div className="flex items-center justify-center py-12">
                <div className="text-center">
                  <Loader2 className="w-8 h-8 animate-spin text-green-600 mx-auto mb-4" />
                  <h3 className="text-lg font-medium text-gray-900 mb-2">Loading Dataset</h3>
                  <p className="text-gray-600">Please wait while we prepare your data for analysis...</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    );
  }

  return (
    <div className="w-full">
      <div className="space-y-6 px-6">
        {/* Progress Indicator */}
        {isLoading && (
          <Card className="w-full bg-blue-50 border-blue-200">
            <CardContent className="p-6">
              <div className="flex items-center gap-4">
                <Loader2 className="w-6 h-6 animate-spin text-blue-600" />
                <div className="flex-1">
                  <div className="text-sm font-medium text-blue-800 mb-2">
                    Loading Data Analysis... {loadingProgress}%
                  </div>
                  <div className="w-full bg-blue-200 rounded-full h-2">
                    <div
                      className="bg-blue-600 h-2 rounded-full transition-all duration-300"
                      style={{ width: `${loadingProgress}%` }}
                    ></div>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        )}

        {/* Analysis Generation Indicator */}
        {isGeneratingAnalysis && !isLoading && (
          <Card className="w-full bg-green-50 border-green-200">
            <CardContent className="p-6">
              <div className="flex items-center gap-4">
                <Loader2 className="w-6 h-6 animate-spin text-green-600" />
                <div className="text-sm font-medium text-green-800">
                  Generating detailed analysis in background...
                </div>
              </div>
            </CardContent>
          </Card>
        )}

        {/* Chart Controls */}
        <Card className="w-full bg-white/80 backdrop-blur-sm border-green-200">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-green-800">
              <BarChart3 className="w-5 h-5" />
              Visual Exploration
            </CardTitle>
            <CardDescription>
              Interactive charts and visualizations to discover patterns in your data
            </CardDescription>
          </CardHeader>
          <CardContent className="p-6">
            <div className="flex flex-wrap gap-4 mb-6">
              <div className="flex items-center gap-2">
                <Filter className="w-4 h-4 text-gray-600" />
                <span className="text-sm font-medium">Variable:</span>
                <Select value={selectedVariable} onValueChange={setSelectedVariable}>
                  <SelectTrigger className="min-w-[12rem]">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {variables.map(variable => (
                      <SelectItem key={variable} value={variable}>
                        {variable.replace('_', ' ').replace(/\b\w/g, l => l.toUpperCase())}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <Button
                variant="outline"
                size="sm"
                onClick={handleGenerateEnhancedAnalysis}
                disabled={isGeneratingEnhanced}
                className="px-3 py-2 text-sm"
              >
                {isGeneratingEnhanced ? (
                  <>
                    <Loader2 className="w-4 h-4 mr-1 animate-spin" />
                    Generating...
                  </>
                ) : (
                  <>
                    <Zap className="w-4 h-4 mr-1" />
                    Enhanced Analysis
                  </>
                )}
              </Button>

              {error && (
                <div className="flex items-center gap-2 text-sm text-red-600">
                  <span>⚠️ {error}</span>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => setError(null)}
                    className="p-1 h-auto"
                  >
                    ✕
                  </Button>
                </div>
              )}

              <div className="flex gap-2">
                <Button
                  variant={selectedChart === 'distribution' ? 'default' : 'outline'}
                  size="sm"
                  onClick={() => setSelectedChart('distribution')}
                  className={`px-4 py-2 text-sm ${selectedChart === 'distribution' ? 'bg-green-600 hover:bg-green-700' : ''}`}
                >
                  <BarChart3 className="w-4 h-4 mr-1" />
                  Distribution
                </Button>
                <Button
                  variant={selectedChart === 'category' ? 'default' : 'outline'}
                  size="sm"
                  onClick={() => setSelectedChart('category')}
                  className={`px-4 py-2 text-sm ${selectedChart === 'category' ? 'bg-green-600 hover:bg-green-700' : ''}`}
                >
                  <PieChart className="w-4 h-4 mr-1" />
                  Categories
                </Button>
                <Button
                  variant={selectedChart === 'trend' ? 'default' : 'outline'}
                  size="sm"
                  onClick={() => setSelectedChart('trend')}
                  className={`px-4 py-2 text-sm ${selectedChart === 'trend' ? 'bg-green-600 hover:bg-green-700' : ''}`}
                >
                  <LineChart className="w-4 h-4 mr-1" />
                  Trends
                </Button>
                <Button
                  variant={selectedChart === 'correlation' ? 'default' : 'outline'}
                  size="sm"
                  onClick={() => setSelectedChart('correlation')}
                  className={`px-4 py-2 text-sm ${selectedChart === 'correlation' ? 'bg-green-600 hover:bg-green-700' : ''}`}
                >
                  <Zap className="w-4 h-4 mr-1" />
                  Correlation
                </Button>
              </div>
            </div>

            <div className="bg-white rounded-lg border border-gray-200 p-6">
              {renderChart()}
            </div>
          </CardContent>
        </Card>

        {/* Key Insights */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <Card className="w-full bg-white/80 backdrop-blur-sm border-green-200">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-green-800">
                <TrendingUp className="w-5 h-5" />
                Key Patterns
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              {isLoading || isVariableLoading ? (
                <div className="flex items-center justify-center py-8">
                  <Loader2 className="w-6 h-6 animate-spin text-green-600" />
                  <span className="ml-2 text-gray-600">
                    {isVariableLoading ? `Loading insights for ${selectedVariable}...` : 'Loading insights...'}
                  </span>
                </div>
              ) : chartData.insights.length > 0 ? (
                chartData.insights.map((insight: any, index: number) => (
                  <div key={index} className={`p-4 rounded-lg border ${insight.type === 'info' ? 'bg-green-50 border-green-200' :
                    insight.type === 'warning' ? 'bg-amber-50 border-amber-200' :
                      'bg-blue-50 border-blue-200'
                    }`}>
                    <h4 className={`font-medium mb-2 ${insight.type === 'info' ? 'text-green-800' :
                      insight.type === 'warning' ? 'text-amber-800' :
                        'text-blue-800'
                      }`}>
                      {insight.title}
                    </h4>
                    <p className={`text-sm ${insight.type === 'info' ? 'text-green-700' :
                      insight.type === 'warning' ? 'text-amber-700' :
                        'text-blue-700'
                      }`}>
                      {insight.description}
                    </p>
                  </div>
                ))
              ) : (
                <div className="p-4 bg-gray-50 rounded-lg border border-gray-200">
                  <h4 className="font-medium text-gray-800 mb-2">Dataset Overview</h4>
                  <p className="text-sm text-gray-700">
                    {filePreview ?
                      `Dataset contains ${filePreview.total_rows} rows and ${filePreview.columns.length} columns.` :
                      'Loading dataset information...'
                    }
                  </p>
                </div>
              )}
            </CardContent>
          </Card>

          <Card className="w-full bg-white/80 backdrop-blur-sm border-green-200">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-green-800">
                <Target className="w-5 h-5" />
                Smart Recommendations
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              {!uploadResponse ? (
                <div className="p-4 bg-gray-50 rounded-lg border border-gray-200">
                  <h4 className="font-medium text-gray-800 mb-2">No Dataset Available</h4>
                  <p className="text-sm text-gray-700">
                    Please upload a dataset to see analysis recommendations.
                  </p>
                </div>
              ) : (
                <>
                  <div className="p-4 bg-amber-50 rounded-lg border border-amber-200">
                    <h4 className="font-medium text-amber-800 mb-2">Analysis Recommendations</h4>
                    <ul className="text-sm text-amber-700 space-y-1">
                      <li>• Explore data distribution patterns</li>
                      <li>• Identify key correlations between variables</li>
                      <li>• Look for outliers and data quality issues</li>
                      <li>• Generate insights for business decisions</li>
                    </ul>
                  </div>

                  <div className="p-4 bg-blue-50 rounded-lg border border-blue-200">
                    <h4 className="font-medium text-blue-800 mb-2">Next Steps</h4>
                    <ul className="text-sm text-blue-700 space-y-1">
                      <li>• Review statistical profiling results</li>
                      <li>• Assess data quality metrics</li>
                      <li>• Identify target variables for modeling</li>
                      <li>• Proceed to model exploration</li>
                    </ul>
                  </div>

                  <Button
                    onClick={handleGenerateInsights}
                    disabled={isGenerating || isLoading}
                    variant="outline"
                    className="w-full border-green-300 text-green-700 hover:bg-green-50"
                  >
                    {isGenerating ? (
                      <>
                        <div className="w-4 h-4 mr-2 border-2 border-green-600 border-t-transparent rounded-full animate-spin" />
                        Generating AI Insights...
                      </>
                    ) : (
                      <>
                        <Eye className="w-4 h-4 mr-2" />
                        Generate More Insights
                      </>
                    )}
                  </Button>
                </>
              )}
            </CardContent>
          </Card>
        </div>

        {/* Action Button */}
        <Card className="bg-gradient-to-r from-green-50 to-green-100 border-green-200">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="font-medium text-green-800 mb-1">Exploration Complete</h3>
                <p className="text-sm text-green-600">
                  Visual patterns identified. Ready for detailed statistical profiling.
                </p>
              </div>
              <div className="flex gap-3">
                <Button
                  variant="outline"
                  className="border-green-300 text-green-700 hover:bg-green-50"
                >
                  <Download className="w-4 h-4 mr-2" />
                  Export Charts
                </Button>
                <Button
                  onClick={onComplete}
                  className="bg-green-600 hover:bg-green-700 text-white"
                >
                  Continue to Profiling
                  <ArrowRight className="w-4 h-4 ml-2" />
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}