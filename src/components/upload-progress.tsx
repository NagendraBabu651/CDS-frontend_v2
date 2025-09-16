import React, { useEffect, useState } from 'react';
import { Card, CardContent } from './ui/card';
import { Progress } from './ui/progress';
import { Badge } from './ui/badge';
import {
  Upload,
  CheckCircle2,
  Database,
  BarChart3,
  Search,
  FileText,
  Zap
} from 'lucide-react';

interface UploadProgressProps {
  file: File;
  onComplete: () => void;
}

const steps = [
  { id: 'upload', label: 'Uploading file', icon: Upload, duration: 2000 },
  { id: 'validate', label: 'Validating data structure', icon: Database, duration: 1500 },
  { id: 'analyze', label: 'Initial data profiling', icon: BarChart3, duration: 2000 },
  { id: 'index', label: 'Building search indices', icon: Search, duration: 1500 },
  { id: 'prepare', label: 'Preparing analysis environment', icon: FileText, duration: 1000 },
  { id: 'ready', label: 'Ready for analysis!', icon: Zap, duration: 500 }
];

export function UploadProgress({ file, onComplete }: UploadProgressProps) {
  const [currentStep, setCurrentStep] = useState(0);
  const [progress, setProgress] = useState(0);
  const [stepProgress, setStepProgress] = useState(0);

  useEffect(() => {
    if (currentStep >= steps.length) {
      setTimeout(onComplete, 500);
      return;
    }

    const step = steps[currentStep];
    const stepStartTime = Date.now();

    const interval = setInterval(() => {
      const elapsed = Date.now() - stepStartTime;
      const stepProg = Math.min(100, (elapsed / step.duration) * 100);
      setStepProgress(stepProg);

      const overallProgress = ((currentStep * 100) + stepProg) / steps.length;
      setProgress(overallProgress);

      if (stepProg >= 100) {
        clearInterval(interval);
        setCurrentStep(prev => prev + 1);
        setStepProgress(0);
      }
    }, 50);

    return () => clearInterval(interval);
  }, [currentStep, onComplete]);

  const formatFileSize = (bytes: number) => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-green-50 via-white to-green-50 flex items-center justify-center p-6">
      <div className="max-w-2xl w-full">
        <Card className="bg-white/90 backdrop-blur-sm border-green-200 shadow-xl">
          <CardContent className="p-8">
            {/* Header */}
            <div className="text-center mb-8">
              <div className="flex justify-center mb-4">
                <div className="p-4 bg-green-100 rounded-full">
                  <Upload className="w-8 h-8 text-green-600" />
                </div>
              </div>
              <h2 className="text-2xl font-medium text-gray-900 mb-2">
                Processing Your Dataset
              </h2>
              <p className="text-gray-600">
                We're analyzing your data and preparing the optimal analysis environment.
              </p>
            </div>

            {/* File Info */}
            <div className="bg-gray-50 rounded-lg p-4 mb-6">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <FileText className="w-5 h-5 text-gray-500" />
                  <div>
                    <div className="font-medium text-gray-900">{file.name}</div>
                    <div className="text-sm text-gray-600">{formatFileSize(file.size)}</div>
                  </div>
                </div>
                <Badge variant="outline" className="border-green-300 text-green-700">
                  {file.type || 'CSV'}
                </Badge>
              </div>
            </div>

            {/* Progress Bar */}
            <div className="mb-6">
              <div className="flex justify-between items-center mb-2">
                <span className="text-sm font-medium text-gray-700">Overall Progress</span>
                <span className="text-sm text-green-600 font-medium">{Math.round(progress)}%</span>
              </div>
              <Progress value={progress} className="w-full h-3" />
            </div>

            {/* Steps */}
            <div className="space-y-4">
              {steps.map((step, index) => {
                const isActive = index === currentStep;
                const isCompleted = index < currentStep;
                const IconComponent = step.icon;

                return (
                  <div key={step.id} className="flex items-center gap-4">
                    <div className={`flex-shrink-0 w-8 h-8 rounded-full flex items-center justify-center transition-all ${isCompleted
                        ? 'bg-green-100 text-green-600'
                        : isActive
                          ? 'bg-blue-100 text-blue-600'
                          : 'bg-gray-100 text-gray-400'
                      }`}>
                      {isCompleted ? (
                        <CheckCircle2 className="w-5 h-5" />
                      ) : (
                        <IconComponent className="w-5 h-5" />
                      )}
                    </div>

                    <div className="flex-1">
                      <div className={`font-medium transition-colors ${isActive ? 'text-blue-700' : isCompleted ? 'text-green-700' : 'text-gray-500'
                        }`}>
                        {step.label}
                      </div>

                      {isActive && (
                        <div className="mt-1">
                          <Progress value={stepProgress} className="w-full h-1" />
                        </div>
                      )}
                    </div>

                    {isActive && (
                      <div className="flex-shrink-0">
                        <div className="w-4 h-4 border-2 border-blue-600 border-t-transparent rounded-full animate-spin" />
                      </div>
                    )}
                  </div>
                );
              })}
            </div>

            {/* Info Footer */}
            <div className="mt-8 p-4 bg-blue-50 rounded-lg border border-blue-200">
              <div className="flex items-start gap-3">
                <div className="p-1 bg-blue-100 rounded">
                  <Zap className="w-4 h-4 text-blue-600" />
                </div>
                <div className="text-sm text-blue-800">
                  <div className="font-medium mb-1">AI-Powered Analysis Ready</div>
                  <div className="text-blue-700">
                    Our platform is automatically detecting data patterns, identifying key variables,
                    and preparing intelligent analysis suggestions tailored to your dataset.
                  </div>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}