import React from 'react';
import { useLocation, Navigate, Link } from 'react-router-dom';
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip, Legend, BarChart, Bar, XAxis, YAxis, CartesianGrid } from 'recharts';
import { ArrowLeft, Download, ShieldAlert, CheckCircle, BrainCircuit } from 'lucide-react';

const COLORS = ['#10b981', '#f59e0b', '#8b5cf6', '#3b82f6']; // Exact, Semantic, Lexical, Other

const HighlightedText = ({ text, matches, aiScore }) => {
  if (!text) return null;
  if (!matches || matches.length === 0) {
    return <p className={`p-4 rounded-xl leading-relaxed whitespace-pre-wrap ${aiScore > 70 ? 'bg-red-500/5 border border-red-500/20' : 'bg-gray-800/30'}`}>{text}</p>;
  }

  // Filter overlapping matches by keeping the longest one if they overlap
  const sorted = [...matches].sort((a, b) => a.startIndex - b.startIndex);
  const mergedMatches = [];
  let currentMatch = null;

  for (let m of sorted) {
    if (!currentMatch) {
      currentMatch = m;
    } else if (m.startIndex <= currentMatch.endIndex) {
      // Overlap: keep the one that ends later
      if (m.endIndex > currentMatch.endIndex) {
        currentMatch.endIndex = m.endIndex;
        // Optionally mix types, but we'll keep the original type
      }
    } else {
      mergedMatches.push(currentMatch);
      currentMatch = m;
    }
  }
  if (currentMatch) mergedMatches.push(currentMatch);

  const elements = [];
  let currentIndex = 0;

  mergedMatches.forEach((match, idx) => {
    if (match.startIndex >= currentIndex) {
      if (match.startIndex > currentIndex) {
        elements.push(<span key={`text-${idx}`}>{text.substring(currentIndex, match.startIndex)}</span>);
      }
      
      let highlightClass = "";
      if (match.type === 'exact') highlightClass = "highlight-exact";
      else if (match.type === 'semantic' || match.type === 'synonym') highlightClass = "highlight-semantic";
      
      elements.push(
        <span key={`match-${idx}`} className={highlightClass}>
          {text.substring(match.startIndex, match.endIndex + 1)}
        </span>
      );
      currentIndex = match.endIndex + 1;
    }
  });

  if (currentIndex < text.length) {
    elements.push(<span key="text-end">{text.substring(currentIndex)}</span>);
  }

  return (
    <div className={`p-4 rounded-xl leading-relaxed whitespace-pre-wrap text-sm text-gray-300 h-96 overflow-y-auto ${aiScore > 70 ? 'bg-red-500/10 border border-red-500/30' : 'bg-gray-800/30 border border-gray-700/50'}`}>
      {elements}
    </div>
  );
};

