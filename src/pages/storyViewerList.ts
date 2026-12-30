import { Translations } from '../languages/types';
import { ru } from '../languages/ru';
import { getClientDateFormat, getCompactCountUnits } from '../languages';
import { escapeHtml, safeJsonForScript, renderVerifiedBadge } from './layout';

export const EYE_ICON = `<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M1 12s4-7 11-7 11 7 11 7-4 7-11 7-11-7-11-7z"/><circle cx="12" cy="12" r="3"/></svg>`;

const VIEWER_LIKED_HEART_ICON = `<svg viewBox="0 0 24 24" width="16" height="16" fill="#FF2E63" stroke="#FF2E63" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"/></svg>`;

export function renderStoryViewerListHtml(t: Translations = ru): string {
  return `
<div class="comments-sheet-backdrop story-viewers-sheet-backdrop" id="storyViewerListSheet" style="display:none;" aria-hidden="true">
  <div class="comments-sheet-panel story-viewers-sheet-panel" id="storyViewerListPanel" role="dialog" aria-modal="true" aria-labelledby="storyViewerListTitle">
    <div class="comments-sheet-header" id="storyViewerListHeader">
      <div class="comments-sheet-grabber"></div>
      <div class="comments-sheet-title story-viewers-sheet-title" id="storyViewerListTitle">
        <span class="story-viewers-title-eye">${EYE_ICON}</span>
        <span>${escapeHtml(t.stories.viewersTitle)} (<span id="storyViewerListCount">0</span>)</span>
      </div>
      <button type="button" class="comments-sheet-close-btn" id="storyViewerListCloseBtn" aria-label="${escapeHtml(t.common.close)}">
        <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
          <line x1="18" y1="6" x2="6" y2="18"></line>
          <line x1="6" y1="6" x2="18" y2="18"></line>
        </svg>
      </button>
    </div>
    <div class="comments-sheet-body story-viewers-sheet-body" id="storyViewerListBody"></div>
  </div>
</div>`;
}

