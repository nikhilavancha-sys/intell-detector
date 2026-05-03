const PDFDocument = require('pdfkit');
const fs = require('fs');

/**
 * Generates a PDF report for the plagiarism analysis.
 * @param {Object} data - The report data
 * @param {string} outputPath - The path to save the PDF
 */
function generatePDFReport(data, outputPath) {
  return new Promise((resolve, reject) => {
    try {
      const doc = new PDFDocument({ margin: 50 });
      const stream = fs.createWriteStream(outputPath);
      doc.pipe(stream);

      // Title
      doc.fontSize(24).fillColor('#2d3748').text('Intelligent Plagiarism Analysis Report', { align: 'center' });
      doc.moveDown();
      doc.fontSize(10).fillColor('#718096').text(`Generated on: ${new Date().toLocaleString()}`, { align: 'center' });
      doc.moveDown(2);

      // Document Info
      doc.fontSize(16).fillColor('#2b6cb0').text('Document Information');
      doc.moveTo(50, doc.y).lineTo(550, doc.y).strokeColor('#e2e8f0').stroke();
      doc.moveDown();
      doc.fontSize(12).fillColor('#2d3748');
      doc.text(`Document A: ${data.documentA.filename} (${data.documentA.contentLength} characters)`);
      doc.text(`Document B: ${data.documentB.filename} (${data.documentB.contentLength} characters)`);
      doc.moveDown(2);

      // Similarity Scores
      doc.fontSize(16).fillColor('#2b6cb0').text('Similarity Metrics');
      doc.moveTo(50, doc.y).lineTo(550, doc.y).strokeColor('#e2e8f0').stroke();
      doc.moveDown();
      doc.fontSize(12).fillColor('#2d3748');
      doc.text(`Overall Similarity Score: ${data.similarityScores.overallSimilarityPercentage}%`, { stroke: true });
      doc.text(`Exact Match Percentage: ${data.similarityScores.exactMatchPercentage}%`);
      doc.text(`Semantic Match Percentage: ${data.similarityScores.semanticMatchPercentage}%`);
      doc.text(`Lexical Frequency Match: ${data.similarityScores.frequencySimilarityPercentage || 0}%`);
      doc.moveDown(2);

      // AI Content Detection
      doc.fontSize(16).fillColor('#2b6cb0').text('AI Content Detection');
      doc.moveTo(50, doc.y).lineTo(550, doc.y).strokeColor('#e2e8f0').stroke();
      doc.moveDown();
      doc.fontSize(12).fillColor('#2d3748');
      doc.text(`Document A - AI Probability: ${data.aiScores.documentA_aiProbability}%`);
      doc.fontSize(10).fillColor('#718096').text(`Explanation: ${data.aiScores.explanationA}`);
      doc.moveDown();
      doc.fontSize(12).fillColor('#2d3748');
      doc.text(`Document B - AI Probability: ${data.aiScores.documentB_aiProbability}%`);
      doc.fontSize(10).fillColor('#718096').text(`Explanation: ${data.aiScores.explanationB}`);
      doc.moveDown(2);

      // Performance Metrics
      doc.fontSize(16).fillColor('#2b6cb0').text('Algorithm Performance (DAA Metrics)');
      doc.moveTo(50, doc.y).lineTo(550, doc.y).strokeColor('#e2e8f0').stroke();
      doc.moveDown();
      doc.fontSize(12).fillColor('#2d3748');
      doc.text(`Optimized KMP Matching Time: ${data.performanceMetrics.optimizedTimeMs.toFixed(2)} ms`);
      doc.text(`Brute Force Matching Time: ${data.performanceMetrics.bruteForceTimeMs.toFixed(2)} ms`);
      doc.moveDown(2);

      // Final Verdict
      doc.fontSize(16).fillColor('#2b6cb0').text('Final Verdict');
      doc.moveTo(50, doc.y).lineTo(550, doc.y).strokeColor('#e2e8f0').stroke();
      doc.moveDown();
      
      let verdict = "These documents appear to be largely independent.";
      if (data.similarityScores.overallSimilarityPercentage > 70) {
        verdict = "HIGH SUSPICION OF PLAGIARISM. These documents are highly similar.";
      } else if (data.similarityScores.overallSimilarityPercentage > 40) {
        verdict = "MODERATE SIMILARITY DETECTED. Further manual review is recommended.";
      }

      doc.fontSize(14).fillColor('#e53e3e').text(verdict);

      doc.end();

      stream.on('finish', () => resolve());
      stream.on('error', reject);
    } catch (error) {
      reject(error);
    }
  });
}

module.exports = {
  generatePDFReport
};
