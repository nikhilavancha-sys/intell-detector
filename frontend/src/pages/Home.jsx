import React from 'react';
import { ShieldCheck, Zap, Database } from 'lucide-react';
import { Link } from 'react-router-dom';

const Home = () => {
  return (
    <div className="max-w-4xl mx-auto w-full space-y-12 animate-in fade-in duration-500 text-center flex flex-col items-center justify-center mt-12">
      <div className="space-y-6">
        <h1 className="text-5xl md:text-6xl font-bold tracking-tight bg-clip-text text-transparent bg-gradient-to-b from-white to-gray-400">
          Intelligent Plagiarism Detection
        </h1>
        <p className="text-xl text-gray-400 max-w-2xl mx-auto">
          Ensure academic integrity with our advanced AI-powered document comparison engine. Detect exact matches, paraphrasing, and semantic similarities instantly.
        </p>
      </div>

      <div className="grid md:grid-cols-3 gap-6 w-full max-w-3xl mx-auto mt-12">
        <div className="glass-card p-6 flex flex-col items-center text-center space-y-4 hover:-translate-y-1 transition-transform duration-300">
          <div className="p-4 bg-primary/20 rounded-full">
            <Zap className="w-8 h-8 text-primary" />
          </div>
          <h3 className="font-semibold text-lg">Fast Analysis</h3>
          <p className="text-gray-400 text-sm">Lightning fast comparisons powered by optimized AI models.</p>
        </div>
        
        <div className="glass-card p-6 flex flex-col items-center text-center space-y-4 hover:-translate-y-1 transition-transform duration-300">
          <div className="p-4 bg-accentMatch/20 rounded-full">
            <ShieldCheck className="w-8 h-8 text-accentMatch" />
          </div>
          <h3 className="font-semibold text-lg">Accurate Results</h3>
          <p className="text-gray-400 text-sm">High precision detection minimizing false positives effectively.</p>
        </div>
        
        <div className="glass-card p-6 flex flex-col items-center text-center space-y-4 hover:-translate-y-1 transition-transform duration-300">
          <div className="p-4 bg-secondary/20 rounded-full">
            <Database className="w-8 h-8 text-secondary" />
          </div>
          <h3 className="font-semibold text-lg">Detailed Reports</h3>
          <p className="text-gray-400 text-sm">Comprehensive breakdown of matched segments and similarity.</p>
        </div>
      </div>

      <div className="pt-8">
        <Link 
          to="/compare" 
          className="inline-flex items-center space-x-2 px-8 py-4 rounded-full font-semibold text-white bg-gradient-to-r from-primary to-secondary hover:shadow-[0_0_20px_rgba(99,102,241,0.4)] hover:scale-105 transition-all duration-300"
        >
          <span>Start Comparing Documents</span>
        </Link>
      </div>
    </div>
  );
};

export default Home;
