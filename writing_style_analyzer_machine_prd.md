# Product Requirements Document — Writing Style Analyzer (Machine-Oriented)

## 1. Document Intent
This PRD is optimized for AI-assisted implementation in a lightweight IDE workflow.
It prioritizes explicit constraints, deterministic behavior, and implementation-ready structure over narrative prose.

---

## 2. Product Summary
Build a single-page web app using only:
- HTML
- CSS
- Vanilla JavaScript

The app allows a user to paste two writing samples:
- Sample A = earlier writing sample
- Sample B = later writing sample

The app does **not** compare text overlap or semantic similarity.
Instead, it runs the **same deterministic writing-style analysis** on both samples and compares the resulting metrics side by side.

The goal is to help a user observe how their writing style changes over time using simple, rule-based signals.

---

## 3. Core Product Goal
Given two text inputs, compute a stable set of writing-style metrics for each text and display:
1. the raw metric values for Sample A
2. the raw metric values for Sample B
3. the delta between them
4. optional normalized scores for broader dimensions such as brevity, structure, expressiveness, and density

No AI models, no APIs, and no semantic inference.
All analysis must be deterministic and fully local in the browser.

---

## 4. Non-Goals
The product must **not**:
- compare meaning between texts
- detect plagiarism
- use machine learning or LLMs
- require user accounts
- store data remotely
- support rich text formatting beyond pasted plain text
- support multi-document history in v1
- provide authorship detection

---

## 5. Users
### Primary user
A single end user who wants to compare their own writing style across time.

### User motivation
- observe whether writing became shorter or longer
- observe whether writing became more structured
- observe whether tone markers like emojis increased or decreased
- inspect raw measurable traits rather than AI-generated judgments

---

## 6. Functional Scope (v1)
### Inputs
- Textarea for Sample A
- Textarea for Sample B

### Actions
- Analyze both samples
- Clear both samples
- Optional: load example text

### Outputs
- Metric panel for Sample A
- Metric panel for Sample B
- Comparison panel showing changes from A to B
- Optional visual indicators for increase/decrease/no change

---

## 7. Deterministic Analysis Model
The analysis engine must calculate metrics from plain text only.
The exact same pipeline must be applied to Sample A and Sample B.

## 7.1 Normalization rules
Before computing most metrics, create normalized working representations:

### rawText
Original pasted text, unchanged.

### trimmedText
rawText with leading/trailing whitespace removed.

### normalizedLineBreaksText
Convert CRLF and CR into LF (`\n`).

### collapsedWhitespaceText
Replace repeated spaces/tabs with single spaces where useful for tokenization.
Do not collapse paragraph breaks when paragraph metrics are being computed.

### lowercaseText
Lowercase version for case-insensitive lexical counts.

### notes
- Raw text should still be preserved for counts that depend on exact formatting.
- Normalization must be deterministic and documented.

---

## 7.2 Core metrics for v1
Implement the following metrics for each sample.

### Length metrics
1. `character_count_total`
   - total number of characters including spaces and line breaks

2. `character_count_no_spaces`
   - total number of characters excluding spaces, tabs, and line breaks

3. `word_count`
   - number of words using a simple tokenization rule
   - recommended rule: split on whitespace after trimming; remove empty tokens

4. `unique_word_count`
   - case-insensitive unique word count
   - punctuation should be stripped from token edges before uniqueness check

5. `lexical_diversity`
   - `unique_word_count / word_count`
   - return 0 if `word_count = 0`

### Sentence metrics
6. `sentence_count`
   - count sentence-like units using `.`, `!`, `?`, and line-ending sentence boundaries where appropriate
   - heuristic, not NLP

7. `avg_words_per_sentence`
   - `word_count / sentence_count`
   - return 0 if `sentence_count = 0`

8. `avg_characters_per_sentence`
   - `character_count_no_spaces / sentence_count`
   - return 0 if `sentence_count = 0`

9. `long_sentence_ratio`
   - proportion of sentences whose word count exceeds a threshold
   - default threshold: 25 words

### Word metrics
10. `avg_word_length`
    - average characters per word after stripping surrounding punctuation

11. `long_word_ratio`
    - proportion of words whose length exceeds a threshold
    - default threshold: 6 characters

12. `short_word_ratio`
    - proportion of words with length <= 3 characters

### Structure metrics
13. `line_count`
    - number of lines in normalized text

14. `empty_line_count`
    - count lines that are blank after trimming

