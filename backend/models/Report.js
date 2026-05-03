const mongoose = require('mongoose');

const matchSchema = new mongoose.Schema({
  startIndex: Number,
  endIndex: Number,
  type: {
    type: String,
    enum: ['exact', 'synonym', 'semantic']
  },
  text: String
});

const reportSchema = new mongoose.Schema({
  documentA: {
    filename: String,
    contentLength: Number
  },
  documentB: {
    filename: String,
    contentLength: Number
  },
  similarityScores: {
    exactMatchPercentage: Number,
    semanticMatchPercentage: Number,
    frequencySimilarityPercentage: Number,
    overallSimilarityPercentage: Number
  },
  aiScores: {
    documentA_aiProbability: Number,
    documentB_aiProbability: Number,
    explanationA: String,
    explanationB: String
  },
  matches: {
    docA_matches: [matchSchema],
    docB_matches: [matchSchema]
  },
  performanceMetrics: {
    bruteForceTimeMs: Number,
    optimizedTimeMs: Number
  },
  pdfReportPath: String,
  createdAt: {
    type: Date,
    default: Date.now
  }
});

module.exports = mongoose.model('Report', reportSchema);
