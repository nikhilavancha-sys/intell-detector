import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import FileUpload from '../components/FileUpload';
import { analyzeDocuments } from '../services/api';
import { AlertCircle, CheckCircle2, Loader2, Sparkles } from 'lucide-react';

const Compare = () => {
  const [file1, setFile1] = useState(null);
  const [file2, setFile2] = useState(null);
  
  const [isProcessing, setIsProcessing] = useState(false);
  const [error, setError] = useState(null);
  const navigate = useNavigate();

  const handleAnalyze = async () => {
    if (!file1 || !file2) {
      setError("Please upload exactly two documents to proceed.");
      return;
    }

    setError(null);
    setIsProcessing(true);

    try {
      const responseData = await analyzeDocuments(file1, file2);
      navigate('/results', { state: { result: responseData } });
    } catch (err) {
      setError(err.message || "An unexpected error occurred during analysis.");
    } finally {
      setIsProcessing(false);
    }
  };

  const isReadyToAnalyze = file1 && file2;

  return (
    <div className="max-w-5xl mx-auto w-full space-y-8 animate-in fade-in duration-500">
      <div className="text-center space-y-2">
        <h1 className="text-3xl md:text-4xl font-bold tracking-tight">
          Upload Documents for Analysis
        </h1>
        <p className="text-gray-400 max-w-2xl mx-auto">
          Compare two documents for potential similarities using our advanced AI-powered engine.
        </p>
      </div>

      <div className="glass-card p-6 md:p-8 space-y-8">
        
        {/* Upload Section */}
        <div className="grid md:grid-cols-2 gap-6 md:gap-8">
          <FileUpload
            id="file1-upload"
            label="Document 1 (Source)"
            file={file1}
            setFile={setFile1}
          />
          <FileUpload
            id="file2-upload"
            label="Document 2 (Target)"
            file={file2}
            setFile={setFile2}
          />
        </div>

        {/* Error Message */}
        {error && (
          <div className="flex items-center space-x-2 p-4 bg-red-500/10 border border-red-500/20 text-red-400 rounded-xl">
            <AlertCircle className="w-5 h-5 shrink-0" />
            <span className="text-sm font-medium">{error}</span>
          </div>
        )}

        {/* Action Button */}
        <div className="flex justify-center pt-4">
          <button
            onClick={handleAnalyze}
            disabled={!isReadyToAnalyze || isProcessing}
            className={`
              relative overflow-hidden group flex items-center justify-center space-x-2 px-8 py-4 rounded-full font-semibold text-white transition-all duration-300 transform
              ${isReadyToAnalyze && !isProcessing
                ? 'bg-gradient-to-r from-primary to-secondary hover:shadow-[0_0_20px_rgba(99,102,241,0.4)] hover:scale-105 cursor-pointer'
                : 'bg-gray-700 text-gray-400 cursor-not-allowed'
              }
            `}
          >
            {isProcessing ? (
              <>
                <Loader2 className="w-5 h-5 animate-spin" />
                <span>Processing Documents...</span>
              </>
            ) : (
              <>
                <Sparkles className="w-5 h-5" />
                <span>Analyze Documents</span>
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
};

export default Compare;