15. `paragraph_count`
    - count blocks of non-empty lines separated by one or more empty lines

16. `avg_words_per_paragraph`
    - `word_count / paragraph_count`
    - return 0 if `paragraph_count = 0`

17. `line_break_density`
    - `line_count / max(word_count, 1)` or `line_break_count / max(character_count_total, 1)`
    - choose one formula and keep it fixed; v1 recommendation below

18. `line_break_count`
    - number of `\n` characters in normalized text

### Punctuation and emphasis metrics
19. `comma_count`
20. `period_count`
21. `exclamation_count`
22. `question_count`
23. `ellipsis_count`
    - detect `...`
24. `all_caps_word_count`
    - words with at least 2 letters and all alphabetic letters uppercase
25. `repeated_punctuation_count`
    - sequences such as `!!`, `??`, `?!`, `!!!`

### Expressiveness / informal markers
26. `emoji_count`
    - count Unicode emoji characters via regex heuristic

27. `emoji_ratio_per_100_words`
    - `(emoji_count / max(word_count,1)) * 100`

28. `number_count`
    - count numeric tokens

29. `list_like_line_count`
    - lines that appear to start with `-`, `*`, `•`, or enumerators like `1.`

### Repetition metrics
30. `most_frequent_word`
31. `most_frequent_word_count`
32. `top_5_words`
    - exclude stopwords only if explicitly enabled; v1 default = do not exclude stopwords

### Readability-like heuristics (rule-based only)
33. `readability_proxy_score`
    - custom deterministic proxy based on sentence length, word length, and paragraph length
    - must not claim to be an academic readability index unless an actual formula is implemented

---

## 7.3 Recommended scoring dimensions (v1)
These are derived aggregate scores to help summarize style.
Each dimension must be clearly labeled as a **heuristic summary**.

### 1. Brevity Score
Higher when writing uses:
- shorter sentences
- shorter paragraphs
- fewer long words

### 2. Structure Score
Higher when writing uses:
- more paragraph separation
- moderate paragraph size
- list-like formatting or readable line breaks

### 3. Expressiveness Score
Higher when writing uses:
- more emojis
- more exclamation/question marks
- more repeated punctuation or emphasis markers

### 4. Density Score
Higher when writing uses:
- longer paragraphs
- fewer line breaks relative to words
- longer sentences

### Important constraint
These scores must be derived from transparent formulas.
No black-box logic.
The UI must be able to reveal how each score was computed.

---

## 8. Recommended formulas for aggregate scores
Use clamped 0–100 scores.
Each formula must be deterministic.
These formulas are starting points and may be tuned later.

## 8.1 Helper utilities
- `clamp(x, 0, 100)`
- `norm(value, min, max)` → normalized 0..1
- inverse normalization where needed

## 8.2 Proposed aggregate formulas
### brevity_score
Higher = more concise
Example components:
- inverse avg words per sentence
- inverse avg words per paragraph
- inverse long word ratio

Suggested formula:
`brevity_score = clamp(100 * (0.45 * invSentenceLen + 0.35 * invParagraphLen + 0.20 * invLongWordRatio))`

### structure_score
Higher = more segmented / scannable
Example components:
- paragraph count relative to text size
- moderate avg words per paragraph
- list-like line presence
- line break frequency

### expressiveness_score
Higher = more expressive / informal
Example components:
- emoji ratio
- exclamation density
- repeated punctuation density
- question mark density

### density_score
Higher = denser / blockier / more compactly packed
Example components:
- avg words per sentence
- avg words per paragraph
- inverse line break density

## Constraint
The implementation must isolate scoring formulas in a separate config object or module for easy tuning.

---

## 9. Default tokenization and parsing rules
These rules should be implemented explicitly.

## 9.1 Word tokenization
Default rule:
- split on whitespace
- trim token edges of common punctuation
- discard empty tokens

Acceptable punctuation to trim from edges:
- `. , ! ? : ; ( ) [ ] { } " ' “ ” ‘ ’`

Do not remove punctuation inside words such as:
- contractions
- hyphenated compounds
- email-like strings

## 9.2 Sentence segmentation
Heuristic rules:
- split primarily on `.`, `!`, `?`
- collapse repeated terminal punctuation as one boundary
- avoid counting empty sentence fragments
- line breaks alone do not always create sentences, but may be fallback boundaries if no punctuation exists

