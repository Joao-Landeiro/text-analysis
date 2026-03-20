/* ═══════════════════════════════════════════
   UI Renderer
   ═══════════════════════════════════════════ */

/* ── Formatting helpers ── */

function formatValue(value, fmt) {
  if (value === null || value === undefined) return "\u2014";
  switch (fmt) {
    case "int":  return Number.isFinite(value) ? Math.round(value).toLocaleString() : "\u2014";
    case "dec":  return Number.isFinite(value) ? value.toFixed(2) : "\u2014";
    case "dec4": return Number.isFinite(value) ? value.toFixed(4) : "\u2014";
    case "pct":  return Number.isFinite(value) ? (value * 100).toFixed(1) + "%" : "\u2014";
    case "str":  return value || "\u2014";
    case "arr":  return Array.isArray(value) ? value.join(", ") : "\u2014";
    default:     return String(value);
  }
}

function formatDelta(delta, fmt) {
  if (delta === null || delta === undefined) return "\u2014";
  if (!Number.isFinite(delta)) return "\u2014";
  var prefix = delta > 0 ? "+" : "";
  switch (fmt) {
    case "int":  return prefix + Math.round(delta).toLocaleString();
    case "dec":  return prefix + delta.toFixed(2);
    case "dec4": return prefix + delta.toFixed(4);
    case "pct":  return prefix + (delta * 100).toFixed(1) + " pp";
    default:     return prefix + delta.toFixed(2);
  }
}

function directionArrow(direction) {
  switch (direction) {
    case "increased":
      return '<span class="delta-up" aria-label="increased">&#x25B2;</span>';
    case "decreased":
      return '<span class="delta-down" aria-label="decreased">&#x25BC;</span>';
    default:
      return '<span class="delta-same" aria-label="unchanged">&#x2014;</span>';
  }
}

function deltaBadgeClass(direction) {
  switch (direction) {
    case "increased": return "delta-badge--up";
    case "decreased": return "delta-badge--down";
    default:          return "delta-badge--same";
  }
}

/* ═══════════════════════════════════════════
   Summary Score Cards
   ═══════════════════════════════════════════ */

function renderSummaryCards(scoreComparisons) {
  var html = "";
  for (var i = 0; i < scoreComparisons.length; i++) {
    var sc = scoreComparisons[i];
    var arrow = directionArrow(sc.direction);
    html += '<div class="score-card score-card--' + sc.cssClass + '">' +
      '<div class="score-card__label">' + escapeHtml(sc.label) + '</div>' +
      '<div class="score-card__values">' +
        '<span class="score-card__value score-card__value--a" title="Sample A">' + sc.a + '</span>' +
        '<span class="score-card__arrow">' + arrow + '</span>' +
        '<span class="score-card__value score-card__value--b" title="Sample B">' + sc.b + '</span>' +
      '</div>' +
      '<div class="score-card__bar">' +
        '<div class="score-card__bar-fill score-card__bar-fill--a" style="width:' + sc.a + '%;background:' + sc.color + '"></div>' +
      '</div>' +
      '<div class="score-card__bar" style="margin-top:2px">' +
        '<div class="score-card__bar-fill score-card__bar-fill--b" style="width:' + sc.b + '%;background:' + sc.color + '"></div>' +
      '</div>' +
    '</div>';
  }
  return html;
}

/* ═══════════════════════════════════════════
   Metric Comparison Table
   ═══════════════════════════════════════════ */

function renderMetricTable(comparisonRows) {
  var html = "";
  var lastGroup = "";

  for (var i = 0; i < comparisonRows.length; i++) {
    var row = comparisonRows[i];

    /* Group header row */
    if (row.group !== lastGroup) {
      html += '<tr class="group-header"><td colspan="5">' + escapeHtml(row.group) + '</td></tr>';
      lastGroup = row.group;
    }

    var aStr = formatValue(row.a, row.format);
    var bStr = formatValue(row.b, row.format);

    var deltaStr, badgeClass;
    if (row.delta !== null && row.format !== "str" && row.format !== "arr") {
      deltaStr  = directionArrow(row.direction) + " " + formatDelta(row.delta, row.format);
      badgeClass = deltaBadgeClass(row.direction);
    } else {
      deltaStr  = "\u2014";
      badgeClass = "delta-badge--same";
    }

    html += '<tr>' +
      '<td class="col-metric">' + escapeHtml(row.label) + '</td>' +
      '<td class="col-value">'  + escapeHtml(aStr) + '</td>' +
      '<td class="col-value">'  + escapeHtml(bStr) + '</td>' +
      '<td class="col-delta"><span class="delta-badge ' + badgeClass + '">' + deltaStr + '</span></td>' +
      '<td class="col-interp">' + escapeHtml(row.interpretation) + '</td>' +
    '</tr>';
  }

  return html;
}

/* ═══════════════════════════════════════════
   Score Formula Explanations
   ═══════════════════════════════════════════ */

function renderScoreExplanations() {
  var explanations = [
    {
      title: "Brevity Score",
      body: 'Measures conciseness. Components: <code>45%</code> inverse avg words/sentence (range 5-40), ' +
            '<code>35%</code> inverse avg words/paragraph (range 20-200), ' +
            '<code>20%</code> inverse long-word ratio (range 0-0.5). Higher = more concise.'
    },
    {
      title: "Structure Score",
      body: 'Measures scannability. Components: <code>30%</code> paragraphs-per-word density, ' +
            '<code>25%</code> moderate paragraph size (~60 words ideal), ' +
            '<code>20%</code> list-like line ratio, ' +
            '<code>25%</code> line break frequency. Higher = more segmented.'
    },
    {
      title: "Expressiveness Score",
      body: 'Measures informal expressiveness. Components: <code>30%</code> emoji ratio per 100 words, ' +
            '<code>30%</code> exclamation density per 100 words, ' +
            '<code>20%</code> repeated punctuation density, ' +
            '<code>20%</code> question mark density. Higher = more expressive.'
    },
    {
      title: "Density Score",
      body: 'Measures compactness. Components: <code>40%</code> avg words/sentence (range 5-40), ' +
            '<code>40%</code> avg words/paragraph (range 20-200), ' +
            '<code>20%</code> inverse line break density. Higher = denser text blocks.'
    }
  ];

  var html = '<h3 style="margin-bottom:12px;font-size:1rem;">Score Formulas</h3>';
  for (var i = 0; i < explanations.length; i++) {
    var e = explanations[i];
    html += '<details class="score-explanation">' +
      '<summary>' + escapeHtml(e.title) + '</summary>' +
      '<div class="score-explanation__body">' + e.body + '</div>' +
    '</details>';
  }
  return html;
}

/* ═══════════════════════════════════════════
   Utility
   ═══════════════════════════════════════════ */

function escapeHtml(str) {
  if (typeof str !== "string") return String(str);
  return str
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}