export function renderStoryViewerListScript(t: Translations = ru): string {
  const cfg = safeJsonForScript({
    langCode: t.code,
    compactUnits: getCompactCountUnits(t.code),
    dateFmt: getClientDateFormat(t.code),
    justNow: t.common.justNow,
    minShort: t.common.minutesShort,
    hoursShort: t.common.hoursShort,
    daysShort: t.common.daysShort,
    noViewersYet: t.stories.noViewersYet,
    eyeIcon: EYE_ICON,
    heartIcon: VIEWER_LIKED_HEART_ICON,
    verifiedSvg: renderVerifiedBadge(13),
  });

  return `
(function() {
  var cfg = ${cfg};
  var sheet = document.getElementById('storyViewerListSheet');
  var panel = document.getElementById('storyViewerListPanel');
  var header = document.getElementById('storyViewerListHeader');
  var bodyEl = document.getElementById('storyViewerListBody');
  var countEl = document.getElementById('storyViewerListCount');
  var closeBtn = document.getElementById('storyViewerListCloseBtn');

  var activeOnClose = null;
  var isDragging = false;
  var dragStartY = 0;
  var currentY = 0;
  var lastY = 0;
  var lastTime = 0;
  var velocityY = 0;
  var resetTimer = null;

  function formatRelTime(ts) {
    var num = Number(ts || 0);
    if (!Number.isFinite(num) || num <= 0) return '';
    var diff = Math.max(0, Math.floor((Date.now() - num) / 1000));
    if (diff < 60) return cfg.justNow;
    if (diff < 3600) return Math.floor(diff / 60) + ' ' + cfg.minShort;
    if (diff < 86400) return Math.floor(diff / 3600) + ' ' + cfg.hoursShort;
    return Math.floor(diff / 86400) + ' ' + cfg.daysShort;
  }

  function safeAvatarKey(raw) {
    if (!raw || typeof raw !== 'string') return '';
    var s = raw.trim();
    if (!s || s.length > 200 || s.indexOf('avatars/') !== 0) return '';
    if (s.indexOf('..') !== -1 || s.indexOf('\\\\') !== -1 || s.indexOf('?') !== -1 || s.indexOf('#') !== -1) return '';
    return s;
  }

  function renderViewers(list) {
    if (!bodyEl) return;
    bodyEl.textContent = '';
    var items = Array.isArray(list) ? list : [];
    if (countEl) countEl.textContent = String(items.length);
    if (!items.length) {
      var empty = document.createElement('div');
      empty.className = 'story-viewers-empty';
      var ic = document.createElement('div');
      ic.className = 'story-viewers-empty-icon';
      ic.innerHTML = cfg.eyeIcon;
      var tx = document.createElement('div');
      tx.className = 'story-viewers-empty-text';
      tx.textContent = cfg.noViewersYet;
      empty.appendChild(ic);
      empty.appendChild(tx);
      bodyEl.appendChild(empty);
      return;
    }

    var sorted = items.slice().sort(function(a, b) {
      if (Boolean(a && a.liked) !== Boolean(b && b.liked)) return a && a.liked ? -1 : 1;
      return Number(b && b.viewedAt || 0) - Number(a && a.viewedAt || 0);
    });

    for (var i = 0; i < sorted.length; i++) {
      var v = sorted[i];
      if (!v || !v.username) continue;
      var uname = String(v.username).trim();
      var dname = String(v.displayName || '').trim();
      var avKey = safeAvatarKey(v.avatarKey);
      var row = document.createElement('a');
      row.className = 'story-viewer-list-row';
      row.href = '/u/' + encodeURIComponent(uname);

      var av = document.createElement('span');
      av.className = 'story-viewer-list-avatar';
      if (v.userId) av.setAttribute('data-story-user-id', String(v.userId));
      av.setAttribute('data-story-username', uname);
      if (avKey) {
        var avImg = document.createElement('img');
        avImg.src = '/media/' + encodeURIComponent(avKey);
        avImg.alt = uname;
        avImg.loading = 'lazy';
        av.appendChild(avImg);
      } else {
        var sp = document.createElement('span');
        sp.textContent = (dname || uname).charAt(0).toUpperCase();
        av.appendChild(sp);
      }

      var meta = document.createElement('span');
      meta.className = 'story-viewer-list-meta';

      var topLine = document.createElement('span');
      topLine.className = 'story-viewer-list-username';
      var uTxt = document.createElement('span');
      uTxt.textContent = uname;
      topLine.appendChild(uTxt);
      if (v.isVerified) {
        var vb = document.createElement('span');
        vb.className = 'story-viewer-list-verified';
        vb.innerHTML = cfg.verifiedSvg;
        topLine.appendChild(vb);
      }
      meta.appendChild(topLine);

      var subParts = [];
      if (dname && dname !== uname) subParts.push(dname);
      var rel = formatRelTime(v.viewedAt);
      if (rel) subParts.push(rel);
      if (subParts.length) {
        var subLine = document.createElement('span');
        subLine.className = 'story-viewer-list-sub';
        subLine.textContent = subParts.join(' • ');
        meta.appendChild(subLine);
      }

      row.appendChild(av);
      row.appendChild(meta);

      if (v.liked) {
        var likedBadge = document.createElement('span');
        likedBadge.className = 'story-viewer-list-liked';
        likedBadge.innerHTML = cfg.heartIcon;
        row.appendChild(likedBadge);
      }

      row.addEventListener('click', function() {
        window.closeStoryViewerList(true);
        if (window.closeStoryViewer) window.closeStoryViewer();
      });

      bodyEl.appendChild(row);
    }
    if (window.pgStories && window.pgStories.syncRings) window.pgStories.syncRings(bodyEl);
  }

  window.closeStoryViewerList = function(fromPop, fromSwipe) {
    if (!sheet) return;
    isDragging = false;
    currentY = 0;
    if (resetTimer) {
      clearTimeout(resetTimer);
      resetTimer = null;
    }
    var wasVisible = sheet.classList.contains('visible');
    if (fromPop) {
      sheet.classList.add('pg-no-transition');
      sheet.classList.remove('visible');
      sheet.style.display = 'none';
      sheet.style.transition = '';
      sheet.style.opacity = '';
      sheet.style.backgroundColor = '';
      if (panel) {
        panel.style.transition = '';
        panel.style.transform = '';
      }
      void sheet.offsetWidth;
      sheet.classList.remove('pg-no-transition');
    } else {
      sheet.style.transition = '';
      sheet.style.opacity = '';
      sheet.style.backgroundColor = '';
      if (fromSwipe !== true && panel) {
        panel.style.transition = '';
        panel.style.transform = '';
      }
      sheet.classList.remove('visible');
      if (wasVisible && window.__pgPopOverlay) {
        window.__pgPopOverlay('story-viewers');
      }
      resetTimer = setTimeout(function() {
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
        resetTimer = null;
      }, 320);
    }
    sheet.setAttribute('aria-hidden', 'true');
    if (!document.querySelector('.modal-backdrop.visible, .pics-modal.visible, .comments-sheet-backdrop.visible, .story-viewer-backdrop.visible')) {
      document.body.style.overflow = '';
    }
    var cb = activeOnClose;
    activeOnClose = null;
    if (typeof cb === 'function') {
      try { cb(); } catch (ce) {}
    }
  };

  window.updateStoryViewerList = function(viewers) {
    if (!sheet || !sheet.classList.contains('visible')) return;
    renderViewers(viewers || []);
  };

  window.openStoryViewerList = function(opts) {
    if (!sheet || !panel) return;
    opts = opts || {};
    if (resetTimer) {
      clearTimeout(resetTimer);
      resetTimer = null;
    }
    isDragging = false;
    currentY = 0;
    activeOnClose = typeof opts.onClose === 'function' ? opts.onClose : null;
    renderViewers(opts.viewers || []);
    sheet.style.display = 'flex';
    sheet.style.transition = '';
    sheet.style.opacity = '';
    sheet.style.backgroundColor = '';
    panel.style.transition = '';
    panel.style.transform = '';
    void sheet.offsetWidth;
    sheet.classList.add('visible');
    sheet.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden';
    if (window.__pgPushOverlay) {
      window.__pgPushOverlay('story-viewers', function(fromPop) {
        window.closeStoryViewerList(fromPop);
      });
    }
  };

  function canDrag() {
    return Boolean(sheet && panel && sheet.classList.contains('visible'));
  }

  function startDrag(clientY) {
    if (!canDrag()) return;
    if (resetTimer) {
      clearTimeout(resetTimer);
      resetTimer = null;
    }
    isDragging = true;
    dragStartY = clientY - currentY;
    lastY = clientY;
    lastTime = performance.now();
    velocityY = 0;
    panel.style.transition = 'none';
    sheet.style.transition = 'none';
  }

  function moveDrag(clientY) {
    if (!isDragging || !panel) return;
    var dy = clientY - dragStartY;
    if (dy < 0) dy = window.pgRubber(dy);
    var now = performance.now();
    var dt = now - lastTime;
    if (dt > 0) velocityY = (clientY - lastY) / dt;
    lastY = clientY;
    lastTime = now;
    currentY = dy;
    panel.style.transform = 'translate3d(0, ' + dy + 'px, 0)';
    var ph = panel.offsetHeight || 400;
    var prog = Math.min(1, dy / ph);
    window.pgSheetDim(sheet, prog);
  }

  function endDrag() {
    if (!isDragging || !panel) return;
    isDragging = false;
    var ph = panel.offsetHeight || 400;
    var threshold = Math.min(ph * 0.28, 140);
    sheet.style.transition = '';
    if (currentY > threshold || (currentY > 40 && velocityY > 0.55)) {
      panel.style.transition = window.pgSheetOut(ph - currentY, velocityY);
      void panel.offsetHeight;
      panel.style.transform = 'translate3d(0, 100%, 0)';
      window.closeStoryViewerList(false, true);
    } else {
      sheet.style.opacity = '';
      sheet.style.backgroundColor = '';
      panel.style.transition = window.pgSheetBack;
      void panel.offsetHeight;
      panel.style.transform = 'translate3d(0, 0, 0)';
      currentY = 0;
      resetTimer = setTimeout(function() {
        if (panel && !isDragging) {
          panel.style.transition = '';
          panel.style.transform = '';
        }
        resetTimer = null;
      }, 310);
    }
  }

  if (header) {
    header.addEventListener('touchstart', function(e) {
      if (!e.touches || e.touches.length !== 1) return;
      if (e.target && e.target.closest && e.target.closest('.comments-sheet-close-btn')) return;
      startDrag(e.touches[0].clientY);
    }, { passive: true });
    header.addEventListener('touchmove', function(e) {
      if (!isDragging || !e.touches || e.touches.length !== 1) return;
      if (e.cancelable) e.preventDefault();
      moveDrag(e.touches[0].clientY);
    }, { passive: false });
    header.addEventListener('touchend', endDrag);
    header.addEventListener('touchcancel', endDrag);

    header.addEventListener('mousedown', function(e) {
      if (e.button !== 0) return;
      if (e.target && e.target.closest && e.target.closest('.comments-sheet-close-btn')) return;
      if (!canDrag()) return;
      e.preventDefault();
      startDrag(e.clientY);
    });
    window.addEventListener('mousemove', function(e) {
      if (!isDragging) return;
      moveDrag(e.clientY);
    });
    window.addEventListener('mouseup', endDrag);
  }

  if (closeBtn) {
    closeBtn.addEventListener('click', function(e) {
      e.stopPropagation();
      window.closeStoryViewerList(false);
    });
  }
  if (sheet) {
    sheet.addEventListener('click', function(e) {
      if (e.target === sheet) window.closeStoryViewerList(false);
    });
  }
  document.addEventListener('keydown', function(e) {
    if (e.key === 'Escape' && sheet && sheet.classList.contains('visible')) {
      window.closeStoryViewerList(false);
    }
  });
})();
`;
}
