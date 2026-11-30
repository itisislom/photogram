import { Translations } from '../languages/types';
import { ru } from '../languages/ru';
import { esc, safeJsonForScript } from './layout';

export const MUSIC_NOTE_ICON = `<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 18V5l12-2v13"/><circle cx="6" cy="18" r="3"/><circle cx="18" cy="16" r="3"/></svg>`;
const MUSIC_SEARCH_ICON = `<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>`;
const MUSIC_CLOSE_ICON = `<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>`;
const MUSIC_BACK_ICON = `<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><line x1="19" y1="12" x2="5" y2="12"/><polyline points="12 19 5 12 12 5"/></svg>`;
const MUSIC_PLAY_ICON = `<svg viewBox="0 0 24 24" width="16" height="16" fill="currentColor" aria-hidden="true"><polygon points="6 4 20 12 6 20 6 4"/></svg>`;
const MUSIC_PAUSE_ICON = `<svg viewBox="0 0 24 24" width="16" height="16" fill="currentColor" aria-hidden="true"><rect x="6" y="4" width="4" height="16" rx="1"/><rect x="14" y="4" width="4" height="16" rx="1"/></svg>`;
const MUSIC_CHECK_ICON = `<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="20 6 9 17 4 12"/></svg>`;

export function renderChooseMusicHtml(t: Translations = ru): string {
  return `
<div class="choosemusic-backdrop" id="chooseMusicModal" role="dialog" aria-modal="true" aria-labelledby="chooseMusicTitle" aria-hidden="true">
  <div class="choosemusic-sheet" id="chooseMusicSheet">
    <div class="choosemusic-header" id="chooseMusicHeader">
      <div class="choosemusic-grabber" id="chooseMusicGrabber"></div>
      <button type="button" class="choosemusic-back-btn" id="chooseMusicTrimBackBtn" style="display:none;" aria-label="${esc(t.post.back)}">${MUSIC_BACK_ICON}</button>
      <h2 class="choosemusic-title" id="chooseMusicTitle">${esc(t.post.chooseMusicTitle)}</h2>
      <button type="button" class="choosemusic-close-btn" id="chooseMusicCloseBtn" aria-label="${esc(t.common.close)}">${MUSIC_CLOSE_ICON}</button>
    </div>

    <div class="choosemusic-list-view" id="chooseMusicListView">
      <div class="choosemusic-search-wrap">
        <div class="choosemusic-search-box">
          <span class="choosemusic-search-icon">${MUSIC_SEARCH_ICON}</span>
          <input type="text" id="chooseMusicSearchInput" class="choosemusic-search-input" maxlength="80" autocomplete="off" spellcheck="false" placeholder="${esc(t.post.musicSearchPlaceholder)}" aria-label="${esc(t.post.musicSearchPlaceholder)}">
          <button type="button" class="choosemusic-clear-btn" id="chooseMusicClearBtn" style="display:none;" aria-label="${esc(t.common.close)}">${MUSIC_CLOSE_ICON}</button>
        </div>
      </div>
      <div class="choosemusic-section-row">
        <span class="choosemusic-section-label" id="chooseMusicSectionLabel">${esc(t.post.musicPopularHits)}</span>
        <span class="choosemusic-source-badge">iTunes</span>
      </div>
      <div class="choosemusic-list" id="chooseMusicList"></div>
    </div>

    <div class="choosemusic-trim-view" id="chooseMusicTrimView" style="display:none;">
      <div class="choosemusic-trim-track">
        <span class="choosemusic-cover choosemusic-trim-cover" id="chooseMusicTrimCover">${MUSIC_NOTE_ICON}</span>
        <span class="choosemusic-meta">
          <span class="choosemusic-track-title" id="chooseMusicTrimTrackTitle"></span>
          <span class="choosemusic-track-artist" id="chooseMusicTrimTrackArtist"></span>
        </span>
        <button type="button" class="choosemusic-preview-btn" id="chooseMusicTrimPlayBtn" aria-label="Play">${MUSIC_PAUSE_ICON}</button>
      </div>

      <div class="choosemusic-trim-times">
        <span class="choosemusic-trim-time" id="chooseMusicTrimStartText">0:00</span>
        <span class="choosemusic-trim-dur-pill" id="chooseMusicTrimDurText">15 ${esc(t.post.musicSecondsShort)}</span>
        <span class="choosemusic-trim-time" id="chooseMusicTrimEndText">0:15</span>
      </div>

      <div class="choosemusic-timeline" id="chooseMusicTimeline">
        <div class="choosemusic-waveform" id="chooseMusicWaveform"></div>
        <div class="choosemusic-trim-mask choosemusic-trim-mask-left" id="chooseMusicMaskLeft"></div>
        <div class="choosemusic-trim-mask choosemusic-trim-mask-right" id="chooseMusicMaskRight"></div>
        <div class="choosemusic-trim-box" id="chooseMusicTrimBox">
          <button type="button" class="choosemusic-trim-handle choosemusic-trim-handle-left" id="chooseMusicHandleLeft" aria-label="Trim start"></button>
          <div class="choosemusic-playhead" id="chooseMusicPlayhead"></div>
          <button type="button" class="choosemusic-trim-handle choosemusic-trim-handle-right" id="chooseMusicHandleRight" aria-label="Trim end"></button>
        </div>
      </div>

      <div class="choosemusic-presets" id="chooseMusicPresets">
        <button type="button" class="choosemusic-preset-btn" data-clip-len="10">10 ${esc(t.post.musicSecondsShort)}</button>
        <button type="button" class="choosemusic-preset-btn active" data-clip-len="15">15 ${esc(t.post.musicSecondsShort)}</button>
        <button type="button" class="choosemusic-preset-btn" data-clip-len="20">20 ${esc(t.post.musicSecondsShort)}</button>
        <button type="button" class="choosemusic-preset-btn" data-clip-len="30">30 ${esc(t.post.musicSecondsShort)}</button>
      </div>

      <div class="choosemusic-trim-actions">
        <button type="button" class="btn btn-secondary choosemusic-trim-change-btn" id="chooseMusicChangeTrackBtn">${esc(t.post.musicChangeTrack)}</button>
        <button type="button" class="btn btn-primary choosemusic-trim-done-btn" id="chooseMusicTrimDoneBtn">${esc(t.post.musicDone)}</button>
      </div>
    </div>
  </div>
</div>`;
}

