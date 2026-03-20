/* ═══════════════════════════════════════════
   Metrics Engine — all 33 raw metrics
   ═══════════════════════════════════════════ */

/**
 * Compute every raw metric for a single text sample.
 * Relies on normalize() and tokenization helpers loaded before this file.
 * @param {string} rawText
 * @returns {object} flat metric object
 */
function computeMetrics(rawText) {
  var n = normalize(rawText);
  var text = n.normalizedLineBreaksText;
  var trimmed = n.trimmedText;

  /* ── Tokenize ── */
  var words      = extractWords(n.collapsedWhitespaceText);
  var sentences  = extractSentences(text);
  var paragraphs = extractParagraphs(text);
  var lines      = extractLines(text);

  var wordCount      = words.length;
  var sentenceCount  = sentences.length;
  var paragraphCount = paragraphs.length;
  var lineCount      = lines.length;

  /* ── Single-pass over words ── */
  var uniqueSet       = new Set();
  var totalWordChars  = 0;
  var longWordCount   = 0;
  var shortWordCount  = 0;
  var allCapsCount    = 0;
  var numberCount     = 0;
  var freqMap         = {};

  for (var i = 0; i < wordCount; i++) {
    var raw   = words[i];
    var clean = cleanWord(raw);
    var lower = clean.toLowerCase();
    var len   = clean.length;

    if (len === 0) continue;

    uniqueSet.add(lower);
    totalWordChars += len;

    if (len > CONFIG.LONG_WORD_THRESHOLD)  longWordCount++;
    if (len <= CONFIG.SHORT_WORD_THRESHOLD) shortWordCount++;
    if (CONFIG.ALL_CAPS_REGEX.test(clean))  allCapsCount++;
    if (CONFIG.NUMBER_TOKEN_REGEX.test(clean)) numberCount++;

    freqMap[lower] = (freqMap[lower] || 0) + 1;
  }

  var uniqueWordCount = uniqueSet.size;

  /* ── Single-pass over lines ── */
  var emptyLineCount   = 0;
  var listLikeLineCount = 0;

  for (var j = 0; j < lineCount; j++) {
    if (lines[j].trim().length === 0) emptyLineCount++;
    if (CONFIG.LIST_LINE_REGEX.test(lines[j])) listLikeLineCount++;
  }

  /* ── Character counts ── */
  var characterCountTotal   = text.length;
  var characterCountNoSpaces = text.replace(/[\s]/g, "").length;

  /* ── Line breaks ── */
  var lineBreakCount = (text.match(/\n/g) || []).length;

  /* ── Punctuation counts ── */
  var commaCount       = (text.match(/,/g) || []).length;
  var periodCount      = (text.match(/\./g) || []).length;
  var exclamationCount = (text.match(/!/g) || []).length;
  var questionCount    = (text.match(/\?/g) || []).length;
  var ellipsisCount    = (text.match(CONFIG.ELLIPSIS_REGEX) || []).length;
  var repeatedPunctuationCount = (text.match(CONFIG.REPEATED_PUNCTUATION_REGEX) || []).length;

  /* ── Emoji count ── */
  var emojiMatches = text.match(CONFIG.EMOJI_REGEX);
  var emojiCount   = emojiMatches ? emojiMatches.length : 0;

  /* ── Sentence-level aggregates ── */
  var wordsPerSentence = [];
  for (var s = 0; s < sentenceCount; s++) {
    var sw = extractWords(sentences[s]);
    wordsPerSentence.push(sw.length);
  }

  var longSentenceCount = 0;
  for (var k = 0; k < wordsPerSentence.length; k++) {
    if (wordsPerSentence[k] > CONFIG.LONG_SENTENCE_THRESHOLD) longSentenceCount++;
  }

  /* ── Frequency analysis ── */
  var sortedWords = Object.keys(freqMap).sort(function (a, b) { return freqMap[b] - freqMap[a]; });
  var mostFrequentWord      = sortedWords.length > 0 ? sortedWords[0] : "";
  var mostFrequentWordCount = sortedWords.length > 0 ? freqMap[sortedWords[0]] : 0;
  var top5 = sortedWords.slice(0, 5).map(function (w) { return w + " (" + freqMap[w] + ")"; });

  /* ── Safe divisors ── */
  var safeWordCount     = Math.max(wordCount, 1);
  var safeSentenceCount = Math.max(sentenceCount, 1);
  var safeParagraphCount = Math.max(paragraphCount, 1);

  /* ── Derived averages ── */
  var avgWordsPerSentence     = wordCount / safeSentenceCount;
  var avgCharactersPerSentence = characterCountNoSpaces / safeSentenceCount;
  var avgWordLength           = wordCount > 0 ? totalWordChars / safeWordCount : 0;
  var avgWordsPerParagraph    = wordCount / safeParagraphCount;
  var lineBreakDensity        = lineBreakCount / Math.max(characterCountTotal, 1);

  /* ── Ratios ── */
  var lexicalDiversity  = wordCount > 0 ? uniqueWordCount / safeWordCount : 0;
  var longSentenceRatio = sentenceCount > 0 ? longSentenceCount / safeSentenceCount : 0;
  var longWordRatio     = wordCount > 0 ? longWordCount / safeWordCount : 0;
  var shortWordRatio    = wordCount > 0 ? shortWordCount / safeWordCount : 0;
  var emojiRatioPer100  = (emojiCount / safeWordCount) * 100;

  /* ── Readability proxy ──
     Custom heuristic: higher = harder to read.
     Blends avg sentence length, avg word length, and paragraph density. */
  var readabilityProxy = (0.4 * avgWordsPerSentence) + (0.3 * avgWordLength * 10) + (0.3 * avgWordsPerParagraph * 0.5);

  return {
    character_count_total:       characterCountTotal,
    character_count_no_spaces:   characterCountNoSpaces,
    word_count:                  wordCount,
    unique_word_count:           uniqueWordCount,
    lexical_diversity:           lexicalDiversity,

    sentence_count:              sentenceCount,
    avg_words_per_sentence:      avgWordsPerSentence,
    avg_characters_per_sentence: avgCharactersPerSentence,
    long_sentence_ratio:         longSentenceRatio,

    avg_word_length:             avgWordLength,
    long_word_ratio:             longWordRatio,
    short_word_ratio:            shortWordRatio,

    line_count:                  lineCount,
    empty_line_count:            emptyLineCount,
    paragraph_count:             paragraphCount,
    avg_words_per_paragraph:     avgWordsPerParagraph,
    line_break_count:            lineBreakCount,
    line_break_density:          lineBreakDensity,
    list_like_line_count:        listLikeLineCount,

    comma_count:                 commaCount,
    period_count:                periodCount,
    exclamation_count:           exclamationCount,
    question_count:              questionCount,
    ellipsis_count:              ellipsisCount,
    all_caps_word_count:         allCapsCount,
    repeated_punctuation_count:  repeatedPunctuationCount,

    emoji_count:                 emojiCount,
    emoji_ratio_per_100_words:   emojiRatioPer100,
    number_count:                numberCount,

    most_frequent_word:          mostFrequentWord,
    most_frequent_word_count:    mostFrequentWordCount,
    top_5_words:                 top5,

    readability_proxy_score:     readabilityProxy
  };
}
