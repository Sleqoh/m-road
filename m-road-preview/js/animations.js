(function attachAnimations(global) {
  function applyRevealState(entry) {
    if (entry.isIntersecting) {
      entry.target.classList.add("is-visible");
      entry.target.classList.remove("is-hidden");
    }
  }

  function initRevealAnimations() {
    var animatedItems = document.querySelectorAll(".fade-in, .fade-up, .reveal-line, .image-soft-zoom");

    if (!animatedItems.length || !("IntersectionObserver" in window)) {
      animatedItems.forEach(function reveal(item) {
        item.classList.add("is-visible");
      });
      return;
    }

    animatedItems.forEach(function prepare(item) {
      item.classList.add("is-hidden");
    });

    var observer = new IntersectionObserver(
      function onIntersect(entries, revealObserver) {
        entries.forEach(function eachEntry(entry) {
          applyRevealState(entry);

          if (entry.isIntersecting) {
            revealObserver.unobserve(entry.target);
          }
        });
      },
      {
        threshold: 0.16,
        rootMargin: "0px 0px -8% 0px"
      }
    );

    animatedItems.forEach(function observe(item) {
      observer.observe(item);
    });
  }

  function initSoftParallax() {
    var parallaxItems = document.querySelectorAll(".slow-parallax");

    if (!parallaxItems.length) {
      return;
    }

    function updateParallax() {
      parallaxItems.forEach(function move(item) {
        var rect = item.getBoundingClientRect();
        var offset = (window.innerHeight * 0.5 - rect.top) * 0.03;
        item.style.transform = "translate3d(0, " + offset.toFixed(2) + "px, 0)";
      });
    }

    updateParallax();
    window.addEventListener("scroll", updateParallax, { passive: true });
    window.addEventListener("resize", updateParallax);
  }

  /* -------------------------------------------------------------------------
     Pinned hero story — interpolation des trois scènes selon le scroll.
     La progression reçue est normalisée entre 0 et 1 par MRoadScroll.
  ------------------------------------------------------------------------- */

  var utils = global.MRoadUtils;

  // Bornes des phases de la séquence (fractions de la progression totale).
  var HERO_PHASES = {
    introHoldEnd: 0.15,
    introSecondaryOut: [0.15, 0.22],
    introTitleOut: [0.17, 0.3],
    introContentOut: [0.15, 0.28],
    videoZoomEnd: 0.42,
    /* Le premier panneau part avant mais arrive en dernier : son bord droit
       reste ainsi toujours en contact avec le second, aucun jour ne peut
       s'ouvrir entre eux pendant la fermeture. */
    closeFirst: [0.15, 0.42],
    closeSecond: [0.19, 0.4],
    coveredSwap: 0.45,
    manifestoHeadIn: [0.435, 0.515],
    manifestoPhotoStart: 0.455,
    manifestoPhotoStagger: 0.018,
    manifestoPhotoWindow: 0.07,
    manifestoTapeDelay: 0.064,
    manifestoTapeWindow: 0.04,
    openFirst: [0.68, 0.85],
    openSecond: [0.7, 0.87],
    workshopSettleEnd: 0.94,
    workshopIn: [0.8, 0.98]
  };

  function phase(progress, bounds) {
    return utils.inverseLerp(bounds[0], bounds[1], progress);
  }

  // Pose légèrement élastique d'un tirage papier : le débordement très court
  // donne le poids d'une photo déposée à la main, sans rebond numérique.
  function paperSettle(factor) {
    var t = utils.clamp(factor, 0, 1);
    var tension = 1.18;
    var curve = tension + 1;

    return 1 + curve * Math.pow(t - 1, 3) + tension * Math.pow(t - 1, 2);
  }

  function getExitDirection(item) {
    var panel = item.getAttribute("data-hero-panel") || item.getAttribute("data-hero-exit");

    return panel === "right" ? 1 : -1;
  }

  function getVisualPanelDirection(item) {
    return item.closest(".hero-content--manifesto-clone--right") ? 1 : -1;
  }

  function getHeadSequenceIndex(item) {
    if (item.classList.contains("hero-heritage__number")) {
      return 0;
    }

    if (item.classList.contains("hero-heritage__title")) {
      return 1;
    }

    if (item.classList.contains("hero-heritage__rule")) {
      return 2;
    }

    return 3;
  }

  // Convertit exactement la translation en pourcentage de chaque volet en
  // pixels écran. Les archives ne possèdent donc aucune sortie autonome :
  // elles restent collées au panneau auquel elles appartiennent.
  function getPanelMotionForDirection(direction, opening) {
    var panelWidth = global.innerWidth * (direction === 1 ? 0.5 : 0.52);
    var percentage = direction === 1 ? opening.second : opening.first;

    return {
      x: panelWidth * percentage / 100,
      progress: Math.abs(percentage) / 104
    };
  }

  function getPanelMotion(item, opening) {
    return getPanelMotionForDirection(getVisualPanelDirection(item), opening);
  }

  // L'ordre HTML des archives ne correspond pas toujours aux colonnes
  // visuelles (notamment sur mobile : 01/02 en haut, 03/04 en bas). On mesure
  // donc la position réelle de chaque tirage pour l'attacher au bon volet.
  function measureHeritagePhotoPanels(section) {
    var source = section.querySelector(".hero-content--manifesto:not(.hero-content--manifesto-clone)");
    var sectionRect = section.getBoundingClientRect();
    var seamX = sectionRect.left + sectionRect.width / 2;

    if (!source) {
      return [];
    }

    return Array.from(source.querySelectorAll(".hero-photo-card[data-hero-manifesto]")).map(
      function assignPhotoPanel(card) {
        var rect = card.getBoundingClientRect();
        var side = rect.left + rect.width / 2 < seamX ? "left" : "right";

        card.setAttribute("data-hero-panel", side);
        return side;
      }
    );
  }

  function syncHeritagePhotoPanels(section) {
    var photoPanels = measureHeritagePhotoPanels(section);

    ["left", "right"].forEach(function syncPanelClone(side) {
      var clone = section.querySelector(".hero-content--manifesto-clone--" + side);

      if (!clone) {
        return;
      }

      clone.querySelectorAll(".hero-photo-card[data-hero-manifesto]").forEach(
        function syncPhoto(card, index) {
          var panel = photoPanels[index] || "left";

          card.setAttribute("data-hero-panel", panel);
          card.classList.toggle("hero-manifesto-panel-opposite", panel !== side);
        }
      );
    });
  }

  // La composition centrale traverse la jointure des volets. Deux copies
  // purement visuelles permettent de la découper exactement à 50 %, puis de
  // transporter chaque moitié avec son panneau sans dupliquer l'accessibilité.
  function prepareHeritagePanels(section) {
    var scene = section.querySelector(".hero-scene--manifesto");
    var source = scene && scene.querySelector(".hero-content--manifesto:not(.hero-content--manifesto-clone)");

    if (!scene || !source || scene.querySelector(".hero-content--manifesto-clone")) {
      return;
    }

    measureHeritagePhotoPanels(section);
    source.classList.add("hero-content--manifesto-source");

    ["left", "right"].forEach(function createPanelClone(side) {
      var clone = source.cloneNode(true);

      clone.classList.remove("hero-content--manifesto-source");
      clone.classList.add("hero-content--manifesto-clone", "hero-content--manifesto-clone--" + side);
      clone.setAttribute("aria-hidden", "true");

      clone.querySelectorAll("[id]").forEach(function removeDuplicateId(item) {
        item.removeAttribute("id");
      });

      clone.querySelectorAll("[data-hero-manifesto]").forEach(function assignPanel(item) {
        var isCentralCopy = Boolean(item.closest(".hero-heritage__head"));

        var assignedPanel = item.getAttribute("data-hero-panel") || item.getAttribute("data-hero-exit");

        if (!isCentralCopy && assignedPanel !== side) {
          item.classList.add("hero-manifesto-panel-opposite");
        }
      });

      scene.appendChild(clone);
    });
  }

  function updateIntroScene(refs, progress) {
    var contentOut = phase(progress, HERO_PHASES.introContentOut);
    var titleOut = phase(progress, HERO_PHASES.introTitleOut);
    var secondaryOut = phase(progress, HERO_PHASES.introSecondaryOut);

    if (refs.video) {
      var zoom = 1 + 0.06 * utils.inverseLerp(0, HERO_PHASES.videoZoomEnd, progress);
      refs.video.style.transform = "translate3d(0, 0, 0) scale(" + zoom.toFixed(4) + ")";
    }

    if (refs.introOverlay) {
      var intensity = utils.mapRange(progress, 0.15, 0.35, 1, 1.18);
      refs.introOverlay.style.opacity = Math.min(intensity * 0.85, 1).toFixed(3);
    }

    refs.introContent.style.opacity = (1 - contentOut).toFixed(3);

    refs.introTitle.style.opacity = (1 - titleOut).toFixed(3);
    refs.introTitle.style.transform = "translate3d(" + (-24 * titleOut).toFixed(2) + "px, 0, 0)";

    refs.introSecondary.forEach(function fadeSecondary(item) {
      item.style.opacity = (1 - secondaryOut).toFixed(3);
      item.style.transform = "translate3d(0, " + (-8 * secondaryOut).toFixed(2) + "px, 0)";
    });

    refs.introScene.classList.toggle("is-covered", progress >= HERO_PHASES.coveredSwap);
    refs.introScene.classList.toggle("is-active", progress < 0.42);
  }

  // Fermeture : les deux panneaux arrivent de la droite, le premier traverse
  // l'écran jusqu'à la moitié gauche, le second s'arrête sur la moitié droite.
  function updateShutterClosing(progress) {
    return {
      first: (1 - utils.smoothstep(phase(progress, HERO_PHASES.closeFirst))) * 200,
      second: (1 - utils.smoothstep(phase(progress, HERO_PHASES.closeSecond))) * 100
    };
  }

  // Réouverture : le panneau gauche sort par la gauche, le droit par la droite.
  function updateShutterOpening(progress) {
    return {
      first: -utils.smoothstep(phase(progress, HERO_PHASES.openFirst)) * 104,
      second: utils.smoothstep(phase(progress, HERO_PHASES.openSecond)) * 104
    };
  }

  function updateShutters(refs, progress) {
    var closing = updateShutterClosing(progress);
    var opening = updateShutterOpening(progress);

    refs.shutterFirst.style.transform =
      "translate3d(" + (closing.first + opening.first).toFixed(3) + "%, 0, 0)";
    refs.shutterSecond.style.transform =
      "translate3d(" + (closing.second + opening.second).toFixed(3) + "%, 0, 0)";
  }

  function updateManifestoScene(refs, progress) {
    var opening = updateShutterOpening(progress);
    var leftPanelMotion = getPanelMotionForDirection(-1, opening);
    var rightPanelMotion = getPanelMotionForDirection(1, opening);

    refs.manifestoLeftLayer.style.transform =
      "translate3d(" + leftPanelMotion.x.toFixed(2) + "px, 0, 0)";
    refs.manifestoRightLayer.style.transform =
      "translate3d(" + rightPanelMotion.x.toFixed(2) + "px, 0, 0)";

    // Le texte se révèle par masque, comme une légende découverte sous une
    // feuille de papier. Aucune variation d'opacité n'est utilisée.
    refs.manifestoHeadItems.forEach(function animateHeadItem(item) {
      var sequenceIndex = getHeadSequenceIndex(item);
      var start = HERO_PHASES.manifestoHeadIn[0] + sequenceIndex * 0.014;
      var reveal = utils.smoothstep(
        utils.inverseLerp(start, HERO_PHASES.manifestoHeadIn[1] + sequenceIndex * 0.014, progress)
      );
      var direction = getExitDirection(item);
      var panelMotion = getPanelMotion(item, opening);
      var entranceY = (1 - reveal) * 26;
      var entranceSkew = (1 - reveal) * direction * 2.4;
      var isRule = item.classList.contains("hero-heritage__rule");

      item.style.opacity = "1";
      item.style.visibility = reveal > 0.001 && panelMotion.progress < 0.999 ? "visible" : "hidden";
      item.style.clipPath = "inset(0 0 " + ((1 - reveal) * 100).toFixed(2) + "% 0)";

      if (isRule) {
        item.style.transform =
          "scaleX(" + reveal.toFixed(4) + ")";
      } else {
        item.style.transform =
          "translate3d(0, " + entranceY.toFixed(2) + "px, 0) " +
          "skewY(" + entranceSkew.toFixed(3) + "deg)";
      }
    });

    // Les tirages arrivent d'abord, chacun depuis son côté, puis se posent
    // avec une petite inertie. Leur papier reste opaque du début à la fin.
    refs.manifestoPhotoCards.forEach(function placePhoto(card, index) {
      var start = HERO_PHASES.manifestoPhotoStart + index * HERO_PHASES.manifestoPhotoStagger;
      var rawPlace = utils.inverseLerp(start, start + HERO_PHASES.manifestoPhotoWindow, progress);
      var place = paperSettle(rawPlace);
      var direction = getExitDirection(card);
      var entryX = direction * (1 - place) * 74;
      var entryY = (1 - place) * (88 + index * 7);
      var entryRotation = direction * (1 - place) * 7.5;
      var entryScale = 0.86 + place * 0.14;
      var panelMotion = getPanelMotion(card, opening);

      card.style.opacity = "1";
      card.style.visibility = rawPlace > 0.001 && panelMotion.progress < 0.999 ? "visible" : "hidden";
      card.style.transform =
        "translate3d(" + entryX.toFixed(2) + "px, " + entryY.toFixed(2) + "px, 0) " +
        "rotate(" + entryRotation.toFixed(3) + "deg) " +
        "scale(" + entryScale.toFixed(4) + ")";
    });

    // Le ruban n'apparaît qu'une fois son tirage presque stabilisé. Il tombe
    // d'en haut puis s'écrase légèrement sur le papier au dernier instant.
    refs.manifestoTapes.forEach(function placeTape(tape, index) {
      var photoStart = HERO_PHASES.manifestoPhotoStart + index * HERO_PHASES.manifestoPhotoStagger;
      var tapeStart = photoStart + HERO_PHASES.manifestoTapeDelay;
      var rawTape = utils.inverseLerp(tapeStart, tapeStart + HERO_PHASES.manifestoTapeWindow, progress);
      var tapePlace = paperSettle(rawTape);
      var side = index % 2 === 0 ? -1 : 1;
      var tapeX = side * (1 - tapePlace) * 16;
      var tapeY = (1 - tapePlace) * -62;
      var tapeRotation = side * (1 - tapePlace) * 12;
      var tapeScaleX = 0.68 + tapePlace * 0.32;
      var tapeScaleY = 0.58 + tapePlace * 0.42;
      var panelMotion = getPanelMotion(tape.parentElement, opening);

      tape.style.opacity = "1";
      tape.style.visibility = rawTape > 0.001 && panelMotion.progress < 0.999 ? "visible" : "hidden";
      tape.style.transform =
        "translate3d(" + tapeX.toFixed(2) + "px, " + tapeY.toFixed(2) + "px, 0) " +
        "rotate(" + tapeRotation.toFixed(3) + "deg) " +
        "scale(" + tapeScaleX.toFixed(4) + ", " + tapeScaleY.toFixed(4) + ")";
    });

    refs.manifestoScene.classList.toggle("is-active", progress >= 0.42 && progress < 0.88);
  }

  function updateWorkshopScene(refs, progress) {
    refs.workshopScene.classList.toggle("is-revealed", progress >= HERO_PHASES.coveredSwap);
    refs.workshopScene.classList.toggle("is-active", progress >= 0.68);

    var settle = utils.smoothstep(
      utils.inverseLerp(HERO_PHASES.openFirst[0], HERO_PHASES.workshopSettleEnd, progress)
    );
    refs.workshopBg.style.transform = "translate3d(0, 0, 0) scale(" + (1.06 - 0.06 * settle).toFixed(4) + ")";

    refs.workshopItems.forEach(function animateItem(item, index) {
      var revealStart = HERO_PHASES.workshopIn[0] + index * 0.016;
      var reveal = utils.smoothstep(utils.inverseLerp(revealStart, revealStart + 0.07, progress));

      item.style.opacity = reveal.toFixed(3);
      item.style.transform = "translate3d(0, " + ((1 - reveal) * 18).toFixed(2) + "px, 0)";
      // Les plaques sont des boutons : invisibles, elles quittent le focus clavier.
      item.style.visibility = reveal > 0.01 ? "visible" : "hidden";
    });
  }

  function updateHeroIndicator(refs, progress) {
    var step = progress < 0.42 ? "01" : progress < 0.68 ? "02" : "03";

    if (refs.indicatorStep.textContent !== step) {
      refs.indicatorStep.textContent = step;
    }

    refs.indicatorFill.style.transform = "scaleY(" + progress.toFixed(4) + ")";
  }

  function updateHeroStory(refs, progress) {
    updateIntroScene(refs, progress);
    updateShutters(refs, progress);
    updateManifestoScene(refs, progress);
    updateWorkshopScene(refs, progress);
    updateHeroIndicator(refs, progress);
  }

  global.MRoadAnimations = {
    initRevealAnimations,
    initSoftParallax,
    prepareHeritagePanels,
    syncHeritagePhotoPanels,
    updateHeroStory
  };
})(window);