export function renderChooseMusicScript(t: Translations = ru): string {
  const cfg = safeJsonForScript({
    chooseTitle: t.post.chooseMusicTitle,
    trimTitle: t.post.musicTrimTitle,
    popularHits: t.post.musicPopularHits,
    noResults: t.post.musicNoResults,
    loading: t.post.musicLoading,
    networkError: t.common.networkError,
    secShort: t.post.musicSecondsShort,
    playIcon: MUSIC_PLAY_ICON,
    pauseIcon: MUSIC_PAUSE_ICON,
    checkIcon: MUSIC_CHECK_ICON,
    noteIcon: MUSIC_NOTE_ICON,
  });

  return `
(function initChooseMusicModal() {
  var cfg = ${cfg};
  var MIN_CLIP_SEC = 5;
  var DEFAULT_DURATION = 30;
  var WAVE_BARS = 44;

  var modal = document.getElementById('chooseMusicModal');
  var sheet = document.getElementById('chooseMusicSheet');
  var headerEl = document.getElementById('chooseMusicHeader');
  var titleEl = document.getElementById('chooseMusicTitle');
  var trimBackBtn = document.getElementById('chooseMusicTrimBackBtn');
  var closeBtn = document.getElementById('chooseMusicCloseBtn');
  var listView = document.getElementById('chooseMusicListView');
  var trimView = document.getElementById('chooseMusicTrimView');
  var searchInput = document.getElementById('chooseMusicSearchInput');
  var clearBtn = document.getElementById('chooseMusicClearBtn');
  var sectionLabel = document.getElementById('chooseMusicSectionLabel');
  var listEl = document.getElementById('chooseMusicList');

  var trimCover = document.getElementById('chooseMusicTrimCover');
  var trimTrackTitle = document.getElementById('chooseMusicTrimTrackTitle');
  var trimTrackArtist = document.getElementById('chooseMusicTrimTrackArtist');
  var trimPlayBtn = document.getElementById('chooseMusicTrimPlayBtn');
  var trimStartText = document.getElementById('chooseMusicTrimStartText');
  var trimDurText = document.getElementById('chooseMusicTrimDurText');
  var trimEndText = document.getElementById('chooseMusicTrimEndText');
  var timelineEl = document.getElementById('chooseMusicTimeline');
  var waveformEl = document.getElementById('chooseMusicWaveform');
  var maskLeftEl = document.getElementById('chooseMusicMaskLeft');
  var maskRightEl = document.getElementById('chooseMusicMaskRight');
  var trimBoxEl = document.getElementById('chooseMusicTrimBox');
  var handleLeftEl = document.getElementById('chooseMusicHandleLeft');
  var handleRightEl = document.getElementById('chooseMusicHandleRight');
  var playheadEl = document.getElementById('chooseMusicPlayhead');
  var presetsEl = document.getElementById('chooseMusicPresets');
  var changeTrackBtn = document.getElementById('chooseMusicChangeTrackBtn');
  var trimDoneBtn = document.getElementById('chooseMusicTrimDoneBtn');

  if (!modal || !listEl) return;

  var onSelectCb = null;
  var currentSelectedId = '';
  var chartCache = null;
  var debounceTimer = null;
  var abortCtrl = null;
  var reqSeq = 0;

  var previewAudio = null;
  var previewTrackId = '';

  var trimMode = false;
  var trimTrack = null;
  var trimTotalDur = DEFAULT_DURATION;
  var trimStart = 0;
  var trimEnd = 15;
  var trimRaf = null;
  var trimPlaying = false;

  function fmtTime(sec) {
    var s = Math.max(0, Math.round(Number(sec) || 0));
    var m = Math.floor(s / 60);
    var r = s % 60;
    return m + ':' + (r < 10 ? '0' : '') + r;
  }

  function stopTrimLoopRaf() {
    if (trimRaf) {
      cancelAnimationFrame(trimRaf);
      trimRaf = null;
    }
  }

  function ensurePreviewAudio() {
    if (previewAudio) return previewAudio;
    previewAudio = new Audio();
    previewAudio.preload = 'auto';
    previewAudio.addEventListener('loadedmetadata', function() {
      if (!trimMode || !previewAudio) return;
      var d = Number(previewAudio.duration);
      if (Number.isFinite(d) && d > MIN_CLIP_SEC && d <= 35) {
        trimTotalDur = d;
        if (trimEnd > trimTotalDur) trimEnd = trimTotalDur;
        if (trimStart > trimEnd - MIN_CLIP_SEC) trimStart = Math.max(0, trimEnd - MIN_CLIP_SEC);
        renderTrimBox();
      }
    });
    previewAudio.addEventListener('ended', function() {
      if (trimMode && trimTrack) {
        startTrimPlayback(true);
        return;
      }
      previewTrackId = '';
      syncPreviewButtons();
    });
    previewAudio.addEventListener('error', function() {
      previewTrackId = '';
      trimPlaying = false;
      syncPreviewButtons();
      syncTrimPlayBtn();
    });
    return previewAudio;
  }

  function stopPreview() {
    stopTrimLoopRaf();
    previewTrackId = '';
    trimPlaying = false;
    if (previewAudio) {
      try {
        previewAudio.pause();
        previewAudio.removeAttribute('src');
        previewAudio.load();
      } catch (e) {}
    }
    syncPreviewButtons();
    syncTrimPlayBtn();
  }

  function syncPreviewButtons() {
    if (!listEl) return;
    listEl.querySelectorAll('.choosemusic-preview-btn').forEach(function(btn) {
      var tid = btn.getAttribute('data-track-id') || '';
      var playing = Boolean(!trimMode && previewTrackId && tid === previewTrackId);
      btn.classList.toggle('is-playing', playing);
      btn.innerHTML = playing ? cfg.pauseIcon : cfg.playIcon;
    });
  }

  function syncTrimPlayBtn() {
    if (!trimPlayBtn) return;
    trimPlayBtn.classList.toggle('is-playing', trimPlaying);
    trimPlayBtn.innerHTML = trimPlaying ? cfg.pauseIcon : cfg.playIcon;
  }

  function toggleListPreview(trackId) {
    if (!trackId) return;
    if (!trimMode && previewTrackId === trackId) {
      stopPreview();
      return;
    }
    stopPreview();
    var a = ensurePreviewAudio();
    previewTrackId = trackId;
    syncPreviewButtons();
    a.src = '/api/itunes/stream/' + encodeURIComponent(trackId);
    a.volume = 0.85;
    try {
      var p = a.play();
      if (p && typeof p.catch === 'function') {
        p.catch(function() {
          previewTrackId = '';
          syncPreviewButtons();
        });
      }
    } catch (e) {
      previewTrackId = '';
      syncPreviewButtons();
    }
  }

  function buildWaveform(trackId) {
    if (!waveformEl) return;
    while (waveformEl.firstChild) waveformEl.removeChild(waveformEl.firstChild);
    var seed = 0;
    var str = String(trackId || '1');
    for (var k = 0; k < str.length; k++) {
      seed = ((seed * 31) + str.charCodeAt(k)) % 100000;
    }
    for (var i = 0; i < WAVE_BARS; i++) {
      seed = (seed * 1664525 + 1013904223) % 4294967296;
      var wave = Math.sin((i / WAVE_BARS) * Math.PI) * 0.35;
      var rand = (seed % 1000) / 1000;
      var hPct = Math.round(22 + (rand * 0.6 + wave) * 72);
      hPct = Math.max(18, Math.min(96, hPct));
      var bar = document.createElement('span');
      bar.className = 'choosemusic-wave-bar';
      bar.style.height = hPct + '%';
      waveformEl.appendChild(bar);
    }
  }

  function renderTrimBox() {
    var dur = Math.max(MIN_CLIP_SEC, trimTotalDur);
    var leftPct = Math.max(0, Math.min(100, (trimStart / dur) * 100));
    var rightPct = Math.max(leftPct, Math.min(100, (trimEnd / dur) * 100));
    var widthPct = Math.max(0, rightPct - leftPct);

    if (trimBoxEl) {
      trimBoxEl.style.left = leftPct.toFixed(3) + '%';
      trimBoxEl.style.width = widthPct.toFixed(3) + '%';
    }
    if (maskLeftEl) maskLeftEl.style.width = leftPct.toFixed(3) + '%';
    if (maskRightEl) maskRightEl.style.width = Math.max(0, 100 - rightPct).toFixed(3) + '%';

    var clipLen = Math.max(MIN_CLIP_SEC, Math.round(trimEnd - trimStart));
    if (trimStartText) trimStartText.textContent = fmtTime(trimStart);
    if (trimEndText) trimEndText.textContent = fmtTime(trimEnd);
    if (trimDurText) trimDurText.textContent = clipLen + ' ' + cfg.secShort;

    if (presetsEl) {
      presetsEl.querySelectorAll('.choosemusic-preset-btn').forEach(function(btn) {
        var len = parseInt(btn.getAttribute('data-clip-len') || '0', 10);
        btn.classList.toggle('active', Math.abs((trimEnd - trimStart) - len) < 0.8);
      });
    }

    if (waveformEl) {
      var bars = waveformEl.children;
      for (var i = 0; i < bars.length; i++) {
        var frac = ((i + 0.5) / bars.length) * dur;
        bars[i].classList.toggle('in-range', frac >= trimStart && frac <= trimEnd);
      }
    }
  }

  function tickTrimPlayhead() {
    if (!trimMode || !previewAudio || !trimPlaying) {
      trimRaf = null;
      return;
    }
    var cur = Number(previewAudio.currentTime) || 0;
    if (cur >= trimEnd - 0.04 || cur < trimStart - 0.25) {
      try { previewAudio.currentTime = trimStart; } catch (e) {}
      cur = trimStart;
    }
    if (playheadEl) {
      var span = Math.max(0.1, trimEnd - trimStart);
      var pct = Math.max(0, Math.min(100, ((cur - trimStart) / span) * 100));
      playheadEl.style.left = pct.toFixed(2) + '%';
    }
    trimRaf = requestAnimationFrame(tickTrimPlayhead);
  }

  function startTrimPlayback(seekToStart) {
    if (!trimMode || !trimTrack) return;
    var a = ensurePreviewAudio();
    var targetSrc = '/api/itunes/stream/' + encodeURIComponent(trimTrack.id);
    if (previewTrackId !== trimTrack.id || !a.src || a.src.indexOf(targetSrc) === -1) {
      previewTrackId = trimTrack.id;
      a.src = targetSrc;
    }
    a.volume = 0.85;
    if (seekToStart) {
      try { a.currentTime = trimStart; } catch (e) {}
    }
    trimPlaying = true;
    syncTrimPlayBtn();
    try {
      var p = a.play();
      if (p && typeof p.then === 'function') {
        p.then(function() {
          if (!trimMode) return;
          if (seekToStart && Math.abs((a.currentTime || 0) - trimStart) > 0.35) {
            try { a.currentTime = trimStart; } catch (se) {}
          }
          stopTrimLoopRaf();
          trimRaf = requestAnimationFrame(tickTrimPlayhead);
        }).catch(function() {
          trimPlaying = false;
          syncTrimPlayBtn();
        });
      } else {
        stopTrimLoopRaf();
        trimRaf = requestAnimationFrame(tickTrimPlayhead);
      }
    } catch (e) {
      trimPlaying = false;
      syncTrimPlayBtn();
    }
  }

  function pauseTrimPlayback() {
    stopTrimLoopRaf();
    trimPlaying = false;
    if (previewAudio) {
      try { previewAudio.pause(); } catch (e) {}
    }
    syncTrimPlayBtn();
  }

  function showListView() {
    trimMode = false;
    trimTrack = null;
    stopPreview();
    if (listView) listView.style.display = 'flex';
    if (trimView) trimView.style.display = 'none';
    if (trimBackBtn) trimBackBtn.style.display = 'none';
    if (titleEl) titleEl.textContent = cfg.chooseTitle;
  }

  function openTrimmerForTrack(track) {
    if (!track || !track.id) return;
    stopPreview();
    trimMode = true;
    trimTrack = {
      id: String(track.id),
      title: String(track.title || ''),
      artist: String(track.artist || ''),
      cover_hash: String(track.cover_hash || '')
    };
    trimTotalDur = DEFAULT_DURATION;
    var initStart = typeof track.start === 'number' && Number.isFinite(track.start) && track.start >= 0 ? track.start : 0;
    var initEnd = typeof track.end === 'number' && Number.isFinite(track.end) && track.end - initStart >= MIN_CLIP_SEC
      ? Math.min(trimTotalDur, track.end)
      : Math.min(trimTotalDur, initStart + 15);
    trimStart = Math.max(0, Math.min(trimTotalDur - MIN_CLIP_SEC, initStart));
    trimEnd = Math.max(trimStart + MIN_CLIP_SEC, Math.min(trimTotalDur, initEnd));

    if (listView) listView.style.display = 'none';
    if (trimView) trimView.style.display = 'flex';
    if (trimBackBtn) trimBackBtn.style.display = 'inline-flex';
    if (titleEl) titleEl.textContent = cfg.trimTitle;
    if (trimTrackTitle) trimTrackTitle.textContent = trimTrack.title;
    if (trimTrackArtist) trimTrackArtist.textContent = (trimTrack.artist ? trimTrack.artist + ' • ' : '') + 'iTunes';
    if (trimCover) {
      while (trimCover.firstChild) trimCover.removeChild(trimCover.firstChild);
      var trimCoverId = (trimTrack.cover_hash && /^[0-9]{1,18}$/.test(trimTrack.cover_hash))
        ? trimTrack.cover_hash
        : (/^[0-9]{1,18}$/.test(trimTrack.id) ? trimTrack.id : '');
      if (trimCoverId) {
        var cImg = document.createElement('img');
        cImg.src = '/api/itunes/cover/' + encodeURIComponent(trimCoverId);
        cImg.alt = '';
        trimCover.appendChild(cImg);
      } else {
        trimCover.innerHTML = cfg.noteIcon;
      }
    }
    buildWaveform(trimTrack.id);
    renderTrimBox();
    startTrimPlayback(true);
  }

  (function bindTrimmerDrag() {
    if (!timelineEl || !trimBoxEl || !handleLeftEl || !handleRightEl) return;
    var dragKind = '';
    var dragOriginX = 0;
    var origStart = 0;
    var origEnd = 0;
    var timelineWidth = 1;

    function startTrimDrag(kind, clientX) {
      if (!trimMode) return;
      var rect = timelineEl.getBoundingClientRect();
      timelineWidth = Math.max(40, rect.width || 1);
      dragKind = kind;
      dragOriginX = clientX;
      origStart = trimStart;
      origEnd = trimEnd;
      trimBoxEl.classList.add('is-dragging');
    }

    function moveTrimDrag(clientX, ev) {
      if (!dragKind) return;
      if (ev && ev.cancelable) ev.preventDefault();
      var deltaSec = ((clientX - dragOriginX) / timelineWidth) * trimTotalDur;
      if (dragKind === 'move') {
        var span = origEnd - origStart;
        var nextStart = Math.max(0, Math.min(trimTotalDur - span, origStart + deltaSec));
        trimStart = Math.round(nextStart * 10) / 10;
        trimEnd = Math.round((trimStart + span) * 10) / 10;
      } else if (dragKind === 'left') {
        var nextL = Math.max(0, Math.min(origEnd - MIN_CLIP_SEC, origStart + deltaSec));
        trimStart = Math.round(nextL * 10) / 10;
      } else if (dragKind === 'right') {
        var nextR = Math.max(origStart + MIN_CLIP_SEC, Math.min(trimTotalDur, origEnd + deltaSec));
        trimEnd = Math.round(nextR * 10) / 10;
      }
      renderTrimBox();
    }

    function endTrimDrag() {
      if (!dragKind) return;
      dragKind = '';
      trimBoxEl.classList.remove('is-dragging');
      startTrimPlayback(true);
    }

    handleLeftEl.addEventListener('mousedown', function(e) {
      e.preventDefault();
      e.stopPropagation();
      startTrimDrag('left', e.clientX);
    });
    handleRightEl.addEventListener('mousedown', function(e) {
      e.preventDefault();
      e.stopPropagation();
      startTrimDrag('right', e.clientX);
    });
    trimBoxEl.addEventListener('mousedown', function(e) {
      if (e.target === handleLeftEl || e.target === handleRightEl) return;
      e.preventDefault();
      startTrimDrag('move', e.clientX);
    });
    window.addEventListener('mousemove', function(e) {
      if (!dragKind) return;
      moveTrimDrag(e.clientX, e);
    });
    window.addEventListener('mouseup', endTrimDrag);

    handleLeftEl.addEventListener('touchstart', function(e) {
      if (!e.touches || e.touches.length !== 1) return;
      e.stopPropagation();
      startTrimDrag('left', e.touches[0].clientX);
    }, { passive: true });
    handleRightEl.addEventListener('touchstart', function(e) {
      if (!e.touches || e.touches.length !== 1) return;
      e.stopPropagation();
      startTrimDrag('right', e.touches[0].clientX);
    }, { passive: true });
    trimBoxEl.addEventListener('touchstart', function(e) {
      if (!e.touches || e.touches.length !== 1) return;
      if (e.target === handleLeftEl || e.target === handleRightEl) return;
      startTrimDrag('move', e.touches[0].clientX);
    }, { passive: true });
    window.addEventListener('touchmove', function(e) {
      if (!dragKind || !e.touches || e.touches.length !== 1) return;
      moveTrimDrag(e.touches[0].clientX, e);
    }, { passive: false });
    window.addEventListener('touchend', endTrimDrag);
    window.addEventListener('touchcancel', endTrimDrag);
  })();

  if (presetsEl) {
    presetsEl.addEventListener('click', function(e) {
      var btn = e.target && e.target.closest ? e.target.closest('.choosemusic-preset-btn[data-clip-len]') : null;
      if (!btn || !trimMode) return;
      var targetLen = Math.min(trimTotalDur, Math.max(MIN_CLIP_SEC, parseInt(btn.getAttribute('data-clip-len') || '15', 10)));
      if (targetLen >= trimTotalDur - 0.1) {
        trimStart = 0;
        trimEnd = Math.round(trimTotalDur * 10) / 10;
      } else {
        if (trimStart + targetLen > trimTotalDur) {
          trimStart = Math.max(0, Math.round((trimTotalDur - targetLen) * 10) / 10);
        }
        trimEnd = Math.round(Math.min(trimTotalDur, trimStart + targetLen) * 10) / 10;
      }
      renderTrimBox();
      startTrimPlayback(true);
    });
  }

  if (trimPlayBtn) {
    trimPlayBtn.addEventListener('click', function() {
      if (trimPlaying) pauseTrimPlayback();
      else startTrimPlayback(false);
    });
  }

  if (trimBackBtn) {
    trimBackBtn.addEventListener('click', function() {
      showListView();
      if (!chartCache) loadTracks(searchInput ? searchInput.value : '');
    });
  }

  if (changeTrackBtn) {
    changeTrackBtn.addEventListener('click', function() {
      showListView();
      if (!chartCache) loadTracks(searchInput ? searchInput.value : '');
    });
  }

  if (trimDoneBtn) {
    trimDoneBtn.addEventListener('click', function() {
      if (!trimTrack) return;
      var chosen = {
        id: trimTrack.id,
        title: trimTrack.title,
        artist: trimTrack.artist,
        cover_hash: trimTrack.cover_hash,
        start: Math.round(trimStart * 100) / 100,
        end: Math.round(trimEnd * 100) / 100
      };
      var cb = onSelectCb;
      closeModal();
      if (typeof cb === 'function') cb(chosen);
    });
  }

  function renderStatus(text) {
    while (listEl.firstChild) listEl.removeChild(listEl.firstChild);
    var div = document.createElement('div');
    div.className = 'choosemusic-empty';
    div.textContent = text;
    listEl.appendChild(div);
  }

  function renderTracks(tracks) {
    while (listEl.firstChild) listEl.removeChild(listEl.firstChild);
    if (!Array.isArray(tracks) || tracks.length === 0) {
      renderStatus(cfg.noResults);
      return;
    }

    tracks.forEach(function(tr) {
      var row = document.createElement('div');
      row.className = 'choosemusic-row' + (currentSelectedId && String(tr.id) === String(currentSelectedId) ? ' is-selected' : '');
      row.setAttribute('data-track-id', String(tr.id));

      var mainBtn = document.createElement('button');
      mainBtn.type = 'button';
      mainBtn.className = 'choosemusic-row-main';

      var coverWrap = document.createElement('span');
      coverWrap.className = 'choosemusic-cover';
      var rowCoverId = (tr.cover_hash && /^[0-9]{1,18}$/.test(String(tr.cover_hash)))
        ? String(tr.cover_hash)
        : (/^[0-9]{1,18}$/.test(String(tr.id || '')) ? String(tr.id) : '');
      if (rowCoverId) {
        var img = document.createElement('img');
        img.src = '/api/itunes/cover/' + encodeURIComponent(rowCoverId);
        img.alt = '';
        img.loading = 'lazy';
        coverWrap.appendChild(img);
      } else {
        coverWrap.innerHTML = cfg.noteIcon;
      }

      var meta = document.createElement('span');
      meta.className = 'choosemusic-meta';
      var titleNode = document.createElement('span');
      titleNode.className = 'choosemusic-track-title';
      titleNode.textContent = String(tr.title || '');
      var artistNode = document.createElement('span');
      artistNode.className = 'choosemusic-track-artist';
      artistNode.textContent = String(tr.artist || '');
      meta.appendChild(titleNode);
      meta.appendChild(artistNode);

      mainBtn.appendChild(coverWrap);
      mainBtn.appendChild(meta);

      if (currentSelectedId && String(tr.id) === String(currentSelectedId)) {
        var chk = document.createElement('span');
        chk.className = 'choosemusic-selected-check';
        chk.innerHTML = cfg.checkIcon;
        mainBtn.appendChild(chk);
      }

      mainBtn.addEventListener('click', function() {
        openTrimmerForTrack({
          id: String(tr.id),
          title: String(tr.title || ''),
          artist: String(tr.artist || ''),
          cover_hash: String(tr.cover_hash || '')
        });
      });

      var playBtn = document.createElement('button');
      playBtn.type = 'button';
      playBtn.className = 'choosemusic-preview-btn' + (!trimMode && previewTrackId === String(tr.id) ? ' is-playing' : '');
      playBtn.setAttribute('data-track-id', String(tr.id));
      playBtn.setAttribute('aria-label', String(tr.title || 'Preview'));
      playBtn.innerHTML = (!trimMode && previewTrackId === String(tr.id)) ? cfg.pauseIcon : cfg.playIcon;
      playBtn.addEventListener('click', function(e) {
        e.preventDefault();
        e.stopPropagation();
        toggleListPreview(String(tr.id));
      });

      row.appendChild(mainBtn);
      row.appendChild(playBtn);
      listEl.appendChild(row);
    });
  }

  async function fetchItunesDirect(cleanQ, signal) {
    var url = cleanQ
      ? 'https://itunes.apple.com/search?term=' + encodeURIComponent(cleanQ) + '&media=music&entity=song&limit=25'
      : 'https://itunes.apple.com/us/rss/topsongs/limit=30/json';
    var r = await fetch(url, { method: 'GET', signal: signal });
    if (!r.ok) return null;
    var raw = await r.json();
    var out = [];
    var seen = {};
    if (cleanQ) {
      var list = raw && Array.isArray(raw.results) ? raw.results : [];
      for (var i = 0; i < list.length; i++) {
        var row = list[i];
        if (!row) continue;
        var idStr = row.trackId !== undefined && row.trackId !== null ? String(row.trackId).trim() : '';
        if (!/^[0-9]{1,18}$/.test(idStr) || seen[idStr]) continue;
        var title = typeof row.trackName === 'string' ? row.trackName.trim().slice(0, 120) : '';
        var artist = typeof row.artistName === 'string' ? row.artistName.trim().slice(0, 100) : '';
        if (!title || !artist || typeof row.previewUrl !== 'string' || !row.previewUrl.trim()) continue;
        seen[idStr] = true;
        var ms = Number(row.trackTimeMillis);
        var dur = Number.isFinite(ms) && ms > 0 ? Math.max(1, Math.min(3600, Math.round(ms / 1000))) : 30;
        out.push({ id: idStr, title: title, artist: artist, cover_hash: idStr, duration: dur, source: 'iTunes' });
      }
      return out;
    }
    var entries = raw && raw.feed && Array.isArray(raw.feed.entry) ? raw.feed.entry : [];
    for (var j = 0; j < entries.length; j++) {
      var en = entries[j];
      if (!en) continue;
      var eid = en.id && en.id.attributes && typeof en.id.attributes['im:id'] === 'string' ? en.id.attributes['im:id'].trim() : '';
      if (!/^[0-9]{1,18}$/.test(eid) || seen[eid]) continue;
      var etitle = en['im:name'] && typeof en['im:name'].label === 'string' ? en['im:name'].label.trim().slice(0, 120) : '';
      var eartist = en['im:artist'] && typeof en['im:artist'].label === 'string' ? en['im:artist'].label.trim().slice(0, 100) : '';
      if (!etitle || !eartist) continue;
      var links = Array.isArray(en.link) ? en.link : [];
      var hasPreview = false;
      for (var k = 0; k < links.length; k++) {
        var attrs = links[k] && links[k].attributes;
        if (attrs && attrs.rel === 'enclosure' && typeof attrs.href === 'string' && attrs.href.indexOf('https://') === 0) {
          hasPreview = true;
          break;
        }
      }
      if (!hasPreview) continue;
      seen[eid] = true;
      out.push({ id: eid, title: etitle, artist: eartist, cover_hash: eid, duration: 30, source: 'iTunes' });
    }
    return out;
  }

  async function loadTracks(query) {
    var cleanQ = String(query || '').trim();
    if (sectionLabel) {
      sectionLabel.textContent = cleanQ ? '' : cfg.popularHits;
    }
    if (!cleanQ && Array.isArray(chartCache)) {
      renderTracks(chartCache);
      return;
    }
    if (abortCtrl) {
      try { abortCtrl.abort(); } catch (e) {}
    }
    abortCtrl = typeof AbortController !== 'undefined' ? new AbortController() : null;
    var mySeq = ++reqSeq;
    renderStatus(cfg.loading);
    try {
      var endpoint = cleanQ
        ? '/api/itunes/search?q=' + encodeURIComponent(cleanQ)
        : '/api/itunes/chart';
      var res = await fetch(endpoint, {
        credentials: 'same-origin',
        signal: abortCtrl ? abortCtrl.signal : undefined
      });
      if (mySeq !== reqSeq) return;
      var tracks = [];
      var needDirectFallback = false;
      if (!res.ok) {
        if (res.status === 401 || res.status === 429) {
          renderStatus(cfg.networkError);
          return;
        }
        needDirectFallback = true;
      } else {
        var data = await res.json();
        if (mySeq !== reqSeq) return;
        tracks = data && Array.isArray(data.tracks) ? data.tracks : [];
        if ((data && data.upstream_error) || (!cleanQ && tracks.length === 0)) {
          needDirectFallback = true;
        }
      }
      if (needDirectFallback) {
        try {
          var directTracks = await fetchItunesDirect(cleanQ, abortCtrl ? abortCtrl.signal : undefined);
          if (mySeq !== reqSeq) return;
          if (Array.isArray(directTracks) && directTracks.length > 0) {
            tracks = directTracks;
          }
        } catch (fbErr) {
          if (fbErr && fbErr.name === 'AbortError') return;
        }
      }
      if (!cleanQ && tracks.length > 0) {
        chartCache = tracks;
      }
      renderTracks(tracks);
    } catch (err) {
      if (err && err.name === 'AbortError') return;
      if (mySeq === reqSeq) renderStatus(cfg.networkError);
    }
  }

  function closeModal() {
    trimMode = false;
    trimTrack = null;
    stopPreview();
    if (debounceTimer) {
      clearTimeout(debounceTimer);
      debounceTimer = null;
    }
    if (abortCtrl) {
      try { abortCtrl.abort(); } catch (e) {}
      abortCtrl = null;
    }
    reqSeq++;
    if (sheet) {
      sheet.style.transition = '';
      sheet.style.transform = '';
    }
    modal.classList.remove('visible');
    modal.setAttribute('aria-hidden', 'true');
    document.body.style.overflow = '';
  }

  window.openChooseMusicModal = function(opts) {
    opts = opts || {};
    onSelectCb = typeof opts.onSelect === 'function' ? opts.onSelect : null;
    currentSelectedId = opts.selectedId ? String(opts.selectedId) : '';
    if (window.pgPostMusic && window.pgPostMusic.stop) {
      window.pgPostMusic.stop();
    }
    if (sheet) {
      sheet.style.transition = '';
      sheet.style.transform = '';
    }
    if (searchInput) searchInput.value = '';
    if (clearBtn) clearBtn.style.display = 'none';
    modal.classList.add('visible');
    modal.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden';
    if (opts.openTrimmer && opts.selectedTrack && opts.selectedTrack.id) {
      openTrimmerForTrack(opts.selectedTrack);
    } else {
      showListView();
      loadTracks('');
    }
  };

  window.closeChooseMusicModal = closeModal;

  (function bindSheetSwipe() {
    if (!sheet || !headerEl) return;
    var dragging = false;
    var dragFromList = false;
    var startY = 0;
    var currentDy = 0;
    var startTs = 0;
    var closingBySwipe = false;

    function beginDrag(y, fromList) {
      if (closingBySwipe || !modal.classList.contains('visible')) return;
      dragging = true;
      dragFromList = Boolean(fromList);
      startY = y;
      currentDy = 0;
      startTs = Date.now();
      sheet.style.transition = 'none';
      headerEl.classList.add('is-dragging');
    }

    function moveDrag(y, ev) {
      if (!dragging) return;
      var dy = y - startY;
      if (dragFromList && dy <= 0) {
        dragging = false;
        sheet.style.transition = '';
        sheet.style.transform = '';
        headerEl.classList.remove('is-dragging');
        return;
      }
      if (dy < 0) dy = 0;
      currentDy = dy;
      if (dy > 0 && ev && ev.cancelable) ev.preventDefault();
      sheet.style.transform = 'translate3d(0, ' + Math.round(dy) + 'px, 0)';
    }

    function endDrag() {
      if (!dragging) return;
      dragging = false;
      headerEl.classList.remove('is-dragging');
      var elapsed = Math.max(1, Date.now() - startTs);
      var velocity = currentDy / elapsed;
      if (currentDy > 90 || (currentDy > 35 && velocity > 0.45)) {
        closingBySwipe = true;
        sheet.style.transition = 'transform 0.2s cubic-bezier(0.32, 0.72, 0, 1)';
        sheet.style.transform = 'translate3d(0, 100%, 0)';
        setTimeout(function() {
          closingBySwipe = false;
          closeModal();
        }, 190);
      } else {
        sheet.style.transition = 'transform 0.2s ease';
        sheet.style.transform = 'translate3d(0, 0, 0)';
        setTimeout(function() {
          if (sheet && !dragging && !closingBySwipe) {
            sheet.style.transition = '';
            sheet.style.transform = '';
          }
        }, 210);
      }
      currentDy = 0;
    }

    headerEl.addEventListener('touchstart', function(e) {
      if (!e.touches || e.touches.length !== 1) return;
      if (e.target && e.target.closest && e.target.closest('#chooseMusicCloseBtn, #chooseMusicTrimBackBtn')) return;
      beginDrag(e.touches[0].clientY, false);
    }, { passive: true });

    headerEl.addEventListener('touchmove', function(e) {
      if (!dragging || !e.touches || e.touches.length !== 1) return;
      moveDrag(e.touches[0].clientY, e);
    }, { passive: false });

    headerEl.addEventListener('touchend', endDrag);
    headerEl.addEventListener('touchcancel', endDrag);

    headerEl.addEventListener('mousedown', function(e) {
      if (e.button !== 0) return;
      if (e.target && e.target.closest && e.target.closest('#chooseMusicCloseBtn, #chooseMusicTrimBackBtn')) return;
      e.preventDefault();
      beginDrag(e.clientY, false);
    });

    window.addEventListener('mousemove', function(e) {
      if (!dragging) return;
      moveDrag(e.clientY, e);
    });

    window.addEventListener('mouseup', endDrag);

    listEl.addEventListener('touchstart', function(e) {
      if (!e.touches || e.touches.length !== 1) return;
      if (!trimMode && listEl.scrollTop <= 0) {
        beginDrag(e.touches[0].clientY, true);
      }
    }, { passive: true });

    listEl.addEventListener('touchmove', function(e) {
      if (!dragging || !dragFromList || !e.touches || e.touches.length !== 1) return;
      if (listEl.scrollTop > 0) {
        dragging = false;
        sheet.style.transition = '';
        sheet.style.transform = '';
        return;
      }
      moveDrag(e.touches[0].clientY, e);
    }, { passive: false });

    listEl.addEventListener('touchend', endDrag);
    listEl.addEventListener('touchcancel', endDrag);
  })();

  if (closeBtn) {
    closeBtn.addEventListener('click', closeModal);
  }
  modal.addEventListener('click', function(e) {
    if (e.target === modal) closeModal();
  });
  document.addEventListener('keydown', function(e) {
    if (e.key === 'Escape' && modal.classList.contains('visible')) {
      e.preventDefault();
      closeModal();
    }
  });

  if (searchInput) {
    searchInput.addEventListener('input', function() {
      var val = searchInput.value || '';
      if (clearBtn) clearBtn.style.display = val.length > 0 ? 'flex' : 'none';
      if (debounceTimer) clearTimeout(debounceTimer);
      debounceTimer = setTimeout(function() {
        debounceTimer = null;
        loadTracks(val);
      }, val.trim() ? 260 : 40);
    });
  }

  if (clearBtn && searchInput) {
    clearBtn.addEventListener('click', function() {
      searchInput.value = '';
      clearBtn.style.display = 'none';
      searchInput.focus();
      if (debounceTimer) clearTimeout(debounceTimer);
      loadTracks('');
    });
  }

  window.addEventListener('pagehide', stopPreview);
})();
`;
}
