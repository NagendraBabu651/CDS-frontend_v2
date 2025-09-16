import React, { useState, useRef, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './ui/card';
import { Button } from './ui/button';
import { Badge } from './ui/badge';
import { Progress } from './ui/progress';
import { Alert, AlertDescription } from './ui/alert';
import {
  Upload,
  File,
  CheckCircle2,
  X,
  Database,
  AlertCircle,
  FileSpreadsheet,
  Download,
  Trash2,
  RefreshCw
} from 'lucide-react';
import { apiClient, UploadResponse, FileWithResults } from '../services/api';

interface DatasetUploadProps {
  onUploadComplete?: (file: File, uploadResponse: UploadResponse) => void;
  onClose?: () => void;
  onFileSelect?: (fileId: string, filename: string) => void;
}

export function DatasetUpload({ onUploadComplete, onClose, onFileSelect }: DatasetUploadProps) {
  const [dragActive, setDragActive] = useState(false);
  const [uploadedFile, setUploadedFile] = useState<File | null>(null);
  const [isUploading, setIsUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [uploadComplete, setUploadComplete] = useState(false);
  const [uploadResponse, setUploadResponse] = useState<UploadResponse | null>(null);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [existingFiles, setExistingFiles] = useState<FileWithResults[]>([]);
  const [loadingFiles, setLoadingFiles] = useState(false);
  const [deletingFile, setDeletingFile] = useState<string | null>(null);
  const [duplicateFile, setDuplicateFile] = useState<any>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    loadExistingFiles();
  }, []);

  const loadExistingFiles = async () => {
    try {
      setLoadingFiles(true);
      console.log('Loading existing files...');
      const response = await apiClient.getFilesWithResults();
      console.log('Loaded existing files:', response.files);
      setExistingFiles(response.files);
    } catch (error) {
      console.error('Failed to load existing files:', error);
    } finally {
      setLoadingFiles(false);
    }
  };

  const handleDeleteFile = async (fileId: string) => {
    if (!confirm('Are you sure you want to delete this file and all its analysis results?')) {
      return;
    }

    try {
      setDeletingFile(fileId);
      await apiClient.deleteFile(fileId);
      await loadExistingFiles(); // Reload the list
    } catch (error) {
      setUploadError(error instanceof Error ? error.message : 'Failed to delete file');
    } finally {
      setDeletingFile(null);
    }
  };

  const handleSelectExistingFile = (file: FileWithResults) => {
    console.log('Selecting existing file:', file);
    if (onFileSelect) {
      console.log('Calling onFileSelect with:', file.file_id, file.filename);
      onFileSelect(file.file_id, file.filename);
    } else {
      console.error('onFileSelect prop is not provided');
    }
  };

  const handleDrag = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActive(true);
    } else if (e.type === "dragleave") {
      setDragActive(false);
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);

    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      handleFile(e.dataTransfer.files[0]);
    }
  };

  const handleFileInput = (e: React.ChangeEvent<HTMLInputElement>) => {
    e.preventDefault();
    if (e.target.files && e.target.files[0]) {
      handleFile(e.target.files[0]);
    }
  };

  const handleFile = async (file: File) => {
    const validTypes = ['text/csv', 'application/vnd.ms-excel', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'];
    const maxSize = 100 * 1024 * 1024; // 100MB

    if (!validTypes.includes(file.type) && !file.name.endsWith('.csv')) {
      setUploadError('Please upload a CSV or Excel file');
      return;
    }

    if (file.size > maxSize) {
      setUploadError('File size must be less than 100MB');
      return;
    }

    setUploadedFile(file);
    setUploadError(null);
    await uploadFile(file);
  };

  const uploadFile = async (file: File, forceUpload: boolean = false) => {
    setIsUploading(true);
    setUploadProgress(0);
    setUploadError(null);
    setDuplicateFile(null);

    let progressInterval: number | null = null;

    try {
      // Simulate progress updates
      progressInterval = setInterval(() => {
        setUploadProgress(prev => {
          if (prev >= 90) {
            if (progressInterval) {
              clearInterval(progressInterval);
            }
            return 90;
          }
          return prev + 10;
        });
      }, 200);

      // Upload to backend
      const response = await apiClient.uploadFile(file, 'Dataset for analysis', forceUpload);

      if (progressInterval) {
        clearInterval(progressInterval);
      }
      setUploadProgress(100);
      setUploadResponse(response);
      setUploadComplete(true);
      setIsUploading(false);

      // Reload existing files list
      await loadExistingFiles();
    } catch (error: any) {
      if (progressInterval) {
        clearInterval(progressInterval);
      }
      setUploadProgress(0);
      setIsUploading(false);

      // Check if it's a duplicate file error
      if (error.status === 409 && error.detail?.error === 'File already exists') {
        setDuplicateFile(error.detail);
        setUploadError(`File '${file.name}' already exists. Do you want to overwrite it?`);
      } else {
        setUploadError(error instanceof Error ? error.message : 'Upload failed');
      }
    }
  };

  const handleStartAnalysis = () => {
    if (uploadedFile && uploadResponse && onUploadComplete) {
      onUploadComplete(uploadedFile, uploadResponse);
    }
  };

  const removeFile = () => {
    setUploadedFile(null);
    setUploadComplete(false);
    setUploadProgress(0);
    setUploadResponse(null);
    setUploadError(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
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
    <div className="max-w-7xl mx-auto px-6">
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Upload Section - Takes 2/3 of the width */}
        <div className="lg:col-span-2">
          <Card className="w-full bg-white/80 backdrop-blur-sm border-green-200">
            <CardHeader className="text-center">
              <CardTitle className="flex items-center justify-center gap-2 text-green-800">
                <Database className="w-6 h-6" />
                Upload Your Dataset
              </CardTitle>
              <CardDescription>
                Upload a CSV or Excel file to begin your data analysis journey
              </CardDescription>
            </CardHeader>
            <CardContent className="p-6">
              {!uploadedFile && (
                <div
                  className={`border-2 border-dashed rounded-lg p-8 text-center transition-all cursor-pointer hover:border-green-400 ${dragActive ? 'border-green-400 bg-green-50' : 'border-gray-300'
                    }`}
                  onDragEnter={handleDrag}
                  onDragLeave={handleDrag}
                  onDragOver={handleDrag}
                  onDrop={handleDrop}
                  onClick={() => fileInputRef.current?.click()}
                >
                  <div className="flex flex-col items-center space-y-4">
                    <div className="p-4 bg-green-100 rounded-full">
                      <Upload className="w-8 h-8 text-green-600" />
                    </div>
                    <div>
                      <p className="text-lg font-medium text-gray-900 mb-2">
                        Drop your dataset here, or click to browse
                      </p>
                      <p className="text-sm text-gray-600">
                        Supports CSV, XLS, XLSX files up to 100MB
                      </p>
                    </div>
                    <Button className="bg-green-600 hover:bg-green-700 text-white">
                      <FileSpreadsheet className="w-4 h-4 mr-2" />
                      Choose File
                    </Button>
                  </div>
                  <input
                    ref={fileInputRef}
                    type="file"
                    className="hidden"
                    accept=".csv,.xls,.xlsx"
                    onChange={handleFileInput}
                  />
                </div>
              )}

              {uploadedFile && (
                <div className="space-y-4">
                  <div className="flex items-center justify-between p-4 bg-gray-50 rounded-lg border">
                    <div className="flex items-center gap-3">
                      <File className="w-8 h-8 text-blue-600" />
                      <div>
                        <h4 className="font-medium text-gray-900">{uploadedFile.name}</h4>
                        <p className="text-sm text-gray-600">
                          {formatFileSize(uploadedFile.size)} • {uploadedFile.type || 'CSV'}
                        </p>
                      </div>
                    </div>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={removeFile}
                      className="text-gray-500 hover:text-red-600"
                    >
                      <X className="w-4 h-4" />
                    </Button>
                  </div>

                  {isUploading && (
                    <div className="space-y-2">
                      <div className="flex items-center gap-2">
                        <div className="w-4 h-4 border-2 border-green-600 border-t-transparent rounded-full animate-spin" />
                        <span className="text-sm text-green-700">Uploading and validating...</span>
                      </div>
                      <Progress value={uploadProgress} className="w-full" />
                    </div>
                  )}

                  {uploadComplete && (
                    <Alert className="border-green-200 bg-green-50">
                      <CheckCircle2 className="w-4 h-4 text-green-600" />
                      <AlertDescription className="text-green-800">
                        File uploaded successfully! Ready to begin analysis.
                      </AlertDescription>
                    </Alert>
                  )}
                </div>
              )}

              {/* Error Display */}
              {uploadError && (
                <Alert className="mt-4 border-red-200 bg-red-50">
                  <AlertCircle className="w-4 h-4 text-red-600" />
                  <AlertDescription className="text-red-800">
                    {uploadError}
                  </AlertDescription>
                  {duplicateFile && (
                    <div className="mt-3 space-y-2">
                      <div className="text-sm text-red-700">
                        <strong>Existing file details:</strong>
                        <ul className="mt-1 ml-4">
                          <li>• Uploaded: {new Date(duplicateFile.existing_file.upload_timestamp).toLocaleString()}</li>
                          <li>• Size: {formatFileSize(duplicateFile.existing_file.file_size)}</li>
                          <li>• Rows: {duplicateFile.existing_file.rows.toLocaleString()}</li>
                          <li>• Columns: {duplicateFile.existing_file.columns.length}</li>
                        </ul>
                      </div>
                      <div className="flex gap-2 mt-3">
                        <Button
                          size="sm"
                          onClick={() => uploadFile(uploadedFile!, true)}
                          className="bg-red-600 hover:bg-red-700 text-white"
                        >
                          Overwrite File
                        </Button>
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => {
                            setUploadError(null);
                            setDuplicateFile(null);
                          }}
                        >
                          Cancel
                        </Button>
                      </div>
                    </div>
                  )}
                </Alert>
              )}
            </CardContent>
          </Card>

          {uploadComplete && (
            <Card className="bg-gradient-to-r from-green-50 to-green-100 border-green-200 mt-6">
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-4">
                    <div className="p-2 bg-green-200 rounded-lg">
                      <CheckCircle2 className="w-6 h-6 text-green-700" />
                    </div>
                    <div>
                      <h3 className="font-medium text-green-800">Dataset Ready for Analysis</h3>
                      <p className="text-sm text-green-600">
                        Your data has been validated and is ready for the structured analysis workflow.
                      </p>
                    </div>
                  </div>
                  <div className="flex gap-3">
                    {onClose && (
                      <Button
                        variant="outline"
                        onClick={onClose}
                        className="border-green-600 text-green-600 hover:bg-green-50"
                      >
                        Cancel
                      </Button>
                    )}
                    <Button
                      onClick={handleStartAnalysis}
                      className="bg-green-600 hover:bg-green-700 text-white"
                    >
                      Start Analysis Journey
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          )}
        </div>

        {/* Existing Files Section - Takes 1/3 of the width */}
        <div className="lg:col-span-1">
          <Card className="w-full bg-white/80 backdrop-blur-sm border-blue-200 h-fit">
            <CardHeader>
              <div className="flex items-center justify-between">
                <div>
                  <CardTitle className="flex items-center gap-2 text-blue-800 text-lg">
                    <Database className="h-5 w-5" />
                    Existing Datasets
                  </CardTitle>
                  <CardDescription>
                    Manage your uploaded files
                  </CardDescription>
                </div>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={loadExistingFiles}
                  disabled={loadingFiles}
                >
                  <RefreshCw className={`h-4 w-4 ${loadingFiles ? 'animate-spin' : ''}`} />
                </Button>
              </div>
            </CardHeader>
            <CardContent>
              {existingFiles.length === 0 ? (
                <div className="text-center py-8 text-gray-500">
                  <Database className="h-12 w-12 mx-auto mb-3 text-gray-300" />
                  <p>No datasets uploaded yet</p>
                </div>
              ) : (
                <div className="space-y-3 max-h-96 overflow-y-auto">
                  {existingFiles.map((file) => (
                    <div
                      key={file.file_id}
                      className="p-3 border rounded-lg hover:bg-gray-50 transition-colors"
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div className="flex items-start gap-2 min-w-0 flex-1">
                          <FileSpreadsheet className="h-4 w-4 text-blue-500 mt-0.5 flex-shrink-0" />
                          <div className="min-w-0 flex-1">
                            <div className="font-medium text-sm truncate" title={file.filename}>
                              {file.filename}
                            </div>
                            <div className="text-xs text-gray-500 mt-1">
                              {file.rows.toLocaleString()} rows • {file.columns.length} cols
                            </div>
                            {file.analysis_results.length > 0 && (
                              <Badge variant="secondary" className="bg-green-100 text-green-700 text-xs mt-1">
                                {file.analysis_results.length} analysis
                              </Badge>
                            )}
                          </div>
                        </div>
                        <div className="flex items-center gap-1">
                          {onFileSelect && (
                            <Button
                              type="button"
                              variant="ghost"
                              size="sm"
                              onClick={(e) => {
                                e.preventDefault();
                                e.stopPropagation();
                                handleSelectExistingFile(file);
                              }}
                              className="text-blue-600 hover:text-blue-700 hover:bg-blue-50 p-1 h-6 w-6 flex-shrink-0"
                              title="View analysis results"
                            >
                              <Database className="h-3 w-3" />
                            </Button>
                          )}
                          <Button
                            type="button"
                            variant="ghost"
                            size="sm"
                            onClick={(e) => {
                              e.preventDefault();
                              e.stopPropagation();
                              handleDeleteFile(file.file_id);
                            }}
                            disabled={deletingFile === file.file_id}
                            className="text-red-600 hover:text-red-700 hover:bg-red-50 p-1 h-6 w-6 flex-shrink-0"
                            title="Delete file"
                          >
                            {deletingFile === file.file_id ? (
                              <RefreshCw className="h-3 w-3 animate-spin" />
                            ) : (
                              <Trash2 className="h-3 w-3" />
                            )}
                          </Button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}