## 9.3 Paragraph segmentation
- paragraphs are blocks of non-empty lines
- one or more blank lines separate paragraphs

---

## 10. Comparison Model
For each metric:
- compute value for A
- compute value for B
- compute delta = `B - A`
- compute delta_percent when sensible

### delta display behavior
- positive delta = increase from A to B
- negative delta = decrease from A to B
- zero delta = no change

### comparison labels
Optional qualitative labels:
- `increased`
- `decreased`
- `unchanged`

These labels must be generated purely from numeric comparison, not inferred semantically.

---

## 11. UI Requirements
## 11.1 Page layout
Single-page layout with these sections:
1. Header
2. Input area
3. Controls area
4. Results area
5. Footer/help text

## 11.2 Input area
Two large textareas displayed side by side on desktop and stacked on smaller screens.

### Textarea A
- label: `Sample A`
- helper text: `Paste earlier writing sample`

### Textarea B
- label: `Sample B`
- helper text: `Paste later writing sample`

## 11.3 Controls
Required controls:
- `Analyze`
- `Clear`

Optional controls:
- `Load example`
- `Auto-analyze` toggle
- `Normalize text before analysis` toggle

## 11.4 Results area
Results should be hidden or empty until at least one sample contains text.

### Results subsections
1. Summary cards
2. Side-by-side metric table
3. Aggregate score cards
4. Optional explanation section

## 11.5 Side-by-side metric table
Columns:
- Metric name
- Sample A
- Sample B
- Delta
- Interpretation

## 11.6 Visual indicators
Use simple deterministic styling only:
- up arrow for increase
- down arrow for decrease
- dash for unchanged

No charting library required in v1.

---

## 12. UX Rules
- The app must work fully offline after page load.
- Analysis should complete instantly for normal text sizes.
- The app must not send text to a server.
- The app must make it obvious that this is **style-metric comparison**, not semantic comparison.
- The app must show empty states when no text is entered.
- The app must handle one empty sample gracefully.

### one-empty-sample behavior
If only one textarea contains content:
- still compute metrics for that sample
- show the other sample as empty / zero metrics
- comparison still renders, but deltas may simply reflect difference from zero

---

## 13. Performance Constraints
Target v1 text size:
- up to 50,000 characters per textarea without noticeable lag on a modern desktop browser

Implementation constraints:
- avoid quadratic algorithms
- avoid repeated full rescans where one pass can compute multiple counts
- prefer pure functions
- keep DOM updates batched

---

## 14. Accessibility Requirements
- semantic HTML
- labels bound to textareas
- keyboard accessible controls
- visible focus states
- sufficient contrast
- results readable by screen readers
- avoid color-only meaning for increase/decrease

---

## 15. Technical Constraints
- single HTML file allowed, or separated `index.html`, `styles.css`, `app.js`
- no frameworks
- no build step required
- no backend
- no external dependencies required for core functionality

Optional exception:
- a tiny utility module is acceptable only if embedded locally, but v1 preference is zero dependencies

---

## 16. Suggested Internal Architecture
## 16.1 Modules
### `textNormalization`
Responsible for:
- newline normalization
- whitespace normalization
- reusable cleaned variants

### `tokenization`
Responsible for:
- word extraction
- sentence extraction
- paragraph extraction
- line extraction

### `metricsEngine`
Responsible for:
- computing all raw metrics from normalized inputs

### `scoreEngine`
Responsible for:
- computing aggregate heuristic scores from raw metrics

### `comparisonEngine`
Responsible for:
- comparing metrics between A and B
- generating deltas and direction labels

### `uiRenderer`
Responsible for:
- rendering tables, summary cards, and empty states

### `appController`
Responsible for:
- wiring DOM events
- calling engines
- storing current state

---

## 16.2 Suggested data contracts
### TextSampleAnalysis
```json
{
  "id": "A",
  "rawText": "string",
  "normalizedText": "string",
  "metrics": {
    "word_count": 0,
    "sentence_count": 0,
    "paragraph_count": 0,
    "avg_words_per_sentence": 0,
    "avg_word_length": 0,
    "emoji_count": 0
  },
  "scores": {
    "brevity_score": 0,
    "structure_score": 0,
    "expressiveness_score": 0,
    "density_score": 0
  }
}
```

### MetricComparisonRow
```json
{
  "key": "avg_words_per_sentence",
  "label": "Avg words per sentence",
  "a": 12.4,
  "b": 18.1,
  "delta": 5.7,
  "direction": "increased",
  "interpretation": "Sentences became longer"
}
```

