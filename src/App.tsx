import React, { useState } from 'react';
import { SidebarProvider } from './components/ui/sidebar';
import { WorkflowSidebar } from './components/workflow-sidebar';
import { WorkflowHeader } from './components/workflow-header';
import { ChatInterface } from './components/chat-interface';
import { DatasetUpload } from './components/dataset-upload';
import { UploadProgress } from './components/upload-progress';
import { AnalysisModeSelector } from './components/analysis-mode-selector';
import { FreeFlowAnalysis } from './components/free-flow-analysis';
import { SummaryMetadata } from './components/summary-metadata';
import { ExploratoryAnalysis } from './components/exploratory-analysis';
import { StatisticalProfiling } from './components/statistical-profiling';
import { DataQualityAssessment } from './components/data-quality-assessment';
import { TargetVariableIdentification } from './components/target-variable-identification';
import { ModelExploration } from './components/model-exploration';
import { ModelExecution } from './components/model-execution';
import { CollaborativeHandoff } from './components/collaborative-handoff';
import { EnterpriseHeader } from './components/enterprise-header';
import { Button } from './components/ui/button';
import { Card, CardContent } from './components/ui/card';
import { apiClient } from './services/api';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from './components/ui/dialog';
import { Alert, AlertDescription } from './components/ui/alert';
import {
  Database,
  BarChart3,
  TrendingUp,
  Shield,
  Target,
  Brain,
  Play,
  FileText,
  MessageCircleQuestion
} from 'lucide-react';
import { UploadResponse } from './services/api';

const workflowStages = [
  {
    id: 'summary',
    name: 'Summary & Metadata',
    icon: Database,
    description: 'Overview of dataset structure, size, and basic metadata information'
  },
  {
    id: 'eda',
    name: 'Exploratory Data Analysis',
    icon: BarChart3,
    description: 'Interactive visualization and initial data exploration patterns'
  },
  {
    id: 'statistical',
    name: 'Statistical Profiling',
    icon: TrendingUp,
    description: 'Statistical distributions, correlations, and variable relationships'
  },
  {
    id: 'quality',
    name: 'Data Quality Assessment',
    icon: Shield,
    description: 'Data completeness, anomalies, and quality scoring analysis'
  },
  {
    id: 'target',
    name: 'Target Variable Identification',
    icon: Target,
    description: 'Identify and analyze potential outcome variables for modeling'
  },
  {
    id: 'exploration',
    name: 'AI/ML Model Exploration',
    icon: Brain,
    description: 'Explore suitable machine learning approaches and algorithms'
  },
  {
    id: 'execution',
    name: 'AI/ML Model Execution',
    icon: Play,
    description: 'Run and evaluate machine learning models with performance metrics'
  },
  {
    id: 'handoff',
    name: 'Collaborative Handoff',
    icon: FileText,
    description: 'Generate Business Requirements Document for engineering handoff'
  }
];

type AppState = 'landing' | 'uploading' | 'processing' | 'mode-selection' | 'guided-analysis' | 'free-flow';

