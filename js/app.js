/* ═══════════════════════════════════════════
   App Controller
   ═══════════════════════════════════════════ */

(function () {
  "use strict";

  /* ── DOM refs ── */
  var textareaA       = document.getElementById("sampleA");
  var textareaB       = document.getElementById("sampleB");
  var charCountA      = document.getElementById("charCountA");
  var charCountB      = document.getElementById("charCountB");
  var btnAnalyze      = document.getElementById("btnAnalyze");
  var btnClear        = document.getElementById("btnClear");
  var btnLoadExample  = document.getElementById("btnLoadExample");
  var resultsArea     = document.getElementById("resultsArea");
  var emptyState      = document.getElementById("emptyState");
  var summaryCards    = document.getElementById("summaryCards");
  var metricTableBody = document.getElementById("metricTableBody");
  var scoreExplanations = document.getElementById("scoreExplanations");

  /* ── App state ── */
  var state = {
    sampleA:    "",
    sampleB:    "",
    analysisA:  null,
    analysisB:  null,
    comparison: []
  };

  /* ═══════════════════════════════════════════
     Event Wiring
     ═══════════════════════════════════════════ */

  textareaA.addEventListener("input", function () {
    updateCharCount(textareaA, charCountA);
  });

  textareaB.addEventListener("input", function () {
    updateCharCount(textareaB, charCountB);
  });

  btnAnalyze.addEventListener("click", handleAnalyze);
  btnClear.addEventListener("click", handleClear);
  btnLoadExample.addEventListener("click", handleLoadExample);

  /* ═══════════════════════════════════════════
     Handlers
     ═══════════════════════════════════════════ */

  function updateCharCount(textarea, counterEl) {
    var len = textarea.value.length;
    counterEl.textContent = len.toLocaleString() + " character" + (len !== 1 ? "s" : "");
  }

  function handleAnalyze() {
    state.sampleA = textareaA.value;
    state.sampleB = textareaB.value;

    /* Compute metrics + scores for each sample */
    var metricsA = computeMetrics(state.sampleA);
    var scoresA  = computeScores(metricsA);
    state.analysisA = { metrics: metricsA, scores: scoresA };

    var metricsB = computeMetrics(state.sampleB);
    var scoresB  = computeScores(metricsB);
    state.analysisB = { metrics: metricsB, scores: scoresB };

    /* Compare */
    state.comparison = compareAnalyses(state.analysisA, state.analysisB);
    var scoreComps   = compareScores(scoresA, scoresB);

    /* Render */
    summaryCards.innerHTML    = renderSummaryCards(scoreComps);
    metricTableBody.innerHTML = renderMetricTable(state.comparison);
    scoreExplanations.innerHTML = renderScoreExplanations();

    resultsArea.classList.remove("hidden");
    emptyState.classList.add("hidden");

    /* Scroll results into view smoothly */
    resultsArea.scrollIntoView({ behavior: "smooth", block: "start" });
  }

  function handleClear() {
    textareaA.value = "";
    textareaB.value = "";
    charCountA.textContent = "0 characters";
    charCountB.textContent = "0 characters";

    summaryCards.innerHTML    = "";
    metricTableBody.innerHTML = "";
    scoreExplanations.innerHTML = "";

    resultsArea.classList.add("hidden");
    emptyState.classList.remove("hidden");

    state.sampleA    = "";
    state.sampleB    = "";
    state.analysisA  = null;
    state.analysisB  = null;
    state.comparison = [];
  }

  function handleLoadExample() {
    textareaA.value = EXAMPLE_A;
    textareaB.value = EXAMPLE_B;
    updateCharCount(textareaA, charCountA);
    updateCharCount(textareaB, charCountB);
  }

  /* ═══════════════════════════════════════════
     Example Texts
     ═══════════════════════════════════════════ */

  var EXAMPLE_A =
    "hey!! so i just wanted to share some thoughts on the project 😊😊\n\n" +
    "first off, the design looks AMAZING!! i love the colors and the layout is super clean.\n" +
    "the animations are smooth and everything feels really polished.\n\n" +
    "i think we should probably add more features tho?? like maybe:\n" +
    "- dark mode\n" +
    "- export to PDF\n" +
    "- share buttons\n\n" +
    "also... the loading time is kinda slow on mobile... not sure why 🤔\n" +
    "but overall great job everyone!!! cant wait to see the final version 🎉🎉🎉\n\n" +
    "lets keep pushing forward and make this the BEST product ever!!!";

  var EXAMPLE_B =
    "Project Review Summary\n\n" +
    "The current iteration demonstrates significant improvement in visual design. " +
    "The color palette maintains appropriate contrast ratios, and the layout follows " +
    "established grid conventions that enhance readability.\n\n" +
    "Animation performance has been optimized to maintain 60 frames per second on " +
    "target devices. The interaction patterns align with platform conventions, which " +
    "should reduce the learning curve for new users.\n\n" +
    "Recommended enhancements for the next sprint include implementing a dark mode " +
    "theme, adding PDF export functionality, and integrating social sharing capabilities. " +
    "These features were identified through user research conducted during the beta period.\n\n" +
    "Mobile performance requires attention. Initial load metrics indicate a 3.2 second " +
    "time-to-interactive on mid-range devices, which exceeds our 2 second target. " +
    "The engineering team should investigate bundle size optimization and lazy loading strategies.\n\n" +
    "Overall, the project is progressing well. The team should maintain current velocity " +
    "while addressing the identified performance concerns before the public release.";

})();
