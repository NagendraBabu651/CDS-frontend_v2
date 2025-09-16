import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './ui/card';
import { Button } from './ui/button';
import { Badge } from './ui/badge';
import { Progress } from './ui/progress';
import { Tabs, TabsContent, TabsList, TabsTrigger } from './ui/tabs';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from './ui/table';
import { Alert, AlertDescription } from './ui/alert';
import {
  Upload,
  Database,
  FileSpreadsheet,
  Calendar,
  Hash,
  Type,
  CheckCircle2,
  ArrowRight,
  AlertTriangle,
  AlertCircle
} from 'lucide-react';
import { apiClient, UploadResponse, FilePreview } from '../services/api';

interface SummaryMetadataProps {
  onComplete: () => void;
  uploadResponse?: UploadResponse;
}

export function SummaryMetadata({ onComplete, uploadResponse }: SummaryMetadataProps) {
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [isComplete, setIsComplete] = useState(false);
  const [filePreview, setFilePreview] = useState<FilePreview | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (uploadResponse) {
      loadFilePreview();
    }
  }, [uploadResponse]);

  const loadFilePreview = async () => {
    if (!uploadResponse) return;

    try {
      setIsAnalyzing(true);
      const preview = await apiClient.previewFile(uploadResponse.file_id, 10);
      setFilePreview(preview);
      setIsAnalyzing(false);
      setIsComplete(true);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load file preview');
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

  const getDataType = (value: any): string => {
    if (value === null || value === undefined) return 'Null';
    if (typeof value === 'number') return 'Number';
    if (typeof value === 'boolean') return 'Boolean';
    if (typeof value === 'string') {
      // Try to detect if it's a date
      if (!isNaN(Date.parse(value))) return 'Date';
      return 'String';
    }
    return 'Unknown';
  };

  return (
    <div className="w-full">
      <div className="space-y-6 px-6">
        {/* Dataset Overview */}
        <Card className="w-full bg-white/80 backdrop-blur-sm border-green-200">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-green-800">
              <Database className="w-5 h-5" />
              Dataset Overview
            </CardTitle>
            <CardDescription>
              Basic information and structure of your dataset
            </CardDescription>
          </CardHeader>
          <CardContent className="p-6">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-6 w-full">
              <div className="p-6 bg-green-50 rounded-lg border border-green-200 shadow-sm">
                <div className="flex items-center gap-2 mb-3">
                  <FileSpreadsheet className="w-5 h-5 text-green-600" />
                  <span className="text-sm font-semibold text-green-800">Dataset</span>
                </div>
                <p className="text-xl font-semibold text-green-900 mb-1">
                  {uploadResponse?.filename || 'Unknown'}
                </p>
                <p className="text-sm text-green-600">
                  {uploadResponse ? formatFileSize(uploadResponse.file_size) : 'Unknown size'}
                </p>
              </div>

              <div className="p-6 bg-blue-50 rounded-lg border border-blue-200 shadow-sm">
                <div className="flex items-center gap-2 mb-3">
                  <Hash className="w-5 h-5 text-blue-600" />
                  <span className="text-sm font-semibold text-blue-800">Rows</span>
                </div>
                <p className="text-xl font-semibold text-blue-900 mb-1">
                  {uploadResponse?.rows.toLocaleString() || 'Unknown'}
                </p>
                <p className="text-sm text-blue-600">Data points</p>
              </div>

              <div className="p-6 bg-purple-50 rounded-lg border border-purple-200 shadow-sm">
                <div className="flex items-center gap-2 mb-3">
                  <Type className="w-5 h-5 text-purple-600" />
                  <span className="text-sm font-semibold text-purple-800">Columns</span>
                </div>
                <p className="text-xl font-semibold text-purple-900 mb-1">
                  {uploadResponse?.columns.length || 'Unknown'}
                </p>
                <p className="text-sm text-purple-600">Variables</p>
              </div>

              <div className="p-6 bg-orange-50 rounded-lg border border-orange-200 shadow-sm">
                <div className="flex items-center gap-2 mb-3">
                  <Calendar className="w-5 h-5 text-orange-600" />
                  <span className="text-sm font-semibold text-orange-800">File Name</span>
                </div>
                <p className="text-xl font-semibold text-orange-900 mb-1 truncate" title={uploadResponse?.filename || 'Unknown'}>
                  {uploadResponse?.filename || 'Unknown'}
                </p>
                <p className="text-sm text-orange-600">Dataset identifier</p>
              </div>
            </div>

            {error && (
              <Alert className="border-red-200 bg-red-50">
                <AlertCircle className="w-4 h-4 text-red-600" />
                <AlertDescription className="text-red-800">
                  {error}
                </AlertDescription>
              </Alert>
            )}
          </CardContent>
        </Card>

        {/* Column Analysis */}
        {(isAnalyzing || isComplete) && (
          <Card className="w-full bg-white/80 backdrop-blur-sm border-green-200">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-green-800">
                <Type className="w-5 h-5" />
                Column Metadata
              </CardTitle>
              <CardDescription>
                Detailed analysis of each variable in your dataset
              </CardDescription>
            </CardHeader>
            <CardContent>
              {isAnalyzing ? (
                <div className="space-y-4">
                  <div className="flex items-center gap-3">
                    <div className="w-6 h-6 border-2 border-green-600 border-t-transparent rounded-full animate-spin" />
                    <span className="text-green-700">Analyzing column structure and data types...</span>
                  </div>
                  <Progress value={65} className="w-full" />
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Column Name</TableHead>
                        <TableHead>Data Type</TableHead>
                        <TableHead>Sample Values</TableHead>
                        <TableHead>Preview</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {uploadResponse?.columns.map((columnName, index) => {
                        const sampleValues = filePreview?.preview.slice(0, 3).map(row => row[columnName]) || [];
                        const dataType = sampleValues.length > 0 ? getDataType(sampleValues[0]) : 'Unknown';

                        return (
                          <TableRow key={index}>
                            <TableCell className="font-medium">{columnName}</TableCell>
                            <TableCell>
                              <Badge variant="outline" className="border-gray-300">
                                {dataType}
                              </Badge>
                            </TableCell>
                            <TableCell>
                              <div className="space-y-1">
                                {sampleValues.slice(0, 2).map((value, i) => (
                                  <div key={i} className="font-mono text-xs bg-gray-50 rounded px-2 py-1">
                                    {value !== null && value !== undefined ? String(value) : 'null'}
                                  </div>
                                ))}
                              </div>
                            </TableCell>
                            <TableCell>
                              <Badge variant="secondary" className="bg-green-100 text-green-700 text-xs">
                                <CheckCircle2 className="w-3 h-3 mr-1" />
                                Available
                              </Badge>
                            </TableCell>
                          </TableRow>
                        );
                      })}
                    </TableBody>
                  </Table>
                </div>
              )}
            </CardContent>
          </Card>
        )}

        {/* Action Button */}
        {isComplete && (
          <Card className="bg-gradient-to-r from-green-50 to-green-100 border-green-200">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="font-medium text-green-800 mb-1">Summary Complete</h3>
                  <p className="text-sm text-green-600">
                    Dataset structure analyzed successfully. Ready to proceed with exploratory analysis.
                  </p>
                </div>
                <Button
                  onClick={onComplete}
                  className="bg-green-600 hover:bg-green-700 text-white"
                >
                  Continue to EDA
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