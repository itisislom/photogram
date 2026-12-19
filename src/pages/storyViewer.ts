import { escapeHtml, safeJsonForScript, renderVerifiedBadge, MORE_DOTS_ICON, POST_MUSIC_MINI_ICON, POST_SOUND_ON_ICON, POST_SOUND_OFF_ICON } from './layout';
import { CLOSE_ICON } from './nav';
import { SHARE_ICON } from './share';
import { EYE_ICON } from './storyViewerList';
import { Translations } from '../languages/types';
import { ru } from '../languages/ru';

const STORY_HEART_ICON = `<svg class="story-heart-svg" viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"/></svg>`;

export function renderStoryViewerHtml(t: Translations = ru): string {
  return `
  <div class="story-viewer-backdrop" id="storyViewerModal" role="dialog" aria-modal="true" aria-hidden="true">
    <div class="story-viewer-card" id="storyViewerCard">
      <div class="story-viewer-media-wrap" id="storyViewerMediaWrap">
        <img id="storyViewerImg" class="story-viewer-img" src="" alt="" draggable="false">
      </div>

      <div class="story-viewer-top">
        <div class="story-progress-bar" id="storyProgressBar"></div>
        <div class="story-viewer-header">
          <div class="story-viewer-author-wrap">
            <a href="/profile" class="story-viewer-author-avatar-link" id="storyViewerAvatarLink">
              <div class="story-viewer-avatar" id="storyViewerAvatar"></div>
            </a>
            <div class="story-viewer-author-col">
              <a href="/profile" class="story-viewer-author" id="storyViewerAuthorLink">
                <span class="story-viewer-username" id="storyViewerUsername"></span>
                <span class="story-viewer-verified" id="storyViewerVerified" style="display:none;">${renderVerifiedBadge(14)}</span>
              </a>
              <a href="/explore" class="story-viewer-music-link" id="storyViewerMusicLink" style="display:none;">
                ${POST_MUSIC_MINI_ICON}
                <span class="story-viewer-music-text" id="storyViewerMusicText"></span>
              </a>
            </div>
          </div>
          <div class="story-viewer-header-actions">
            <button type="button" class="story-viewer-icon-btn" id="storyViewerMuteBtn" style="display:none;" aria-label="${escapeHtml(t.post.muteMusic)}" title="${escapeHtml(t.post.muteMusic)}">${POST_SOUND_ON_ICON}</button>
            <div class="story-viewer-more-wrap">
              <button type="button" class="story-viewer-icon-btn" id="storyViewerMoreBtn" aria-label="${escapeHtml(t.stories.moreAria)}" title="${escapeHtml(t.stories.moreAria)}">${MORE_DOTS_ICON}</button>
              <div class="story-viewer-menu" id="storyViewerMenu" role="menu" aria-hidden="true">
                <button type="button" class="story-viewer-menu-item is-danger" id="storyViewerDeleteBtn" role="menuitem">${escapeHtml(t.stories.deleteStory)}</button>
              </div>
            </div>
            <button type="button" class="story-viewer-icon-btn" id="storyViewerCloseBtn" aria-label="${escapeHtml(t.common.close)}">${CLOSE_ICON}</button>
          </div>
        </div>
      </div>

      <div class="story-viewer-tap-zones" id="storyViewerTapZones">
        <div class="story-tap-zone story-tap-prev" id="storyTapPrev"></div>
        <div class="story-tap-zone story-tap-next" id="storyTapNext"></div>
      </div>

      <div class="story-viewer-bottom">
        <button type="button" class="story-views-btn" id="storyViewerViewsBtn" style="display:none;" aria-label="${escapeHtml(t.stories.viewersAria)}" title="${escapeHtml(t.stories.viewersTitle)}">
          ${EYE_ICON}
          <span class="story-views-count" id="storyViewerViewsCount">0</span>
        </button>
        <div class="story-reply-pill" id="storyReplyPill">
          <input type="text" class="story-reply-input" id="storyReplyInput" maxlength="400" autocomplete="off" placeholder="${escapeHtml(t.stories.sendMessagePlaceholder)}" aria-label="${escapeHtml(t.stories.sendMessagePlaceholder)}">
        </div>
        <button type="button" class="story-bottom-icon-btn story-like-btn" id="storyViewerLikeBtn" aria-label="${escapeHtml(t.stories.likeAria)}" aria-pressed="false">${STORY_HEART_ICON}</button>
        <button type="button" class="story-bottom-icon-btn story-share-btn" id="storyViewerShareBtn" aria-label="${escapeHtml(t.stories.shareAria)}">${SHARE_ICON}</button>
      </div>
    </div>
  </div>`;
}

