(function attachScroll(global) {
  var utils = global.MRoadUtils;

  /* -------------------------------------------------------------------------
     Pinned hero story — gestion du scroll.
     Calcule une progression normalisée (0 → 1) sur la hauteur de la section,
     centralise la mise à jour dans requestAnimationFrame et n'anime que
     lorsque la section est réellement à l'écran.
  ------------------------------------------------------------------------- */

  var hero = {
    section: null,
    refs: null,
    top: 0,
    range: 1,
    isActive: false,
    isTicking: false,
    isStatic: false,
    progress: -1
  };

  function collectHeroRefs(section) {
    var manifestoHeadItems = utils.qsa(
      ".hero-content--manifesto-clone .hero-heritage__head [data-hero-manifesto]",
      section
    );
    var manifestoPhotoCards = utils.qsa(
      ".hero-content--manifesto-clone .hero-photo-card[data-hero-manifesto]:not(.hero-manifesto-panel-opposite)",
      section
    );
    var manifestoTapes = utils.qsa(
      ".hero-content--manifesto-clone .hero-photo-card:not(.hero-manifesto-panel-opposite) .hero-photo-card__tape",
      section
    );

    return {
      section: section,
      video: utils.qs(".hero-video", section),
      introScene: utils.qs(".hero-scene--intro", section),
      introOverlay: utils.qs(".hero-scene--intro .hero-overlay", section),
      introContent: utils.qs(".hero-content--intro", section),
      introTitle: utils.qs(".hero-content--intro .hero-title", section),
      introSecondary: utils.qsa("[data-hero-intro-secondary]", section),
      shutterFirst: utils.qs(".hero-shutter--first", section),
      shutterSecond: utils.qs(".hero-shutter--second", section),
      manifestoScene: utils.qs(".hero-scene--manifesto", section),
      manifestoItems: utils.qsa(".hero-content--manifesto-source [data-hero-manifesto]", section),
      manifestoHeadItems: manifestoHeadItems,
      manifestoPhotoCards: manifestoPhotoCards,
      manifestoTapes: manifestoTapes,
      manifestoLeftLayer: utils.qs(".hero-content--manifesto-clone--left", section),
      manifestoRightLayer: utils.qs(".hero-content--manifesto-clone--right", section),
      workshopScene: utils.qs(".hero-scene--workshop", section),
      workshopBg: utils.qs(".hero-workshop-bg", section),
      workshopItems: utils.qsa("[data-hero-workshop]", section),
      indicatorStep: utils.qs(".hero-scroll-indicator__step", section),
      indicatorFill: utils.qs(".hero-scroll-indicator__fill", section)
    };
  }

  function measureHero() {
    hero.top = hero.section.offsetTop;
    hero.range = Math.max(hero.section.offsetHeight - global.innerHeight, 1);
  }

  function getHeroProgress() {
    return utils.clamp((global.scrollY - hero.top) / hero.range, 0, 1);
  }

  function syncHeroVideo() {
    var video = hero.refs.video;

    if (!video) {
      return;
    }

    // La vidéo ne tourne que si la section est à l'écran et non couverte.
    var shouldPlay = hero.isActive && hero.progress < 0.5;

    if (shouldPlay && video.paused) {
      var playing = video.play();

      if (playing && typeof playing.catch === "function") {
        playing.catch(function ignoreAutoplayBlock() {});
      }
    } else if (!shouldPlay && !video.paused) {
      video.pause();
    }
  }

  function renderHero() {
    hero.isTicking = false;

    var progress = getHeroProgress();

    if (progress === hero.progress) {
      return;
    }

    hero.progress = progress;
    global.MRoadAnimations.updateHeroStory(hero.refs, progress);
    syncHeroVideo();
  }

  function requestHeroRender() {
    if (!hero.isActive || hero.isTicking) {
      return;
    }

    hero.isTicking = true;
    global.requestAnimationFrame(renderHero);
  }

  function observeHeroVisibility() {
    if (!("IntersectionObserver" in global)) {
      hero.isActive = true;
      return;
    }

    var observer = new IntersectionObserver(
      function onHeroIntersect(entries) {
        entries.forEach(function eachEntry(entry) {
          hero.isActive = entry.isIntersecting;
          syncHeroVideo();

          if (entry.isIntersecting) {
            requestHeroRender();
          }
        });
      },
      { rootMargin: "12% 0px" }
    );

    observer.observe(hero.section);
  }

  // Les CTA internes du Hero visent un point précis de la séquence.
  function initHeroAnchors() {
    utils.qsa("[data-hero-scroll]", hero.section).forEach(function bindAnchor(anchor) {
      anchor.addEventListener("click", function onAnchorClick(event) {
        event.preventDefault();

        var factor = anchor.getAttribute("data-hero-scroll") === "manifesto" ? 0.5 : 1;

        global.scrollTo({
          top: hero.top + hero.range * factor,
          behavior: "smooth"
        });
      });
    });
  }

  function handleReducedMotion() {
    hero.section.classList.add("hero-story--static");

    if (hero.refs.video) {
      hero.refs.video.removeAttribute("autoplay");
      hero.refs.video.removeAttribute("loop");
      hero.refs.video.pause();
    }
  }

  function initHeroStory() {
    var section = utils.qs(".hero-story");

    if (!section || !global.MRoadAnimations) {
      return;
    }

    hero.section = section;
    hero.isStatic = global.matchMedia("(prefers-reduced-motion: reduce)").matches;

    if (!hero.isStatic && typeof global.MRoadAnimations.prepareHeritagePanels === "function") {
      global.MRoadAnimations.prepareHeritagePanels(section);
    }

    hero.refs = collectHeroRefs(section);

    if (hero.isStatic) {
      handleReducedMotion();
      return;
    }

    measureHero();
    observeHeroVisibility();
    initHeroAnchors();

    global.addEventListener("scroll", requestHeroRender, { passive: true });
    global.addEventListener("resize", function onResize() {
      measureHero();

      if (typeof global.MRoadAnimations.syncHeritagePhotoPanels === "function") {
        global.MRoadAnimations.syncHeritagePhotoPanels(hero.section);
        hero.refs = collectHeroRefs(hero.section);
      }

      hero.progress = -1;
      requestHeroRender();
    });

    // Premier rendu pour poser les états initiaux.
    hero.isActive = true;
    renderHero();
  }

  global.MRoadScroll = {
    initHeroStory
  };
})(window);
