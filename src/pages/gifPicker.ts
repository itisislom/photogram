import { Translations } from '../languages/types';
import { ru } from '../languages/ru';
import { esc, safeJsonForScript } from './layout';

export const GIF_BUTTON_ICON = `<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="2.5" y="4.5" width="19" height="15" rx="4.5"/><path d="M9.4 10.2A2.2 2.2 0 0 0 7.6 9.4C6.4 9.4 5.6 10.4 5.6 12C5.6 13.6 6.4 14.6 7.7 14.6C8.8 14.6 9.5 13.9 9.5 12.7H7.9" stroke-width="1.55"/><line x1="12.2" y1="9.5" x2="12.2" y2="14.5" stroke-width="1.55"/><path d="M18.3 9.5H15V14.5M15 12H17.6" stroke-width="1.55"/></svg>`;

const SEARCH_SM_ICON = `<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>`;
const CLEAR_SM_ICON = `<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>`;

export function renderGifPickerHtml(t: Translations = ru): string {
  return `
<div class="comments-sheet-backdrop gif-picker-backdrop" id="appGifPickerSheet" style="display:none;" role="dialog" aria-modal="true" aria-labelledby="appGifPickerTitle">
  <div class="comments-sheet-panel gif-picker-panel" id="appGifPickerPanel">
    <div class="comments-sheet-header">
      <div class="comments-sheet-grabber"></div>
      <div class="comments-sheet-title" id="appGifPickerTitle">${esc(t.gif.title)}</div>
      <button type="button" class="comments-sheet-close-btn" id="appGifPickerCloseBtn" aria-label="${esc(t.common.close)}">
        <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="18" y1="6" x2="6" y2="18"></line><line x1="6" y1="6" x2="18" y2="18"></line></svg>
      </button>
    </div>
    <div class="gif-picker-search-wrap">
      <div class="gif-picker-search-box">
        <span class="gif-picker-search-icon">${SEARCH_SM_ICON}</span>
        <input type="search" id="appGifSearchInput" class="gif-picker-search-input" placeholder="${esc(t.gif.searchPlaceholder)}" aria-label="${esc(t.gif.searchPlaceholder)}" autocomplete="off" autocorrect="off" spellcheck="false" maxlength="80">
        <button type="button" id="appGifSearchClearBtn" class="gif-picker-search-clear" style="display:none;" aria-label="${esc(t.common.close)}">${CLEAR_SM_ICON}</button>
      </div>
    </div>
    <div class="gif-picker-section-label" id="appGifSectionLabel">${esc(t.gif.trendingLabel)}</div>
    <div class="comments-sheet-body gif-picker-body" id="appGifPickerBody">
      <div class="gif-picker-grid" id="appGifPickerGrid"></div>
      <div class="gif-picker-status" id="appGifPickerStatus" style="display:none;"></div>
    </div>
  </div>
</div>`;
}

