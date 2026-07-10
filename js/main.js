document.addEventListener("DOMContentLoaded", function onReady() {
  if (window.MRoadLoader) {
    window.MRoadLoader.initLoader();
  }

  if (window.MRoadAnimations) {
    window.MRoadAnimations.initRevealAnimations();
    window.MRoadAnimations.initSoftParallax();
  }

  if (window.MRoadScroll) {
    window.MRoadScroll.initHeroStory();
  }

  if (window.MRoadNavigation) {
    window.MRoadNavigation.initNavigation();
  }

  if (window.MRoadBeforeAfter) {
    window.MRoadBeforeAfter.init();
  }

  console.log("M-ROAD preview initialized");
});
