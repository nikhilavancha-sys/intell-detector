/**
 * Knuth-Morris-Pratt (KMP) string matching algorithm and Brute Force for performance comparison.
 */

/**
 * Brute force string matching algorithm.
 * Time Complexity: O(n * m)
 */
function bruteForceMatch(text, pattern) {
  if (pattern.length === 0) return [];
  const matches = [];
  const n = text.length;
  const m = pattern.length;

  for (let i = 0; i <= n - m; i++) {
    let j = 0;
    while (j < m && text[i + j] === pattern[j]) {
      j++;
    }
    if (j === m) {
      matches.push({ startIndex: i, endIndex: i + m - 1, type: 'exact' });
    }
  }
  return matches;
}

/**
 * Builds the LPS (Longest Prefix Suffix) array for KMP.
 */
function computeLPSArray(pattern) {
  const m = pattern.length;
  const lps = new Array(m).fill(0);
  let length = 0;
  let i = 1;

  while (i < m) {
    if (pattern[i] === pattern[length]) {
      length++;
      lps[i] = length;
      i++;
    } else {
      if (length !== 0) {
        length = lps[length - 1];
      } else {
        lps[i] = 0;
        i++;
      }
    }
  }
  return lps;
}

/**
 * KMP string matching algorithm.
 * Time Complexity: O(n + m)
 */
function kmpMatch(text, pattern) {
  if (pattern.length === 0) return [];
  const matches = [];
  const n = text.length;
  const m = pattern.length;
  const lps = computeLPSArray(pattern);

  let i = 0; // index for text
  let j = 0; // index for pattern

  while (n - i >= m - j) {
    if (pattern[j] === text[i]) {
      j++;
      i++;
    }
    if (j === m) {
      matches.push({ startIndex: i - j, endIndex: i - 1, type: 'exact' });
      j = lps[j - 1];
    } else if (i < n && pattern[j] !== text[i]) {
      if (j !== 0) {
        j = lps[j - 1];
      } else {
        i++;
      }
    }
  }
  return matches;
}

/**
 * A utility to find overlapping exact n-gram phrases between two texts.
 * To highlight exact matched phrases (length >= minGramLength).
 */
function findExactMatches(textA, textB, minGramLength = 5) {
  const wordsA = textA.split(/\s+/);
  const matchesA = [];
  const matchesB = [];
  
  // A simplistic sliding window approach for phrases
  // In a real huge document scenario, suffix trees or inverted indices are better,
  // but for DAA project, we demonstrate KMP.
  
  // We'll slide over textB in chunks of `minGramLength` words and search in textA
  let wordsB = textB.split(/\s+/);
  
  // Since finding all overlaps perfectly is complex, we'll extract phrases from B 
  // and use KMP to find them in A.
  const startTimer = performance.now();
  for (let i = 0; i <= wordsB.length - minGramLength; i++) {
    const phrase = wordsB.slice(i, i + minGramLength).join(' ');
    // Use KMP to find this phrase in textA
    const kmpResult = kmpMatch(textA, phrase);
    
    if (kmpResult.length > 0) {
      // Find where phrase is in textB natively for highlighting
      const phraseIndexB = textB.indexOf(phrase);
      if (phraseIndexB !== -1) {
          matchesB.push({
              startIndex: phraseIndexB,
              endIndex: phraseIndexB + phrase.length - 1,
              type: 'exact',
              text: phrase
          });
      }

      kmpResult.forEach(res => {
        matchesA.push({
          startIndex: res.startIndex,
          endIndex: res.endIndex,
          type: 'exact',
          text: phrase
        });
      });
      // Skip ahead to avoid overlapping internal matches of the same phrase
      i += minGramLength - 1; 
    }
  }
  const endTimer = performance.now();
  const optimizedTimeMs = endTimer - startTimer;

  // Brute force timer just for metrics
  const startBrute = performance.now();
  for (let i = 0; i <= wordsB.length - minGramLength; i++) {
    const phrase = wordsB.slice(i, i + minGramLength).join(' ');
    bruteForceMatch(textA, phrase);
  }
  const endBrute = performance.now();
  const bruteForceTimeMs = endBrute - startBrute;

  return {
    matchesA,
    matchesB,
    performanceMetrics: {
      optimizedTimeMs,
      bruteForceTimeMs
    }
  };
}

module.exports = {
  kmpMatch,
  bruteForceMatch,
  findExactMatches
};