export function renderGifPickerScript(t: Translations = ru): string {
  const i18n = safeJsonForScript({
    trendingLabel: t.gif.trendingLabel,
    emptyResults: t.gif.emptyResults,
    loadError: t.gif.loadError,
    gifLabel: t.gif.label,
  });

  return `
(function() {
  var gifI18n = ${i18n};
  var sheet = document.getElementById('appGifPickerSheet');
  var panel = document.getElementById('appGifPickerPanel');
  var header = panel ? panel.querySelector('.comments-sheet-header') : null;
  var grabber = panel ? panel.querySelector('.comments-sheet-grabber') : null;
  var closeBtn = document.getElementById('appGifPickerCloseBtn');
  var searchInput = document.getElementById('appGifSearchInput');
  var clearBtn = document.getElementById('appGifSearchClearBtn');
  var sectionLabel = document.getElementById('appGifSectionLabel');
  var bodyEl = document.getElementById('appGifPickerBody');
  var gridEl = document.getElementById('appGifPickerGrid');
  var statusEl = document.getElementById('appGifPickerStatus');

  var activeOnSelect = null;
  var currentQuery = '';
  var currentPage = 1;
  var hasNext = false;
  var isLoading = false;
  var requestSeq = 0;
  var searchTimer = null;
  var trendingMemoryCache = null;
  var trendingPromise = null;
  var TRENDING_KEY = 'pg_gif_trending_v2';
  var TRENDING_FRESH_MS = 180000;
  var TRENDING_KEEP_MS = 86400000;
  var seenIds = {};

  var isDragging = false;
  var dragStartY = 0;
  var dragCurrentY = 0;
  var dragLastY = 0;
  var dragLastTime = 0;
  var dragVelocityY = 0;
  var closeTimer = null;
  var dragResetTimer = null;

  function isValidKlipyUrl(raw) {
    if (typeof raw !== 'string') return false;
    var s = raw.trim();
    if (!s || s.length > 460) return false;
    try {
      var u = new URL(s);
      if (u.protocol !== 'https:' || u.username || u.password) return false;
      var h = u.hostname.toLowerCase();
      if (h !== 'static.klipy.com' && h !== 'static2.klipy.com' && h !== 'media.klipy.com') return false;
      var lp = u.pathname.toLowerCase();
      return lp.endsWith('.webp') || lp.endsWith('.gif') || lp.endsWith('.jpg') || lp.endsWith('.jpeg') || lp.endsWith('.png');
    } catch (e) {
      return false;
    }
  }

  function parseGifComment(content) {
    if (typeof content !== 'string') return null;
    var s = content.trim();
    if (s.indexOf('[gif:') !== 0 || s.slice(-1) !== ']') return null;
    var inner = s.slice(5, -1).trim();
    return isValidKlipyUrl(inner) ? inner : null;
  }

  function escAttr(v) {
    return String(v === null || v === undefined ? '' : v).replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  }

  function readGifHint(url) {
    var s = String(url || '').trim();
    var cutAt = s.indexOf('#');
    var out = { src: cutAt === -1 ? s : s.slice(0, cutAt), width: 0, height: 0, poster: '' };
    if (cutAt === -1) return out;
    var m = /^([0-9]{1,4})x([0-9]{1,4})(?:[/]([A-Za-z0-9_-]{1,80}[.]jpe?g))?$/.exec(s.slice(cutAt + 1));
    if (!m) return out;
    out.width = Number(m[1]) || 0;
    out.height = Number(m[2]) || 0;
    if (m[3]) out.poster = out.src.slice(0, out.src.lastIndexOf('/') + 1) + m[3];
    return out;
  }

  function gifHtml(url, imgClass, meta) {
    if (!isValidKlipyUrl(url)) return '';
    var opts = meta || {};
    var hint = readGifHint(url);
    var w = hint.width || Number(opts.width) || 0;
    var h = hint.height || Number(opts.height) || 0;
    var poster = hint.poster || (isValidKlipyUrl(opts.posterUrl) ? readGifHint(opts.posterUrl).src : '');
    if (poster === hint.src) poster = '';
    var sized = w > 0 && h > 0;
    return '<span class="pg-gif' + (sized ? '' : ' no-size') + '"' + (sized ? ' style="aspect-ratio:' + w + '/' + h + '"' : '') + '>' +
      (poster ? '<img class="pg-gif-poster" src="' + escAttr(poster) + '" alt="" aria-hidden="true" decoding="async" loading="' + (opts.lazyPoster ? 'lazy' : 'eager') + '" fetchpriority="high">' : '') +
      '<img class="pg-gif-full ' + escAttr(imgClass || '') + '" src="' + escAttr(hint.src) + '" alt="' + escAttr(opts.alt || gifI18n.gifLabel) + '" loading="lazy" decoding="async">' +
      '</span>';
  }
  window.pgGifHtml = gifHtml;

  function settleGif(e) {
    var img = e.target;
    if (!img || !img.classList || !img.classList.contains('pg-gif-full')) return;
    var box = img.parentElement;
    if (box) box.classList.add(e.type === 'load' ? 'is-loaded' : 'is-failed');
  }
  document.addEventListener('load', settleGif, true);
  document.addEventListener('error', settleGif, true);

  window.pgIsValidKlipyUrl = isValidKlipyUrl;
  window.pgParseGifComment = parseGifComment;

  function hasOtherOpenModal() {
    var ids = ['appCommentsSheet', 'viewPostModal', 'picsModal', 'appLikeListSheet', 'appShareSheet'];
    for (var i = 0; i < ids.length; i++) {
      var el = document.getElementById(ids[i]);
      if (el && el.classList.contains('visible')) return true;
    }
    return false;
  }

  function setStatus(text) {
    if (!statusEl) return;
    if (!text) {
      statusEl.textContent = '';
      statusEl.style.display = 'none';
    } else {
      statusEl.textContent = text;
      statusEl.style.display = 'flex';
    }
  }

  function createGifTile(item, eagerPoster) {
    var btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'gif-picker-tile';
    btn.setAttribute('aria-label', item.title || gifI18n.gifLabel);
    var w = Number(item.width) || 240;
    var h = Number(item.height) || 200;
    var ratio = Math.max(0.55, Math.min(1.9, w / h));
    btn.style.aspectRatio = ratio.toFixed(3);

    btn.innerHTML = gifHtml(item.preview_url || item.url, 'gif-picker-img', {
      width: w,
      height: h,
      posterUrl: item.poster_url,
      alt: item.title,
      lazyPoster: !eagerPoster
    });

    btn.addEventListener('click', function() {
      var chosenUrl = isValidKlipyUrl(item.url) ? item.url : (isValidKlipyUrl(item.preview_url) ? item.preview_url : '');
      if (!chosenUrl) return;
      new Image().src = readGifHint(chosenUrl).src;
      var cb = activeOnSelect;
      closeGifPicker(false);
      if (typeof cb === 'function') {
        cb({
          id: item.id || '',
          title: item.title || '',
          url: chosenUrl,
          previewUrl: isValidKlipyUrl(item.preview_url) ? item.preview_url : chosenUrl,
          width: w,
          height: h
        });
      }
    });
    return btn;
  }

  function clearSkeletons() {
    if (!gridEl) return;
    gridEl.removeAttribute('aria-busy');
    gridEl.querySelectorAll('.gif-picker-skeleton').forEach(function(el) { el.remove(); });
  }

  function showSkeletons(count) {
    if (!gridEl) return;
    clearSkeletons();
    gridEl.setAttribute('aria-busy', 'true');
    var ratios = [1, 1.35, 0.85, 1.2, 1, 1.5];
    for (var i = 0; i < count; i++) {
      var el = document.createElement('div');
      el.className = 'gif-picker-tile gif-picker-skeleton';
      el.setAttribute('aria-hidden', 'true');
      el.style.aspectRatio = String(ratios[i % ratios.length]);
      el.innerHTML = '<span class="pg-gif"></span>';
      gridEl.appendChild(el);
    }
  }

  function readTrending() {
    if (!trendingMemoryCache) {
      try {
        var saved = JSON.parse(localStorage.getItem(TRENDING_KEY) || 'null');
        if (saved && Array.isArray(saved.items) && saved.items.length) trendingMemoryCache = saved;
      } catch (e) {}
    }
    if (trendingMemoryCache && Math.abs(Date.now() - trendingMemoryCache.ts) < TRENDING_KEEP_MS) return trendingMemoryCache;
    return null;
  }

  function refreshTrending() {
    if (trendingPromise) return trendingPromise;
    trendingPromise = fetch('/api/klipy/trending?page=1', { method: 'GET', headers: { Accept: 'application/json' } })
      .then(function(res) { return res.ok ? res.json() : null; })
      .then(function(data) {
        if (!data || !Array.isArray(data.items)) return null;
        var fresh = { ts: Date.now(), items: data.items, hasNext: Boolean(data.has_next) };
        if (fresh.items.length) {
          trendingMemoryCache = fresh;
          try { localStorage.setItem(TRENDING_KEY, JSON.stringify(fresh)); } catch (e) {}
        }
        return fresh;
      })
      .catch(function() { return null; })
      .finally(function() { trendingPromise = null; });
    return trendingPromise;
  }

  var warmedAt = 0;
  function warmGifs() {
    if (Date.now() - warmedAt < TRENDING_FRESH_MS) return;
    warmedAt = Date.now();
    var link = document.querySelector('link[data-pg-gif-host]');
    if (!link) {
      link = document.createElement('link');
      link.rel = 'preconnect';
      link.href = 'https://static.klipy.com';
      link.setAttribute('data-pg-gif-host', '1');
      document.head.appendChild(link);
    }
    var preload = function(c) {
      if (!c) return;
      c.items.slice(0, 9).forEach(function(it) {
        if (isValidKlipyUrl(it.poster_url)) new Image().src = it.poster_url;
      });
    };
    var cached = readTrending();
    preload(cached);
    if (!cached || Date.now() - cached.ts > TRENDING_FRESH_MS) refreshTrending().then(preload);
  }

  function onGifIntent(e) {
    var el = e.target;
    if (!el || !el.closest) return;
    var host = el.closest('.comment-gif-btn, .dm-gif-btn') || el.closest('form, .dm-composer');
    if (!host) return;
    if (host.matches('.comment-gif-btn, .dm-gif-btn') || host.querySelector('.comment-gif-btn, .dm-gif-btn')) warmGifs();
  }
  document.addEventListener('pointerover', onGifIntent, { passive: true });
  document.addEventListener('focusin', onGifIntent);

  function renderItems(items, append) {
    if (!gridEl) return;
    clearSkeletons();
    if (!append) {
      gridEl.textContent = '';
      seenIds = {};
    }
    var frag = document.createDocumentFragment();
    var added = 0;
    for (var i = 0; i < items.length; i++) {
      var it = items[i];
      if (!it || !isValidKlipyUrl(it.url || it.preview_url)) continue;
      var key = String(it.id || it.url);
      if (seenIds[key]) continue;
      seenIds[key] = true;
      frag.appendChild(createGifTile(it, !append && added < 9));
      added++;
    }
    if (added > 0) {
      gridEl.appendChild(frag);
    }
  }

  function fetchGifPage(query, page, append) {
    var seq = ++requestSeq;
    isLoading = true;
    if (!append) {
      if (gridEl) gridEl.textContent = '';
      if (bodyEl) bodyEl.scrollTop = 0;
      showSkeletons(9);
    } else {
      showSkeletons(3);
    }
    setStatus('');

    var endpoint = query
      ? ('/api/klipy/search?q=' + encodeURIComponent(query) + '&page=' + encodeURIComponent(String(page)))
      : ('/api/klipy/trending?page=' + encodeURIComponent(String(page)));

    fetch(endpoint, { method: 'GET', headers: { Accept: 'application/json' } })
      .then(function(res) {
        if (!res.ok) return null;
        return res.json();
      })
      .then(function(data) {
        if (seq !== requestSeq) return;
        if (!data || !Array.isArray(data.items)) {
          hasNext = false;
          clearSkeletons();
          if (!append) setStatus(gifI18n.loadError);
          else setStatus('');
          return;
        }
        renderItems(data.items, append);
        currentPage = page;
        hasNext = Boolean(data.has_next);
        if (!append && data.items.length === 0) {
          setStatus(gifI18n.emptyResults);
        } else {
          setStatus('');
        }
      })
      .catch(function() {
        if (seq !== requestSeq) return;
        hasNext = false;
        clearSkeletons();
        if (!append) setStatus(gifI18n.loadError);
        else setStatus('');
      })
      .finally(function() {
        if (seq === requestSeq) isLoading = false;
      });
  }

  function loadInitial() {
    currentQuery = '';
    currentPage = 1;
    if (sectionLabel) sectionLabel.style.display = 'block';
    if (bodyEl) bodyEl.scrollTop = 0;
    var seq = ++requestSeq;
    isLoading = false;
    var cached = readTrending();
    if (cached) {
      setStatus('');
      renderItems(cached.items, false);
      hasNext = Boolean(cached.hasNext);
      if (Date.now() - cached.ts > TRENDING_FRESH_MS) refreshTrending();
      return;
    }
    isLoading = true;
    hasNext = false;
    setStatus('');
    if (gridEl) gridEl.textContent = '';
    showSkeletons(9);
    refreshTrending().then(function(fresh) {
      if (seq !== requestSeq) return;
      isLoading = false;
      clearSkeletons();
      if (!fresh) {
        setStatus(gifI18n.loadError);
        return;
      }
      renderItems(fresh.items, false);
      hasNext = fresh.hasNext;
      setStatus(fresh.items.length ? '' : gifI18n.emptyResults);
    });
  }

  function closeGifPicker(fromPop, fromSwipe) {
    if (!sheet) return;
    if (searchTimer) {
      clearTimeout(searchTimer);
      searchTimer = null;
    }
    requestSeq++;
    isLoading = false;
    activeOnSelect = null;
    isDragging = false;
    dragCurrentY = 0;
    if (closeTimer) {
      clearTimeout(closeTimer);
      closeTimer = null;
    }
    if (dragResetTimer) {
      clearTimeout(dragResetTimer);
      dragResetTimer = null;
    }
    sheet.style.transition = '';
    sheet.style.opacity = '';
    sheet.style.backgroundColor = '';
    if (fromPop) {
      sheet.classList.add('pg-no-transition');
      sheet.classList.remove('visible');
      sheet.style.display = 'none';
      if (panel) {
        panel.style.transition = '';
        panel.style.transform = '';
      }
      void sheet.offsetWidth;
      sheet.classList.remove('pg-no-transition');
    } else {
      if (fromSwipe !== true && panel) {
        panel.style.transition = '';
        panel.style.transform = '';
      }
      sheet.classList.remove('visible');
      closeTimer = setTimeout(function() {
        if (sheet && !sheet.classList.contains('visible')) {
          sheet.style.display = 'none';
          sheet.style.transition = '';
          sheet.style.opacity = '';
          sheet.style.backgroundColor = '';
          if (panel) {
            panel.style.transition = '';
            panel.style.transform = '';
          }
        }
        closeTimer = null;
      }, 320);
    }
    if (!hasOtherOpenModal()) {
      document.body.style.overflow = '';
    }
    if (!fromPop && window.__pgPopOverlay) {
      window.__pgPopOverlay('gif-picker');
    }
  }

  window.closeGifPicker = function() {
    closeGifPicker(false, false);
  };

  window.openGifPicker = function(opts) {
    if (!sheet || !panel) return;
    activeOnSelect = opts && typeof opts.onSelect === 'function' ? opts.onSelect : null;
    isDragging = false;
    dragCurrentY = 0;
    if (closeTimer) {
      clearTimeout(closeTimer);
      closeTimer = null;
    }
    if (dragResetTimer) {
      clearTimeout(dragResetTimer);
      dragResetTimer = null;
    }
    if (searchInput) searchInput.value = '';
    if (clearBtn) clearBtn.style.display = 'none';
    sheet.style.transition = '';
    sheet.style.opacity = '';
    sheet.style.backgroundColor = '';
    panel.style.transition = '';
    panel.style.transform = '';
    sheet.style.display = 'flex';
    document.body.style.overflow = 'hidden';
    void sheet.offsetWidth;
    sheet.classList.add('visible');
    if (window.__pgPushOverlay) {
      window.__pgPushOverlay('gif-picker', function(fromPop) {
        closeGifPicker(fromPop, false);
      });
    }
    loadInitial();
  };

  if (closeBtn) {
    closeBtn.addEventListener('click', function() { closeGifPicker(false); });
  }
  if (sheet) {
    sheet.addEventListener('click', function(e) {
      if (e.target === sheet) closeGifPicker(false);
    });
  }
  document.addEventListener('keydown', function(e) {
    if (e.key === 'Escape' && sheet && sheet.classList.contains('visible')) {
      closeGifPicker(false);
    }
  });

  if (searchInput) {
    searchInput.addEventListener('input', function() {
      var val = String(searchInput.value || '').trim();
      if (clearBtn) clearBtn.style.display = val ? 'inline-flex' : 'none';
      if (searchTimer) clearTimeout(searchTimer);
      searchTimer = setTimeout(function() {
        currentQuery = val;
        currentPage = 1;
        if (sectionLabel) sectionLabel.style.display = val ? 'none' : 'block';
        if (!val) loadInitial();
        else fetchGifPage(val, 1, false);
      }, 280);
    });
  }

  if (clearBtn) {
    clearBtn.addEventListener('click', function() {
      if (searchInput) {
        searchInput.value = '';
        searchInput.focus();
      }
      clearBtn.style.display = 'none';
      if (searchTimer) clearTimeout(searchTimer);
      loadInitial();
    });
  }

  if (bodyEl) {
    bodyEl.addEventListener('scroll', function() {
      if (isLoading || !hasNext) return;
      var rem = bodyEl.scrollHeight - (bodyEl.scrollTop + bodyEl.clientHeight);
      if (rem < 260) {
        fetchGifPage(currentQuery, currentPage + 1, true);
      }
    }, { passive: true });
  }

  function canDragSheet() {
    if (!panel || !sheet || !sheet.classList.contains('visible')) return false;
    if (!grabber) return false;
    return window.getComputedStyle(grabber).display !== 'none';
  }

  function onDragStart(clientY) {
    if (!canDragSheet()) return;
    if (dragResetTimer) {
      clearTimeout(dragResetTimer);
      dragResetTimer = null;
    }
    isDragging = true;
    dragStartY = clientY - dragCurrentY;
    dragLastY = clientY;
    dragLastTime = performance.now();
    dragVelocityY = 0;
    panel.style.transition = 'none';
    sheet.style.transition = 'none';
  }

  function onDragMove(clientY) {
    if (!isDragging || !panel) return;
    var dy = clientY - dragStartY;
    if (dy < 0) dy = window.pgRubber(dy);
    var now = performance.now();
    var dt = now - dragLastTime;
    if (dt > 0) {
      dragVelocityY = (clientY - dragLastY) / dt;
    }
    dragLastY = clientY;
    dragLastTime = now;
    dragCurrentY = dy;
    panel.style.transform = 'translate3d(0, ' + dy + 'px, 0)';
    var panelHeight = panel.offsetHeight || 400;
    var progress = Math.min(1, dy / panelHeight);
    window.pgSheetDim(sheet, progress);
  }

  function onDragEnd() {
    if (!isDragging || !panel) return;
    isDragging = false;
    var panelHeight = panel.offsetHeight || 400;
    var closeThreshold = Math.min(panelHeight * 0.28, 140);
    sheet.style.transition = '';
    if (dragCurrentY > closeThreshold || (dragCurrentY > 40 && dragVelocityY > 0.55)) {
      panel.style.transition = window.pgSheetOut(panelHeight - dragCurrentY, dragVelocityY);
      void panel.offsetHeight;
      panel.style.transform = 'translate3d(0, 100%, 0)';
      closeGifPicker(false, true);
    } else {
      sheet.style.opacity = '';
      sheet.style.backgroundColor = '';
      panel.style.transition = window.pgSheetBack;
      void panel.offsetHeight;
      panel.style.transform = 'translate3d(0, 0, 0)';
      dragCurrentY = 0;
      if (dragResetTimer) clearTimeout(dragResetTimer);
      dragResetTimer = setTimeout(function() {
        if (panel && !isDragging) {
          panel.style.transition = '';
          panel.style.transform = '';
        }
        dragResetTimer = null;
      }, 310);
    }
  }

  if (header) {
    header.addEventListener('touchstart', function(e) {
      if (!e.touches || e.touches.length !== 1) return;
      if (e.target && e.target.closest && e.target.closest('.comments-sheet-close-btn')) return;
      onDragStart(e.touches[0].clientY);
    }, { passive: true });
    header.addEventListener('touchmove', function(e) {
      if (!isDragging || !e.touches || e.touches.length !== 1) return;
      if (e.cancelable) e.preventDefault();
      onDragMove(e.touches[0].clientY);
    }, { passive: false });
    header.addEventListener('touchend', onDragEnd);
    header.addEventListener('touchcancel', onDragEnd);

    header.addEventListener('mousedown', function(e) {
      if (e.button !== 0) return;
      if (e.target && e.target.closest && e.target.closest('.comments-sheet-close-btn')) return;
      if (!canDragSheet()) return;
      e.preventDefault();
      onDragStart(e.clientY);
    });
    window.addEventListener('mousemove', function(e) {
      if (!isDragging) return;
      onDragMove(e.clientY);
    });
    window.addEventListener('mouseup', onDragEnd);
  }
})();`;
}
