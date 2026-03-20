/* ═══════════════════════════════════════════
   Tokenization Helpers
   ═══════════════════════════════════════════ */

/**
 * Strip punctuation from both edges of a word token.
 * Preserves internal punctuation (contractions, hyphens).
 */
function cleanWord(word) {
  return word.replace(CONFIG.EDGE_PUNCTUATION, "");
}

/**
 * Split text into word tokens on whitespace, discard empties.
 * @param {string} text — collapsedWhitespaceText or trimmedText
 * @returns {string[]}
 */
function extractWords(text) {
  if (!text || !text.trim()) return [];
  return text.trim().split(/\s+/).filter(function (t) { return t.length > 0; });
}

/**
 * Heuristic sentence segmentation.
 * Splits on sentence-terminal punctuation (.!?) clusters.
 * Falls back to line breaks when no punctuation is present.
 */
function extractSentences(normalizedText) {
  if (!normalizedText || !normalizedText.trim()) return [];

  var text = normalizedText.trim();

  /* Check whether any sentence-terminal punctuation exists */
  var hasTerminalPunct = /[.!?]/.test(text);

  if (hasTerminalPunct) {
    /*
     * Split by terminal punctuation clusters, keeping the delimiters.
     * Then recombine each fragment with its trailing punctuation and filter empties.
     */
    var parts = text.split(/(?<=[.!?]+)\s*/);
    var sentences = [];
    for (var i = 0; i < parts.length; i++) {
      var s = parts[i].trim();
      if (s.length > 0) sentences.push(s);
    }
    return sentences;
  }

  /* Fallback: treat each non-empty line as a sentence */
  var lines = text.split("\n");
  var result = [];
  for (var j = 0; j < lines.length; j++) {
    var l = lines[j].trim();
    if (l.length > 0) result.push(l);
  }
  return result.length > 0 ? result : [text];
}

/**
 * Paragraphs = blocks of non-empty lines separated by one or more blank lines.
 */
function extractParagraphs(normalizedText) {
  if (!normalizedText || !normalizedText.trim()) return [];
  return normalizedText
    .split(/\n\s*\n/)
    .map(function (p) { return p.trim(); })
    .filter(function (p) { return p.length > 0; });
}

/**
 * Split on LF.  Always returns at least one line for non-empty input.
 */
function extractLines(normalizedText) {
  if (!normalizedText) return [];
  return normalizedText.split("\n");
}
