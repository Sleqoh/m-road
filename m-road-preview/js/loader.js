(function attachLoader(global) {
  var utils = global.MRoadUtils;

  /* -------------------------------------------------------------------------
     Loader — orchestration de la sortie.
     Le sceau M·R s'anime en CSS pendant le chargement ; une fois la page
     prête (et un temps minimum écoulé pour laisser le sceau se dessiner),
     les deux volets s'ouvrent et les entrées du hero démarrent.
  ------------------------------------------------------------------------- */

  function initLoader() {
    var loader = utils.qs(".loader");
    var root = document.documentElement;

    if (!loader) {
      root.classList.add("is-revealed");
      return;
    }

    root.classList.add("is-loading");

    var reducedMotion = global.matchMedia("(prefers-reduced-motion: reduce)").matches;
    var minDuration = reducedMotion ? 200 : 2100;
    var startedAt = Date.now();

    function reveal() {
      root.classList.remove("is-loading");
      root.classList.add("is-revealed");
      loader.classList.add("is-done");

      // Une fois les volets sortis de l'écran, le loader est neutralisé.
      global.setTimeout(function hideLoader() {
        loader.classList.add("is-gone");
      }, reducedMotion ? 50 : 1100);
    }

    function onPageReady() {
      var elapsed = Date.now() - startedAt;
      global.setTimeout(reveal, Math.max(0, minDuration - elapsed));
    }

    if (document.readyState === "complete") {
      onPageReady();
    } else {
      global.addEventListener("load", onPageReady);
    }
  }

  global.MRoadLoader = {
    initLoader
  };
})(window);
