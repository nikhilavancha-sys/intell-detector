const express = require('express');
const router = express.Router();
const multer = require('multer');
const path = require('path');
const fs = require('fs');

const { extractText } = require('../services/textExtractor');
const { findExactMatches } = require('../services/algorithms/kmp');
const { calculateLCSSimilarity } = require('../services/algorithms/lcs');
const { findSemanticMatches } = require('../services/algorithms/semantic');
const { calculateFrequencySimilarity } = require('../services/algorithms/frequency');
const { analyzeAIContent } = require('../services/aiDetector');
const { generatePDFReport } = require('../services/reportGenerator');
const Report = require('../models/Report');

// Configure multer for file uploads
const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    cb(null, path.join(__dirname, '../uploads/'));
  },
  filename: function (req, file, cb) {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    cb(null, file.fieldname + '-' + uniqueSuffix + path.extname(file.originalname));
  }
});
const upload = multer({ storage: storage });

router.post('/', upload.fields([{ name: 'documentA', maxCount: 1 }, { name: 'documentB', maxCount: 1 }]), async (req, res) => {
  try {
    if (!req.files || !req.files['documentA'] || !req.files['documentB']) {
      return res.status(400).json({ message: 'Both documentA and documentB are required.' });
    }

    const fileA = req.files['documentA'][0];
    const fileB = req.files['documentB'][0];

    // 1. Extract Text
    const textA = await extractText(fileA);
    const textB = await extractText(fileB);

    // 2. Exact Matching (KMP vs Brute Force)
    const exactMatchResults = findExactMatches(textA, textB);
    
    // 3. Structural Similarity (LCS)
    const lcsSimilarity = calculateLCSSimilarity(textA, textB);

    // 4. Semantic & Synonym Matching (TF-IDF + Cosine + WordNet)
    const semanticMatchResults = await findSemanticMatches(textA, textB);

    // 4b. Frequency Map Lexical Overlap
    const frequencySimilarity = calculateFrequencySimilarity(textA, textB);

    // 5. AI Content Detection
    const aiResultA = analyzeAIContent(textA);
    const aiResultB = analyzeAIContent(textB);

    // Combine matches for frontend indexing
    const docA_matches = [...exactMatchResults.matchesA, ...semanticMatchResults.matchesA];
    const docB_matches = [...exactMatchResults.matchesB, ...semanticMatchResults.matchesB];

    // Calculate approximate overall exact match percentage based on matched tokens length
    const exactMatchedLengthA = exactMatchResults.matchesA.reduce((sum, m) => sum + (m.endIndex - m.startIndex + 1), 0);
    const exactMatchPercentage = Math.min((exactMatchedLengthA / textA.length) * 100, 100);

    // Adjusted weights to include Frequency Maps
    const overallSimilarityPercentage = (exactMatchPercentage * 0.35) + (semanticMatchResults.semanticPercentage * 0.30) + (lcsSimilarity * 0.20) + (frequencySimilarity * 0.15);

    // 6. Generate PDF Report
    const reportData = {
      documentA: { filename: fileA.originalname, contentLength: textA.length, text: textA },
      documentB: { filename: fileB.originalname, contentLength: textB.length, text: textB },
      similarityScores: {
        exactMatchPercentage: Number(exactMatchPercentage.toFixed(2)),
        semanticMatchPercentage: Number(semanticMatchResults.semanticPercentage.toFixed(2)),
        frequencySimilarityPercentage: Number(frequencySimilarity.toFixed(2)),
        overallSimilarityPercentage: Number(overallSimilarityPercentage.toFixed(2))
      },
      aiScores: {
        documentA_aiProbability: Number(aiResultA.aiProbability.toFixed(2)),
        documentB_aiProbability: Number(aiResultB.aiProbability.toFixed(2)),
        explanationA: aiResultA.explanation,
        explanationB: aiResultB.explanation
      },
      matches: {
        docA_matches,
        docB_matches
      },
      performanceMetrics: exactMatchResults.performanceMetrics
    };

    const pdfReportFilename = `report-${Date.now()}.pdf`;
    const pdfReportPath = path.join(__dirname, '../reports/', pdfReportFilename);
    await generatePDFReport(reportData, pdfReportPath);

    // 7. Save to Database
    const dbReport = new Report({
      ...reportData,
      pdfReportPath: `/reports/${pdfReportFilename}`
    });
    // For saving, we strip out the raw text to save DB space
    delete dbReport.documentA.text;
    delete dbReport.documentB.text;
    await dbReport.save();

    // Cleanup uploaded files
    fs.unlinkSync(fileA.path);
    fs.unlinkSync(fileB.path);

    // Return response
    res.json({
      reportId: dbReport._id,
      ...reportData,
      pdfReportUrl: `/reports/${pdfReportFilename}`
    });

  } catch (error) {
    console.error('Analysis Error:', error);
    res.status(500).json({ message: 'Analysis failed', error: error.message });
  }
});

module.exports = router;
