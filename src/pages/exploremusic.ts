import { renderSkeleton } from './motion';
import { User } from '../types';
import { ExploreMusicPostItem } from '../posts';
import { Translations } from '../languages/types';
import { ru } from '../languages/ru';
import { layout, escapeHtml, safeJsonForScript, postMediaUrl } from './layout';
import { renderBottomNav } from './nav';
import { renderPostModalHtml, renderPostModalScript } from './postModal';

export interface ExploreMusicPageData {
  trackId: string;
  title: string;
  artist: string;
  artworkUrl: string;
  previewUrl: string;
  trackViewUrl: string;
  totalCount: number;
  posts: ExploreMusicPostItem[];
  hasMore: boolean;
  nextCursor: number | null;
  notFound?: boolean;
}

const BACK_ICON = `<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><line x1="19" y1="12" x2="5" y2="12"/><polyline points="12 19 5 12 12 5"/></svg>`;
const MUSIC_NOTE_ICON = `<svg viewBox="0 0 24 24" width="32" height="32" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 18V5l12-2v13"/><circle cx="6" cy="18" r="3"/><circle cx="18" cy="16" r="3"/></svg>`;
const PLAY_ICON = `<svg viewBox="0 0 24 24" width="20" height="20" fill="currentColor" aria-hidden="true"><polygon points="6 4 20 12 6 20 6 4"/></svg>`;
const PAUSE_ICON = `<svg viewBox="0 0 24 24" width="20" height="20" fill="currentColor" aria-hidden="true"><rect x="6" y="4" width="4.5" height="16" rx="1"/><rect x="13.5" y="4" width="4.5" height="16" rx="1"/></svg>`;
const APPLE_ICON = `<svg viewBox="0 0 24 24" width="16" height="16" fill="currentColor" aria-hidden="true"><path d="M18.71 19.5c-.83 1.24-1.71 2.45-3.05 2.47-1.34.03-1.77-.79-3.29-.79-1.53 0-2 .77-3.27.82-1.31.05-2.3-1.32-3.14-2.53C4.25 17 2.94 12.45 4.7 9.39c.87-1.52 2.43-2.48 4.12-2.51 1.28-.02 2.5.87 3.29.87.78 0 2.26-1.07 3.81-.91.65.03 2.47.26 3.64 1.98-.09.06-2.17 1.28-2.15 3.81.03 3.02 2.65 4.03 2.68 4.04-.03.07-.42 1.44-1.38 2.83M15.97 6.33c.64-.78 1.08-1.86.96-2.94-.93.04-2.06.62-2.72 1.4-.58.68-1.1 1.79-.96 2.84 1.04.08 2.09-.52 2.72-1.3z"/></svg>`;
const HEART_ICON = `<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"/></svg>`;
const COMMENT_ICON = `<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5z"/></svg>`;
const CAROUSEL_BADGE_ICON = `<svg viewBox="0 0 24 24" width="18" height="18" fill="currentColor" aria-hidden="true"><path d="M18 2H8a2 2 0 0 0-2 2v10a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V4a2 2 0 0 0-2-2z"/><path d="M4 8H2v12a2 2 0 0 0 2 2h12v-2H4V8z"/></svg>`;

function renderGridTile(p: ExploreMusicPostItem, fallbackAlt: string, originalLabel: string): string {
  const isCarousel = Array.isArray(p.media) && p.media.length > 1;
  const href = `/u/${encodeURIComponent(p.username)}?post=${p.id}&from=back`;
  const thumbSrc = postMediaUrl(p.image_key, 'thumb');
  const altText = p.caption ? p.caption.slice(0, 100) : fallbackAlt;
  return `<a href="${href}" class="profile-grid-item exploremusic-grid-item${p.is_original ? ' is-original' : ''}" data-post-id="${p.id}">
    <img src="${thumbSrc}" alt="${escapeHtml(altText)}" loading="lazy" decoding="async">
    ${p.is_original ? `<span class="grid-original-badge">${escapeHtml(originalLabel)}</span>` : ''}
    ${isCarousel ? `<span class="grid-carousel-badge" aria-hidden="true">${CAROUSEL_BADGE_ICON}</span>` : ''}
    <div class="profile-grid-overlay">
      <div class="profile-grid-stat">${HEART_ICON} <span>${p.likes_count ?? 0}</span></div>
      <div class="profile-grid-stat">${COMMENT_ICON} <span>${p.comments_count ?? 0}</span></div>
    </div>
  </a>`;
}

