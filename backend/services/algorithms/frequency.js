/**
 * Frequency Map Algorithm (Bag of Words)
 * Calculates the lexical overlap between two documents regardless of structural order.
 */

/**
 * Builds a frequency hash map from an array of tokens.
 * @param {Array<string>} tokens 
 * @returns {Map<string, number>}
 */
function buildFrequencyMap(tokens) {
  const freqMap = new Map();
  for (const token of tokens) {
    // Only count meaningful words, skip very short ones if needed, or count all
    if (token.length > 2) {
      freqMap.set(token, (freqMap.get(token) || 0) + 1);
    }
  }
  return freqMap;
}

/**
 * Calculates the lexical similarity percentage using Frequency Maps.
 * Formula: Sum of min(freqA[w], freqB[w]) / max(totalWordsA, totalWordsB)
 * @param {string} textA 
 * @param {string} textB 
 * @returns {number} Percentage 0-100
 */
function calculateFrequencySimilarity(textA, textB) {
  const tokensA = textA.toLowerCase().replace(/[^\w\s]/g, '').split(/\s+/).filter(Boolean);
  const tokensB = textB.toLowerCase().replace(/[^\w\s]/g, '').split(/\s+/).filter(Boolean);

  if (tokensA.length === 0 || tokensB.length === 0) return 0;

  const mapA = buildFrequencyMap(tokensA);
  const mapB = buildFrequencyMap(tokensB);

  let overlapCount = 0;
  let totalWordsA = 0;
  let totalWordsB = 0;

  // Calculate total eligible words for denominator
  for (const count of mapA.values()) totalWordsA += count;
  for (const count of mapB.values()) totalWordsB += count;

  // Calculate overlap
  for (const [word, countA] of mapA.entries()) {
    if (mapB.has(word)) {
      const countB = mapB.get(word);
      overlapCount += Math.min(countA, countB);
    }
  }

  const maxTotal = Math.max(totalWordsA, totalWordsB);
  if (maxTotal === 0) return 0;

  return (overlapCount / maxTotal) * 100;
}

module.exports = {
  calculateFrequencySimilarity
};
