import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import axios from 'axios';
import { motion } from 'framer-motion';
import { History, FileText, ChevronRight, Download } from 'lucide-react';

function HistoryPage() {
  const [reports, setReports] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    axios.get('http://localhost:5000/api/reports')
      .then(res => {
        setReports(res.data);
        setLoading(false);
      })
      .catch(err => {
        console.error("Failed to fetch reports:", err);
        setLoading(false);
      });
  }, []);

  if (loading) {
    return (
      <div className="flex-grow flex items-center justify-center">
        <motion.div animate={{ rotate: 360 }} transition={{ repeat: Infinity, duration: 1, ease: "linear" }}>
          <div className="w-16 h-16 border-4 border-primary border-t-transparent rounded-full"></div>
        </motion.div>
      </div>
    );
  }

  return (
    <div className="py-8 relative z-10">
      <div className="flex items-center space-x-3 mb-8">
        <History className="w-8 h-8 text-primary" />
        <h1 className="text-3xl font-bold">Analysis History</h1>
      </div>

      {reports.length === 0 ? (
        <div className="glass-card p-12 text-center text-gray-400">
          <FileText className="w-16 h-16 mx-auto mb-4 opacity-50" />
          <h2 className="text-xl mb-2">No Reports Found</h2>
          <p>You haven't run any document analysis yet.</p>
          <Link to="/" className="inline-block mt-6 px-6 py-2 bg-primary/20 text-primary rounded-lg hover:bg-primary/30 transition-colors">
            Analyze Documents
          </Link>
        </div>
      ) : (
        <div className="glass-card overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left">
              <thead className="bg-darkBg/50 border-b border-gray-700/50">
                <tr>
                  <th className="px-6 py-4 text-sm font-semibold text-gray-400">Date</th>
                  <th className="px-6 py-4 text-sm font-semibold text-gray-400">Documents</th>
                  <th className="px-6 py-4 text-sm font-semibold text-gray-400">Similarity</th>
                  <th className="px-6 py-4 text-sm font-semibold text-gray-400">AI Risk (Max)</th>
                  <th className="px-6 py-4 text-sm font-semibold text-gray-400 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-700/30">
                {reports.map((report, idx) => {
                  const aiRisk = Math.max(report.aiScores?.documentA_aiProbability || 0, report.aiScores?.documentB_aiProbability || 0);
                  
                  return (
                    <motion.tr 
                      key={report._id}
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: idx * 0.05 }}
                      className="hover:bg-white/5 transition-colors group"
                    >
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-300">
                        {new Date(report.createdAt).toLocaleDateString()}
                      </td>
                      <td className="px-6 py-4">
                        <div className="text-sm font-medium truncate max-w-xs">{report.documentA?.filename}</div>
                        <div className="text-xs text-gray-500 truncate max-w-xs mt-1">vs {report.documentB?.filename}</div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="flex items-center">
                          <div className="w-16 bg-gray-700 rounded-full h-2 mr-2 overflow-hidden">
                            <div className="bg-primary h-2" style={{ width: `${report.similarityScores?.overallSimilarityPercentage}%` }}></div>
                          </div>
                          <span className="text-sm font-semibold">{report.similarityScores?.overallSimilarityPercentage}%</span>
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <span className={`px-2 py-1 rounded text-xs font-semibold ${aiRisk > 50 ? 'bg-accentAI/20 text-accentAI' : 'bg-gray-700 text-gray-300'}`}>
                          {aiRisk}%
                        </span>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-right">
                        <div className="flex justify-end space-x-2 opacity-0 group-hover:opacity-100 transition-opacity">
                          {report.pdfReportPath && (
                            <a 
                              href={`http://localhost:5000${report.pdfReportPath}`} 
                              target="_blank" rel="noreferrer"
                              className="p-2 bg-gray-700 rounded hover:bg-gray-600 transition-colors"
                              title="Download PDF"
                            >
                              <Download className="w-4 h-4" />
                            </a>
                          )}
                          <Link 
                            to={`/results/${report._id}`}
                            className="p-2 bg-primary/20 text-primary rounded hover:bg-primary/30 transition-colors flex items-center"
                            title="View Dashboard"
                          >
                            <ChevronRight className="w-4 h-4" />
                          </Link>
                        </div>
                      </td>
                    </motion.tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}

export default HistoryPage;
