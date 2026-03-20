/* ═══════════════════════════════════════════
   Text Normalization Pipeline
   ═══════════════════════════════════════════ */

/**
 * Produce all normalized text variants needed by downstream analysis.
 * @param {string} rawText — the original pasted text
 * @returns {{ rawText: string, trimmedText: string, normalizedLineBreaksText: string, collapsedWhitespaceText: string, lowercaseText: string }}
 */
function normalize(rawText) {
  if (typeof rawText !== "string") rawText = "";

  var trimmedText = rawText.trim();

  var normalizedLineBreaksText = rawText.replace(/\r\n/g, "\n").replace(/\r/g, "\n");

  /* Collapse runs of spaces/tabs into a single space per run,
     but preserve \n so paragraph detection still works. */
  var collapsedWhitespaceText = normalizedLineBreaksText.replace(/[^\S\n]+/g, " ");

  var lowercaseText = normalizedLineBreaksText.toLowerCase();

  return {
    rawText: rawText,
    trimmedText: trimmedText,
    normalizedLineBreaksText: normalizedLineBreaksText,
    collapsedWhitespaceText: collapsedWhitespaceText,
    lowercaseText: lowercaseText
  };
}
