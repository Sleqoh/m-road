(function attachBeforeAfter(global) {
  function initComparison(comparison) {
    var range = comparison.querySelector(".before-after__range");

    if (!range) {
      return;
    }

    function updateComparison() {
      var value = Number(range.value);
      comparison.style.setProperty("--compare-position", value + "%");

      var wording = value < 35
        ? "Majorité de l'état après intervention"
        : value > 65
          ? "Majorité de l'état avant intervention"
          : "Comparaison équilibrée";

      range.setAttribute("aria-valuetext", wording + " à " + value + " pour cent");
    }

    range.addEventListener("input", updateComparison);
    updateComparison();
  }

  function init() {
    document.querySelectorAll("[data-before-after]").forEach(initComparison);
  }

  global.MRoadBeforeAfter = {
    init: init
  };
})(window);
