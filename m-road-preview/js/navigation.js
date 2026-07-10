(function attachNavigation(global) {
  var utils = global.MRoadUtils;

  /* -------------------------------------------------------------------------
     Navigation — ouverture/fermeture de l'overlay plein écran.
     Le panneau glisse depuis le haut, verrouille le scroll et rend la main
     au clavier (Échap, focus) proprement.
  ------------------------------------------------------------------------- */

  // La barre s'efface en scrollant vers le bas, revient en remontant.
  // Le glissement est posé en styles inline : il ne peut pas être
  // neutralisé par un conflit dans la cascade CSS.
  function initHeaderAutoHide(header, isOverlayOpen) {
    var lastY = global.scrollY;
    var isTicking = false;
    var isHidden = false;
    var reducedMotion = global.matchMedia("(prefers-reduced-motion: reduce)").matches;

    if (!reducedMotion) {
      header.style.transition = "transform 460ms cubic-bezier(0.33, 0, 0.2, 1)";
    }
    header.style.transform = "translate3d(0, 0, 0)";

    function applyHidden(hidden) {
      if (hidden === isHidden) {
        return;
      }

      isHidden = hidden;
      // Ne pas utiliser "is-hidden" : c'est une classe utilitaire globale
      // (opacity 0 + visibility hidden) qui rendrait la barre invisible
      // avant même que le glissement soit perceptible.
      header.classList.toggle("site-header--hidden", hidden);
      header.style.transform = hidden
        ? "translate3d(0, -105%, 0)"
        : "translate3d(0, 0, 0)";
    }

    function update() {
      isTicking = false;

      var y = global.scrollY;
      // Hystérésis : la barre d'adresse mobile fait trembler scrollY,
      // sans ce seuil l'état alterne en pleine transition.
      var goingDown = y > lastY + 14;
      var goingUp = y < lastY - 14;

      if (isOverlayOpen()) {
        applyHidden(false);
      } else if (goingDown && y > 90) {
        applyHidden(true);
      } else if (goingUp || y <= 90) {
        applyHidden(false);
      }

      if (goingDown || goingUp) {
        lastY = y;
      }
    }

    global.addEventListener("scroll", function onScroll() {
      if (!isTicking) {
        isTicking = true;
        global.requestAnimationFrame(update);
      }
    }, { passive: true });

    return {
      show: function show() {
        applyHidden(false);
      }
    };
  }

  function initNavigation() {
    var toggle = utils.qs(".nav-toggle");
    var overlay = utils.qs(".nav-overlay");
    var header = utils.qs(".site-header");

    if (!toggle || !overlay) {
      return;
    }

    function isOpen() {
      return overlay.classList.contains("is-open");
    }

    var headerControl = null;

    function setOpen(open) {
      overlay.classList.toggle("is-open", open);
      toggle.classList.toggle("is-open", open);
      document.documentElement.classList.toggle("nav-locked", open);
      toggle.setAttribute("aria-expanded", open ? "true" : "false");
      toggle.setAttribute("aria-label", open ? "Fermer le menu" : "Ouvrir le menu");

      // Le menu ouvert garde toujours la barre visible.
      if (open && headerControl) {
        headerControl.show();
      }
    }

    if (header) {
      headerControl = initHeaderAutoHide(header, isOpen);
    }

    toggle.addEventListener("click", function onToggle() {
      setOpen(!isOpen());
    });

    // Un lien choisi referme le panneau avant de naviguer.
    overlay.addEventListener("click", function onOverlayClick(event) {
      if (event.target.closest("a")) {
        setOpen(false);
      }
    });

    document.addEventListener("keydown", function onKeydown(event) {
      if (event.key === "Escape" && isOpen()) {
        setOpen(false);
        toggle.focus();
      }
    });
  }

  global.MRoadNavigation = {
    initNavigation
  };
})(window);
