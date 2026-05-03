import React, { useCallback, useState } from 'react';
import { UploadCloud, File as FileIcon, X } from 'lucide-react';

const formatFileSize = (bytes) => {
  if (bytes === 0) return '0 Bytes';
  if (bytes < 1024) return bytes + ' Bytes';
  if (bytes < 1048576) return (bytes / 1024).toFixed(2) + ' KB';
  return (bytes / 1048576).toFixed(2) + ' MB';
};

const FileUpload = ({ file, setFile, id, label }) => {
  const [isDragging, setIsDragging] = useState(false);

  const handleDragOver = useCallback((e) => {
    e.preventDefault();
    setIsDragging(true);
  }, []);

  const handleDragLeave = useCallback((e) => {
    e.preventDefault();
    setIsDragging(false);
  }, []);

  const handleDrop = useCallback(
    (e) => {
      e.preventDefault();
      setIsDragging(false);
      const droppedFile = e.dataTransfer.files[0];
      if (droppedFile) {
        setFile(droppedFile);
      }
    },
    [setFile]
  );

  const handleFileChange = (e) => {
    if (e.target.files && e.target.files[0]) {
      setFile(e.target.files[0]);
    }
  };

  const removeFile = () => setFile(null);

  return (
    <div className="flex flex-col space-y-2 w-full">
      <label className="text-sm font-medium text-gray-300 ml-1">{label}</label>
      
      {!file ? (
        <div
          onDragOver={handleDragOver}
          onDragLeave={handleDragLeave}
          onDrop={handleDrop}
          className={`relative flex flex-col items-center justify-center p-6 border-2 border-dashed rounded-2xl transition-all duration-300 bg-darkBg/50 cursor-pointer ${
            isDragging
              ? 'border-primary bg-primary/10 shadow-[0_0_15px_rgba(99,102,241,0.2)]'
              : 'border-gray-600 hover:border-gray-500 hover:bg-gray-800/50'
          }`}
          onClick={() => document.getElementById(id).click()}
        >
          <input
            id={id}
            type="file"
            className="hidden"
            onChange={handleFileChange}
            accept=".txt,.pdf,.doc,.docx"
          />
          <div className="p-3 bg-gray-800 rounded-full mb-3 shadow-inner">
            <UploadCloud className={`w-8 h-8 ${isDragging ? 'text-primary' : 'text-gray-400'}`} />
          </div>
          <p className="text-sm text-gray-300 font-medium">
            <span className="text-primary hover:underline">Click to upload</span> or drag and drop
          </p>
          <p className="text-xs text-gray-500 mt-1">TXT, PDF, DOC (max. 10MB)</p>
        </div>
      ) : (
        <div className="flex items-center justify-between p-4 bg-gray-800/80 border border-gray-700 rounded-2xl shadow-sm">
          <div className="flex items-center space-x-4 overflow-hidden">
            <div className="p-2 bg-primary/20 rounded-lg shrink-0">
              <FileIcon className="w-6 h-6 text-primary" />
            </div>
            <div className="flex flex-col truncate">
              <span className="text-sm font-medium text-white truncate">{file.name}</span>
              <span className="text-xs text-gray-400">
                {formatFileSize(file.size)}
              </span>
            </div>
          </div>
          <button
            onClick={removeFile}
            className="p-2 text-gray-400 hover:text-red-400 hover:bg-red-400/10 rounded-full transition-colors"
            title="Remove file"
          >
            <X className="w-5 h-5" />
          </button>
        </div>
      )}
    </div>
  );
};

export default FileUpload;