const Results = () => {
  const location = useLocation();
  const data = location.state?.result;

  if (!data) {
    return <Navigate to="/compare" replace />;
  }

  const { documentA, documentB, similarityScores, aiScores, matches, pdfReportUrl } = data;

  const pieData = [
    { name: 'Exact Matches', value: similarityScores.exactMatchPercentage },
    { name: 'Semantic Matches', value: similarityScores.semanticMatchPercentage },
    { name: 'Lexical Frequency', value: similarityScores.frequencySimilarityPercentage || 0 },
    { name: 'Unique Content', value: Math.max(0, 100 - similarityScores.exactMatchPercentage - similarityScores.semanticMatchPercentage - (similarityScores.frequencySimilarityPercentage || 0)) }
  ];

  const aiData = [
    { name: 'Document A', aiProbability: aiScores.documentA_aiProbability, fill: aiScores.documentA_aiProbability > 70 ? '#ef4444' : '#3b82f6' },
    { name: 'Document B', aiProbability: aiScores.documentB_aiProbability, fill: aiScores.documentB_aiProbability > 70 ? '#ef4444' : '#3b82f6' }
  ];

  return (
    <div className="max-w-7xl mx-auto w-full space-y-8 animate-in fade-in duration-500 pb-12">
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-4">
          <Link to="/compare" className="p-2 bg-gray-800 hover:bg-gray-700 rounded-full transition-colors">
            <ArrowLeft className="w-5 h-5 text-gray-300" />
          </Link>
          <h1 className="text-3xl font-bold tracking-tight">Analysis Results</h1>
        </div>
        
        {pdfReportUrl && (
          <a 
            href={`http://localhost:5000${pdfReportUrl}`} 
            target="_blank" 
            rel="noreferrer"
            className="flex items-center space-x-2 px-6 py-3 bg-white/10 hover:bg-white/20 border border-white/20 rounded-xl font-medium transition-all duration-300"
          >
            <Download className="w-5 h-5" />
            <span>Download Report</span>
          </a>
        )}
      </div>

      <div className="grid lg:grid-cols-3 gap-8">
        
        {/* Main Score Card */}
        <div className="glass-card p-8 flex flex-col items-center justify-center text-center space-y-6">
          <h2 className="text-xl font-semibold text-gray-300">Overall Similarity</h2>
          
          <div className="relative flex items-center justify-center w-56 h-56 rounded-full border-[10px] border-gray-800">
            <svg className="absolute inset-0 w-full h-full -rotate-90">
              <circle
                cx="102"
                cy="102"
                r="92"
                stroke="currentColor"
                strokeWidth="10"
                fill="transparent"
                strokeDasharray="578"
                strokeDashoffset={578 - (578 * similarityScores.overallSimilarityPercentage) / 100}
                className={`transition-all duration-1000 ease-out ${
                  similarityScores.overallSimilarityPercentage > 50 ? 'text-red-500' : 'text-accentMatch'
                }`}
              />
            </svg>
            <div className="flex flex-col items-center">
              <span className="text-5xl font-bold">{similarityScores.overallSimilarityPercentage}%</span>
            </div>
          </div>
          
          <p className="text-sm text-gray-400 max-w-xs">
            {similarityScores.overallSimilarityPercentage > 50 
              ? "High suspicion of plagiarism detected. Manual review recommended."
              : "Moderate to low similarity. The documents appear largely independent."}
          </p>
        </div>

        {/* Breakdown Charts */}
        <div className="lg:col-span-2 grid sm:grid-cols-2 gap-8">
          <div className="glass-card p-6 flex flex-col items-center">
            <h3 className="font-medium text-gray-300 mb-4">Match Breakdown</h3>
            <div className="h-48 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={pieData}
                    cx="50%"
                    cy="50%"
                    innerRadius={60}
                    outerRadius={80}
                    paddingAngle={5}
                    dataKey="value"
                  >
                    {pieData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip 
                    contentStyle={{ backgroundColor: '#1e293b', borderColor: '#334155', borderRadius: '8px' }}
                    itemStyle={{ color: '#fff' }}
                  />
                </PieChart>
              </ResponsiveContainer>
            </div>
            <div className="flex flex-wrap justify-center gap-4 mt-2 text-xs text-gray-400">
              <div className="flex items-center space-x-1"><div className="w-3 h-3 rounded-full bg-accentMatch"></div><span>Exact</span></div>
              <div className="flex items-center space-x-1"><div className="w-3 h-3 rounded-full bg-accentSemantic"></div><span>Semantic</span></div>
              <div className="flex items-center space-x-1"><div className="w-3 h-3 rounded-full" style={{backgroundColor: '#8b5cf6'}}></div><span>Lexical</span></div>
              <div className="flex items-center space-x-1"><div className="w-3 h-3 rounded-full bg-gray-600"></div><span>Unique</span></div>
            </div>
          </div>

          <div className="glass-card p-6 flex flex-col items-center">
            <h3 className="font-medium text-gray-300 mb-4">AI Probability</h3>
            <div className="h-48 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={aiData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#334155" vertical={false} />
                  <XAxis dataKey="name" stroke="#94a3b8" fontSize={12} tickLine={false} axisLine={false} />
                  <Tooltip 
                    cursor={{fill: '#334155', opacity: 0.4}}
                    contentStyle={{ backgroundColor: '#1e293b', borderColor: '#334155', borderRadius: '8px' }}
                  />
                  <Bar dataKey="aiProbability" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>
      </div>

      {/* Split Screen Document View */}
      <div className="glass-card p-6 md:p-8 space-y-6 mt-8">
        <h2 className="text-xl font-bold mb-6 flex items-center space-x-2">
          <span>Side-by-Side Comparison</span>
        </h2>
        
        <div className="grid md:grid-cols-2 gap-8">
          <div className="space-y-4">
            <div className="flex items-center justify-between border-b border-gray-700 pb-2">
              <h3 className="font-semibold text-primary truncate pr-4" title={documentA.filename}>{documentA.filename}</h3>
              {aiScores.documentA_aiProbability > 70 && (
                <div className="flex items-center space-x-1 text-red-400 text-xs font-bold px-2 py-1 bg-red-500/10 rounded-md">
                  <BrainCircuit className="w-3 h-3" />
                  <span>AI DETECTED</span>
                </div>
              )}
            </div>
            <HighlightedText text={documentA.text} matches={matches.docA_matches} aiScore={aiScores.documentA_aiProbability} />
            <p className="text-xs text-gray-500 mt-2 italic">{aiScores.explanationA}</p>
          </div>

          <div className="space-y-4">
            <div className="flex items-center justify-between border-b border-gray-700 pb-2">
              <h3 className="font-semibold text-secondary truncate pr-4" title={documentB.filename}>{documentB.filename}</h3>
              {aiScores.documentB_aiProbability > 70 && (
                <div className="flex items-center space-x-1 text-red-400 text-xs font-bold px-2 py-1 bg-red-500/10 rounded-md">
                  <BrainCircuit className="w-3 h-3" />
                  <span>AI DETECTED</span>
                </div>
              )}
            </div>
            <HighlightedText text={documentB.text} matches={matches.docB_matches} aiScore={aiScores.documentB_aiProbability} />
            <p className="text-xs text-gray-500 mt-2 italic">{aiScores.explanationB}</p>
          </div>
        </div>
      </div>

    </div>
  );
};

export default Results;
