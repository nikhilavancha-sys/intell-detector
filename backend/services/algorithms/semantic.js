/**
 * Hybrid Semantic Matching Engine
 * Uses WordNet for Synonym checking and TF-IDF + Cosine Similarity for Semantic matches.
 */
const natural = require('natural');
const TfIdf = natural.TfIdf;
const wordnet = new natural.WordNet();

/**
 * Helper: Get synonyms for a word using WordNet
 */
function getSynonyms(word) {
  return new Promise((resolve) => {
    wordnet.lookup(word, (results) => {
      let synonyms = new Set();
      results.forEach(result => {
        result.synonyms.forEach(syn => synonyms.add(syn.toLowerCase()));
      });
      resolve(Array.from(synonyms));
    });
  });
}

/**
 * Computes cosine similarity between two vectors
 */
function cosineSimilarity(vecA, vecB) {
  let dotProduct = 0;
  let normA = 0;
  let normB = 0;

  for (let key in vecA) {
    dotProduct += (vecA[key] || 0) * (vecB[key] || 0);
    normA += Math.pow(vecA[key] || 0, 2);
  }

  for (let key in vecB) {
    normB += Math.pow(vecB[key] || 0, 2);
  }

  if (normA === 0 || normB === 0) return 0;
  return dotProduct / (Math.sqrt(normA) * Math.sqrt(normB));
}

/**
 * Converts a sentence to a TF-IDF vector against a document corpus
 */
function getTfIdfVector(tfidf, docIndex, terms) {
  const vector = {};
  terms.forEach(term => {
    tfidf.tfidfs(term, (i, measure) => {
      if (i === docIndex) {
        vector[term] = measure;
      }
    });
  });
  return vector;
}

/**
 * Main Hybrid Matching Engine
 */
async function findSemanticMatches(textA, textB) {
  const matchesA = [];
  const matchesB = [];
  
  // 1. Sentence splitting for semantic checks
  const tokenizer = new natural.SentenceTokenizer();
  const sentencesA = tokenizer.tokenize(textA);
  const sentencesB = tokenizer.tokenize(textB);

  // 2. Setup TF-IDF
  const tfidf = new TfIdf();
  sentencesA.forEach(s => tfidf.addDocument(s));
  const docAOffset = 0;
  sentencesB.forEach(s => tfidf.addDocument(s));
  const docBOffset = sentencesA.length;

  const wordTokenizer = new natural.WordTokenizer();

  for (let i = 0; i < sentencesA.length; i++) {
    const sA = sentencesA[i];
    const termsA = wordTokenizer.tokenize(sA.toLowerCase());
    const vecA = getTfIdfVector(tfidf, docAOffset + i, termsA);

    for (let j = 0; j < sentencesB.length; j++) {
      const sB = sentencesB[j];
      const termsB = wordTokenizer.tokenize(sB.toLowerCase());
      const vecB = getTfIdfVector(tfidf, docBOffset + j, termsB);

      // Check TF-IDF Cosine Similarity
      const sim = cosineSimilarity(vecA, vecB);

      if (sim > 0.7 && sim < 0.99) { // Avoid exact matches being flagged as semantic
        matchesA.push({
          startIndex: textA.indexOf(sA),
          endIndex: textA.indexOf(sA) + sA.length - 1,
          type: 'semantic',
          text: sA
        });
        matchesB.push({
          startIndex: textB.indexOf(sB),
          endIndex: textB.indexOf(sB) + sB.length - 1,
          type: 'semantic',
          text: sB
        });
      } else {
        // Synonym check for individual words if sentence isn't highly similar
        // This is computationally heavy, so we only do it on a limited subset or specific long words
        const filteredA = termsA.filter(t => t.length > 4);
        const filteredB = termsB.filter(t => t.length > 4);

        for (let wA of filteredA) {
          if (filteredB.includes(wA)) continue; // exact match
          
          const synsA = await getSynonyms(wA);
          for (let wB of filteredB) {
            if (synsA.includes(wB)) {
              // Found a synonym match
              matchesA.push({
                startIndex: textA.indexOf(wA),
                endIndex: textA.indexOf(wA) + wA.length - 1,
                type: 'synonym',
                text: wA
              });
              matchesB.push({
                startIndex: textB.indexOf(wB),
                endIndex: textB.indexOf(wB) + wB.length - 1,
                type: 'synonym',
                text: wB
              });
            }
          }
        }
      }
    }
  }

  // Calculate percentage
  let semanticCountA = matchesA.filter(m => m.type === 'semantic').length;
  let synonymCountA = matchesA.filter(m => m.type === 'synonym').length;
  
  // Approximate semantic percentage based on sentence matches
  let semanticPercentage = (semanticCountA / sentencesA.length) * 100;

  return {
    matchesA,
    matchesB,
    semanticPercentage: Math.min(semanticPercentage, 100)
  };
}

module.exports = {
  findSemanticMatches
};
