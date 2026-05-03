import React, { useState } from 'react';
import FileUpload from '../components/FileUpload';
import { analyzeDocuments } from '../services/api';
import { AlertCircle, CheckCircle2, Loader2, Sparkles } from 'lucide-react';

const Compare = () => {
  const [file1, setFile1] = useState(null);
  const [file2, setFile2] = useState(null);
  
  const [isProcessing, setIsProcessing] = useState(false);
  const [error, setError] = useState(null);
  const [result, setResult] = useState(null);

  const handleAnalyze = async () => {
    if (!file1 || !file2) {
      setError("Please upload exactly two documents to proceed.");
      return;
    }

    setError(null);
    setIsProcessing(true);
    setResult(null);

    try {
      const responseData = await analyzeDocuments(file1, file2);
      setResult(responseData);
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

      {/* Results Section */}
      {result && (
        <div className="glass-card p-8 animate-in slide-in-from-bottom-4 duration-500 space-y-6">
          <div className="flex items-center space-x-3 pb-4 border-b border-gray-700/50">
            <CheckCircle2 className="w-6 h-6 text-accentMatch" />
            <h2 className="text-2xl font-bold">Analysis Complete</h2>
          </div>
          
          <div className="flex flex-col items-center justify-center py-6">
            <div className="relative flex items-center justify-center w-48 h-48 rounded-full border-8 border-gray-800">
              <svg className="absolute inset-0 w-full h-full -rotate-90">
                <circle
                  cx="96"
                  cy="96"
                  r="88"
                  stroke="currentColor"
                  strokeWidth="8"
                  fill="transparent"
                  className="text-gray-800"
                />
                <circle
                  cx="96"
                  cy="96"
                  r="88"
                  stroke="currentColor"
                  strokeWidth="8"
                  fill="transparent"
                  strokeDasharray="552.92"
                  strokeDashoffset={552.92 - (552.92 * result.similarityScore) / 100}
                  className={`transition-all duration-1000 ease-out ${
                    result.similarityScore > 50 ? 'text-red-500' : 'text-accentMatch'
                  }`}
                />
              </svg>
              <div className="flex flex-col items-center">
                <span className="text-5xl font-bold">{result.similarityScore}%</span>
                <span className="text-xs text-gray-400 font-medium uppercase tracking-wider mt-1">Similarity</span>
              </div>
            </div>
            
            <p className="mt-6 text-gray-300 text-center max-w-lg">
              {result.message}
            </p>
          </div>

          {result.matches && result.matches.length > 0 && (
            <div className="bg-darkBg/50 rounded-xl p-6 border border-gray-700/50">
              <h3 className="font-semibold text-lg mb-4 text-gray-200">Matched Segments</h3>
              <ul className="space-y-3">
                {result.matches.map((match, idx) => (
                  <li key={idx} className="text-sm text-gray-300 bg-gray-800/50 p-3 rounded-lg border border-gray-700">
                    "{match}"
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default Compare;
