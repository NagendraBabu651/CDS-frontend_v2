import React, { useState, useEffect } from 'react';
import { Button } from './ui/button';
import { Badge } from './ui/badge';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from './ui/dialog';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from './ui/select';
import { Input } from './ui/input';
import { Textarea } from './ui/textarea';
import {
  MessageCircle,
  Menu,
  ChevronDown,
  Zap,
  HelpCircle,
  Upload,
  Settings,
  ArrowRight,
  Database,
  FileText,
  RefreshCw,
  Trash2
} from 'lucide-react';
import { apiClient, FileWithResults } from '../services/api';

interface WorkflowStage {
  id: string;
  name: string;
  icon: React.ComponentType<any>;
  description: string;
}

interface WorkflowHeaderProps {
  stages: WorkflowStage[];
  currentStage: string;
  completedStages: string[];
  onStageSelect: (stageId: string) => void;
  onToggleChat: () => void;
  onUploadDataset: () => void;
  onCustomQuestion: (question: string, context?: string) => void;
  onShowOverview?: () => void;
  currentFileId?: string;
  onFileSelect?: (fileId: string, filename: string) => void;
}

export function WorkflowHeader({
  stages,
  currentStage,
  completedStages,
  onStageSelect,
  onToggleChat,
  onUploadDataset,
  onCustomQuestion,
  onShowOverview,
  currentFileId,
  onFileSelect
}: WorkflowHeaderProps) {
  const [customQuestionOpen, setCustomQuestionOpen] = useState(false);
  const [questionText, setQuestionText] = useState('');
  const [questionContext, setQuestionContext] = useState('');
  const [availableFiles, setAvailableFiles] = useState<FileWithResults[]>([]);
  const [loadingFiles, setLoadingFiles] = useState(false);
  const [fileDropdownOpen, setFileDropdownOpen] = useState(false);

  const currentStageInfo = stages.find(stage => stage.id === currentStage);

  useEffect(() => {
    loadAvailableFiles();
  }, []);

  const loadAvailableFiles = async () => {
    if (!onFileSelect) return; // Only load if file selection is enabled

    try {
      setLoadingFiles(true);
      const response = await apiClient.getFilesWithResults();
      console.log('Files response:', response);
      console.log('Files count:', response.files.length);
      setAvailableFiles(response.files);
    } catch (error) {
      console.error('Failed to load files:', error);
      setAvailableFiles([]); // Clear files on error
    } finally {
      setLoadingFiles(false);
    }
  };

  const handleFileSelect = (fileId: string) => {
    const selectedFile = availableFiles.find(f => f.file_id === fileId);
    if (selectedFile && onFileSelect) {
      onFileSelect(fileId, selectedFile.filename);
    }
  };

  const handleDeleteFile = async (fileId: string) => {
    if (!confirm('Are you sure you want to delete this file and all its analysis results?')) {
      return;
    }

    try {
      await apiClient.deleteFile(fileId);
      await loadAvailableFiles(); // Reload the list
    } catch (error) {
      console.error('Failed to delete file:', error);
    }
  };

  const handleCustomQuestion = () => {
    if (questionText.trim()) {
      onCustomQuestion(questionText, questionContext);
      setCustomQuestionOpen(false);
      setQuestionText('');
      setQuestionContext('');
    }
  };

  const getStageStatus = (stageId: string) => {
    if (completedStages.includes(stageId)) return 'completed';
    if (currentStage === stageId) return 'current';
    return 'pending';
  };

  return (
    <div className="bg-white/80 backdrop-blur-sm border-b border-green-200 sticky top-0 z-40">
      <div className="px-6 py-4">
        {/* Main Header Row */}
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center bg-green-50 border border-green-200 rounded-lg">
            {/* Stage Navigation Dropdown */}
            <Select value={currentStage} onValueChange={onStageSelect}>
              <SelectTrigger className="w-50 bg-transparent border-none shadow-none">
                <div className="flex items-center gap-2">
                  <Menu className="w-4 h-4" />
                  <SelectValue placeholder="Jump to stage..." />
                </div>
              </SelectTrigger>
              <SelectContent>
                {stages.map((stage, index) => {
                  const status = getStageStatus(stage.id);
                  return (
                    <SelectItem key={stage.id} value={stage.id}>
                      <div className="flex items-center gap-3 w-full">
                        <div className={`w-6 h-6 rounded-full text-xs flex items-center justify-center ${status === 'completed' ? 'bg-green-100 text-green-700' :
                          status === 'current' ? 'bg-blue-100 text-blue-700' :
                            'bg-gray-100 text-gray-500'
                          }`}>
                          {index + 1}
                        </div>
                        <div className="flex-1">
                          <div className="font-medium">{stage.name}</div>
                          <div className="text-xs text-gray-600">{stage.description}</div>
                        </div>
                        {status === 'completed' && (
                          <Badge variant="secondary" className="bg-green-100 text-green-700 text-xs">
                            ✓
                          </Badge>
                        )}
                      </div>
                    </SelectItem>
                  );
                })}
              </SelectContent>
            </Select>

            {/* Stage Completion Status */}
            <div className="flex items-center gap-3 ml-auto">
              <div className="flex items-center gap-2">
                <div className="text-sm font-medium text-green-800">
                  {stages.findIndex(s => s.id === currentStage) + 1} out of {stages.length}
                </div>
                <div className="text-xs text-green-600">steps</div>
              </div>
              {completedStages.length > 0 && (
                <div className="flex items-center gap-1">
                  <Badge className="bg-green-100 text-green-700 text-xs">
                    {completedStages.length} completed
                  </Badge>
                </div>
              )}
            </div>
          </div>

          <div className="flex items-center gap-2">
            {/* Chat Button */}
            <Button
              variant="outline"
              onClick={onToggleChat}
              className="border-green-300 text-green-700 hover:bg-green-50"
            >
              <MessageCircle className="w-4 h-4 mr-2" />
              AI Assistant
            </Button>

            {/* Upload Dataset */}
            <Button
              variant="outline"
              onClick={onUploadDataset}
              className="border-blue-300 text-blue-700 hover:bg-blue-50"
            >
              <Upload className="w-4 h-4 mr-2" />
              Upload Dataset
            </Button>
          </div>
        </div>

        {/* Quick Actions Row */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            {/* File Selection Dropdown */}
            {onFileSelect && availableFiles.length > 0 && (
              <Select
                value={currentFileId || ''}
                onValueChange={handleFileSelect}
                onOpenChange={setFileDropdownOpen}
              >
                <SelectTrigger className="w-64">
                  <div className="flex items-center gap-2">
                    <Database className="w-4 h-4" />
                    <SelectValue placeholder="Select dataset...">
                      {currentFileId && availableFiles.find(f => f.file_id === currentFileId)?.filename}
                    </SelectValue>
                  </div>
                  <ChevronDown className="w-4 h-4 text-gray-400" />
                </SelectTrigger>
                <SelectContent>
                  {availableFiles.map((file) => (
                    <div key={file.file_id} className="flex items-center gap-2 p-2 hover:bg-gray-50 rounded">
                      <SelectItem value={file.file_id} className="flex-1 p-0">
                        <div className="flex items-center gap-3 w-full">
                          <FileText className="w-4 h-4 text-blue-500" />
                          <div className="flex-1 min-w-0">
                            <div className="font-medium truncate">{file.filename}</div>
                            <div className="text-xs text-gray-600">
                              {file.rows.toLocaleString()} rows • {file.analysis_results.length} analysis
                            </div>
                          </div>
                          {file.analysis_results.length > 0 && (
                            <Badge variant="secondary" className="bg-green-100 text-green-700 text-xs">
                              {file.analysis_results.length}
                            </Badge>
                          )}
                        </div>
                      </SelectItem>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={(e) => {
                          e.stopPropagation();
                          handleDeleteFile(file.file_id);
                        }}
                        className="text-red-600 hover:text-red-700 hover:bg-red-50 p-1 h-6 w-6 flex-shrink-0"
                        title="Delete file"
                      >
                        <Trash2 className="h-3 w-3" />
                      </Button>
                    </div>
                  ))}
                </SelectContent>
              </Select>
            )}

            {/* File Management Buttons */}
            {onFileSelect && (
              <div className="flex items-center gap-2">
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={loadAvailableFiles}
                  disabled={loadingFiles}
                  className="text-gray-600 hover:text-gray-900"
                >
                  <RefreshCw className={`w-4 h-4 ${loadingFiles ? 'animate-spin' : ''}`} />
                </Button>
              </div>
            )}


            {/* Custom Question Dialog */}
            <Dialog open={customQuestionOpen} onOpenChange={setCustomQuestionOpen}>
              <DialogTrigger asChild>
                <Button variant="outline" className="border-purple-300 text-purple-700 hover:bg-purple-50">
                  <Zap className="w-4 h-4 mr-2" />
                  Ask Custom Question
                </Button>
              </DialogTrigger>
              <DialogContent className="max-w-lg">
                <DialogHeader>
                  <DialogTitle className="flex items-center gap-2 text-purple-800">
                    <Zap className="w-5 h-5" />
                    Ask a Custom Question
                  </DialogTitle>
                </DialogHeader>
                <div className="space-y-4">
                  <div>
                    <label className="text-sm font-medium text-gray-700 mb-2 block">
                      What would you like to analyze or explore?
                    </label>
                    <Textarea
                      placeholder="e.g., What's the correlation between customer age and purchase frequency? Or, Show me customers most likely to churn..."
                      value={questionText}
                      onChange={(e) => setQuestionText(e.target.value)}
                      className="min-h-[80px]"
                    />
                  </div>

                  <div>
                    <label className="text-sm font-medium text-gray-700 mb-2 block">
                      Additional context (optional)
                    </label>
                    <Input
                      placeholder="e.g., Focus on high-value customers, Last 6 months data..."
                      value={questionContext}
                      onChange={(e) => setQuestionContext(e.target.value)}
                    />
                  </div>

                  <div className="bg-blue-50 p-3 rounded-lg border border-blue-200">
                    <div className="flex items-start gap-2">
                      <HelpCircle className="w-4 h-4 text-blue-600 mt-0.5 flex-shrink-0" />
                      <div className="text-sm text-blue-700">
                        <strong>Examples:</strong>
                        <ul className="mt-1 space-y-1 text-xs">
                          <li>• "Which variables are most predictive of purchase amount?"</li>
                          <li>• "Show me seasonal patterns in sales data"</li>
                          <li>• "Identify customer segments for targeted marketing"</li>
                          <li>• "What's the impact of promotion codes on revenue?"</li>
                        </ul>
                      </div>
                    </div>
                  </div>

                  <div className="flex gap-3 justify-end">
                    <Button
                      variant="outline"
                      onClick={() => setCustomQuestionOpen(false)}
                    >
                      Cancel
                    </Button>
                    <Button
                      onClick={handleCustomQuestion}
                      disabled={!questionText.trim()}
                      className="bg-purple-600 hover:bg-purple-700 text-white"
                    >
                      Analyze Question
                      <ArrowRight className="w-4 h-4 ml-2" />
                    </Button>
                  </div>
                </div>
              </DialogContent>
            </Dialog>
          </div>

          {/* Overview Button */}
          {onShowOverview && (
            <Button
              variant="ghost"
              onClick={onShowOverview}
              className="text-gray-600 hover:text-gray-900"
            >
              <Settings className="w-4 h-4 mr-2" />
              Analysis Overview
            </Button>
          )}
        </div>

        {/* Progress Bar */}
        <div className="mt-4">
          <div className="flex items-center justify-between mb-2">
            <span className="text-sm text-gray-600">Analysis Progress</span>
            <span className="text-sm font-medium text-green-600">
              {Math.min(100, Math.round((completedStages.length / stages.length) * 100))}% complete
            </span>
          </div>
          <div className="w-full bg-gray-200 rounded-full h-2">
            <div
              className="bg-green-600 h-2 rounded-full transition-all duration-300 ease-out"
              style={{ width: `${Math.min(100, (completedStages.length / stages.length) * 100)}%` }}
            />
          </div>
        </div>
      </div>
    </div>
  );
}