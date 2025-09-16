// API client for backend communication
const API_BASE_URL = 'http://localhost:8000/api';

export interface UploadResponse {
    success: boolean;
    message: string;
    file_id: string;
    filename: string;
    file_path: string;
    file_size: number;
    columns: string[];
    rows: number;
}

export interface AnalysisResult {
    file_id: string;
    analysis_type: string;
    result_data: any;
    timestamp: string;
    selected_variable?: string;
}

export interface FileWithResults {
    file_id: string;
    filename: string;
    file_size: number;
    columns: string[];
    rows: number;
    upload_timestamp: string;
    description?: string;
    analysis_results: AnalysisResult[];
}

export interface FileInfo {
    file_id: string;
    original_filename: string;
    stored_filename: string;
    file_path: string;
    file_size: number;
    columns: string[];
    rows: number;
    description?: string;
    upload_timestamp: string;
}

export interface FilePreview {
    preview: Record<string, any>[];
    total_rows: number;
    columns: string[];
}

export interface QAResponse {
    answer: string;
    error?: string;
    overall_missing_value_percentage?: number;
    duplicate_row_percentage?: number;
    constant_column_percentage?: number;
    mixed_type_column_percentage?: number;
    num_rows?: number;
    num_columns?: number;
    column_names?: string[];
    data_types?: Record<string, string>;
    memory_usage_mb?: number;
    cardinality_data?: Record<string, number>;
    eda_data?: any;
    ml_data?: any;
}

class ApiClient {
    private baseUrl: string;

    constructor(baseUrl: string = API_BASE_URL) {
        this.baseUrl = baseUrl;
    }

    private async request<T>(
        endpoint: string,
        options: RequestInit = {},
        timeout: number = 10000
    ): Promise<T> {
        const url = `${this.baseUrl}${endpoint}`;

        const controller = new AbortController();
        const timeoutId = setTimeout(() => controller.abort(), timeout);

        try {
            const defaultOptions: RequestInit = {
                headers: {
                    'Content-Type': 'application/json',
                    ...options.headers,
                },
                signal: controller.signal,
            };

            const response = await fetch(url, { ...defaultOptions, ...options });
            clearTimeout(timeoutId);

            if (!response.ok) {
                const errorText = await response.text();
                throw new Error(`API Error: ${response.status} - ${errorText}`);
            }

            return response.json();
        } catch (error) {
            clearTimeout(timeoutId);
            if (error instanceof Error && error.name === 'AbortError') {
                throw new Error(`Request timeout after ${timeout}ms`);
            }
            throw error;
        }
    }

    private async uploadRequest<T>(
        endpoint: string,
        formData: FormData
    ): Promise<T> {
        const url = `${this.baseUrl}${endpoint}`;

        const response = await fetch(url, {
            method: 'POST',
            body: formData,
        });

        if (!response.ok) {
            const errorText = await response.text();
            throw new Error(`Upload Error: ${response.status} - ${errorText}`);
        }

        return response.json();
    }

    // File upload
    async uploadFile(file: File, description?: string, forceUpload?: boolean): Promise<UploadResponse> {
        const formData = new FormData();
        formData.append('file', file);
        if (description) {
            formData.append('description', description);
        }
        if (forceUpload) {
            formData.append('force_upload', 'true');
        }

        return this.uploadRequest<UploadResponse>('/upload/upload', formData);
    }

    // File management
    async listFiles(): Promise<{ files: FileInfo[] }> {
        return this.request<{ files: FileInfo[] }>('/upload/files');
    }

    async getFileInfo(fileId: string): Promise<FileInfo> {
        return this.request<FileInfo>(`/upload/files/${fileId}`);
    }

    async deleteFile(fileId: string): Promise<{ success: boolean; message: string }> {
        return this.request<{ success: boolean; message: string }>(`/upload/files/${fileId}`, {
            method: 'DELETE',
        });
    }

    // File Management with Results
    async getFilesWithResults(): Promise<{ files: FileWithResults[] }> {
        return this.request<{ files: FileWithResults[] }>('/upload/files-with-results');
    }

    async getFileResults(fileId: string): Promise<{ results: AnalysisResult[] }> {
        return this.request<{ results: AnalysisResult[] }>(`/upload/files/${fileId}/results`);
    }

    async deleteAnalysisResult(fileId: string, analysisType: string, selectedVariable?: string): Promise<{ message: string }> {
        const params = selectedVariable ? `?selected_variable=${selectedVariable}` : '';
        return this.request<{ message: string }>(`/upload/files/${fileId}/results/${analysisType}${params}`, {
            method: 'DELETE',
        });
    }

    async previewFile(fileId: string, rows?: number): Promise<FilePreview> {
        const params = rows ? `?rows=${rows}` : '';
        return this.request<FilePreview>(`/upload/files/${fileId}/preview${params}`, {}, 30000); // 30 second timeout for file preview
    }

    // Q&A and Analysis
    async askQuestion(fileId: string, question: string, selectedVariable?: string): Promise<QAResponse> {
        return this.request<QAResponse>(`/upload/files/${fileId}/qa`, {
            method: 'POST',
            body: JSON.stringify({ question, selected_variable: selectedVariable }),
        }, 60000); // 60 second timeout for analysis requests
    }

    // Streaming Q&A for real-time responses
    async askQuestionStream(
        fileId: string,
        question: string,
        onChunk: (chunk: any) => void,
        onComplete: (data: any) => void,
        onError: (error: Error) => void
    ): Promise<void> {
        const url = `${this.baseUrl}/upload/files/${fileId}/qa`;

        try {
            const response = await fetch(url, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({ question }),
            });

            if (!response.ok) {
                throw new Error(`Streaming Error: ${response.status}`);
            }

            const reader = response.body?.getReader();
            if (!reader) {
                throw new Error('No response body reader available');
            }

            const decoder = new TextDecoder();
            let buffer = '';

            while (true) {
                const { done, value } = await reader.read();

                if (done) break;

                buffer += decoder.decode(value, { stream: true });
                const lines = buffer.split('\n');
                buffer = lines.pop() || '';

                for (const line of lines) {
                    if (line.startsWith('data: ')) {
                        try {
                            const data = JSON.parse(line.slice(6));
                            if (data.type === 'complete') {
                                onComplete(data);
                            } else {
                                onChunk(data);
                            }
                        } catch (e) {
                            console.warn('Failed to parse streaming data:', line);
                        }
                    }
                }
            }
        } catch (error) {
            onError(error as Error);
        }
    }

    // Clear analysis cache
    async clearAnalysisCache(): Promise<void> {
        const response = await fetch(`${API_BASE_URL}/upload/clear-cache`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
        });

        if (!response.ok) {
            throw new Error(`Failed to clear analysis cache: ${response.status}`);
        }
    }

    // Save analysis result
    async saveAnalysisResult(fileId: string, analysisType: string, resultData: any, selectedVariable?: string): Promise<void> {
        const response = await fetch(`${API_BASE_URL}/upload/save-result`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({
                file_id: fileId,
                analysis_type: analysisType,
                result_data: resultData,
                selected_variable: selectedVariable
            }),
        });

        if (!response.ok) {
            throw new Error(`Failed to save analysis result: ${response.status}`);
        }
    }

    // Health check
    async healthCheck(): Promise<{ status: string }> {
        return this.request<{ status: string }>('/health');
    }
}

export const apiClient = new ApiClient();
export default apiClient;
