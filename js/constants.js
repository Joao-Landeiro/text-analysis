/* ═══════════════════════════════════════════
   Constants & Configuration
   ═══════════════════════════════════════════ */

const CONFIG = {
  LONG_SENTENCE_THRESHOLD: 25,
  LONG_WORD_THRESHOLD: 6,
  SHORT_WORD_THRESHOLD: 3,

  EDGE_PUNCTUATION: /^[.,!?:;\-–—()\[\]{}"'"\u201C\u201D\u2018\u2019*•]+|[.,!?:;\-–—()\[\]{}"'"\u201C\u201D\u2018\u2019*•]+$/g,

  EMOJI_REGEX: /\p{Emoji_Presentation}|\p{Extended_Pictographic}/gu,

  SENTENCE_TERMINATORS: /([.!?]+)/,

  REPEATED_PUNCTUATION_REGEX: /([!?.])\1+|[!?]{2,}/g,

  ELLIPSIS_REGEX: /\.{3,}|…/g,

  LIST_LINE_REGEX: /^\s*(?:[-*•]|\d+[.)]\s)/,

  NUMBER_TOKEN_REGEX: /^\d+([.,]\d+)*$/,

  ALL_CAPS_REGEX: /^[A-Z]{2,}$/,

  SCORE_WEIGHTS: {
    brevity: {
      sentenceLen: 0.45,
      paragraphLen: 0.35,
      longWordRatio: 0.20
    },
    structure: {
      paragraphDensity: 0.30,
      moderateParagraph: 0.25,
      listLines: 0.20,
      lineBreakFreq: 0.25
    },
    expressiveness: {
      emojiRatio: 0.30,
      exclamationDensity: 0.30,
      repeatedPunct: 0.20,
      questionDensity: 0.20
    },
    density: {
      sentenceLen: 0.40,
      paragraphLen: 0.40,
      invLineBreak: 0.20
    }
  },

  /* Normalization ranges for score formulas (value, min_typical, max_typical) */
  SCORE_RANGES: {
    avgWordsPerSentence: [5, 40],
    avgWordsPerParagraph: [20, 200],
    longWordRatio: [0, 0.5],
    paragraphsPerWord: [0, 0.05],
    listLineRatio: [0, 0.3],
    lineBreakDensity: [0, 0.2],
    emojiPer100: [0, 5],
    exclamationPer100: [0, 3],
    repeatedPunctPer100: [0, 2],
    questionPer100: [0, 3]
  }
};

/* ═══════════════════════════════════════════
   Metric Display Metadata
   grouped for table rendering
   ═══════════════════════════════════════════ */

const METRIC_GROUPS = [
  {
    label: "Length",
    metrics: [
      { key: "character_count_total",    label: "Total characters",           format: "int" },
      { key: "character_count_no_spaces", label: "Characters (no spaces)",    format: "int" },
      { key: "word_count",               label: "Word count",                 format: "int" },
      { key: "unique_word_count",        label: "Unique words",               format: "int" },
      { key: "lexical_diversity",        label: "Lexical diversity",           format: "pct" }
    ]
  },
  {
    label: "Sentences",
    metrics: [
      { key: "sentence_count",            label: "Sentence count",             format: "int" },
      { key: "avg_words_per_sentence",    label: "Avg words / sentence",       format: "dec" },
      { key: "avg_characters_per_sentence", label: "Avg chars / sentence",     format: "dec" },
      { key: "long_sentence_ratio",       label: "Long sentence ratio",        format: "pct" }
    ]
  },
  {
    label: "Words",
    metrics: [
      { key: "avg_word_length",  label: "Avg word length",      format: "dec" },
      { key: "long_word_ratio",  label: "Long word ratio",      format: "pct" },
      { key: "short_word_ratio", label: "Short word ratio",     format: "pct" }
    ]
  },
  {
    label: "Structure",
    metrics: [
      { key: "line_count",             label: "Line count",             format: "int" },
      { key: "empty_line_count",       label: "Empty lines",            format: "int" },
      { key: "paragraph_count",        label: "Paragraph count",        format: "int" },
      { key: "avg_words_per_paragraph", label: "Avg words / paragraph", format: "dec" },
      { key: "line_break_count",       label: "Line breaks",            format: "int" },
      { key: "line_break_density",     label: "Line break density",     format: "dec4" },
      { key: "list_like_line_count",   label: "List-like lines",        format: "int" }
    ]
  },
  {
    label: "Punctuation & Emphasis",
    metrics: [
      { key: "comma_count",               label: "Commas",               format: "int" },
      { key: "period_count",              label: "Periods",              format: "int" },
      { key: "exclamation_count",         label: "Exclamation marks",    format: "int" },
      { key: "question_count",            label: "Question marks",       format: "int" },
      { key: "ellipsis_count",            label: "Ellipses",             format: "int" },
      { key: "all_caps_word_count",       label: "ALL CAPS words",       format: "int" },
      { key: "repeated_punctuation_count", label: "Repeated punctuation", format: "int" }
    ]
  },
  {
    label: "Expressiveness",
    metrics: [
      { key: "emoji_count",              label: "Emoji count",           format: "int" },
      { key: "emoji_ratio_per_100_words", label: "Emojis per 100 words", format: "dec" },
      { key: "number_count",             label: "Number tokens",         format: "int" }
    ]
  },
  {
    label: "Top Words",
    metrics: [
      { key: "most_frequent_word",       label: "Most frequent word",     format: "str" },
      { key: "most_frequent_word_count", label: "Most frequent word uses", format: "int" },
      { key: "top_5_words",             label: "Top 5 words",             format: "arr" }
    ]
  },
  {
    label: "Readability",
    metrics: [
      { key: "readability_proxy_score", label: "Readability proxy", format: "dec" }
    ]
  }
];

