export type SkeletonKind = 'users' | 'comments' | 'tracks' | 'activity' | 'notes' | 'grid' | 'chat' | 'post';

const LINES = '<span class="pg-skel-lines"><span class="pg-bone is-line"></span><span class="pg-bone is-line is-short"></span></span>';

const ITEMS: Record<SkeletonKind, string> = {
  users: `<span class="pg-skel-row"><span class="pg-bone is-avatar"></span>${LINES}</span>`,
  comments: `<span class="pg-skel-row"><span class="pg-bone is-avatar is-small"></span>${LINES}</span>`,
  tracks: `<span class="pg-skel-row"><span class="pg-bone is-cover"></span>${LINES}</span>`,
  activity: `<span class="pg-skel-row"><span class="pg-bone is-avatar"></span>${LINES}<span class="pg-bone is-cover"></span></span>`,
  notes: LINES,
  grid: '<span class="pg-bone is-tile"></span>',
  chat: '<span class="pg-bone is-bubble"></span>',
  post: `<span class="pg-skel-card"><span class="pg-skel-row"><span class="pg-bone is-avatar is-small"></span>${LINES}</span><span class="pg-bone is-photo"></span>${LINES}</span>`,
};

export function renderSkeleton(kind: SkeletonKind, count: number): string {
  return `<div class="pg-skel pg-skel-${kind}" aria-hidden="true">${ITEMS[kind].repeat(count)}</div>`;
}

