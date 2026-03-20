/* ═══════════════════════════════════════════
   Comparison Engine
   ═══════════════════════════════════════════ */

/**
 * Compare two analysis results and produce an array of MetricComparisonRow objects.
 * @param {{ metrics: object, scores: object }} analysisA
 * @param {{ metrics: object, scores: object }} analysisB
 * @returns {object[]} — array of { key, label, group, format, a, b, delta, delta_percent, direction, interpretation }
 */
function compareAnalyses(analysisA, analysisB) {
  var rows = [];

  for (var g = 0; g < METRIC_GROUPS.length; g++) {
    var group = METRIC_GROUPS[g];
    for (var m = 0; m < group.metrics.length; m++) {
      var meta = group.metrics[m];
      var key  = meta.key;

      var valA = analysisA.metrics[key];
      var valB = analysisB.metrics[key];

      /* String and array metrics: no numeric delta */
      if (meta.format === "str" || meta.format === "arr") {
        rows.push({
          key:           key,
          label:         meta.label,
          group:         group.label,
          format:        meta.format,
          a:             valA,
          b:             valB,
          delta:         null,
          delta_percent: null,
          direction:     valA === valB ? "unchanged" : "changed",
          interpretation: ""
        });
        continue;
      }

      var a = typeof valA === "number" ? valA : 0;
      var b = typeof valB === "number" ? valB : 0;
      var delta = b - a;
      var deltaPct = (delta / Math.max(Math.abs(a), 1)) * 100;

      var direction;
      /* Use a small epsilon for floating-point comparisons */
      if (Math.abs(delta) < 0.0001) {
        direction = "unchanged";
      } else if (delta > 0) {
        direction = "increased";
      } else {
        direction = "decreased";
      }

      var interp = "";
      if (INTERPRETATIONS[key] && INTERPRETATIONS[key][direction]) {
        interp = INTERPRETATIONS[key][direction];
      }

      rows.push({
        key:           key,
        label:         meta.label,
        group:         group.label,
        format:        meta.format,
        a:             a,
        b:             b,
        delta:         delta,
        delta_percent: deltaPct,
        direction:     direction,
        interpretation: interp
      });
    }
  }

  return rows;
}

/**
 * Compare two score objects and return comparison data for the 4 aggregate scores.
 */
function compareScores(scoresA, scoresB) {
  var result = [];
  var keys = Object.keys(SCORE_META);

  for (var i = 0; i < keys.length; i++) {
    var key = keys[i];
    var a = scoresA[key] || 0;
    var b = scoresB[key] || 0;
    var delta = b - a;
    var direction;
    if (delta === 0)  direction = "unchanged";
    else if (delta > 0) direction = "increased";
    else direction = "decreased";

    result.push({
      key:       key,
      label:     SCORE_META[key].label,
      cssClass:  SCORE_META[key].cssClass,
      color:     SCORE_META[key].color,
      a:         a,
      b:         b,
      delta:     delta,
      direction: direction
    });
  }

  return result;
}
