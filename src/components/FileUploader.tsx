'use client';

import { useState, useCallback } from 'react';
import { useDropzone } from 'react-dropzone';
import { Upload, File, X, Loader2, CheckCircle } from 'lucide-react';
import { computeFileHash } from '@/lib/tatum';

interface FileUploaderProps {
  onFileUploaded: (file: File, hash: string, blobId: string) => void;
  onError?: (error: string) => void;
  disabled?: boolean;
}

export default function FileUploader({ onFileUploaded, onError, disabled }: FileUploaderProps) {
  const [file, setFile] = useState<File | null>(null);
  const [hash, setHash] = useState<string | null>(null);
  const [blobId, setBlobId] = useState<string | null>(null);
  const [uploading, setUploading] = useState(false);
  const [uploaded, setUploaded] = useState(false);

  const onDrop = useCallback(async (acceptedFiles: File[]) => {
    if (acceptedFiles.length === 0) return;
    
    const selectedFile = acceptedFiles[0];
    setFile(selectedFile);
    setUploading(true);
    setUploaded(false);
    setHash(null);
    setBlobId(null);

    try {
      // Read file as buffer
      const arrayBuffer = await selectedFile.arrayBuffer();
      const buffer = Buffer.from(arrayBuffer);

      // Compute SHA-256 hash
      const fileHash = await computeFileHash(buffer);
      setHash(fileHash);

      // Upload to Walrus (mock for now — replace with actual Walrus SDK call)
      // In production, this would call the Walrus API or SDK
      const mockBlobId = `walrus_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
      
      // Simulate upload delay
      await new Promise(resolve => setTimeout(resolve, 1500));
      
      setBlobId(mockBlobId);
      setUploading(false);
      setUploaded(true);
      onFileUploaded(selectedFile, fileHash, mockBlobId);
    } catch (err) {
      console.error('Upload error:', err);
      setUploading(false);
      const errorMsg = 'Failed to process file';
      onError?.(errorMsg);
    }
  }, [onFileUploaded, onError]);

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: {
      'application/pdf': ['.pdf'],
      'image/*': ['.png', '.jpg', '.jpeg', '.gif', '.webp'],
      'application/msword': ['.doc', '.docx'],
    },
    maxFiles: 1,
    maxSize: 10 * 1024 * 1024, // 10MB
    disabled: disabled || uploading,
  });

  const clearFile = () => {
    setFile(null);
    setHash(null);
    setBlobId(null);
    setUploaded(false);
  };

  const formatFileSize = (bytes: number) => {
    if (bytes < 1024) return `${bytes} B`;
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
    return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
  };

  return (
    <div className="space-y-4">
      {/* Dropzone */}
      <div
        {...getRootProps()}
        className={`dropzone ${isDragActive ? 'dropzone-active' : ''} ${disabled ? 'opacity-50 cursor-not-allowed' : ''}`}
      >
        <input {...getInputProps()} />
        
        {file ? (
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 rounded-xl bg-brand-500/20 flex items-center justify-center">
              <File className="w-6 h-6 text-brand-400" />
            </div>
            <div className="flex-1 text-left">
              <div className="font-medium">{file.name}</div>
              <div className="text-sm text-gray-400">
                {formatFileSize(file.size)} • {file.type.split('/')[1]?.toUpperCase() || 'FILE'}
              </div>
            </div>
            
            {uploading && (
              <Loader2 className="w-6 h-6 text-brand-400 animate-spin" />
            )}
            
            {uploaded && (
              <CheckCircle className="w-6 h-6 text-emerald-400" />
            )}
            
            {!uploading && !uploaded && (
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  clearFile();
                }}
                className="p-2 hover:bg-white/10 rounded-lg transition-colors"
              >
                <X className="w-5 h-5 text-gray-400" />
              </button>
            )}
          </div>
        ) : (
          <div className="flex flex-col items-center gap-3">
            <div className="w-14 h-14 rounded-full bg-brand-500/10 flex items-center justify-center">
              <Upload className="w-7 h-7 text-brand-400" />
            </div>
            <div>
              <p className="font-medium">
                {isDragActive ? 'Drop file here' : 'Drag & drop a credential file'}
              </p>
              <p className="text-sm text-gray-400 mt-1">
                or click to browse • PDF, PNG, JPG, DOC (max 10MB)
              </p>
            </div>
          </div>
        )}
      </div>

      {/* Hash Display */}
      {hash && (
        <div className="glass-card p-4 space-y-3">
          <div className="flex items-center gap-2 text-emerald-400">
            <CheckCircle className="w-4 h-4" />
            <span className="text-sm font-medium">File processed successfully</span>
          </div>
          
          <div>
            <div className="text-xs text-gray-500 mb-1">SHA-256 Hash</div>
            <code className="text-xs bg-dark-200 px-3 py-2 rounded-lg block break-all font-mono text-gray-300">
              {hash}
            </code>
          </div>
          
          {blobId && (
            <div>
              <div className="text-xs text-gray-500 mb-1">Walrus Blob ID</div>
              <code className="text-xs bg-dark-200 px-3 py-2 rounded-lg block break-all font-mono text-gray-300">
                {blobId}
              </code>
            </div>
          )}
        </div>
      )}
    </div>
  );
}