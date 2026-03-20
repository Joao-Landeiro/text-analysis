/* ═══════════════════════════════════════════
   Score Engine — 4 aggregate heuristic scores
   ═══════════════════════════════════════════ */

/* ── Helper utilities ── */

function clamp(x, lo, hi) {
  return Math.max(lo, Math.min(hi, x));
}

/** Linear normalize value into 0..1 range, clamped. */
function norm(value, lo, hi) {
  if (hi === lo) return 0;
  return clamp((value - lo) / (hi - lo), 0, 1);
}

/** Inverse normalize: 1 when value == lo, 0 when value == hi. */
function invNorm(value, lo, hi) {
  return 1 - norm(value, lo, hi);
}

/**
 * Compute all four aggregate scores from a raw metrics object.
 * Each score is 0-100 (integer).
 * @param {object} m — output of computeMetrics()
 * @returns {{ brevity_score: number, structure_score: number, expressiveness_score: number, density_score: number }}
 */
function computeScores(m) {
  var w  = CONFIG.SCORE_WEIGHTS;
  var r  = CONFIG.SCORE_RANGES;

  /* ────── Brevity Score ──────
     Higher = more concise writing.
     Rewards shorter sentences, shorter paragraphs, fewer long words. */
  var brevity = clamp(Math.round(
    100 * (
      w.brevity.sentenceLen  * invNorm(m.avg_words_per_sentence,  r.avgWordsPerSentence[0],  r.avgWordsPerSentence[1]) +
      w.brevity.paragraphLen * invNorm(m.avg_words_per_paragraph, r.avgWordsPerParagraph[0], r.avgWordsPerParagraph[1]) +
      w.brevity.longWordRatio * invNorm(m.long_word_ratio,        r.longWordRatio[0],        r.longWordRatio[1])
    )
  ), 0, 100);

  /* ────── Structure Score ──────
     Higher = more segmented / scannable.
     Rewards more paragraphs per word, moderate paragraph sizes,
     presence of list-like lines, and higher line-break frequency. */
  var paragraphsPerWord = m.paragraph_count / Math.max(m.word_count, 1);
  var listLineRatio     = m.list_like_line_count / Math.max(m.line_count, 1);

  /* Moderate paragraph size: ideal ~40-80 words. Penalise both extremes. */
  var paraLenMod = 1 - Math.min(1, Math.abs(m.avg_words_per_paragraph - 60) / 140);

  var structure = clamp(Math.round(
    100 * (
      w.structure.paragraphDensity * norm(paragraphsPerWord, r.paragraphsPerWord[0], r.paragraphsPerWord[1]) +
      w.structure.moderateParagraph * paraLenMod +
      w.structure.listLines * norm(listLineRatio, r.listLineRatio[0], r.listLineRatio[1]) +
      w.structure.lineBreakFreq * norm(m.line_break_density, r.lineBreakDensity[0], r.lineBreakDensity[1])
    )
  ), 0, 100);

  /* ────── Expressiveness Score ──────
     Higher = more expressive / informal.
     Rewards emojis, exclamation marks, repeated punctuation, question marks. */
  var exclamPer100  = (m.exclamation_count / Math.max(m.word_count, 1)) * 100;
  var repeatedPer100 = (m.repeated_punctuation_count / Math.max(m.word_count, 1)) * 100;
  var questionPer100 = (m.question_count / Math.max(m.word_count, 1)) * 100;

  var expressiveness = clamp(Math.round(
    100 * (
      w.expressiveness.emojiRatio      * norm(m.emoji_ratio_per_100_words, r.emojiPer100[0],         r.emojiPer100[1]) +
      w.expressiveness.exclamationDensity * norm(exclamPer100,             r.exclamationPer100[0],   r.exclamationPer100[1]) +
      w.expressiveness.repeatedPunct   * norm(repeatedPer100,              r.repeatedPunctPer100[0], r.repeatedPunctPer100[1]) +
      w.expressiveness.questionDensity * norm(questionPer100,              r.questionPer100[0],      r.questionPer100[1])
    )
  ), 0, 100);

  /* ────── Density Score ──────
     Higher = denser, more compact.
     Rewards longer sentences, longer paragraphs, fewer line breaks. */
  var density = clamp(Math.round(
    100 * (
      w.density.sentenceLen  * norm(m.avg_words_per_sentence,  r.avgWordsPerSentence[0],  r.avgWordsPerSentence[1]) +
      w.density.paragraphLen * norm(m.avg_words_per_paragraph, r.avgWordsPerParagraph[0], r.avgWordsPerParagraph[1]) +
      w.density.invLineBreak * invNorm(m.line_break_density,   r.lineBreakDensity[0],     r.lineBreakDensity[1])
    )
  ), 0, 100);

  return {
    brevity_score:        brevity,
    structure_score:      structure,
    expressiveness_score: expressiveness,
    density_score:        density
  };
}