### AppState
```json
{
  "sampleA": "string",
  "sampleB": "string",
  "analysisA": null,
  "analysisB": null,
  "comparison": [],
  "ui": {
    "autoAnalyze": false,
    "showExplanations": true
  }
}
```

---

## 17. Interpretation Rules
The product may generate plain-language interpretations from metric changes, but they must be deterministic templates.

Examples:
- If `avg_words_per_sentence` increased, show: `Sentences became longer on average.`
- If `emoji_ratio_per_100_words` decreased, show: `Emoji usage became less frequent.`
- If `paragraph_count` increased while word count stayed similar, show: `Writing became more segmented.`

Do not generate open-ended commentary.
Use fixed rule templates only.

---

## 18. Edge Cases
The app must handle all of the following:
- empty textarea
- whitespace-only input
- single-word input
- text with no punctuation
- text with many line breaks
- text with emojis only
- text with mixed languages
- text with accented characters
- text with repeated punctuation
- very long pasted text
- copied bullet lists

### specific requirements
- division-by-zero must never surface in UI
- invalid numeric results must render as `0` or `—`
- NaN must never appear in UI

---

## 19. Acceptance Criteria
### Core behavior
- User can paste text into Sample A and Sample B.
- Clicking Analyze computes metrics for both samples.
- The same analysis pipeline is applied to both.
- Results are displayed side by side.
- Deltas are displayed for each metric.
- No AI, API, or backend is used.

### Metrics behavior
- All v1 metrics produce deterministic outputs.
- Empty input does not crash the app.
- Average metrics return safe defaults when denominator is zero.
- Emoji counts and punctuation counts behave consistently on repeated runs.

### UI behavior
- Layout is usable on desktop and mobile.
- Controls are keyboard accessible.
- Clear resets inputs and results.
- Empty state text explains what to do.

### Performance behavior
- On 50,000-character samples, analysis feels near-instant on a typical modern browser.

---

## 20. Suggested v1 Metric Set to Actually Ship
To avoid overbuilding, implement these first:
- word_count
- unique_word_count
- lexical_diversity
- sentence_count
- avg_words_per_sentence
- avg_word_length
- paragraph_count
- avg_words_per_paragraph
- line_break_count
- emoji_count
- exclamation_count
- question_count
- comma_count
- all_caps_word_count
- repeated_punctuation_count
- brevity_score
- structure_score
- expressiveness_score
- density_score

Everything else can be flagged as v1.1.

---

## 21. Suggested v1.1 Enhancements
- stopword exclusion toggle
- export results as JSON
- copy comparison summary to clipboard
- chart view for metric differences
- configurable thresholds for long words/sentences
- save analysis to localStorage
- dark mode toggle

---

## 22. Open Design Decisions
These choices are not blockers, but should be made explicitly in implementation:
1. whether analysis runs on button click only or live after debounce
2. whether stopwords are included in top-word frequency
3. whether line breaks influence sentence segmentation when punctuation is absent
4. whether aggregate scores are visible by default or collapsed
5. whether interpretation text is shown inline or in a summary section

Recommended defaults for v1:
- button click analysis via explicit `Analyze` button only
- include stopwords
- line breaks as fallback sentence boundary only when punctuation absent
- show scores by default
- show interpretation inline

---

## 23. Implementation Notes for AI IDE
When generating code:
- keep parsing logic pure and testable
- centralize thresholds and formulas in constants
- do not mix DOM code with analysis code
- do not use external libraries unless explicitly requested
- prioritize readability over clever regexes
- include simple unit-testable helper functions even if tests are not created yet

---

## 24. Minimal Build Plan
### Phase 1
- create HTML layout
- create textareas and buttons
- create empty results containers

### Phase 2
- implement normalization helpers
- implement tokenization helpers
- implement raw metrics engine

### Phase 3
- implement aggregate score formulas
- implement comparison engine

### Phase 4
- render result cards and comparison table
- add empty/clear states
- polish CSS responsiveness

### Phase 5
- test edge cases
- optimize regex and render loops if needed

---

## 25. Final Product Statement
This product is a deterministic, browser-native writing-style analyzer.
It compares two writing samples by measuring formal surface-level characteristics such as sentence length, word length, paragraphing, punctuation, and emoji usage.
It is explicitly **not** an AI writing evaluator and must remain fully transparent, rule-based, and local-first.

