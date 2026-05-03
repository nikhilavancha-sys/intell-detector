/**
 * Multi-Factor AI Content Detection Model
 * Analyzes text to determine the probability of it being AI-generated.
 */

const natural = require('natural');

/**
 * Calculates standard deviation of sentence lengths (Burstiness)
 * AI tends to have low burstiness (uniform sentence lengths).
 */
function calculateBurstiness(sentences) {
  if (sentences.length <= 1) return 0;
  
  const lengths = sentences.map(s => s.split(' ').length);
  const mean = lengths.reduce((a, b) => a + b, 0) / lengths.length;
  
  const variance = lengths.reduce((acc, val) => acc + Math.pow(val - mean, 2), 0) / lengths.length;
  const stdDev = Math.sqrt(variance);
  
  return stdDev;
}

/**
 * Calculates Lexical Diversity (Unique words / Total words)
 * High diversity usually indicates human writing, though advanced AI also has high diversity.
 * We use it in combination with other factors.
 */
function calculateLexicalDiversity(words) {
  if (words.length === 0) return 0;
  const uniqueWords = new Set(words.map(w => w.toLowerCase()));
  return uniqueWords.size / words.length;
}

/**
 * Calculates Repetition Score (Duplicate n-grams)
 * AI often repeats structures or phrases.
 */
function calculateRepetitionScore(words) {
  if (words.length < 3) return 0;
  const trigrams = new Map();
  let duplicates = 0;

  for (let i = 0; i <= words.length - 3; i++) {
    const gram = `${words[i]} ${words[i+1]} ${words[i+2]}`.toLowerCase();
    if (trigrams.has(gram)) {
      duplicates++;
    } else {
      trigrams.set(gram, 1);
    }
  }

  return duplicates / (words.length - 2);
}

/**
 * Main AI Detection Engine
 * Returns probability and explanation.
 */
function analyzeAIContent(text) {
  const tokenizer = new natural.SentenceTokenizer();
  const wordTokenizer = new natural.WordTokenizer();
  
  const sentences = tokenizer.tokenize(text);
  const words = wordTokenizer.tokenize(text);

  if (words.length < 20) {
    return {
      aiProbability: 0,
      explanation: "Text is too short for accurate AI detection."
    };
  }

  const burstiness = calculateBurstiness(sentences);
  const lexicalDiversity = calculateLexicalDiversity(words);
  const repetitionScore = calculateRepetitionScore(words);

  // Scoring Logic (Heuristics)
  // Low burstiness (< 4) -> More likely AI
  // Low lexical diversity (< 0.4) -> More likely AI
  // High repetition (> 0.05) -> More likely AI

  let score = 0;
  let explanations = [];

  // Burstiness factor (0 to 40 points)
  if (burstiness < 3) {
    score += 40;
    explanations.push("Sentence lengths are highly uniform (low burstiness).");
  } else if (burstiness < 5) {
    score += 20;
    explanations.push("Sentence lengths show some uniformity.");
  } else {
    explanations.push("Sentence lengths are highly varied (human-like).");
  }

  // Lexical Diversity factor (0 to 30 points)
  if (lexicalDiversity < 0.4) {
    score += 30;
    explanations.push("Vocabulary is somewhat restricted.");
  } else if (lexicalDiversity < 0.5) {
    score += 15;
  } else {
    explanations.push("High vocabulary diversity (human-like).");
  }

  // Repetition factor (0 to 30 points)
  if (repetitionScore > 0.08) {
    score += 30;
    explanations.push("High frequency of repeated phrase structures.");
  } else if (repetitionScore > 0.04) {
    score += 15;
    explanations.push("Some repeated phrase structures detected.");
  }

  // Normalize score between 0 and 100
  score = Math.min(Math.max(score, 0), 100);

  let finalExplanation = "Analysis complete. " + explanations.join(" ");
  if (score > 70) {
    finalExplanation = "Highly suspicious AI-generated text. " + finalExplanation;
  } else if (score > 40) {
    finalExplanation = "Text shows some AI-like characteristics. " + finalExplanation;
  } else {
    finalExplanation = "Text appears to be human-written. " + finalExplanation;
  }

  return {
    aiProbability: score,
    explanation: finalExplanation
  };
}

module.exports = {
  analyzeAIContent
};
