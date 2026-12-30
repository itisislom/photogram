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

const TILE_UNITS = 20;
const TILE_MIN_RATIO = 9 / 16;
const TILE_MAX_RATIO = 1.91;

export function tileRatio(width: unknown, height: unknown): number {
  const w = Number(width) || 0;
  const h = Number(height) || 0;
  return w > 0 && h > 0 ? Math.max(TILE_MIN_RATIO, Math.min(TILE_MAX_RATIO, w / h)) : 0;
}

export function tileStyle(width: unknown, height: unknown): string {
  const ratio = tileRatio(width, height);
  return ratio > 0 ? ` style="--pg-h:${Math.round(TILE_UNITS / ratio)}"` : '';
}

export function renderMotionScript(): string {
  return `
window.pgTileRatio = function(w, h) {
  w = Number(w) || 0;
  h = Number(h) || 0;
  return w > 0 && h > 0 ? Math.max(${TILE_MIN_RATIO}, Math.min(${TILE_MAX_RATIO}, w / h)) : 0;
};
window.pgTileSpan = function(w, h) {
  var ratio = window.pgTileRatio(w, h);
  return ratio > 0 ? String(Math.round(${TILE_UNITS} / ratio)) : '';
};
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
    host.addEventListener('wheel', function(e) {
      var state = el.__pgGlide;
      if (!state || state.keepOnWheel) return;
      var sideways = Math.abs(e.deltaX) > Math.abs(e.deltaY);
      if (sideways === (state.axis === 'x')) stop(el);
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
    var state = { axis: axis, to: to, snap: snap, onEnd: opts.onEnd || null, keepOnWheel: Boolean(opts.keepOnWheel), raf: 0, guard: 0 };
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

  function fitTile(img) {
    var tile = img.closest('.pg-tile');
    if (!tile || tile.style.getPropertyValue('--pg-h')) return;
    var fit = function() {
      var span = window.pgTileSpan(img.naturalWidth, img.naturalHeight);
      if (span) tile.style.setProperty('--pg-h', span);
    };
    if (isReady(img)) fit();
    else img.addEventListener('load', fit, { once: true });
  }

  function watchPhoto(img) {
    if (!img.__pgWatched) fitTile(img);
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

export function renderTouchMotionScript(): string {
  return `
(function() {
  if (typeof Element.prototype.animate !== 'function') return;

  var PRESSABLE = 'button, a[href], [role="button"], summary, .settings-switch, .feed-card-comments-link, .dm-shared-post-card, .dm-shared-story';
  var HOLDABLE = '.dm-msg-bubble, .comment-item';
  var IGNORED = 'input, textarea, select, [contenteditable="true"], [disabled], [aria-disabled="true"], .likelist-sheet-grabber-hit, .story-tap-zone';
  var MENUS = '.dm-ctx-menu, .dm-thread-dropdown, .crop-aspect-menu, .publishmenu-aspect-menu, .story-viewer-menu, .comment-ctx-menu';
  var WINDOWS = '.modal-backdrop, .story-viewer-backdrop, .choosemusic-backdrop, .add-source-modal';
  var ZOOMED = '#viewPostModal, #dmPhotoLightbox, .story-viewer-backdrop';
  var TOASTS = '.app-bottom-toast';
  var FRAMES = 24;

  function curve(damping, speed, ms) {
    var ring = speed * Math.sqrt(1 - damping * damping);
    var out = [];
    for (var i = 0; i <= FRAMES; i++) {
      var t = ms * i / FRAMES;
      var left = Math.exp(-damping * speed * t) * (Math.cos(ring * t) + damping * speed / ring * Math.sin(ring * t));
      out.push(i === FRAMES ? 1 : 1 - left);
    }
    return out;
  }

  var RELEASE = { ms: 440, at: curve(0.58, 0.021, 440) };
  var OPEN = { ms: 420, at: curve(0.78, 0.019, 420) };
  var BEAT = { ms: 620, at: curve(0.42, 0.017, 620) };
  var RETURN = { ms: 460, at: curve(0.8, 0.017, 460) };

  function spring(el, kind, frame) {
    return el.animate(kind.at.map(frame), { duration: kind.ms, easing: 'linear' });
  }

  function num(value, fallback) {
    var n = parseFloat(value);
    return isNaN(n) ? fallback : n;
  }

  var point = null;
  var press = null;

  function describe(el) {
    var target = el.matches('.bottom-nav-item') ? (el.querySelector('svg') || el) : el;
    var rect = target.getBoundingClientRect();
    if (rect.width < 6 || rect.height < 6 || rect.height > 460) return null;
    var side = Math.max(rect.width, rect.height);
    var inline = window.getComputedStyle(target).display === 'inline';
    var dim = side <= 64 ? 0.62 : (rect.width > 260 ? 0.9 : 0.82);
    return { el: target, scale: Math.max(0.86, 1 - 7 / side), dim: inline ? 0.55 : dim };
  }

  function sink(state, ms, easing) {
    if (state.sunk) return;
    state.sunk = true;
    var cs = window.getComputedStyle(state.el);
    var from = { scale: String(num(cs.scale, 1)), opacity: num(cs.opacity, 1) };
    if (state.el.__pgPress) state.el.__pgPress.cancel();
    state.rest = num(window.getComputedStyle(state.el).opacity, 1);
    state.el.__pgPress = state.el.animate(
      [from, { scale: String(state.scale), opacity: state.rest * state.dim }],
      { duration: ms, easing: easing, fill: 'forwards' }
    );
  }

  function lift(state) {
    var el = state.el;
    if (!state.sunk || !el.__pgPress) return;
    var cs = window.getComputedStyle(el);
    var scale = num(cs.scale, 1);
    var opacity = num(cs.opacity, 1);
    el.__pgPress.cancel();
    var rest = state.rest;
    var anim = spring(el, RELEASE, function(at) {
      return { scale: String(scale + (1 - scale) * at), opacity: opacity + (rest - opacity) * Math.min(1, at) };
    });
    el.__pgPress = anim;
    anim.onfinish = function() {
      if (el.__pgPress === anim) el.__pgPress = null;
    };
  }

  function release(asTap) {
    var state = press;
    if (!state) return;
    press = null;
    clearTimeout(state.timer);
    if (asTap && !state.hold && !state.sunk) sink(state, 70, 'ease-out');
    if (!state.sunk) return;
    var left = state.hold || !asTap ? 0 : 80 - (performance.now() - state.ts);
    if (left > 0) setTimeout(function() { lift(state); }, left);
    else lift(state);
  }

  window.addEventListener('pointerdown', function(e) {
    point = { x: e.clientX, y: e.clientY, ts: performance.now() };
    release(false);
    if (!e.isPrimary || e.button !== 0 || !e.target || !e.target.closest || e.target.closest(IGNORED)) return;
    var touch = e.pointerType !== 'mouse';
    var el = e.target.closest(PRESSABLE);
    var hold = false;
    if (!el && touch) {
      el = e.target.closest(HOLDABLE);
      hold = Boolean(el);
    }
    var info = el ? describe(el) : null;
    if (!info) return;
    var state = { el: info.el, scale: info.scale, dim: hold ? 1 : info.dim, hold: hold, sunk: false, rest: 1, x: e.clientX, y: e.clientY, ts: performance.now(), timer: 0 };
    if (hold) state.scale = Math.max(0.94, 1 - 12 / Math.max(info.el.offsetWidth, 1));
    press = state;
    if (!touch) sink(state, 110, 'cubic-bezier(0.3, 0, 0.3, 1)');
    else {
      state.timer = setTimeout(function() {
        if (press !== state) return;
        state.ts = performance.now();
        if (hold) sink(state, 320, 'ease-in-out');
        else sink(state, 120, 'cubic-bezier(0.3, 0, 0.3, 1)');
      }, hold ? 130 : 45);
    }
  }, { capture: true, passive: true });

  window.addEventListener('pointermove', function(e) {
    if (press && Math.hypot(e.clientX - press.x, e.clientY - press.y) > 10) release(false);
  }, { capture: true, passive: true });
  window.addEventListener('pointerup', function() { release(true); }, { capture: true, passive: true });
  window.addEventListener('pointercancel', function() { release(false); }, { capture: true, passive: true });
  window.addEventListener('dragstart', function() { release(false); }, true);
  window.addEventListener('blur', function() { release(false); });

  function originIn(el, fromPoint) {
    var rect = el.getBoundingClientRect();
    if (!fromPoint || !point || performance.now() - point.ts > 2500 || !rect.width) return '50% 50%';
    var x = Math.max(0, Math.min(rect.width, point.x - rect.left));
    var y = Math.max(0, Math.min(rect.height, point.y - rect.top));
    return Math.round(x) + 'px ' + Math.round(y) + 'px';
  }

  function popIn(el, from, fromPoint) {
    var origin = originIn(el, fromPoint);
    el.__pgOrigin = origin;
    if (el.__pgPop) el.__pgPop.cancel();
    el.__pgPop = spring(el, OPEN, function(at) {
      return { scale: String(from + (1 - from) * at), transformOrigin: origin };
    });
  }

  function popOut(el, to, ms) {
    if (el.__pgPop) el.__pgPop.cancel();
    el.__pgPop = el.animate(
      [{ scale: '1', transformOrigin: el.__pgOrigin || '50% 50%' }, { scale: String(to), transformOrigin: el.__pgOrigin || '50% 50%' }],
      { duration: ms, easing: 'cubic-bezier(0.4, 0, 0.7, 0.6)' }
    );
  }

  function slide(el, open) {
    el.animate(
      open ? [{ translate: '0 100%' }, { translate: '0 0' }] : [{ translate: '0 0' }, { translate: '0 100%' }],
      { duration: open ? 460 : 260, easing: open ? 'cubic-bezier(0.32, 0.72, 0, 1)' : 'cubic-bezier(0.4, 0, 1, 1)' }
    );
  }

  function onToggle(el) {
    var open = el.classList.contains('visible');
    if (open === Boolean(el.__pgOpen)) return;
    el.__pgOpen = open;
    if (el.style.display === 'none') return;
    if (el.matches(MENUS)) {
      if (open) {
        release(false);
        popIn(el, 0.72, true);
      } else popOut(el, 0.86, 180);
      return;
    }
    if (el.matches(TOASTS)) {
      if (open) {
        spring(el, OPEN, function(at) {
          return { translate: '0 ' + (18 * (1 - at)).toFixed(2) + 'px', scale: String(0.92 + 0.08 * at) };
        });
      }
      return;
    }
    if (!el.matches(WINDOWS)) return;
    var card = el.firstElementChild;
    if (!card || (open && num(window.getComputedStyle(el).opacity, 1) === 1)) return;
    if (card.__pgFlung) {
      card.__pgFlung = false;
      if (!open) return;
    }
    if (el.matches('.choosemusic-backdrop') && window.innerWidth < 640) {
      slide(card, open);
      return;
    }
    var story = el.matches('.story-viewer-backdrop');
    var zoomed = el.matches(ZOOMED);
    if (open) popIn(card, story ? 0.3 : (zoomed ? 0.86 : 0.9), zoomed);
    else popOut(card, story ? 0.55 : (zoomed ? 0.9 : 0.95), 260);
  }

  function heartBeat(btn) {
    var heart = btn.querySelector('svg');
    if (!heart) return;
    heart.animate(BEAT.at.map(function(at) {
      return { scale: String(0.55 + 0.45 * at) };
    }), { duration: BEAT.ms, easing: 'linear' });
  }

  new MutationObserver(function(records) {
    records.forEach(function(rec) {
      if (rec.type === 'attributes') {
        var el = rec.target;
        if (el.matches('.liked, .is-liked') && !/(^|\\s)(is-)?liked(\\s|$)/.test(rec.oldValue || '')) heartBeat(el);
        if ((el.__pgOpen || el.classList.contains('visible')) && el.matches(MENUS + ', ' + WINDOWS + ', ' + TOASTS)) onToggle(el);
        return;
      }
      rec.addedNodes.forEach(function(node) {
        if (node.nodeType !== 1 || !node.isConnected || !node.matches('.comment-ctx-menu')) return;
        release(false);
        popIn(node, 0.72, true);
        window.pgSoftIn(node, 140);
      });
    });
  }).observe(document.documentElement, { attributes: true, attributeFilter: ['class'], attributeOldValue: true, childList: true, subtree: true });

  window.pgPop = function(el) {
    popIn(el, 0.4, false);
  };
  window.pgRise = function(row) {
    var mine = row.classList.contains('mine');
    var body = row.querySelector('.dm-msg-stack') || row;
    spring(body, OPEN, function(at) {
      return { translate: '0 ' + (16 * (1 - at)).toFixed(2) + 'px', scale: String(0.9 + 0.1 * at), opacity: Math.min(1, at * 1.6), transformOrigin: mine ? '100% 100%' : '0 100%' };
    });
  };
  window.pgSpringBack = function(el, opacity) {
    var cs = window.getComputedStyle(el);
    var m = cs.transform && cs.transform !== 'none' ? new DOMMatrix(cs.transform) : null;
    var shift = (cs.translate && cs.translate !== 'none' ? cs.translate : '0 0').split(' ').map(parseFloat);
    var x = (m ? m.m41 : 0) + (shift[0] || 0);
    var y = (m ? m.m42 : 0) + (shift[1] || 0);
    var fade = opacity ? num(cs.opacity, 1) : 1;
    el.style.transform = '';
    el.style.translate = '';
    if (opacity) el.style.opacity = '';
    if (Math.abs(x) < 1 && Math.abs(y) < 1) return;
    spring(el, RETURN, function(at) {
      var frame = { translate: (x * (1 - at)).toFixed(2) + 'px ' + (y * (1 - at)).toFixed(2) + 'px' };
      if (opacity) frame.opacity = Math.min(1, fade + (1 - fade) * at);
      return frame;
    });
  };
  window.pgFlingAway = function(el) {
    var cs = window.getComputedStyle(el);
    if (!cs.transform || cs.transform === 'none') return;
    var y = new DOMMatrix(cs.transform).m42;
    if (y < 1) return;
    el.__pgFlung = true;
    el.animate(
      [{ translate: '0 ' + y + 'px', opacity: cs.opacity }, { translate: '0 ' + (y + 160) + 'px', opacity: 0 }],
      { duration: 220, easing: 'cubic-bezier(0.2, 0.6, 0.4, 1)' }
    );
  };
})();
window.pgRubber = function(px) {
  var reach = 72;
  var pull = Math.abs(px);
  return (px < 0 ? -1 : 1) * reach * (1 - 1 / (pull * 0.55 / reach + 1));
};
window.addEventListener('keydown', function() {
  window.__pgKeyInWindow = Boolean(document.querySelector('.modal-backdrop.visible, .comments-sheet-backdrop.visible, .likelist-sheet-backdrop.visible, .share-sheet-backdrop.visible, .choosemusic-backdrop.visible, .story-viewer-backdrop.visible'));
}, true);
window.pgSheetDim = function(sheet, progress) {
  if (!sheet.style.backgroundColor) {
    var alpha = /^rgba\\([^)]*,\\s*([0-9.]+)\\)$/.exec(getComputedStyle(sheet).backgroundColor);
    sheet.__pgDimBase = alpha ? Number(alpha[1]) : 1;
  }
  var base = sheet.__pgDimBase;
  var gone = Math.max(0, Math.min(1, progress));
  sheet.style.backgroundColor = 'rgba(0, 0, 0, ' + Math.max(0.05, base * (1 - gone * 0.75)).toFixed(3) + ')';
};
window.pgSheetBack = 'transform 0.42s cubic-bezier(0.22, 1.12, 0.36, 1)';
window.pgSheetOut = function(rest, velocity) {
  var ms = Math.round(Math.max(170, Math.min(300, rest * 1.8 / Math.max(0.9, velocity))));
  return 'transform ' + ms + 'ms cubic-bezier(0.25, 0.7, 0.35, 1), opacity ' + ms + 'ms ease';
};
window.pgSheetLeave = function(panel, dragged, velocity) {
  var restTop = panel.getBoundingClientRect().top - dragged;
  var target = Math.max(dragged, Math.ceil(window.innerHeight - restTop));
  panel.style.transition = window.pgSheetOut(target - dragged, velocity);
  void panel.offsetHeight;
  panel.style.transform = 'translate3d(0, ' + target + 'px, 0)';
};
`;
}
