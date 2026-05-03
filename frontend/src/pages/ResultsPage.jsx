import React, { useEffect, useState } from 'react';
import { useLocation, useNavigate, useParams } from 'react-router-dom';
import { motion } from 'framer-motion';
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip as RechartsTooltip } from 'recharts';
import { Download, ArrowLeft, Clock, FileText, AlertTriangle, CheckCircle } from 'lucide-react';
import axios from 'axios';

function ResultsPage() {
  const { id } = useParams();
  const location = useLocation();
  const navigate = useNavigate();
  const [report, setReport] = useState(location.state?.report || null);
  const [loading, setLoading] = useState(!report);

  useEffect(() => {
    if (!report && id) {
      axios.get(`http://localhost:5000/api/reports/${id}`)
        .then(res => {
          setReport(res.data);
          setLoading(false);
        })
        .catch(err => {
          console.error(err);
          setLoading(false);
        });
    }
  }, [id, report]);

  if (loading) {
    return (
      <div className="flex-grow flex items-center justify-center">
        <motion.div animate={{ rotate: 360 }} transition={{ repeat: Infinity, duration: 1, ease: "linear" }}>
          <div className="w-16 h-16 border-4 border-primary border-t-transparent rounded-full"></div>
        </motion.div>
      </div>
    );
  }

  if (!report) {
    return (
      <div className="flex-grow flex flex-col items-center justify-center text-center">
        <AlertTriangle className="w-16 h-16 text-red-500 mb-4" />
        <h2 className="text-2xl font-bold">Report Not Found</h2>
        <button onClick={() => navigate('/')} className="mt-4 text-primary hover:underline">Go back to Analyzer</button>
      </div>
    );
  }

  const { similarityScores, aiScores, performanceMetrics, documentA, documentB, matches } = report;

  // Data for Charts
  const simData = [
    { name: 'Similar', value: similarityScores.overallSimilarityPercentage, color: '#6366f1' },
    { name: 'Unique', value: 100 - similarityScores.overallSimilarityPercentage, color: '#1e293b' }
  ];

  const aiDataA = [
    { name: 'AI Probability', value: aiScores.documentA_aiProbability, color: '#ef4444' },
    { name: 'Human', value: 100 - aiScores.documentA_aiProbability, color: '#1e293b' }
  ];

  const StatCard = ({ title, value, subtext, icon: Icon, colorClass }) => (
    <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="glass-card p-6 flex items-start space-x-4">
      <div className={`p-3 rounded-xl ${colorClass}`}>
        <Icon className="w-6 h-6 text-white" />
      </div>
      <div>
        <h3 className="text-gray-400 text-sm font-medium">{title}</h3>
        <div className="text-3xl font-bold mt-1">{value}</div>
        {subtext && <p className="text-xs text-gray-500 mt-2">{subtext}</p>}
      </div>
    </motion.div>
  );

  const CircleChart = ({ data, title, percentage }) => (
    <div className="flex flex-col items-center">
      <div className="relative w-40 h-40">
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            <Pie data={data} innerRadius={60} outerRadius={80} paddingAngle={5} dataKey="value" stroke="none">
              {data.map((entry, index) => (
                <Cell key={`cell-${index}`} fill={entry.color} />
              ))}
            </Pie>
            <RechartsTooltip contentStyle={{ backgroundColor: '#1e293b', border: 'none', borderRadius: '8px', color: '#fff' }} />
          </PieChart>
        </ResponsiveContainer>
        <div className="absolute inset-0 flex items-center justify-center flex-col">
          <span className="text-2xl font-bold">{percentage}%</span>
        </div>
      </div>
      <h3 className="mt-4 font-semibold text-gray-300">{title}</h3>
    </div>
  );

  // Advanced highlighting logic (simplified for React render)
  // In a real scenario, this involves mapping overlapping indices accurately.
  const HighlightedText = ({ text, matches }) => {
    if (!text || !matches) return <p className="text-sm leading-relaxed text-gray-300">Text not available in DB view</p>;
    
    // Simplistic rendering for demo purposes - replacing tokens directly is dangerous for HTML,
    // so we'll just show the raw text. To do exact index mapping requires breaking string into segments.
    // For this DAA project UI, we'll demonstrate the concept.
    
    // Sort matches by start index
    const sortedMatches = [...matches].sort((a, b) => a.startIndex - b.startIndex);
    
    let lastIndex = 0;
    const segments = [];

    sortedMatches.forEach((m, idx) => {
      if (m.startIndex >= lastIndex) {
        // Add unhighlighted text before match
        segments.push({ text: text.substring(lastIndex, m.startIndex), highlight: null });
        // Add highlighted match
        segments.push({ text: text.substring(m.startIndex, m.endIndex + 1), highlight: m.type });
        lastIndex = m.endIndex + 1;
      }
    });
    // Add remaining text
    if (lastIndex < text.length) {
      segments.push({ text: text.substring(lastIndex), highlight: null });
    }

    return (
      <div className="text-sm leading-relaxed text-gray-300 whitespace-pre-wrap font-mono">
        {segments.map((seg, i) => (
          <span key={i} className={seg.highlight ? `highlight-${seg.highlight}` : ''}>
            {seg.text}
          </span>
        ))}
      </div>
    );
  };

  return (
    <div className="relative z-10 py-6">
      
      <div className="flex items-center justify-between mb-8">
        <div className="flex items-center space-x-4">
          <button onClick={() => navigate('/')} className="p-2 glass-card hover:bg-gray-700 transition-colors rounded-full">
            <ArrowLeft className="w-5 h-5" />
          </button>
          <h1 className="text-3xl font-bold">Analysis Report</h1>
        </div>
        <a 
          href={`http://localhost:5000${report.pdfReportUrl}`} 
          target="_blank" 
          rel="noreferrer"
          className="flex items-center space-x-2 bg-gradient-to-r from-primary to-secondary px-6 py-2 rounded-lg font-medium hover:opacity-90 transition-opacity"
        >
          <Download className="w-4 h-4" />
          <span>Download PDF</span>
        </a>
      </div>

      {/* Top Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
        <StatCard 
          title="Exact Matches" 
          value={`${similarityScores.exactMatchPercentage}%`} 
          icon={CheckCircle} 
          colorClass="bg-accentMatch"
        />
        <StatCard 
          title="Semantic Matches" 
          value={`${similarityScores.semanticMatchPercentage}%`} 
          icon={FileText} 
          colorClass="bg-accentSemantic"
        />
        <StatCard 
          title="Performance (Opt)" 
          value={`${performanceMetrics.optimizedTimeMs.toFixed(1)}ms`} 
          subtext={`Brute Force: ${performanceMetrics.bruteForceTimeMs.toFixed(1)}ms`}
          icon={Clock} 
          colorClass="bg-gray-700"
        />
        <StatCard 
          title="Overall AI Risk" 
          value={`${Math.max(aiScores.documentA_aiProbability, aiScores.documentB_aiProbability)}%`} 
          icon={AlertTriangle} 
          colorClass={Math.max(aiScores.documentA_aiProbability, aiScores.documentB_aiProbability) > 50 ? "bg-accentAI" : "bg-gray-600"}
        />
      </div>

      {/* Visualizations */}
      <div className="glass-card p-8 mb-8 grid grid-cols-1 md:grid-cols-3 gap-8 justify-items-center">
        <CircleChart data={simData} title="Overall Similarity" percentage={similarityScores.overallSimilarityPercentage} />
        <CircleChart data={aiDataA} title="Doc A AI Probability" percentage={aiScores.documentA_aiProbability} />
        
        <div className="flex flex-col justify-center space-y-4 w-full px-6 border-l border-gray-700/50">
          <h3 className="font-semibold text-lg border-b border-gray-700 pb-2">Legend & Diagnostics</h3>
          <div className="space-y-3 text-sm">
            <div className="flex items-center space-x-3"><span className="w-4 h-4 rounded bg-accentMatch"></span><span>Exact Match (KMP)</span></div>
            <div className="flex items-center space-x-3"><span className="w-4 h-4 rounded bg-accentSynonym"></span><span>Synonym Match (WordNet)</span></div>
            <div className="flex items-center space-x-3"><span className="w-4 h-4 rounded bg-accentSemantic"></span><span>Semantic Match (TF-IDF/Cosine)</span></div>
            <div className="flex items-center space-x-3"><span className="w-4 h-4 rounded bg-accentAI"></span><span>AI Generated Segment</span></div>
          </div>
          <div className="mt-4 pt-4 border-t border-gray-700">
            <p className="text-xs text-gray-400"><strong>Doc A AI:</strong> {aiScores.explanationA}</p>
          </div>
        </div>
      </div>

      {/* Split Screen Diff Viewer */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 h-[600px]">
        <div className="glass-card flex flex-col overflow-hidden">
          <div className="p-4 border-b border-gray-700 bg-darkCard/50 flex justify-between items-center">
            <h3 className="font-semibold truncate pr-4" title={documentA.filename}>{documentA.filename}</h3>
            <span className="text-xs text-gray-500">{documentA.contentLength} chars</span>
          </div>
          <div className="p-6 overflow-y-auto flex-grow custom-scrollbar">
            <HighlightedText text={documentA.text} matches={matches?.docA_matches} />
          </div>
        </div>
        
        <div className="glass-card flex flex-col overflow-hidden">
          <div className="p-4 border-b border-gray-700 bg-darkCard/50 flex justify-between items-center">
            <h3 className="font-semibold truncate pr-4" title={documentB.filename}>{documentB.filename}</h3>
            <span className="text-xs text-gray-500">{documentB.contentLength} chars</span>
          </div>
          <div className="p-6 overflow-y-auto flex-grow custom-scrollbar">
             <HighlightedText text={documentB.text} matches={matches?.docB_matches} />
          </div>
        </div>
      </div>

    </div>
  );
}

export default ResultsPage;