export function exploreMusicPage(
  data: ExploreMusicPageData,
  _currentUser: User,
  t: Translations = ru,
  theme?: string,
): string {
  const em = t.exploreMusic;
  const displayTitle = data.title || em.unknownTrack;
  const displayArtist = data.artist || em.unknownArtist;
  const coverSrc = data.artworkUrl || (data.trackId ? `/api/itunes/cover/${encodeURIComponent(data.trackId)}` : '');
  const itunesHref = data.trackViewUrl || (data.trackId ? `https://music.apple.com/us/song/${encodeURIComponent(data.trackId)}` : 'https://music.apple.com/');

  if (data.notFound) {
    const notFoundBody = `
<div class="app-layout">
  <header class="top-bar">
    <div class="exploremusic-topbar-left">
      <button type="button" class="top-bar-action exploremusic-back-btn" id="exploreMusicBackBtn" aria-label="${escapeHtml(em.back)}">${BACK_ICON}</button>
      <div class="top-bar-title">${escapeHtml(em.pageTitle)}</div>
    </div>
  </header>
  <main class="exploremusic-container exploremusic-bordered">
    <div class="exploremusic-not-found">
      <div class="exploremusic-not-found-icon">${MUSIC_NOTE_ICON}</div>
      <p class="exploremusic-not-found-text">${escapeHtml(em.notFound)}</p>
      <a href="/explore" class="btn btn-secondary btn-sm">${escapeHtml(em.back)}</a>
    </div>
  </main>
  ${renderBottomNav('explore', t)}
</div>`;

    const notFoundScript = `
(function() {
  var backBtn = document.getElementById('exploreMusicBackBtn');
  if (backBtn) {
    backBtn.addEventListener('click', function() {
      if (window.history.length > 1) {
        try { window.history.back(); return; } catch (e) {}
      }
      if (window.pgNavBack) window.pgNavBack('/explore');
      else window.location.href = '/explore';
    });
  }
})();`;

    return layout(`${em.pageTitle} — ${t.common.appName}`, notFoundBody, notFoundScript, t, theme);
  }

  const gridHtml = data.posts.length > 0
    ? `<div class="profile-grid exploremusic-grid" id="exploreMusicGrid">
        ${data.posts.map((p) => renderGridTile(p, displayTitle, t.common.originalBadge)).join('')}
      </div>`
    : `<div class="profile-grid exploremusic-grid" id="exploreMusicGrid" style="display:none;"></div>
       <div class="profile-empty exploremusic-empty" id="exploreMusicEmpty">${escapeHtml(em.noPostsYet)}</div>`;

  const body = `
<div class="app-layout">
  <header class="top-bar">
    <div class="exploremusic-topbar-left">
      <button type="button" class="top-bar-action exploremusic-back-btn" id="exploreMusicBackBtn" aria-label="${escapeHtml(em.back)}">${BACK_ICON}</button>
      <div class="top-bar-title">${escapeHtml(em.pageTitle)}</div>
    </div>
  </header>

  <main class="exploremusic-container exploremusic-bordered">
    <section class="exploremusic-hero">
      <div class="exploremusic-header">
        <div class="exploremusic-cover-wrap">
          <img id="exploreMusicCover" class="exploremusic-cover" src="${escapeHtml(coverSrc)}" alt="${escapeHtml(displayTitle)}" loading="eager" decoding="async">
          <div id="exploreMusicCoverFallback" class="exploremusic-cover-fallback" style="display:none;" aria-hidden="true">${MUSIC_NOTE_ICON}</div>
        </div>
        <div class="exploremusic-meta">
          <h1 class="exploremusic-title" id="exploreMusicTitle">${escapeHtml(displayTitle)}</h1>
          <div class="exploremusic-artist" id="exploreMusicArtist">${escapeHtml(displayArtist)}</div>
          <div class="exploremusic-count" id="exploreMusicCount">${escapeHtml(em.postsCount(data.totalCount))}</div>
        </div>
      </div>

      <div class="exploremusic-player" id="exploreMusicPlayer">
        <button type="button" class="exploremusic-play-btn" id="exploreMusicPlayBtn" aria-label="${escapeHtml(em.playPreview)}" aria-pressed="false">
          <span class="exploremusic-play-icon" id="exploreMusicPlayIcon">${PLAY_ICON}</span>
          <span class="exploremusic-pause-icon" id="exploreMusicPauseIcon" style="display:none;">${PAUSE_ICON}</span>
        </button>
        <div class="exploremusic-progress-wrap">
          <div class="exploremusic-progress-bar" id="exploreMusicProgressBar" role="slider" aria-label="${escapeHtml(em.playPreview)}" aria-valuemin="0" aria-valuemax="100" aria-valuenow="0" tabindex="0">
            <div class="exploremusic-progress-fill" id="exploreMusicProgressFill"></div>
          </div>
          <div class="exploremusic-time-row">
            <span id="exploreMusicTimeCur">0:00</span>
            <span id="exploreMusicTimeDur">0:30</span>
          </div>
        </div>
        <audio id="exploreMusicAudio" preload="none" playsinline></audio>
      </div>
      <div class="exploremusic-player-hint" id="exploreMusicHint" style="display:none;"></div>

      <div class="exploremusic-itunes-row">
        <a id="exploreMusicItunesBtn" class="exploremusic-itunes-btn" href="${escapeHtml(itunesHref)}" target="_blank" rel="noopener noreferrer">
          <span class="exploremusic-itunes-apple">${APPLE_ICON}</span>
          <span class="exploremusic-itunes-text">${escapeHtml(em.downloadOnItunes)}</span>
        </a>
        <div class="exploremusic-courtesy">${escapeHtml(em.providedByItunes)}</div>
      </div>
    </section>

    <section class="exploremusic-grid-section">
      ${gridHtml}
      <div class="exploremusic-loader" id="exploreMusicLoader" style="display:${data.hasMore ? 'flex' : 'none'};">${renderSkeleton('grid', 3)}</div>
    </section>
  </main>

  ${renderBottomNav('explore', t)}
  ${renderPostModalHtml(t, Boolean(_currentUser && _currentUser.id))}
</div>`;

  const clientCfg = safeJsonForScript({
    trackId: data.trackId,
    previewUrl: data.previewUrl || '',
    artworkUrl: data.artworkUrl || '',
    hasTitle: Boolean(data.title),
    hasArtist: Boolean(data.artist),
    hasDirectLink: Boolean(data.trackViewUrl),
    hasMore: Boolean(data.hasMore),
    nextCursor: data.nextCursor,
    initialPostIds: data.posts.map((p) => Number(p.id)),
    i18n: {
      playPreview: em.playPreview,
      pausePreview: em.pausePreview,
      previewUnavailable: em.previewUnavailable,
      unknownTrack: em.unknownTrack,
    },
    icons: {
      heart: HEART_ICON,
      comment: COMMENT_ICON,
      carousel: CAROUSEL_BADGE_ICON,
    },
  });

  const script = `
${renderPostModalScript({ currentUserId: Number(_currentUser?.id || 0), interceptPostLinks: true }, t)}
(function() {
  if (window.__pgStopExploreMusicAudio) {
    try { window.__pgStopExploreMusicAudio(); } catch (e) {}
  }

  var cfg = ${clientCfg};
  var backBtn = document.getElementById('exploreMusicBackBtn');
  var coverEl = document.getElementById('exploreMusicCover');
  var coverFallbackEl = document.getElementById('exploreMusicCoverFallback');
  var titleEl = document.getElementById('exploreMusicTitle');
  var artistEl = document.getElementById('exploreMusicArtist');
  var itunesBtn = document.getElementById('exploreMusicItunesBtn');
  var playBtn = document.getElementById('exploreMusicPlayBtn');
  var playIcon = document.getElementById('exploreMusicPlayIcon');
  var pauseIcon = document.getElementById('exploreMusicPauseIcon');
  var progressBar = document.getElementById('exploreMusicProgressBar');
  var progressFill = document.getElementById('exploreMusicProgressFill');
  var timeCurEl = document.getElementById('exploreMusicTimeCur');
  var timeDurEl = document.getElementById('exploreMusicTimeDur');
  var hintEl = document.getElementById('exploreMusicHint');
  var audioEl = document.getElementById('exploreMusicAudio');
  var gridEl = document.getElementById('exploreMusicGrid');
  var loaderEl = document.getElementById('exploreMusicLoader');

  var directPreviewUrl = cfg.previewUrl || '';
  var triedProxyFallback = false;
  var isPlaying = false;
  var hasMore = Boolean(cfg.hasMore);
  var nextCursor = cfg.nextCursor;
  var isLoadingMore = false;
  var seenIds = {};
  for (var i = 0; i < cfg.initialPostIds.length; i++) {
    seenIds[String(cfg.initialPostIds[i])] = true;
  }

  function formatSec(sec) {
    var s = Number(sec);
    if (!Number.isFinite(s) || s < 0) s = 0;
    var total = Math.floor(s);
    var mins = Math.floor(total / 60);
    var rem = total % 60;
    return mins + ':' + (rem < 10 ? '0' + rem : String(rem));
  }

  function setPlayUi(playing) {
    isPlaying = Boolean(playing);
    if (playIcon) playIcon.style.display = isPlaying ? 'none' : 'inline-flex';
    if (pauseIcon) pauseIcon.style.display = isPlaying ? 'inline-flex' : 'none';
    if (playBtn) {
      playBtn.setAttribute('aria-pressed', isPlaying ? 'true' : 'false');
      playBtn.setAttribute('aria-label', isPlaying ? cfg.i18n.pausePreview : cfg.i18n.playPreview);
      playBtn.classList.toggle('is-playing', isPlaying);
    }
  }

  function showHint(msg) {
    if (!hintEl) return;
    if (!msg) {
      hintEl.textContent = '';
      hintEl.style.display = 'none';
    } else {
      hintEl.textContent = msg;
      hintEl.style.display = 'block';
    }
  }

  function updateProgress() {
    if (!audioEl) return;
    var dur = Number(audioEl.duration);
    var cur = Number(audioEl.currentTime) || 0;
    var effectiveDur = Number.isFinite(dur) && dur > 0 ? dur : 30;
    var pct = Math.max(0, Math.min(100, (cur / effectiveDur) * 100));
    if (progressFill) progressFill.style.width = pct.toFixed(2) + '%';
    if (progressBar) progressBar.setAttribute('aria-valuenow', String(Math.round(pct)));
    if (timeCurEl) timeCurEl.textContent = formatSec(cur);
    if (timeDurEl) timeDurEl.textContent = formatSec(effectiveDur);
  }

  function stopAudio() {
    if (audioEl) {
      try { audioEl.pause(); } catch (e) {}
      try { audioEl.currentTime = 0; } catch (e) {}
      try { audioEl.removeAttribute('src'); audioEl.load(); } catch (e) {}
    }
    triedProxyFallback = false;
    setPlayUi(false);
    if (progressFill) progressFill.style.width = '0%';
    if (progressBar) progressBar.setAttribute('aria-valuenow', '0');
    if (timeCurEl) timeCurEl.textContent = '0:00';
  }

  window.__pgStopExploreMusicAudio = stopAudio;

  function isValidApplePreview(raw) {
    if (typeof raw !== 'string' || !raw) return false;
    try {
      var u = new URL(raw);
      if (u.protocol !== 'https:' || u.username || u.password) return false;
      var h = u.hostname.toLowerCase();
      var okHost = h === 'audio-ssl.itunes.apple.com' || h.endsWith('.itunes.apple.com') || h.endsWith('.mzstatic.com');
      if (!okHost) return false;
      var lp = u.pathname.toLowerCase();
      return lp.endsWith('.m4a') || lp.endsWith('.mp3') || lp.endsWith('.aac');
    } catch (e) {
      return false;
    }
  }

  function isValidAppleArtwork(raw) {
    if (typeof raw !== 'string' || !raw) return '';
    try {
      var u = new URL(raw);
      if (u.protocol !== 'https:' || u.username || u.password) return '';
      var h = u.hostname.toLowerCase();
      if (
        h !== 'is1-ssl.mzstatic.com' &&
        h !== 'is2-ssl.mzstatic.com' &&
        h !== 'is3-ssl.mzstatic.com' &&
        h !== 'is4-ssl.mzstatic.com' &&
        h !== 'is5-ssl.mzstatic.com'
      ) return '';
      if (u.pathname.indexOf('/image/thumb/') !== 0) return '';
      var idx = u.pathname.lastIndexOf('/');
      var path = u.pathname;
      if (idx > 0 && path.slice(idx + 1).indexOf('bb.') !== -1) {
        path = path.slice(0, idx) + '/250x250bb.jpg';
      }
      return 'https://' + h + path;
    } catch (e) {
      return '';
    }
  }

  function isValidAppleViewUrl(raw) {
    if (typeof raw !== 'string' || !raw) return '';
    try {
      var u = new URL(raw);
      if (u.protocol !== 'https:' || u.username || u.password) return '';
      var h = u.hostname.toLowerCase();
      if (h !== 'music.apple.com' && h !== 'itunes.apple.com') return '';
      return u.toString();
    } catch (e) {
      return '';
    }
  }

  if (coverEl) {
    coverEl.addEventListener('error', function() {
      coverEl.style.display = 'none';
      if (coverFallbackEl) coverFallbackEl.style.display = 'flex';
    });
    coverEl.addEventListener('load', function() {
      coverEl.style.display = 'block';
      if (coverFallbackEl) coverFallbackEl.style.display = 'none';
    });
  }

  if (!directPreviewUrl || !cfg.artworkUrl || !cfg.hasTitle || !cfg.hasArtist || !cfg.hasDirectLink) {
    fetch('https://itunes.apple.com/lookup?id=' + encodeURIComponent(cfg.trackId), {
      method: 'GET',
      headers: { Accept: 'application/json' }
    })
      .then(function(res) { return res.ok ? res.json() : null; })
      .then(function(data) {
        if (!data || !Array.isArray(data.results) || !data.results.length) return;
        var row = null;
        for (var j = 0; j < data.results.length; j++) {
          var cand = data.results[j];
          if (!cand || typeof cand !== 'object') continue;
          if (!row || String(cand.trackId || '') === String(cfg.trackId)) {
            row = cand;
            if (String(cand.trackId || '') === String(cfg.trackId)) break;
          }
        }
        if (!row) return;
        if (!directPreviewUrl && isValidApplePreview(row.previewUrl)) {
          directPreviewUrl = row.previewUrl;
          showHint('');
        }
        var art = isValidAppleArtwork(row.artworkUrl100) || isValidAppleArtwork(row.artworkUrl60) || isValidAppleArtwork(row.artworkUrl30);
        if (art && coverEl && (!cfg.artworkUrl || coverEl.style.display === 'none')) {
          coverEl.src = art;
        }
        if (!cfg.hasTitle && typeof row.trackName === 'string' && row.trackName.trim() && titleEl) {
          titleEl.textContent = row.trackName.trim().slice(0, 120);
        }
        if (!cfg.hasArtist && typeof row.artistName === 'string' && row.artistName.trim() && artistEl) {
          artistEl.textContent = row.artistName.trim().slice(0, 100);
        }
        var viewUrl = isValidAppleViewUrl(row.trackViewUrl);
        if (viewUrl && itunesBtn) {
          itunesBtn.href = viewUrl;
        }
      })
      .catch(function() {});
  }

  function startStreamPlayback() {
    if (!audioEl) return;
    showHint('');
    if (window.pgPostMusic && window.pgPostMusic.stop) {
      try { window.pgPostMusic.stop(); } catch (e) {}
    }
    var desiredSrc = isValidApplePreview(directPreviewUrl)
      ? directPreviewUrl
      : ('/api/itunes/stream/' + encodeURIComponent(cfg.trackId));
    if (!audioEl.getAttribute('src')) {
      triedProxyFallback = !isValidApplePreview(directPreviewUrl);
      audioEl.src = desiredSrc;
    }
    var p = audioEl.play();
    if (p && typeof p.then === 'function') {
      p.then(function() {
        setPlayUi(true);
      }).catch(function() {
        if (!triedProxyFallback) {
          triedProxyFallback = true;
          audioEl.src = '/api/itunes/stream/' + encodeURIComponent(cfg.trackId);
          var p2 = audioEl.play();
          if (p2 && typeof p2.then === 'function') {
            p2.then(function() { setPlayUi(true); }).catch(function() {
              setPlayUi(false);
              showHint(cfg.i18n.previewUnavailable);
            });
          }
        } else {
          setPlayUi(false);
          showHint(cfg.i18n.previewUnavailable);
        }
      });
    } else {
      setPlayUi(true);
    }
  }

  if (playBtn && audioEl) {
    playBtn.addEventListener('click', function() {
      if (isPlaying && !audioEl.paused) {
        audioEl.pause();
        setPlayUi(false);
      } else {
        startStreamPlayback();
      }
    });

    audioEl.addEventListener('timeupdate', updateProgress);
    audioEl.addEventListener('loadedmetadata', updateProgress);
    audioEl.addEventListener('pause', function() {
      setPlayUi(false);
    });
    audioEl.addEventListener('ended', function() {
      setPlayUi(false);
      if (progressFill) progressFill.style.width = '0%';
      if (progressBar) progressBar.setAttribute('aria-valuenow', '0');
      if (timeCurEl) timeCurEl.textContent = '0:00';
    });
    audioEl.addEventListener('error', function() {
      if (!audioEl.getAttribute('src')) return;
      if (!triedProxyFallback) {
        triedProxyFallback = true;
        audioEl.src = '/api/itunes/stream/' + encodeURIComponent(cfg.trackId);
        audioEl.play().then(function() { setPlayUi(true); }).catch(function() {
          setPlayUi(false);
          showHint(cfg.i18n.previewUnavailable);
        });
      } else {
        setPlayUi(false);
        showHint(cfg.i18n.previewUnavailable);
      }
    });
  }

  if (progressBar && audioEl) {
    function seekAtClientX(clientX) {
      var dur = Number(audioEl.duration);
      if (!Number.isFinite(dur) || dur <= 0) return;
      var rect = progressBar.getBoundingClientRect();
      if (!rect.width) return;
      var ratio = Math.max(0, Math.min(1, (clientX - rect.left) / rect.width));
      audioEl.currentTime = ratio * dur;
      updateProgress();
    }
    progressBar.addEventListener('click', function(e) {
      seekAtClientX(e.clientX);
    });
    progressBar.addEventListener('keydown', function(e) {
      var dur = Number(audioEl.duration);
      if (!Number.isFinite(dur) || dur <= 0) return;
      if (e.key === 'ArrowRight') {
        e.preventDefault();
        audioEl.currentTime = Math.min(dur, (audioEl.currentTime || 0) + 5);
        updateProgress();
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        audioEl.currentTime = Math.max(0, (audioEl.currentTime || 0) - 5);
        updateProgress();
      }
    });
  }

  if (backBtn) {
    backBtn.addEventListener('click', function() {
      stopAudio();
      if (window.history.length > 1) {
        try { window.history.back(); return; } catch (e) {}
      }
      if (window.pgNavBack) window.pgNavBack('/explore');
      else window.location.href = '/explore';
    });
  }

  var activeObserver = null;

  function onVisibilityChange() {
    if (document.hidden && isPlaying && audioEl && !(window.pgPostMusic && window.pgPostMusic.playsInBackground())) {
      try { audioEl.pause(); } catch (e) {}
    }
  }

  function cleanupExploreMusic() {
    stopAudio();
    document.removeEventListener('visibilitychange', onVisibilityChange);
    window.removeEventListener('pagehide', stopAudio);
    window.removeEventListener('beforeunload', stopAudio);
    if (activeObserver) {
      try { activeObserver.disconnect(); } catch (e) {}
      activeObserver = null;
    }
  }

  window.__pgStopExploreMusicAudio = cleanupExploreMusic;
  document.addEventListener('visibilitychange', onVisibilityChange);
  window.addEventListener('pagehide', stopAudio);
  window.addEventListener('beforeunload', stopAudio);

  function postThumbUrl(imageKey) {
    var base = '/media/' + encodeURIComponent(String(imageKey || ''));
    if (typeof imageKey === 'string' && imageKey.endsWith('.webp')) return base + '?v=thumb';
    return base;
  }

  function createPostTile(p) {
    var a = document.createElement('a');
    a.className = 'profile-grid-item exploremusic-grid-item';
    a.href = '/u/' + encodeURIComponent(String(p.username || '')) + '?post=' + encodeURIComponent(String(p.id)) + '&from=back';
    a.setAttribute('data-post-id', String(p.id));

    var img = document.createElement('img');
    img.src = postThumbUrl(p.image_key);
    img.alt = (typeof p.caption === 'string' && p.caption) ? p.caption.slice(0, 100) : cfg.i18n.unknownTrack;
    img.loading = 'lazy';
    img.decoding = 'async';
    a.appendChild(img);

    if (Array.isArray(p.media) && p.media.length > 1) {
      var badge = document.createElement('span');
      badge.className = 'grid-carousel-badge';
      badge.setAttribute('aria-hidden', 'true');
      badge.innerHTML = cfg.icons.carousel;
      a.appendChild(badge);
    }

    var overlay = document.createElement('div');
    overlay.className = 'profile-grid-overlay';

    var likeStat = document.createElement('div');
    likeStat.className = 'profile-grid-stat';
    likeStat.innerHTML = cfg.icons.heart + ' ';
    var likeSpan = document.createElement('span');
    likeSpan.textContent = String(Number(p.likes_count) || 0);
    likeStat.appendChild(likeSpan);

    var commentStat = document.createElement('div');
    commentStat.className = 'profile-grid-stat';
    commentStat.innerHTML = cfg.icons.comment + ' ';
    var commentSpan = document.createElement('span');
    commentSpan.textContent = String(Number(p.comments_count) || 0);
    commentStat.appendChild(commentSpan);

    overlay.appendChild(likeStat);
    overlay.appendChild(commentStat);
    a.appendChild(overlay);
    return a;
  }

  function loadMorePosts() {
    if (!hasMore || isLoadingMore || !nextCursor || !gridEl) return;
    isLoadingMore = true;
    if (loaderEl) loaderEl.style.display = 'flex';
    fetch('/api/exploremusic?trackId=' + encodeURIComponent(cfg.trackId) + '&cursor=' + encodeURIComponent(String(nextCursor)), {
      method: 'GET',
      headers: { Accept: 'application/json' }
    })
      .then(function(res) { return res.ok ? res.json() : null; })
      .then(function(data) {
        if (!data || !Array.isArray(data.posts)) {
          hasMore = false;
          return;
        }
        var frag = document.createDocumentFragment();
        for (var k = 0; k < data.posts.length; k++) {
          var post = data.posts[k];
          var pid = String(post.id);
          if (seenIds[pid]) continue;
          seenIds[pid] = true;
          frag.appendChild(createPostTile(post));
        }
        if (frag.childNodes.length > 0) {
          gridEl.style.display = '';
          gridEl.appendChild(frag);
        }
        hasMore = Boolean(data.has_more && data.next_cursor);
        nextCursor = data.next_cursor || null;
      })
      .catch(function() {
        hasMore = false;
      })
      .finally(function() {
        isLoadingMore = false;
        if (loaderEl) loaderEl.style.display = hasMore ? 'flex' : 'none';
      });
  }

  window.__pgCapturePageState = function() {
    return {
      kind: 'exploremusic',
      trackId: String(cfg.trackId || ''),
      gridHtml: gridEl ? gridEl.innerHTML : '',
      hasMore: Boolean(hasMore),
      nextCursor: nextCursor || null,
      scrollY: window.scrollY || document.documentElement.scrollTop || 0
    };
  };

  var pendingMusicSnap = window.__pgPendingRestore;
  if (pendingMusicSnap && pendingMusicSnap.kind === 'exploremusic' && String(pendingMusicSnap.trackId || '') === String(cfg.trackId || '')) {
    window.__pgRestoreHandled = true;
    if (gridEl && typeof pendingMusicSnap.gridHtml === 'string' && pendingMusicSnap.gridHtml) {
      gridEl.style.display = '';
      gridEl.innerHTML = pendingMusicSnap.gridHtml;
      seenIds = {};
      gridEl.querySelectorAll('[data-post-id]').forEach(function(el) {
        var pid = el.getAttribute('data-post-id');
        if (pid) seenIds[String(pid)] = true;
      });
    }
    hasMore = Boolean(pendingMusicSnap.hasMore && pendingMusicSnap.nextCursor);
    nextCursor = pendingMusicSnap.nextCursor || null;
    if (loaderEl) loaderEl.style.display = hasMore ? 'flex' : 'none';
    var restoreMusicY = typeof pendingMusicSnap.scrollY === 'number' ? pendingMusicSnap.scrollY : 0;
    window.scrollTo(0, restoreMusicY);
    requestAnimationFrame(function() {
      window.scrollTo(0, restoreMusicY);
    });
  }

  if (loaderEl && hasMore && 'IntersectionObserver' in window) {
    activeObserver = new IntersectionObserver(function(entries) {
      for (var n = 0; n < entries.length; n++) {
        if (entries[n].isIntersecting) {
          loadMorePosts();
          break;
        }
      }
    }, { rootMargin: '240px 0px' });
    activeObserver.observe(loaderEl);
  }
})();`;

  return layout(`${displayTitle} — ${em.pageTitle} — ${t.common.appName}`, body, script, t, theme);
}