export function renderMotionScript(): string {
  return `
window.pgGlide = (function() {
  var STIFFNESS = 0.0155;

  function props(axis) {
    return axis === 'y'
      ? { pos: 'scrollTop', full: 'scrollHeight', view: 'clientHeight' }
      : { pos: 'scrollLeft', full: 'scrollWidth', view: 'clientWidth' };
  }

  function finish(el, state, completed) {
    if (el.__pgGlide !== state) return;
    el.__pgGlide = null;
    cancelAnimationFrame(state.raf);
    clearTimeout(state.guard);
    el.style.scrollSnapType = state.snap;
    if (state.onEnd) state.onEnd(completed);
  }

  function stop(el) {
    if (el && el.__pgGlide) finish(el, el.__pgGlide, false);
  }

  function bindInterrupts(el) {
    if (el.__pgGlideBound) return;
    el.__pgGlideBound = true;
    var host = el === document.scrollingElement ? window : el;
    host.addEventListener('touchstart', function() { stop(el); }, { passive: true });
    host.addEventListener('wheel', function() {
      if (el.__pgGlide && !el.__pgGlide.keepOnWheel) stop(el);
    }, { passive: true });
  }

  function glide(el, axis, to, opts) {
    if (!el) return;
    opts = opts || {};
    var p = props(axis);
    var snap = el.__pgGlide ? el.__pgGlide.snap : (opts.snap !== undefined ? opts.snap : el.style.scrollSnapType);
    if (el.__pgGlide) {
      el.__pgGlide.onEnd = null;
      finish(el, el.__pgGlide, false);
    }
    var from = el[p.pos];
    to = Math.max(0, Math.min(el[p.full] - el[p.view], to));
    var gap = from - to;
    if (Math.abs(gap) < 1 || document.hidden) {
      el[p.pos] = to;
      el.style.scrollSnapType = snap;
      if (opts.onEnd) opts.onEnd(true);
      return;
    }
    bindInterrupts(el);
    el.style.scrollSnapType = 'none';
    var limit = STIFFNESS * Math.abs(gap);
    var v0 = Math.max(-limit, Math.min(limit, Number(opts.velocity) || 0));
    var drift = v0 + STIFFNESS * gap;
    var state = { to: to, snap: snap, onEnd: opts.onEnd || null, keepOnWheel: Boolean(opts.keepOnWheel), raf: 0, guard: 0 };
    var startTs = performance.now();
    el.__pgGlide = state;
    function step() {
      if (el.__pgGlide !== state) return;
      var t = performance.now() - startTs;
      var rest = (gap + drift * t) * Math.exp(-STIFFNESS * t);
      if (Math.abs(rest) < 0.6 && t > 60) {
        el[p.pos] = to;
        finish(el, state, true);
        return;
      }
      el[p.pos] = to + rest;
      state.raf = requestAnimationFrame(step);
    }
    state.guard = setTimeout(function() {
      if (el.__pgGlide !== state) return;
      el[p.pos] = to;
      finish(el, state, true);
    }, 1400);
    state.raf = requestAnimationFrame(step);
  }

  glide.stop = stop;
  glide.target = function(el) { return el && el.__pgGlide ? el.__pgGlide.to : null; };
  glide.settle = function(el, velocity, snap) {
    var box = el.getBoundingClientRect();
    var max = el.scrollWidth - el.clientWidth;
    var wanted = Math.max(0, Math.min(max, el.scrollLeft + velocity * 240));
    var best = null;
    for (var i = 0; i < el.children.length; i++) {
      var at = Math.min(max, el.children[i].getBoundingClientRect().left - box.left - el.clientLeft + el.scrollLeft);
      if (best === null || Math.abs(at - wanted) < Math.abs(best - wanted)) best = at;
    }
    glide(el, 'x', best === null ? wanted : best, { velocity: velocity, snap: snap });
  };
  return glide;
})();
(function() {
  var PHOTOS = '.feed-card-img, .pics-image, .pg-carousel-slide .post-view-image, .profile-grid-item img, .explore-grid-item img, .post-related-item img, .activity-grid-tile img, .activity-item-thumb img';
  var HOSTS = '.pg-carousel-slide, .feed-card-image-wrap, .pics-image-wrap, .profile-grid-item, .explore-grid-item, .post-related-item, .activity-grid-tile, .activity-item-thumb';
  var MARQUEES = '.post-header-music-marquee';
  var canFade = typeof Element.prototype.animate === 'function';

  function softIn(el, ms) {
    if (canFade && el && !document.hidden) el.animate([{ opacity: 0 }, { opacity: 1 }], { duration: ms || 280, easing: 'ease' });
  }
  window.pgSoftIn = softIn;

  function isReady(img) {
    return img.complete && img.naturalWidth > 0;
  }

  function waitForPhoto(img) {
    var host = img.closest(HOSTS);
    if (!host || isReady(img)) return;
    setTimeout(function() {
      if (!img.isConnected || isReady(img) || img.__pgFailed || !img.getAttribute('src')) return;
      host.classList.add('pg-wait');
      var done = function() {
        img.removeEventListener('load', done);
        img.removeEventListener('error', done);
        if (!host.classList.contains('pg-wait')) return;
        host.classList.remove('pg-wait');
        if (isReady(img)) softIn(img);
      };
      img.addEventListener('load', done);
      img.addEventListener('error', done);
    }, 90);
  }

  var photoIo = typeof IntersectionObserver === 'function' ? new IntersectionObserver(function(entries) {
    entries.forEach(function(en) {
      if (!en.isIntersecting && en.target.isConnected) return;
      photoIo.unobserve(en.target);
      if (en.isIntersecting) waitForPhoto(en.target);
    });
  }, { rootMargin: '240px' }) : null;

  function watchPhoto(img) {
    if (!photoIo || img.__pgWatched) return;
    img.__pgWatched = true;
    var host = img.closest(HOSTS);
    if (host) host.classList.remove('pg-wait');
    if (isReady(img)) return;
    img.addEventListener('error', function() { img.__pgFailed = true; }, { once: true });
    photoIo.observe(img);
  }

  var marqueeRo = typeof ResizeObserver === 'function' ? new ResizeObserver(function(entries) {
    entries.forEach(function(en) {
      var el = en.target;
      if (!el.isConnected) {
        marqueeRo.unobserve(el);
        return;
      }
      var box = el.closest(MARQUEES);
      if (box) window.pgSyncMusicMarquee(box);
    });
  }) : null;

  function watchMarquee(box) {
    if (!marqueeRo || box.__pgWatched) return;
    box.__pgWatched = true;
    marqueeRo.observe(box);
    var track = box.querySelector('.post-header-music-track');
    if (track) marqueeRo.observe(track);
  }

  function scan(node) {
    if (node.matches(PHOTOS)) watchPhoto(node);
    if (node.matches(MARQUEES)) watchMarquee(node);
    if (!node.firstElementChild) return;
    node.querySelectorAll(PHOTOS).forEach(watchPhoto);
    node.querySelectorAll(MARQUEES).forEach(watchMarquee);
  }

  function isSkeleton(node) {
    if (node.nodeType !== 1) return false;
    if (node.classList.contains('pg-skel')) return true;
    return Boolean(node.firstElementChild && node.firstElementChild.classList.contains('pg-skel'));
  }

  new MutationObserver(function(records) {
    var filled = [];
    records.forEach(function(rec) {
      rec.removedNodes.forEach(function(node) {
        if (isSkeleton(node) && filled.indexOf(rec.target) === -1) filled.push(rec.target);
      });
    });
    records.forEach(function(rec) {
      rec.addedNodes.forEach(function(node) {
        if (node.nodeType !== 1 || !node.isConnected) return;
        scan(node);
        if (filled.indexOf(rec.target) !== -1 && !isSkeleton(node)) softIn(node);
      });
    });
  }).observe(document.documentElement, { childList: true, subtree: true });
  scan(document.documentElement);
})();
`;
}