/* ═══════════════════════════════════════════
   Interpretation Templates
   ═══════════════════════════════════════════ */

const INTERPRETATIONS = {
  character_count_total:       { increased: "Text became longer overall.",               decreased: "Text became shorter overall.",              unchanged: "Total length stayed the same." },
  character_count_no_spaces:   { increased: "More non-space content.",                   decreased: "Less non-space content.",                   unchanged: "Non-space content stayed similar." },
  word_count:                  { increased: "More words used.",                          decreased: "Fewer words used.",                         unchanged: "Word count stayed the same." },
  unique_word_count:           { increased: "Vocabulary broadened.",                     decreased: "Vocabulary narrowed.",                      unchanged: "Vocabulary breadth stayed similar." },
  lexical_diversity:           { increased: "More varied vocabulary.",                   decreased: "Less varied vocabulary.",                   unchanged: "Vocabulary variety stayed similar." },
  sentence_count:              { increased: "More sentences written.",                   decreased: "Fewer sentences written.",                  unchanged: "Sentence count stayed the same." },
  avg_words_per_sentence:      { increased: "Sentences became longer on average.",       decreased: "Sentences became shorter on average.",      unchanged: "Sentence length stayed similar." },
  avg_characters_per_sentence: { increased: "Sentences became denser.",                  decreased: "Sentences became lighter.",                 unchanged: "Sentence density stayed similar." },
  long_sentence_ratio:         { increased: "More long sentences.",                      decreased: "Fewer long sentences.",                     unchanged: "Long sentence ratio stayed similar." },
  avg_word_length:             { increased: "Longer words used on average.",             decreased: "Shorter words used on average.",            unchanged: "Word length stayed similar." },
  long_word_ratio:             { increased: "More long words used.",                     decreased: "Fewer long words used.",                    unchanged: "Long word ratio stayed similar." },
  short_word_ratio:            { increased: "More short words used.",                    decreased: "Fewer short words used.",                   unchanged: "Short word ratio stayed similar." },
  line_count:                  { increased: "More lines in text.",                       decreased: "Fewer lines in text.",                      unchanged: "Line count stayed the same." },
  empty_line_count:            { increased: "More blank lines (spacing).",               decreased: "Fewer blank lines.",                        unchanged: "Blank line count stayed the same." },
  paragraph_count:             { increased: "Writing became more segmented.",            decreased: "Writing became less segmented.",             unchanged: "Paragraph count stayed the same." },
  avg_words_per_paragraph:     { increased: "Paragraphs became longer.",                 decreased: "Paragraphs became shorter.",                unchanged: "Paragraph length stayed similar." },
  line_break_count:            { increased: "More line breaks used.",                    decreased: "Fewer line breaks used.",                   unchanged: "Line break usage stayed the same." },
  line_break_density:          { increased: "More frequent line breaks relative to text.", decreased: "Fewer line breaks relative to text.",     unchanged: "Line break density stayed similar." },
  list_like_line_count:        { increased: "More list-like formatting.",                decreased: "Less list-like formatting.",                 unchanged: "List formatting stayed similar." },
  comma_count:                 { increased: "More commas used.",                         decreased: "Fewer commas used.",                        unchanged: "Comma usage stayed the same." },
  period_count:                { increased: "More periods used.",                        decreased: "Fewer periods used.",                       unchanged: "Period usage stayed the same." },
  exclamation_count:           { increased: "More exclamation marks used.",              decreased: "Fewer exclamation marks used.",              unchanged: "Exclamation usage stayed the same." },
  question_count:              { increased: "More questions asked.",                     decreased: "Fewer questions asked.",                     unchanged: "Question mark usage stayed the same." },
  ellipsis_count:              { increased: "More ellipses used.",                       decreased: "Fewer ellipses used.",                      unchanged: "Ellipsis usage stayed the same." },
  all_caps_word_count:         { increased: "More ALL CAPS emphasis.",                   decreased: "Less ALL CAPS emphasis.",                   unchanged: "ALL CAPS usage stayed the same." },
  repeated_punctuation_count:  { increased: "More repeated punctuation (e.g. !! ??).",   decreased: "Less repeated punctuation.",                unchanged: "Repeated punctuation stayed the same." },
  emoji_count:                 { increased: "More emojis used.",                         decreased: "Fewer emojis used.",                        unchanged: "Emoji usage stayed the same." },
  emoji_ratio_per_100_words:   { increased: "Emoji usage became more frequent.",         decreased: "Emoji usage became less frequent.",          unchanged: "Emoji frequency stayed the same." },
  number_count:                { increased: "More numbers used.",                        decreased: "Fewer numbers used.",                       unchanged: "Number usage stayed the same." },
  most_frequent_word:          { increased: "",                                          decreased: "",                                          unchanged: "" },
  most_frequent_word_count:    { increased: "Top word used more frequently.",            decreased: "Top word used less frequently.",             unchanged: "Top word frequency stayed the same." },
  top_5_words:                 { increased: "",                                          decreased: "",                                          unchanged: "" },
  readability_proxy_score:     { increased: "Text became harder to read (proxy).",       decreased: "Text became easier to read (proxy).",       unchanged: "Readability proxy stayed similar." }
};

/* ═══════════════════════════════════════════
   Score Display Metadata
   ═══════════════════════════════════════════ */

const SCORE_META = {
  brevity_score:        { label: "Brevity",        cssClass: "brevity",        color: "var(--color-brevity)" },
  structure_score:      { label: "Structure",       cssClass: "structure",      color: "var(--color-structure)" },
  expressiveness_score: { label: "Expressiveness",  cssClass: "expressiveness", color: "var(--color-expressiveness)" },
  density_score:        { label: "Density",         cssClass: "density",        color: "var(--color-density)" }
};
