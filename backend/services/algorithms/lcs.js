/**
 * Longest Common Subsequence (LCS) algorithm using Dynamic Programming.
 * Used to calculate a structural similarity score between two tokenized documents.
 */

/**
 * Calculates the LCS of two arrays of tokens (words).
 * @param {Array<string>} tokensA 
 * @param {Array<string>} tokensB 
 * @returns {number} The length of the longest common subsequence
 */
function lcsLength(tokensA, tokensB) {
  const m = tokensA.length;
  const n = tokensB.length;
  
  // For large documents, a full 2D matrix might cause memory issues.
  // We only need the previous row to compute the current row for length.
  let prevRow = new Array(n + 1).fill(0);
  let currRow = new Array(n + 1).fill(0);

  for (let i = 1; i <= m; i++) {
    for (let j = 1; j <= n; j++) {
      if (tokensA[i - 1] === tokensB[j - 1]) {
        currRow[j] = prevRow[j - 1] + 1;
      } else {
        currRow[j] = Math.max(prevRow[j], currRow[j - 1]);
      }
    }
    // Swap rows
    let temp = prevRow;
    prevRow = currRow;
    currRow = temp;
    // currRow will be overwritten in the next iteration
  }

  return prevRow[n];
}

/**
 * Calculates the overall structural similarity percentage using LCS.
 */
function calculateLCSSimilarity(textA, textB) {
  // Tokenize
  const tokensA = textA.toLowerCase().match(/\b(\w+)\b/g) || [];
  const tokensB = textB.toLowerCase().match(/\b(\w+)\b/g) || [];

  if (tokensA.length === 0 || tokensB.length === 0) return 0;

  // For very large arrays, we should probably chunk or limit them.
  // We'll limit to first 2000 tokens to prevent V8 memory limit on massive docs for this DP approach.
  const limitA = tokensA.slice(0, 2000);
  const limitB = tokensB.slice(0, 2000);

  const lcs = lcsLength(limitA, limitB);
  
  // Similarity percentage based on the smaller document
  const maxLen = Math.min(limitA.length, limitB.length);
  return (lcs / maxLen) * 100;
}

module.exports = {
  calculateLCSSimilarity
};
