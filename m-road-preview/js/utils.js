(function attachUtils(global) {
  function qs(selector, scope) {
    return (scope || document).querySelector(selector);
  }

  function qsa(selector, scope) {
    return Array.from((scope || document).querySelectorAll(selector));
  }

  function clamp(value, min, max) {
    return Math.min(Math.max(value, min), max);
  }

  function lerp(start, end, factor) {
    return start + (end - start) * factor;
  }

  function inverseLerp(start, end, value) {
    if (start === end) {
      return value < start ? 0 : 1;
    }

    return clamp((value - start) / (end - start), 0, 1);
  }

  function mapRange(value, inStart, inEnd, outStart, outEnd) {
    return lerp(outStart, outEnd, inverseLerp(inStart, inEnd, value));
  }

  function smoothstep(factor) {
    var t = clamp(factor, 0, 1);
    return t * t * (3 - 2 * t);
  }

  global.MRoadUtils = {
    qs,
    qsa,
    clamp,
    lerp,
    inverseLerp,
    mapRange,
    smoothstep
  };
})(window);