export function renderStoryViewerScript(t: Translations = ru): string {
  const cfg = safeJsonForScript({
    deleteStoryConfirm: t.stories.deleteStoryConfirm,
    deleteBtn: t.common.delete,
    cancelBtn: t.common.cancel,
    storyTitle: t.stories.publishTitle,
    muteMusic: t.post.muteMusic,
    unmuteMusic: t.post.unmuteMusic,
    soundOnIcon: POST_SOUND_ON_ICON,
    soundOffIcon: POST_SOUND_OFF_ICON,
  });

  return `
(function() {
  var cfg = ${cfg};
  var modal = document.getElementById('storyViewerModal');
  var card = document.getElementById('storyViewerCard');
  var imgEl = document.getElementById('storyViewerImg');
  var progressBar = document.getElementById('storyProgressBar');
  var avatarLink = document.getElementById('storyViewerAvatarLink');
  var authorLink = document.getElementById('storyViewerAuthorLink');
  var avatarEl = document.getElementById('storyViewerAvatar');
  var usernameEl = document.getElementById('storyViewerUsername');
  var verifiedEl = document.getElementById('storyViewerVerified');
  var musicLink = document.getElementById('storyViewerMusicLink');
  var musicText = document.getElementById('storyViewerMusicText');
  var muteBtn = document.getElementById('storyViewerMuteBtn');
  var moreBtn = document.getElementById('storyViewerMoreBtn');
  var menuEl = document.getElementById('storyViewerMenu');
  var deleteBtn = document.getElementById('storyViewerDeleteBtn');
  var closeBtn = document.getElementById('storyViewerCloseBtn');
  var tapZones = document.getElementById('storyViewerTapZones');
  var viewsBtn = document.getElementById('storyViewerViewsBtn');
  var viewsCountEl = document.getElementById('storyViewerViewsCount');
  var replyPill = document.getElementById('storyReplyPill');
  var replyInput = document.getElementById('storyReplyInput');
  var likeBtn = document.getElementById('storyViewerLikeBtn');
  var shareBtn = document.getElementById('storyViewerShareBtn');

  var stories = [];
  var activeIdx = 0;
  var optsRef = {};
  var STORY_DURATION = 15000;
  var STORY_TTL_MS = 24 * 60 * 60 * 1000;
  var rafId = 0;
  var startedAt = 0;
  var elapsedMs = 0;
  var paused = false;
  var isOpen = false;
  var storyUserMuted = false;
  var holdTimer = null;
  var holdActive = false;
  var suppressNextTap = false;
  var replyFocused = false;
  var replyBlurredAt = 0;
  var touchStartY = 0;
  var touchStartX = 0;
  var swipingDown = false;
  var swipeDy = 0;

  var storyCache = { byUserId: {}, byUsername: {} };
  var hydrateTimer = null;

  function isStoryActive(it, now) {
    if (!it || (!it.dataUrl && !it.imageUrl)) return false;
    var created = Number(it.createdAt || 0);
    if (!Number.isFinite(created) || created <= 0) return false;
    var exp = Number(it.expiresAt || (created + STORY_TTL_MS));
    return now < exp && (now - created) < STORY_TTL_MS;
  }

  function getSeenStorageKey() {
    var uid = Number(window.__pgStoriesCurrentUserId || window.__pgE2eeUserId || 0);
    return 'pg_story_seen_v1:' + String(uid);
  }

  function loadSeenMap() {
    try {
      var raw = localStorage.getItem(getSeenStorageKey());
      if (!raw) return {};
      var parsed = JSON.parse(raw);
      if (!parsed || typeof parsed !== 'object') return {};
      var now = Date.now();
      var cleaned = {};
      var changed = false;
      Object.keys(parsed).forEach(function(k) {
        var ts = Number(parsed[k] || 0);
        if (Number.isFinite(ts) && ts > 0 && (now - ts) < 48 * 3600 * 1000) {
          cleaned[k] = ts;
        } else {
          changed = true;
        }
      });
      if (changed) {
        try { localStorage.setItem(getSeenStorageKey(), JSON.stringify(cleaned)); } catch (se) {}
      }
      return cleaned;
    } catch (e) {
      return {};
    }
  }

  function markStorySeen(storyId) {
    var sid = String(storyId || '').trim();
    if (!sid) return;
    var map = loadSeenMap();
    if (!map[sid]) {
      map[sid] = Date.now();
      try { localStorage.setItem(getSeenStorageKey(), JSON.stringify(map)); } catch (e) {}
    }
    applyRingsToRoot(document);
    try { window.dispatchEvent(new CustomEvent('pg:story-seen-updated', { detail: { storyId: sid } })); } catch (evErr) {}
  }

  function areAllStoriesSeen(list) {
    if (!Array.isArray(list) || !list.length) return false;
    var map = loadSeenMap();
    for (var i = 0; i < list.length; i++) {
      var sid = list[i] && list[i].id ? String(list[i].id) : '';
      if (!sid || !map[sid]) return false;
    }
    return true;
  }

  function findFirstUnseenIndex(list) {
    if (!Array.isArray(list) || !list.length) return 0;
    var map = loadSeenMap();
    for (var i = 0; i < list.length; i++) {
      var sid = list[i] && list[i].id ? String(list[i].id) : '';
      if (sid && !map[sid]) return i;
    }
    return 0;
  }

  function isOwnStoryItem(item) {
    if (!item) return false;
    var curUid = Number(window.__pgStoriesCurrentUserId || window.__pgE2eeUserId || 0);
    return curUid > 0 ? (Number(item.authorId || 0) === curUid) : Boolean(item.id && String(item.id).indexOf('local_') === 0);
  }

  function openStoriesDb() {
    return new Promise(function(resolve, reject) {
      if (typeof indexedDB === 'undefined') return reject(new Error('no_idb'));
      var req = indexedDB.open('pg_stories_front', 1);
      req.onupgradeneeded = function() {
        var db = req.result;
        if (!db.objectStoreNames.contains('draft')) db.createObjectStore('draft');
        if (!db.objectStoreNames.contains('thumb')) db.createObjectStore('thumb');
        if (!db.objectStoreNames.contains('published')) db.createObjectStore('published');
      };
      req.onsuccess = function() { resolve(req.result); };
      req.onerror = function() { reject(req.error || new Error('idb_err')); };
    });
  }

  async function loadAllActiveStoriesMap() {
    var byUserId = {};
    var byUsername = {};
    try {
      var db = await openStoriesDb();
      var entries = await new Promise(function(resolve) {
        var out = [];
        var tx = db.transaction('published', 'readonly');
        var store = tx.objectStore('published');
        var curReq = store.openCursor();
        curReq.onsuccess = function(ev) {
          var cursor = ev.target && ev.target.result;
          if (cursor) {
            out.push({ key: String(cursor.key || ''), val: cursor.value });
            cursor.continue();
          } else {
            try { db.close(); } catch (e) {}
            resolve(out);
          }
        };
        curReq.onerror = function() {
          try { db.close(); } catch (e) {}
          resolve(out);
        };
      });
      var now = Date.now();
      var prunedWrites = [];
      for (var i = 0; i < entries.length; i++) {
        var rec = entries[i];
        var rawList = Array.isArray(rec.val) ? rec.val : [];
        var fresh = rawList.filter(function(it) {
          return isStoryActive(it, now);
        });
        if (fresh.length !== rawList.length) {
          prunedWrites.push({ key: rec.key, list: fresh });
        }
        if (!fresh.length) continue;
        var uid = String(fresh[0].authorId || rec.key.replace(/^u_/, '') || '');
        if (uid) byUserId[uid] = fresh;
        var uname = String(fresh[0].authorUsername || '').trim().toLowerCase();
        if (uname) byUsername[uname] = fresh;
      }
      if (prunedWrites.length > 0) {
        try {
          var dbW = await openStoriesDb();
          await new Promise(function(resolve) {
            var txW = dbW.transaction('published', 'readwrite');
            var stW = txW.objectStore('published');
            for (var pi = 0; pi < prunedWrites.length; pi++) {
              if (prunedWrites[pi].list.length > 0) stW.put(prunedWrites[pi].list, prunedWrites[pi].key);
              else stW.delete(prunedWrites[pi].key);
            }
            txW.oncomplete = function() { try { dbW.close(); } catch (e) {} resolve(); };
            txW.onerror = function() { try { dbW.close(); } catch (e) {} resolve(); };
          });
        } catch (pe) {}
      }
    } catch (e) {}
    storyCache = { byUserId: byUserId, byUsername: byUsername };
    return storyCache;
  }

  async function saveStoriesForUser(userId, list) {
    try {
      var db = await openStoriesDb();
      var key = 'u_' + String(userId || 0);
      await new Promise(function(resolve) {
        var tx = db.transaction('published', 'readwrite');
        tx.objectStore('published').put(list, key);
        tx.oncomplete = function() { try { db.close(); } catch (e) {} resolve(); };
        tx.onerror = function() { try { db.close(); } catch (e) {} resolve(); };
      });
    } catch (e) {}
    await loadAllActiveStoriesMap();
  }

  function extractUsernameFromHref(href) {
    if (!href) return '';
    try {
      var u = new URL(href, window.location.origin);
      if (u.origin !== window.location.origin) return '';
      if (u.pathname.indexOf('/u/') !== 0) return '';
      var seg = u.pathname.slice(3).split('/')[0] || '';
      return decodeURIComponent(seg).trim().toLowerCase();
    } catch (e) {
      return '';
    }
  }

  function applyRingsToRoot(rootEl) {
    var scope = rootEl || document;
    var candidates = [];
    var seen = typeof Set !== 'undefined' ? new Set() : null;
    function addCand(el) {
      if (!el || el.id === 'ownStoryAvatarBtn') return;
      if (el.closest && el.closest('#storyViewerModal, .editprofile-avatar-wrap')) return;
      if (seen) {
        if (seen.has(el)) return;
        seen.add(el);
      }
      candidates.push(el);
    }
    scope.querySelectorAll('[data-story-user-id], [data-story-username]').forEach(addCand);
    scope.querySelectorAll('.feed-card-avatar, .feed-rec-avatar, .pics-author-avatar, .search-user-avatar, .post-view-header-avatar, .comment-avatar, .notif-avatar, .sublist-user-avatar').forEach(addCand);

    for (var i = 0; i < candidates.length; i++) {
      var el = candidates[i];
      var uid = String(el.getAttribute('data-story-user-id') || '').trim();
      var uname = String(el.getAttribute('data-story-username') || '').trim().toLowerCase();
      if (!uname) {
        var linkEl = (el.tagName === 'A' ? el : (el.closest ? el.closest('a[href]') : null));
        if (linkEl) uname = extractUsernameFromHref(linkEl.getAttribute('href') || linkEl.href);
      }
      var list = (uid && storyCache.byUserId[uid]) || (uname && storyCache.byUsername[uname]) || null;
      if (list && list.length > 0) {
        var resolvedUid = String(list[0].authorId || uid || '');
        el.classList.add('pg-story-avatar-ring');
        el.classList.toggle('is-seen', areAllStoriesSeen(list));
        el.setAttribute('data-pg-story-active', '1');
        if (resolvedUid) el.setAttribute('data-pg-story-uid', resolvedUid);
        if (uname || list[0].authorUsername) {
          el.setAttribute('data-pg-story-uname', String(list[0].authorUsername || uname).toLowerCase());
        }
      } else {
        el.classList.remove('pg-story-avatar-ring');
        el.classList.remove('is-seen');
        el.removeAttribute('data-pg-story-active');
        el.removeAttribute('data-pg-story-uid');
        el.removeAttribute('data-pg-story-uname');
      }
    }
  }

  async function hydrateAllRings(rootEl) {
    await loadAllActiveStoriesMap();
    applyRingsToRoot(rootEl || document);
  }

  function scheduleHydrateRings() {
    if (hydrateTimer) clearTimeout(hydrateTimer);
    hydrateTimer = setTimeout(function() {
      hydrateTimer = null;
      applyRingsToRoot(document);
    }, 80);
  }

  function syncBodyLock() {
    if (document.querySelector('.modal-backdrop.visible, .comments-sheet-backdrop.visible, .story-viewer-backdrop.visible')) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
    }
  }

  function closeMoreMenu() {
    if (!menuEl) return;
    menuEl.classList.remove('visible');
    menuEl.setAttribute('aria-hidden', 'true');
  }

  function stopTicker() {
    if (rafId) {
      cancelAnimationFrame(rafId);
      rafId = 0;
    }
  }

  function renderProgressSegments() {
    if (!progressBar) return;
    progressBar.innerHTML = '';
    for (var i = 0; i < stories.length; i++) {
      var seg = document.createElement('div');
      seg.className = 'story-progress-seg';
      var fill = document.createElement('div');
      fill.className = 'story-progress-fill';
      fill.style.width = i < activeIdx ? '100%' : '0%';
      seg.appendChild(fill);
      progressBar.appendChild(seg);
    }
  }

  function setActiveFill(pct) {
    if (!progressBar) return;
    var segs = progressBar.querySelectorAll('.story-progress-fill');
    for (var i = 0; i < segs.length; i++) {
      if (i < activeIdx) segs[i].style.width = '100%';
      else if (i > activeIdx) segs[i].style.width = '0%';
      else segs[i].style.width = Math.max(0, Math.min(100, pct)).toFixed(2) + '%';
    }
  }

  function tick() {
    if (!isOpen || paused) return;
    var cur = elapsedMs + (performance.now() - startedAt);
    var pct = (cur / STORY_DURATION) * 100;
    setActiveFill(pct);
    if (cur >= STORY_DURATION) {
      stopTicker();
      if (activeIdx + 1 < stories.length) {
        showStoryAt(activeIdx + 1);
      } else {
        closeViewer(false);
      }
      return;
    }
    rafId = requestAnimationFrame(tick);
  }

  function syncStoryMuteIcon() {
    if (!muteBtn) return;
    muteBtn.innerHTML = storyUserMuted ? cfg.soundOffIcon : cfg.soundOnIcon;
    var lbl = storyUserMuted ? cfg.unmuteMusic : cfg.muteMusic;
    muteBtn.setAttribute('aria-label', lbl);
    muteBtn.setAttribute('title', lbl);
  }

  function stopStoryMusic() {
    if (window.pgPostMusic && window.pgPostMusic.stop) {
      try { window.pgPostMusic.stop(); } catch (e) {}
    }
  }

  function pausePlayback() {
    if (paused || !isOpen) return;
    paused = true;
    elapsedMs += Math.max(0, performance.now() - startedAt);
    stopTicker();
    var item = stories[activeIdx];
    if (item && item.music && item.music.id && window.pgPostMusic && window.pgPostMusic.muteInstant) {
      try { window.pgPostMusic.muteInstant(); } catch (e) {}
    }
  }

  function resumePlayback() {
    if (!paused || !isOpen) return;
    paused = false;
    startedAt = performance.now();
    rafId = requestAnimationFrame(tick);
    var item = stories[activeIdx];
    if (item && item.music && item.music.id && !storyUserMuted && window.pgPostMusic && window.pgPostMusic.unmuteInstant) {
      try { window.pgPostMusic.unmuteInstant(); } catch (e) {}
    }
  }

  function syncLikeBtn(liked) {
    if (!likeBtn) return;
    likeBtn.classList.toggle('is-liked', Boolean(liked));
    likeBtn.setAttribute('aria-pressed', liked ? 'true' : 'false');
  }

  function showStoryAt(idx) {
    if (!stories.length) {
      closeViewer(false);
      return;
    }
    activeIdx = Math.max(0, Math.min(stories.length - 1, idx));
    var item = stories[activeIdx];
    closeMoreMenu();
    if (imgEl) {
      imgEl.src = item.dataUrl || item.imageUrl || '';
    }
    var uname = String(item.authorUsername || '');
    var authorHref = uname ? ('/u/' + encodeURIComponent(uname)) : '/profile';
    if (usernameEl) usernameEl.textContent = uname;
    if (authorLink) authorLink.setAttribute('href', authorHref);
    if (avatarLink) avatarLink.setAttribute('href', authorHref);
    if (verifiedEl) verifiedEl.style.display = item.authorVerified ? 'inline-flex' : 'none';
    if (avatarEl) {
      avatarEl.innerHTML = '';
      if (item.authorAvatar) {
        var avImg = document.createElement('img');
        avImg.src = '/media/' + encodeURIComponent(item.authorAvatar);
        avImg.alt = uname;
        avatarEl.appendChild(avImg);
      } else {
        var sp = document.createElement('span');
        sp.textContent = (item.authorDisplayName || uname || '?').charAt(0).toUpperCase();
        avatarEl.appendChild(sp);
      }
    }
    var m = item.music && item.music.id ? item.music : null;
    if (m && /^[0-9]{1,18}$/.test(String(m.id))) {
      if (musicLink) {
        musicLink.setAttribute('href', '/exploremusic?trackId=' + encodeURIComponent(String(m.id)));
        musicLink.style.display = 'inline-flex';
      }
      if (musicText) {
        musicText.textContent = m.artist ? (m.artist + ' • ' + m.title) : String(m.title || '');
      }
      if (muteBtn) {
        muteBtn.style.display = 'flex';
        syncStoryMuteIcon();
      }
      if (window.pgPostMusic && window.pgPostMusic.play) {
        window.pgPostMusic.play(
          {
            id: String(m.id),
            title: String(m.title || ''),
            artist: String(m.artist || ''),
            cover_hash: String(m.cover_hash || ''),
            start: m.start,
            end: m.end
          },
          { postId: 'story-' + String(item.id || activeIdx), startMuted: storyUserMuted }
        );
      }
    } else {
      if (musicLink) musicLink.style.display = 'none';
      if (muteBtn) muteBtn.style.display = 'none';
      stopStoryMusic();
    }
    var isOwn = isOwnStoryItem(item);
    if (deleteBtn) deleteBtn.style.display = isOwn ? 'flex' : 'none';
    if (likeBtn) likeBtn.style.display = isOwn ? 'none' : 'flex';
    if (item.id) markStorySeen(item.id);
    if (!Array.isArray(item.viewers)) item.viewers = [];
    if (!Array.isArray(item.likers)) item.likers = [];
    var viewerProf = window.__pgCurrentUserProfile && Number(window.__pgCurrentUserProfile.id || 0) > 0
      ? window.__pgCurrentUserProfile
      : null;
    if (!isOwn && viewerProf && viewerProf.username) {
      var vIdx = -1;
      for (var vi = 0; vi < item.viewers.length; vi++) {
        if (Number(item.viewers[vi].userId || 0) === Number(viewerProf.id)) {
          vIdx = vi;
          break;
        }
      }
      if (vIdx === -1) {
        item.viewers.unshift({
          userId: Number(viewerProf.id),
          username: String(viewerProf.username),
          displayName: String(viewerProf.displayName || viewerProf.username),
          avatarKey: String(viewerProf.avatarKey || ''),
          isVerified: Boolean(viewerProf.isVerified),
          viewedAt: Date.now(),
          liked: Boolean(item.liked)
        });
        if (typeof optsRef.onStoryMetaUpdate === 'function') {
          try { optsRef.onStoryMetaUpdate(item); } catch (ue) {}
        }
      }
    }
    if (viewsBtn) viewsBtn.style.display = isOwn ? 'inline-flex' : 'none';
    if (viewsCountEl) viewsCountEl.textContent = String(item.viewers.length);
    if (replyPill) replyPill.style.display = isOwn ? 'none' : 'flex';
    var likedByCurrent = Boolean(item.liked);
    if (viewerProf && item.likers.length > 0) {
      likedByCurrent = item.likers.some(function(lk) { return Number(lk.userId || 0) === Number(viewerProf.id); });
      item.liked = likedByCurrent;
    }
    syncLikeBtn(likedByCurrent);
    renderProgressSegments();
    stopTicker();
    elapsedMs = 0;
    paused = false;
    startedAt = performance.now();
    rafId = requestAnimationFrame(tick);
  }

  function closeViewer(fromPop) {
    if (!isOpen) return;
    isOpen = false;
    stopTicker();
    stopStoryMusic();
    closeMoreMenu();
    if (holdTimer) {
      clearTimeout(holdTimer);
      holdTimer = null;
    }
    holdActive = false;
    suppressNextTap = false;
    replyFocused = false;
    if (card) {
      card.style.transform = '';
      card.style.opacity = '';
    }
    if (modal) {
      if (fromPop) {
        modal.classList.add('pg-no-transition');
        modal.classList.remove('visible');
        void modal.offsetWidth;
        modal.classList.remove('pg-no-transition');
      } else {
        modal.classList.remove('visible');
      }
      modal.setAttribute('aria-hidden', 'true');
    }
    if (replyInput) {
      try { replyInput.blur(); } catch (be) {}
      replyInput.value = '';
    }
    syncBodyLock();
    if (!fromPop && window.__pgPopOverlay) {
      window.__pgPopOverlay('story-viewer');
    }
  }

  window.openStoryViewer = function(list, startIndex, opts) {
    if (!modal || !Array.isArray(list) || list.length === 0) return false;
    stories = list.slice();
    optsRef = opts || {};
    isOpen = true;
    suppressNextTap = false;
    modal.classList.add('visible');
    modal.setAttribute('aria-hidden', 'false');
    syncBodyLock();
    showStoryAt(typeof startIndex === 'number' ? startIndex : 0);
    if (window.__pgPushOverlay) {
      window.__pgPushOverlay('story-viewer', function(fromPop) {
        closeViewer(fromPop);
      });
    }
    return true;
  };

  window.closeStoryViewer = function() {
    closeViewer(false);
  };

  async function openStoriesForOwner(uid, uname) {
    var list = (uid && storyCache.byUserId[String(uid)]) || (uname && storyCache.byUsername[String(uname).toLowerCase()]) || null;
    if (!list || !list.length) {
      await loadAllActiveStoriesMap();
      list = (uid && storyCache.byUserId[String(uid)]) || (uname && storyCache.byUsername[String(uname).toLowerCase()]) || null;
    }
    if (!list || !list.length) return false;
    var ownerId = Number(list[0].authorId || uid || 0);
    var startAt = findFirstUnseenIndex(list);
    return window.openStoryViewer(list, startAt, {
      onDelete: function(_deletedId, remaining) {
        saveStoriesForUser(ownerId, remaining).then(function() {
          applyRingsToRoot(document);
          if (typeof window.__pgOnOwnStoriesChanged === 'function') {
            try { window.__pgOnOwnStoriesChanged(ownerId, remaining); } catch (ce) {}
          }
        });
      },
      onToggleLike: function(storyId, liked, updatedStory) {
        var curList = (storyCache.byUserId[String(ownerId)] || list).slice();
        for (var i = 0; i < curList.length; i++) {
          if (curList[i].id === storyId) {
            curList[i].liked = Boolean(liked);
            if (updatedStory) {
              curList[i].likers = Array.isArray(updatedStory.likers) ? updatedStory.likers : curList[i].likers;
              curList[i].viewers = Array.isArray(updatedStory.viewers) ? updatedStory.viewers : curList[i].viewers;
            }
            break;
          }
        }
        saveStoriesForUser(ownerId, curList);
      },
      onStoryMetaUpdate: function(updatedStory) {
        if (!updatedStory || !updatedStory.id) return;
        var curList = (storyCache.byUserId[String(ownerId)] || list).slice();
        for (var i = 0; i < curList.length; i++) {
          if (curList[i].id === updatedStory.id) {
            curList[i].viewers = Array.isArray(updatedStory.viewers) ? updatedStory.viewers : curList[i].viewers;
            curList[i].likers = Array.isArray(updatedStory.likers) ? updatedStory.likers : curList[i].likers;
            break;
          }
        }
        saveStoriesForUser(ownerId, curList);
      }
    });
  }

  window.pgStories = {
    openDb: openStoriesDb,
    loadAll: loadAllActiveStoriesMap,
    saveForUser: saveStoriesForUser,
    hydrateRings: hydrateAllRings,
    isAllSeen: areAllStoriesSeen,
    firstUnseenIndex: findFirstUnseenIndex,
    markSeen: markStorySeen,
    openForUser: function(uid, uname) {
      return openStoriesForOwner(uid, uname);
    }
  };

  if (muteBtn) {
    muteBtn.addEventListener('click', function(e) {
      e.stopPropagation();
      storyUserMuted = !storyUserMuted;
      syncStoryMuteIcon();
      if (window.pgPostMusic) {
        try {
          if (storyUserMuted && window.pgPostMusic.muteInstant) window.pgPostMusic.muteInstant();
          else if (!storyUserMuted && window.pgPostMusic.unmuteInstant) window.pgPostMusic.unmuteInstant();
        } catch (me) {}
      }
    });
  }

  [authorLink, avatarLink, musicLink].forEach(function(linkEl) {
    if (!linkEl) return;
    linkEl.addEventListener('click', function() {
      if (isOpen) closeViewer(true);
    });
  });

  if (closeBtn) {
    closeBtn.addEventListener('click', function(e) {
      e.stopPropagation();
      closeViewer(false);
    });
  }

  if (modal) {
    modal.addEventListener('click', function(e) {
      if (e.target === modal) closeViewer(false);
    });
  }

  if (moreBtn && menuEl) {
    moreBtn.addEventListener('click', function(e) {
      e.stopPropagation();
      var nextOpen = !menuEl.classList.contains('visible');
      if (nextOpen) {
        pausePlayback();
        menuEl.classList.add('visible');
        menuEl.setAttribute('aria-hidden', 'false');
      } else {
        closeMoreMenu();
        resumePlayback();
      }
    });
  }

  if (deleteBtn) {
    deleteBtn.addEventListener('click', function(e) {
      e.stopPropagation();
      var item = stories[activeIdx];
      if (!item) return;
      closeMoreMenu();
      var doDelete = function() {
        var delId = item.id;
        stories.splice(activeIdx, 1);
        if (typeof optsRef.onDelete === 'function') {
          try { optsRef.onDelete(delId, stories.slice()); } catch (de) {}
        }
        if (stories.length === 0) {
          closeViewer(false);
        } else {
          showStoryAt(Math.min(activeIdx, stories.length - 1));
        }
      };
      if (window.showAppConfirm) {
        window.showAppConfirm({
          title: cfg.storyTitle,
          message: cfg.deleteStoryConfirm,
          okText: cfg.deleteBtn,
          cancelText: cfg.cancelBtn,
          onOk: doDelete,
          onCancel: resumePlayback
        });
      } else {
        doDelete();
      }
    });
  }

  if (viewsBtn) {
    viewsBtn.addEventListener('click', function(e) {
      e.stopPropagation();
      var item = stories[activeIdx];
      if (!item) return;
      closeMoreMenu();
      pausePlayback();
      if (typeof window.openStoryViewerList === 'function') {
        window.openStoryViewerList({
          storyId: String(item.id || ''),
          viewers: Array.isArray(item.viewers) ? item.viewers : [],
          onClose: function() {
            if (isOpen) resumePlayback();
          }
        });
      } else {
        resumePlayback();
      }
    });
  }

  if (likeBtn) {
    likeBtn.addEventListener('click', function(e) {
      e.stopPropagation();
      var item = stories[activeIdx];
      if (!item || isOwnStoryItem(item)) return;
      item.liked = !Boolean(item.liked);
      if (!Array.isArray(item.likers)) item.likers = [];
      if (!Array.isArray(item.viewers)) item.viewers = [];
      var vp = window.__pgCurrentUserProfile && Number(window.__pgCurrentUserProfile.id || 0) > 0
        ? window.__pgCurrentUserProfile
        : null;
      if (vp && vp.username) {
        var uidNum = Number(vp.id);
        item.likers = item.likers.filter(function(lk) { return Number(lk.userId || 0) !== uidNum; });
        if (item.liked) {
          item.likers.unshift({
            userId: uidNum,
            username: String(vp.username),
            displayName: String(vp.displayName || vp.username),
            avatarKey: String(vp.avatarKey || ''),
            isVerified: Boolean(vp.isVerified),
            likedAt: Date.now()
          });
        }
        for (var vi = 0; vi < item.viewers.length; vi++) {
          if (Number(item.viewers[vi].userId || 0) === uidNum) {
            item.viewers[vi].liked = item.liked;
            break;
          }
        }
      }
      syncLikeBtn(item.liked);
      if (typeof optsRef.onToggleLike === 'function') {
        try { optsRef.onToggleLike(item.id, item.liked, item); } catch (le) {}
      }
    });
  }

  if (shareBtn) {
    shareBtn.addEventListener('click', function(e) {
      e.stopPropagation();
      var item = stories[activeIdx];
      if (!item) return;
      closeMoreMenu();
      pausePlayback();
      if (typeof optsRef.onShare === 'function') {
        try { optsRef.onShare(item); } catch (se) {}
        return;
      }
      if (typeof window.openShareSheet === 'function') {
        window.openShareSheet({
          kind: 'story',
          storyId: String(item.id || ('st_' + Date.now())),
          authorId: Number(item.authorId || 0),
          authorUsername: String(item.authorUsername || ''),
          authorDisplayName: String(item.authorDisplayName || ''),
          authorAvatar: String(item.authorAvatar || ''),
          authorVerified: Boolean(item.authorVerified),
          dataUrl: String(item.dataUrl || ''),
          imageKey: String(item.imageKey || ''),
          createdAt: Number(item.createdAt || Date.now()),
          expiresAt: Number(item.expiresAt || (Number(item.createdAt || Date.now()) + 24 * 3600 * 1000)),
          music: item.music || null,
          onClose: function() {
            if (isOpen) resumePlayback();
          }
        });
      } else {
        resumePlayback();
      }
    });
  }

  if (replyInput) {
    replyInput.addEventListener('focus', function() {
      replyFocused = true;
      closeMoreMenu();
      pausePlayback();
    });
    replyInput.addEventListener('blur', function() {
      replyFocused = false;
      replyBlurredAt = Date.now();
      if (isOpen && (!menuEl || !menuEl.classList.contains('visible'))) {
        resumePlayback();
      }
    });
    replyInput.addEventListener('keydown', function(e) {
      if (e.key === 'Enter') {
        e.preventDefault();
        var txt = (replyInput.value || '').trim();
        if (!txt) return;
        replyInput.value = '';
        replyInput.blur();
      }
    });
  }

  if (tapZones) {
    tapZones.addEventListener('pointerdown', function(e) {
      if (e.button && e.button !== 0) return;
      var menuWasOpen = Boolean(menuEl && menuEl.classList.contains('visible'));
      var inputWasFocused = Boolean(
        replyFocused
        || (replyInput && document.activeElement === replyInput)
        || (Date.now() - replyBlurredAt < 280)
      );
      if (menuWasOpen || inputWasFocused) {
        suppressNextTap = true;
        if (menuWasOpen) closeMoreMenu();
        if (replyInput && document.activeElement === replyInput) {
          try { replyInput.blur(); } catch (be) {}
        }
        resumePlayback();
        return;
      }
      suppressNextTap = false;
      holdActive = false;
      holdTimer = setTimeout(function() {
        holdActive = true;
        pausePlayback();
      }, 180);
    });

    tapZones.addEventListener('pointerup', function(e) {
      if (holdTimer) {
        clearTimeout(holdTimer);
        holdTimer = null;
      }
      if (suppressNextTap) {
        suppressNextTap = false;
        return;
      }
      if (holdActive) {
        holdActive = false;
        resumePlayback();
        return;
      }
      if (swipingDown) return;
      var rect = tapZones.getBoundingClientRect();
      var relX = (e.clientX - rect.left) / Math.max(1, rect.width);
      if (relX < 0.32) {
        if (activeIdx > 0) showStoryAt(activeIdx - 1);
        else showStoryAt(0);
      } else {
        if (activeIdx + 1 < stories.length) showStoryAt(activeIdx + 1);
        else closeViewer(false);
      }
    });

    tapZones.addEventListener('pointercancel', function() {
      if (holdTimer) {
        clearTimeout(holdTimer);
        holdTimer = null;
      }
      suppressNextTap = false;
      if (holdActive) {
        holdActive = false;
        resumePlayback();
      }
    });
  }

  if (card) {
    card.addEventListener('touchstart', function(e) {
      if (!e.touches || e.touches.length !== 1) return;
      if (e.target && e.target.closest && e.target.closest('input, button, a')) return;
      touchStartX = e.touches[0].clientX;
      touchStartY = e.touches[0].clientY;
      swipingDown = false;
      swipeDy = 0;
    }, { passive: true });

    card.addEventListener('touchmove', function(e) {
      if (!e.touches || e.touches.length !== 1) return;
      var dy = e.touches[0].clientY - touchStartY;
      var dx = Math.abs(e.touches[0].clientX - touchStartX);
      if (!swipingDown && dy > 16 && dy > dx * 1.4) {
        swipingDown = true;
        if (holdTimer) { clearTimeout(holdTimer); holdTimer = null; }
        pausePlayback();
      }
      if (swipingDown && dy > 0) {
        swipeDy = dy;
        card.style.transform = 'translate3d(0, ' + Math.round(dy) + 'px, 0)';
        card.style.opacity = String(Math.max(0.35, 1 - dy / 360));
      }
    }, { passive: true });

    card.addEventListener('touchend', function() {
      if (!swipingDown) return;
      swipingDown = false;
      if (swipeDy > 95) {
        closeViewer(false);
      } else {
        card.style.transform = '';
        card.style.opacity = '';
        resumePlayback();
      }
      swipeDy = 0;
    }, { passive: true });
  }

  document.addEventListener('keydown', function(e) {
    if (!isOpen) return;
    if (document.activeElement === replyInput) {
      if (e.key === 'Escape') {
        try { replyInput.blur(); } catch (be) {}
      }
      return;
    }
    if (e.key === 'Escape') {
      if (menuEl && menuEl.classList.contains('visible')) {
        closeMoreMenu();
        resumePlayback();
      } else {
        closeViewer(false);
      }
    } else if (e.key === 'ArrowRight') {
      if (activeIdx + 1 < stories.length) showStoryAt(activeIdx + 1);
      else closeViewer(false);
    } else if (e.key === 'ArrowLeft') {
      if (activeIdx > 0) showStoryAt(activeIdx - 1);
      else showStoryAt(0);
    }
  });

  document.addEventListener('click', function(e) {
    if (!e || e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    if (e.target && e.target.closest && e.target.closest('.story-add-badge, .profile-avatar-edit-badge')) return;
    var ring = e.target && e.target.closest ? e.target.closest('[data-pg-story-active="1"]') : null;
    if (!ring) return;
    if (window.__pgAvatarZoomOpenedAt && (Date.now() - window.__pgAvatarZoomOpenedAt) < 500) return;
    var uid = ring.getAttribute('data-pg-story-uid') || '';
    var uname = ring.getAttribute('data-pg-story-uname') || '';
    if (!uid && !uname) return;
    e.preventDefault();
    e.stopPropagation();
    openStoriesForOwner(uid, uname);
  }, true);

  if (typeof MutationObserver !== 'undefined') {
    var appRootEl = document.getElementById('appPageRoot');
    if (appRootEl) {
      var mo = new MutationObserver(scheduleHydrateRings);
      mo.observe(appRootEl, { childList: true, subtree: true });
    }
  }

  hydrateAllRings(document);
})();
`;
}
