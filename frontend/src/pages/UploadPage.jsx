import React, { useState, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { UploadCloud, FileText, CheckCircle, AlertCircle, Loader2 } from 'lucide-react';
import axios from 'axios';

function UploadPage() {
  const [fileA, setFileA] = useState(null);
  const [fileB, setFileB] = useState(null);
  const [isDraggingA, setIsDraggingA] = useState(false);
  const [isDraggingB, setIsDraggingB] = useState(false);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [error, setError] = useState(null);
  
  const fileInputARef = useRef(null);
  const fileInputBRef = useRef(null);
  const navigate = useNavigate();

  const handleDragOver = (e, setDragging) => {
    e.preventDefault();
    setDragging(true);
  };

  const handleDragLeave = (e, setDragging) => {
    e.preventDefault();
    setDragging(false);
  };

  const handleDrop = (e, setFile, setDragging) => {
    e.preventDefault();
    setDragging(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      setFile(e.dataTransfer.files[0]);
    }
  };

  const handleFileChange = (e, setFile) => {
    if (e.target.files && e.target.files[0]) {
      setFile(e.target.files[0]);
    }
  };

  const startAnalysis = async () => {
    if (!fileA || !fileB) {
      setError("Please upload both Document A and Document B.");
      return;
    }
    setError(null);
    setIsAnalyzing(true);

    const formData = new FormData();
    formData.append('documentA', fileA);
    formData.append('documentB', fileB);

    try {
      const response = await axios.post('http://localhost:5000/api/analyze', formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });
      navigate(`/results/${response.data.reportId}`, { state: { report: response.data } });
    } catch (err) {
      console.error(err);
      setError(err.response?.data?.message || "An error occurred during analysis.");
      setIsAnalyzing(false);
    }
  };

  const UploadBox = ({ title, file, setFile, isDragging, setDragging, inputRef }) => (
    <motion.div 
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className={`glass-card p-8 flex flex-col items-center justify-center text-center transition-all duration-300 border-2 border-dashed ${isDragging ? 'border-primary bg-primary/10' : 'border-gray-600 hover:border-gray-500'}`}
      onDragOver={(e) => handleDragOver(e, setDragging)}
      onDragLeave={(e) => handleDragLeave(e, setDragging)}
      onDrop={(e) => handleDrop(e, setFile, setDragging)}
      onClick={() => inputRef.current.click()}
    >
      <input 
        type="file" 
        className="hidden" 
        ref={inputRef} 
        onChange={(e) => handleFileChange(e, setFile)} 
        accept=".pdf,.docx,.txt"
      />
      
      {file ? (
        <motion.div initial={{ scale: 0.8 }} animate={{ scale: 1 }} className="flex flex-col items-center">
          <CheckCircle className="w-16 h-16 text-accentMatch mb-4" />
          <h3 className="text-xl font-semibold">{file.name}</h3>
          <p className="text-gray-400 mt-2">{(file.size / 1024 / 1024).toFixed(2)} MB</p>
          <button 
            onClick={(e) => { e.stopPropagation(); setFile(null); }}
            className="mt-4 text-sm text-red-400 hover:text-red-300 underline"
          >
            Remove file
          </button>
        </motion.div>
      ) : (
        <>
          <div className="bg-darkBg p-4 rounded-full mb-4 shadow-inner">
            <UploadCloud className="w-10 h-10 text-primary" />
          </div>
          <h3 className="text-xl font-semibold mb-2">{title}</h3>
          <p className="text-gray-400 mb-6 max-w-xs">Drag and drop your file here, or click to browse. Supports PDF, DOCX, TXT.</p>
          <span className="bg-primary/20 text-primary px-6 py-2 rounded-full font-medium hover:bg-primary/30 transition-colors">
            Select File
          </span>
        </>
      )}
    </motion.div>
  );

  return (
    <div className="flex-grow flex flex-col items-center justify-center w-full relative z-10 py-10">
      
      <div className="text-center mb-12">
        <h1 className="text-4xl md:text-5xl font-bold mb-4 bg-clip-text text-transparent bg-gradient-to-r from-primary to-secondary">
          Document Analysis Engine
        </h1>
        <p className="text-xl text-gray-400 max-w-2xl mx-auto">
          Upload two documents to detect plagiarism, compute semantic similarity, and analyze AI-generated content probability.
        </p>
      </div>

      <div className="grid md:grid-cols-2 gap-8 w-full max-w-5xl mb-12">
        <UploadBox 
          title="Upload Document A" 
          file={fileA} 
          setFile={setFileA} 
          isDragging={isDraggingA} 
          setDragging={setIsDraggingA} 
          inputRef={fileInputARef} 
        />
        <UploadBox 
          title="Upload Document B" 
          file={fileB} 
          setFile={setFileB} 
          isDragging={isDraggingB} 
          setDragging={setIsDraggingB} 
          inputRef={fileInputBRef} 
        />
      </div>

      <AnimatePresence>
        {error && (
          <motion.div 
            initial={{ opacity: 0, y: -10 }} 
            animate={{ opacity: 1, y: 0 }} 
            exit={{ opacity: 0, scale: 0.9 }}
            className="flex items-center space-x-2 text-red-400 bg-red-900/20 px-6 py-3 rounded-lg mb-8"
          >
            <AlertCircle className="w-5 h-5" />
            <span>{error}</span>
          </motion.div>
        )}
      </AnimatePresence>

      <motion.button
        whileHover={{ scale: 1.05 }}
        whileTap={{ scale: 0.95 }}
        onClick={startAnalysis}
        disabled={isAnalyzing || !fileA || !fileB}
        className={`px-10 py-4 rounded-xl font-bold text-lg flex items-center space-x-3 shadow-lg shadow-primary/30 transition-all ${
          (isAnalyzing || !fileA || !fileB) 
          ? 'bg-gray-700 text-gray-400 cursor-not-allowed shadow-none' 
          : 'bg-gradient-to-r from-primary to-secondary hover:from-indigo-500 hover:to-purple-500 text-white cursor-pointer'
        }`}
      >
        {isAnalyzing ? (
          <>
            <Loader2 className="w-6 h-6 animate-spin" />
            <span>Processing Algorithms...</span>
          </>
        ) : (
          <>
            <Activity className="w-6 h-6" />
            <span>Run Deep Analysis</span>
          </>
        )}
      </motion.button>
      
      {isAnalyzing && (
        <motion.div 
          initial={{ opacity: 0 }} animate={{ opacity: 1 }}
          className="mt-6 text-gray-400 flex flex-col items-center"
        >
          <p>Computing KMP String Matching...</p>
          <p className="text-sm opacity-70 mt-1">Analyzing TF-IDF vectors and Lexical Diversity</p>
        </motion.div>
      )}

    </div>
  );
}

export default UploadPage;
