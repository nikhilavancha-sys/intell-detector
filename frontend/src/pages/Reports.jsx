import React from 'react';
import { SearchX } from 'lucide-react';

const Reports = () => {
  return (
    <div className="max-w-5xl mx-auto w-full h-full flex flex-col items-center justify-center animate-in fade-in duration-500 min-h-[60vh]">
      <div className="glass-card p-12 flex flex-col items-center justify-center space-y-6 max-w-md w-full text-center border border-gray-700/50">
        <div className="p-6 bg-gray-800/50 rounded-full border border-gray-700 mb-2">
          <SearchX className="w-16 h-16 text-gray-400" />
        </div>
        
        <div className="space-y-2">
          <h2 className="text-2xl font-bold text-white tracking-tight">No Reports Found</h2>
          <p className="text-gray-400">
            You haven't generated any comparison reports yet. Head over to the Compare tab to get started!
          </p>
        </div>
        
      </div>
    </div>
  );
};

export default Reports;