export default function App() {
  const [appState, setAppState] = useState<AppState>('landing');
  const [uploadedDataset, setUploadedDataset] = useState<File | null>(null);
  const [uploadResponse, setUploadResponse] = useState<UploadResponse | null>(null);
  const [currentFileId, setCurrentFileId] = useState<string | null>(null);

  // Guided analysis states
  const [currentStage, setCurrentStage] = useState('summary');
  const [completedStages, setCompletedStages] = useState<string[]>([]);
  const [showChatInterface, setShowChatInterface] = useState(false);
  const [isChatMinimized, setIsChatMinimized] = useState(false);

  // Handle stage completion and save to backend
  const handleStageComplete = async (stageId: string, resultData: any = {}) => {
    if (!currentFileId) {
      console.error('No current file ID for saving analysis result');
      return;
    }

    // Map frontend stage to backend analysis type
    const stageToAnalysisType: { [key: string]: string } = {
      'summary': 'dataset_summary',
      'quality': 'data_quality',
      'eda': 'eda',
      'statistical': 'statistical_profiling',
      'target': 'target_identification',
      'exploration': 'ml_analysis',
      'execution': 'model_execution',
      'handoff': 'collaborative_handoff'
    };

    try {

      const analysisType = stageToAnalysisType[stageId];
      if (!analysisType) {
        console.error('Unknown stage ID:', stageId);
        return;
      }

      console.log('💾 Saving analysis result for stage:', stageId, 'type:', analysisType);
      console.log('📁 Current file ID:', currentFileId);
      console.log('📊 Result data:', resultData);

      await apiClient.saveAnalysisResult(currentFileId, analysisType, resultData);
      console.log('✅ Analysis result saved successfully');

      // Update local state (prevent duplicates)
      setCompletedStages(prev => {
        console.log('🔍 Current completed stages:', prev);
        console.log('🔍 Attempting to add stage:', stageId);

        if (prev.includes(stageId)) {
          console.log('⚠️ Stage already completed:', stageId, 'Skipping duplicate');
          return prev;
        }
        const newCompleted = [...prev, stageId];
        console.log('✅ Stage completed and saved:', stageId, 'Total completed:', newCompleted);
        console.log('📊 Progress calculation:', `${newCompleted.length}/${workflowStages.length} = ${Math.round((newCompleted.length / workflowStages.length) * 100)}%`);
        return newCompleted;
      });

      // Auto-advance to next stage
      const currentIndex = workflowStages.findIndex(stage => stage.id === stageId);
      if (currentIndex < workflowStages.length - 1) {
        const nextStage = workflowStages[currentIndex + 1].id;
        console.log('🔄 Auto-advancing to next stage:', nextStage);
        setCurrentStage(nextStage);
      }
    } catch (error) {
      console.error('❌ Failed to save analysis result:', error);
      console.error('Error details:', {
        stageId,
        currentFileId,
        analysisType: stageToAnalysisType[stageId],
        error: error instanceof Error ? error.message : String(error)
      });
    }
  };

  const handleUploadStart = (file: File, response: UploadResponse) => {
    console.log('🆕 NEW FILE UPLOAD - Resetting analysis state');
    setUploadedDataset(file);
    setUploadResponse(response);
    setCurrentFileId(response.file_id);
    setAppState('processing');

    // Reset analysis state for new file
    setCompletedStages([]);
    setCurrentStage('summary');
    console.log('✅ New file upload - analysis state reset to empty');
  };

  const handleFileSelect = async (fileId: string, filename: string) => {
    console.log('📁 EXISTING FILE SELECTION - Loading analysis state for:', fileId, filename);
    console.log('Current app state before selection:', appState);
    try {
      // Clear analysis cache to ensure fresh analysis for the selected file
      console.log('Clearing analysis cache for fresh analysis...');
      await apiClient.clearAnalysisCache();

      // Reset completed stages to prevent accumulation from previous files
      console.log('Resetting completed stages for fresh file selection');
      setCompletedStages([]);

      // Load the actual file metadata and analysis results
      console.log('Loading file info for:', fileId);
      const fileInfo = await apiClient.getFileInfo(fileId);
      console.log('File info loaded:', fileInfo);

      console.log('Loading file results for:', fileId);
      const fileResults = await apiClient.getFileResults(fileId);
      console.log('File results loaded:', fileResults);

      // Create a mock file object for the selected file
      const mockFile = new File([], filename, { type: 'text/csv' });
      const mockResponse: UploadResponse = {
        success: true,
        message: 'File loaded successfully',
        file_id: fileId,
        filename: filename,
        file_path: fileInfo.file_path || '',
        file_size: fileInfo.file_size || 0,
        columns: fileInfo.columns || [],
        rows: fileInfo.rows || 0
      };

      setUploadedDataset(mockFile);
      setUploadResponse(mockResponse);
      setCurrentFileId(fileId);

      // Load existing analysis results and set completed stages
      if (fileResults.results && fileResults.results.length > 0) {
        console.log('Loading existing analysis results:', fileResults.results);

        // Map backend analysis types to frontend stages
        const analysisTypeToStage: { [key: string]: string } = {
          'dataset_summary': 'summary',
          'data_quality': 'quality',
          'cardinality': 'quality', // Cardinality is part of data quality
          'eda': 'eda',
          'statistical_profiling': 'statistical',
          'target_identification': 'target',
          'ml_analysis': 'exploration',
          'model_execution': 'execution',
          'collaborative_handoff': 'handoff'
        };

        const completedStages = fileResults.results
          .map(result => {
            const stage = analysisTypeToStage[result.analysis_type];
            console.log(`Mapping analysis type '${result.analysis_type}' to stage '${stage}'`);
            return stage;
          })
          .filter(stage => stage !== undefined);

        console.log('Mapped completed stages:', completedStages);
        setCompletedStages(completedStages);
        console.log('✅ Existing file loaded - completed stages:', completedStages);

        // Set the current stage to the next incomplete stage using the loaded stages
        const allStages = ['summary', 'quality', 'eda', 'statistical', 'target', 'exploration', 'execution', 'handoff'];
        const nextStage = allStages.find(stage => !completedStages.includes(stage)) || 'summary';
        console.log('Setting current stage to:', nextStage);
        setCurrentStage(nextStage);
      } else {
        console.log('No existing analysis results found, resetting to empty state');
        setCompletedStages([]);
        console.log('✅ Existing file loaded - no analysis results, starting fresh');

        // Set the current stage to the first stage since no analysis is completed
        setCurrentStage('summary');
        console.log('Setting current stage to: summary');
      }

      // If we're on the landing page, navigate to mode selection
      if (appState === 'landing') {
        console.log('🔄 Navigating from landing to mode-selection');
        setAppState('mode-selection');
      } else {
        console.log('🔄 Staying in current app state:', appState);
      }
      console.log('✅ File selection completed successfully');
    } catch (error) {
      console.error('Error loading file:', error);
    }
  };


  const handleProcessingComplete = () => {
    setAppState('mode-selection');
  };

  const handleModeSelection = (mode: 'guided' | 'freeflow') => {
    if (mode === 'guided') {
      setAppState('guided-analysis');
      setCurrentStage('summary');
    } else {
      setAppState('free-flow');
    }
  };

  const handleBackToModeSelection = () => {
    setAppState('mode-selection');
  };


  const toggleChatInterface = () => {
    if (showChatInterface && !isChatMinimized) {
      setIsChatMinimized(true);
    } else if (isChatMinimized) {
      setIsChatMinimized(false);
    } else {
      setShowChatInterface(true);
      setIsChatMinimized(false);
    }
  };

  const renderCurrentStage = () => {
    switch (currentStage) {
      case 'summary':
        return <SummaryMetadata
          onComplete={() => handleStageComplete('summary')}
          uploadResponse={uploadResponse}
        />;
      case 'eda':
        return <ExploratoryAnalysis
          onComplete={() => handleStageComplete('eda')}
          uploadResponse={uploadResponse}
        />;
      case 'statistical':
        return <StatisticalProfiling
          onComplete={() => handleStageComplete('statistical')}
          uploadResponse={uploadResponse}
        />;
      case 'quality':
        return <DataQualityAssessment
          onComplete={() => handleStageComplete('quality')}
          uploadResponse={uploadResponse}
        />;
      case 'target':
        return <TargetVariableIdentification
          onComplete={() => handleStageComplete('target')}
          uploadResponse={uploadResponse}
        />;
      case 'exploration':
        return <ModelExploration
          onComplete={() => handleStageComplete('exploration')}
          uploadResponse={uploadResponse}
        />;
      case 'execution':
        return <ModelExecution
          onComplete={() => handleStageComplete('execution')}
          uploadResponse={uploadResponse}
        />;
      case 'handoff':
        return <CollaborativeHandoff
          onComplete={() => handleStageComplete('handoff')}
          uploadResponse={uploadResponse}
        />;
      default:
        return <SummaryMetadata
          onComplete={() => handleStageComplete('summary')}
          uploadResponse={uploadResponse}
        />;
    }
  };

  // Landing Page
  if (appState === 'landing') {
    return (
      <div className="min-h-screen bg-gradient-to-br from-green-50 via-white to-green-50">
        <EnterpriseHeader />

        <main className="w-full px-6 py-16">
          {/* Hero Section */}
          <div className="text-center mb-16">
            <div className="flex justify-center mb-8">
              <img
                src="/src/assets/Algoleap.png"
                alt="algoleap"
                className="h-16 w-auto"
              />
            </div>
            <h1 className="text-4xl font-medium text-gray-900 mb-6 max-w-4xl mx-auto">
              Structured Data Analysis Platform for Enterprise Teams
            </h1>
            <p className="text-xl text-gray-600 mb-8 max-w-3xl mx-auto leading-relaxed">
              Transform your data exploration with AI-guided workflows that prevent analysis paralysis
              and deliver actionable insights through collaborative handoffs.
            </p>
          </div>

          {/* Upload Section */}
          <div className="max-w-4xl mx-auto">
            <DatasetUpload
              onUploadComplete={handleUploadStart}
              onFileSelect={handleFileSelect}
            />
          </div>

          {/* Features Grid */}
          <div className="grid md:grid-cols-2 gap-8 mb-16 mt-16">
            <Card className="bg-white/80 backdrop-blur-sm border-green-200 hover:shadow-lg transition-shadow">
              <CardContent className="p-8">
                <div className="flex items-center gap-3 mb-4">
                  <div className="p-2 bg-green-100 rounded-lg">
                    <BarChart3 className="w-6 h-6 text-green-600" />
                  </div>
                  <h3 className="text-xl font-medium text-gray-900">Guided Analysis Workflow</h3>
                </div>
                <p className="text-gray-600 mb-4">
                  Follow a structured 8-step journey through data analysis with intelligent prompts
                  and nudges that prevent overwhelm and minimize unnecessary complexity.
                </p>
                <ul className="space-y-2 text-sm text-gray-600">
                  <li className="flex items-center gap-2">
                    <div className="w-1.5 h-1.5 bg-green-500 rounded-full"></div>
                    Exploratory Data Analysis (EDA)
                  </li>
                  <li className="flex items-center gap-2">
                    <div className="w-1.5 h-1.5 bg-green-500 rounded-full"></div>
                    Statistical Profiling & Quality Assessment
                  </li>
                  <li className="flex items-center gap-2">
                    <div className="w-1.5 h-1.5 bg-green-500 rounded-full"></div>
                    AI/ML Model Development & Execution
                  </li>
                </ul>
              </CardContent>
            </Card>

            <Card className="bg-white/80 backdrop-blur-sm border-green-200 hover:shadow-lg transition-shadow">
              <CardContent className="p-8">
                <div className="flex items-center gap-3 mb-4">
                  <div className="p-2 bg-blue-100 rounded-lg">
                    <MessageCircleQuestion className="w-6 h-6 text-blue-600" />
                  </div>
                  <h3 className="text-xl font-medium text-gray-900">Free Flow Analysis</h3>
                </div>
                <p className="text-gray-600 mb-4">
                  Ask any questions about your data in natural language and get instant AI-powered
                  insights, visualizations, and recommendations tailored to your specific needs.
                </p>
                <ul className="space-y-2 text-sm text-gray-600">
                  <li className="flex items-center gap-2">
                    <div className="w-1.5 h-1.5 bg-blue-500 rounded-full"></div>
                    Natural language data questions
                  </li>
                  <li className="flex items-center gap-2">
                    <div className="w-1.5 h-1.5 bg-blue-500 rounded-full"></div>
                    Instant AI-powered insights
                  </li>
                  <li className="flex items-center gap-2">
                    <div className="w-1.5 h-1.5 bg-blue-500 rounded-full"></div>
                    Custom analysis on demand
                  </li>
                  <li className="flex items-center gap-2">
                    <div className="w-1.5 h-1.5 bg-blue-500 rounded-full"></div>
                    Interactive exploration
                  </li>
                </ul>
              </CardContent>
            </Card>
          </div>
        </main>
      </div>
    );
  }

  // Upload Processing
  if (appState === 'processing' && uploadedDataset) {
    return (
      <UploadProgress
        file={uploadedDataset}
        onComplete={handleProcessingComplete}
      />
    );
  }

  // Mode Selection
  if (appState === 'mode-selection' && uploadedDataset) {
    return (
      <AnalysisModeSelector
        uploadedFile={uploadedDataset}
        onSelectMode={handleModeSelection}
      />
    );
  }

  // Free Flow Analysis
  if (appState === 'free-flow' && uploadedDataset && uploadResponse) {
    return (
      <FreeFlowAnalysis
        uploadedFile={uploadedDataset}
        uploadResponse={uploadResponse}
        onBack={handleBackToModeSelection}
      />
    );
  }

  // Guided Analysis
  if (appState === 'guided-analysis' && uploadedDataset) {
    return (
      <SidebarProvider>
        <div className="flex h-screen bg-gradient-to-br from-green-50 via-white to-green-50">
          <WorkflowSidebar
            stages={workflowStages}
            currentStage={currentStage}
            completedStages={completedStages}
            onStageSelect={setCurrentStage}
          />

          <div className="flex-1 flex flex-col">
            {/* Workflow Header */}
            <WorkflowHeader
              stages={workflowStages}
              currentStage={currentStage}
              completedStages={completedStages}
              onStageSelect={setCurrentStage}
              onToggleChat={toggleChatInterface}
              onUploadDataset={() => setAppState('landing')}
              onCustomQuestion={() => setAppState('free-flow')}
              onShowOverview={handleBackToModeSelection}
              currentFileId={currentFileId || undefined}
              onFileSelect={handleFileSelect}
            />

            {/* Main Content Area */}
            <main className="flex-1 overflow-y-auto">
              <div className="h-full py-6 px-6">
                <div className="w-full h-full">
                  {/* Dataset Status Alert */}
                  <Alert className="mb-6 border-green-200 bg-green-50">
                    <Database className="w-4 h-4 text-green-600" />
                    <AlertDescription className="text-green-800">
                      <strong>Dataset loaded:</strong> {uploadedDataset.name} • Ready for analysis
                    </AlertDescription>
                  </Alert>

                  {/* Stage Content */}
                  <div className="h-full">
                    {renderCurrentStage()}
                  </div>
                </div>
              </div>
            </main>
          </div>

          {/* Chat Interface */}
          {(showChatInterface || isChatMinimized) && (
            <ChatInterface
              onNavigate={(stageId) => setCurrentStage(stageId)}
              onRunAnalysis={(type, params) => {
                console.log('Run analysis:', type, params);
              }}
              isMinimized={isChatMinimized}
              onToggleMinimize={() => setIsChatMinimized(!isChatMinimized)}
              onClose={() => {
                setShowChatInterface(false);
                setIsChatMinimized(false);
              }}
              uploadResponse={uploadResponse}
            />
          )}
        </div>
      </SidebarProvider>
    );
  }

  // Fallback to landing
  return (
    <div className="min-h-screen bg-gradient-to-br from-green-50 via-white to-green-50 flex items-center justify-center">
      <div className="text-center">
        <h1 className="text-2xl font-medium text-gray-900 mb-4">Loading...</h1>
        <p className="text-gray-600">Please wait while we initialize the application.</p>
      </div>
    </div>
  );
}