import { User } from '../types';
import { layout, esc, safeJsonForScript } from './layout';
import { CLOSE_ICON } from './nav';
import { Translations } from '../languages/types';
import { ru } from '../languages/ru';

const FLASH_OFF_ICON = `<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="12.41 6.75 13 2 10.57 4.92"/><polyline points="18.57 12.91 21 10 15.66 10"/><polyline points="8 8 3 14 12 14 11 22 16 16"/><line x1="1" y1="1" x2="23" y2="23"/></svg>`;
const FLASH_ON_ICON = `<svg viewBox="0 0 24 24" width="22" height="22" fill="currentColor" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"/></svg>`;
const FLIP_CAM_ICON = `<svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M11 19H4a2 2 0 0 1-2-2V7a2 2 0 0 1 2-2h5"/><path d="M13 5h7a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2h-5"/><circle cx="12" cy="12" r="3"/><path d="m18 22-3-3 3-3"/><path d="m6 2 3 3-3 3"/></svg>`;
const CAM_OFF_ICON = `<svg viewBox="0 0 24 24" width="44" height="44" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2z"/><circle cx="12" cy="13" r="4"/></svg>`;
const ASPECT_RATIO_ICON = `<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="15 3 21 3 21 9"/><polyline points="9 21 3 21 3 15"/><line x1="21" y1="3" x2="14" y2="10"/><line x1="3" y1="21" x2="10" y2="14"/></svg>`;
const CHEVRON_DOWN_ICON = `<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><polyline points="6 9 12 15 18 9"/></svg>`;
const GALLERY_MINI_ICON = `<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="18" height="18" rx="3"/><circle cx="8.5" cy="8.5" r="1.5"/><polyline points="21 15 16 10 5 21"/></svg>`;

export function publishMenuPage(
  _currentUser: User,
  t: Translations = ru,
  theme?: string,
  storyMode: boolean = false
): string {
  const clientI18n = safeJsonForScript({
    cameraUnavailable: t.post.cameraUnavailable,
    cameraPermissionDenied: t.post.cameraPermissionDenied,
    cameraRetry: t.post.cameraRetry,
    aspectOriginal: t.post.aspectOriginal,
    choosePhotoBtn: t.stories.choosePhotoBtn,
    flashOnIcon: FLASH_ON_ICON,
    flashOffIcon: FLASH_OFF_ICON,
  });

  const body = `
<div class="publishmenu-screen${storyMode ? ' is-story-mode' : ''}" id="publishMenuScreen" data-story-mode="${storyMode ? '1' : '0'}">
  <div class="publishmenu-viewfinder" id="pmViewfinder">
    <div class="publishmenu-frame" id="pmCameraFrame">
      <video id="pmCameraVideo" class="publishmenu-video" playsinline autoplay muted></video>
      <div class="publishmenu-flash-fx" id="pmFlashFx" aria-hidden="true"></div>
    </div>
    <div class="publishmenu-zoom-badge" id="pmZoomBadge" aria-hidden="true">1.0x</div>

    <div class="publishmenu-fallback" id="pmFallback" style="display:none;">
      <div class="publishmenu-fallback-icon">${CAM_OFF_ICON}</div>
      <p class="publishmenu-fallback-text" id="pmFallbackText">${esc(t.post.cameraUnavailable)}</p>
      <div class="publishmenu-fallback-actions">
        <button type="button" class="btn btn-primary btn-sm" id="pmRetryCamBtn">${esc(t.post.cameraRetry)}</button>
        ${storyMode
          ? `<button type="button" class="btn btn-secondary btn-sm" id="pmFallbackGalleryBtn">${esc(t.stories.choosePhotoBtn)}</button>`
          : `<a href="/publishpost" class="btn btn-secondary btn-sm" id="pmFallbackDeviceBtn">PUBLISH FROM DEVICE</a>`}
      </div>
    </div>

    <header class="publishmenu-top-bar">
      <div class="publishmenu-top-slot">
        <a href="/feed" class="publishmenu-icon-btn" id="pmCloseBtn" aria-label="${esc(t.common.close)}">${CLOSE_ICON}</a>
      </div>
      <div class="publishmenu-aspect-wrap" id="pmAspectWrap"${storyMode ? ' style="display:none;"' : ''}>
        <button type="button" class="publishmenu-aspect-btn" id="pmAspectToggleBtn" aria-label="${esc(t.post.aspectRatioLabel)}" aria-haspopup="menu" aria-expanded="false">
          <span class="publishmenu-aspect-btn-icon">${ASPECT_RATIO_ICON}</span>
          <span class="publishmenu-aspect-btn-label" id="pmAspectLabel">9:16</span>
          <span class="publishmenu-aspect-btn-chevron">${CHEVRON_DOWN_ICON}</span>
        </button>
        <div class="publishmenu-aspect-menu" id="pmAspectMenu" role="menu" aria-hidden="true">
          <button type="button" class="crop-aspect-option" data-aspect="original" role="menuitem">
            <span class="crop-aspect-icon crop-aspect-icon-orig"></span>
            <span>${esc(t.post.aspectOriginal)}</span>
          </button>
          <button type="button" class="crop-aspect-option" data-aspect="1:1" role="menuitem">
            <span class="crop-aspect-icon crop-aspect-icon-1-1"></span>
            <span>1:1</span>
          </button>
          <button type="button" class="crop-aspect-option" data-aspect="4:5" role="menuitem">
            <span class="crop-aspect-icon crop-aspect-icon-4-5"></span>
            <span>4:5</span>
          </button>
          <button type="button" class="crop-aspect-option" data-aspect="3:4" role="menuitem">
            <span class="crop-aspect-icon crop-aspect-icon-3-4"></span>
            <span>3:4</span>
          </button>
          <button type="button" class="crop-aspect-option active" data-aspect="9:16" role="menuitem">
            <span class="crop-aspect-icon crop-aspect-icon-9-16"></span>
            <span>9:16</span>
          </button>
          <button type="button" class="crop-aspect-option" data-aspect="16:9" role="menuitem">
            <span class="crop-aspect-icon crop-aspect-icon-16-9"></span>
            <span>16:9</span>
          </button>
        </div>
      </div>
      <div class="publishmenu-top-slot publishmenu-top-slot-right">
        <button type="button" class="publishmenu-icon-btn" id="pmFlashBtn" aria-label="${esc(t.post.cameraFlash)}" aria-pressed="false">${FLASH_OFF_ICON}</button>
      </div>
    </header>

    <div class="publishmenu-controls-overlay${storyMode ? ' is-story-mode' : ''}">
      <div class="publishmenu-shutter-row">
        <div class="publishmenu-side-slot${storyMode ? ' publishmenu-story-gallery-slot' : ''}">
          ${storyMode ? `
          <input type="file" id="pmStoryGalleryInput" accept=".jpg,.jpeg,.jfif,.png,.webp,.gif,.heic,.heif,.avif,.bmp,.tif,.tiff,.jxl,.svg,.ico" style="display:none;">
          <button type="button" class="publishmenu-gallery-btn" id="pmStoryGalleryBtn" aria-label="${esc(t.stories.openGallery)}" title="${esc(t.stories.openGallery)}">
            <img id="pmStoryGalleryThumb" class="publishmenu-gallery-thumb" alt="" style="display:none;">
            <span class="publishmenu-gallery-icon" id="pmStoryGalleryIcon">${GALLERY_MINI_ICON}</span>
          </button>` : ''}
        </div>
        <button type="button" class="publishmenu-shutter-btn" id="pmShutterBtn" aria-label="${esc(t.post.cameraCapture)}" disabled>
          <span class="publishmenu-shutter-inner"></span>
        </button>
        <div class="publishmenu-side-slot">
          <button type="button" class="publishmenu-icon-btn publishmenu-flip-btn" id="pmFlipBtn" aria-label="${esc(t.post.cameraSwitch)}">${FLIP_CAM_ICON}</button>
        </div>
      </div>

      ${storyMode ? '' : `
      <nav class="publishmenu-mode-bar" aria-label="PHOTOGRAM MENU">
        <span class="publishmenu-mode-spacer" aria-hidden="true"></span>
        <span class="publishmenu-mode-item active" id="pmModeMenu">PHOTOGRAM MENU</span>
        <a href="/publishpost" class="publishmenu-mode-item publishmenu-mode-device" id="pmDeviceBtn">PUBLISH FROM DEVICE</a>
      </nav>`}
    </div>
  </div>
</div>`;

  const script = `
(function() {
  var params = new URLSearchParams(window.location.search || '');
  var isAppendMode = params.get('append') === '1';
  var isStoryMode = ${storyMode ? 'true' : 'false'} || params.get('mode') === 'story';
  var isMobileEnv = (window.innerWidth <= 768) || Boolean(window.matchMedia && window.matchMedia('(hover: none) and (pointer: coarse)').matches);
  if (!isMobileEnv && !isStoryMode) {
    window.location.replace(isAppendMode ? '/publishpost?resume=1' : '/publishpost');
    return;
  }

  var i18n = ${clientI18n};
  var ASPECT_STORAGE_KEY = 'pg_camera_aspect_mode';
  var VALID_ASPECTS = ['original', '1:1', '4:5', '3:4', '9:16', '16:9'];
  var MIN_IG_ASPECT = 9 / 16;
  var MAX_IG_ASPECT = 1.91;

  var screenEl = document.getElementById('publishMenuScreen');
  var frameEl = document.getElementById('pmCameraFrame');
  var videoEl = document.getElementById('pmCameraVideo');
  var viewfinder = document.getElementById('pmViewfinder');
  var flashFx = document.getElementById('pmFlashFx');
  var zoomBadge = document.getElementById('pmZoomBadge');
  var fallbackEl = document.getElementById('pmFallback');
  var fallbackText = document.getElementById('pmFallbackText');
  var retryBtn = document.getElementById('pmRetryCamBtn');
  var closeBtn = document.getElementById('pmCloseBtn');
  var flashBtn = document.getElementById('pmFlashBtn');
  var shutterBtn = document.getElementById('pmShutterBtn');
  var flipBtn = document.getElementById('pmFlipBtn');
  var deviceBtn = document.getElementById('pmDeviceBtn');
  var fallbackDeviceBtn = document.getElementById('pmFallbackDeviceBtn');
  var fallbackGalleryBtn = document.getElementById('pmFallbackGalleryBtn');
  var storyGalleryBtn = document.getElementById('pmStoryGalleryBtn');
  var storyGalleryThumb = document.getElementById('pmStoryGalleryThumb');
  var storyGalleryIcon = document.getElementById('pmStoryGalleryIcon');
  var storyGalleryInput = document.getElementById('pmStoryGalleryInput');
  var aspectWrap = document.getElementById('pmAspectWrap');
  var aspectToggleBtn = document.getElementById('pmAspectToggleBtn');
  var aspectLabelEl = document.getElementById('pmAspectLabel');
  var aspectMenu = document.getElementById('pmAspectMenu');

  function sanitizeAspectMode(val) {
    if (typeof val === 'string' && VALID_ASPECTS.indexOf(val) !== -1) return val;
    return '9:16';
  }

  function loadSavedAspectMode() {
    try {
      return sanitizeAspectMode(window.localStorage.getItem(ASPECT_STORAGE_KEY));
    } catch (e) {
      return '9:16';
    }
  }

  function saveAspectMode(mode) {
    try {
      window.localStorage.setItem(ASPECT_STORAGE_KEY, sanitizeAspectMode(mode));
    } catch (e) {}
  }

  var lockedRatio = 0;
  var aspectMode = isStoryMode ? '9:16' : loadSavedAspectMode();
  if (isStoryMode && aspectWrap) {
    aspectWrap.style.display = 'none';
  }
  if (isAppendMode) {
    var reqAspect = params.get('lockedAspect');
    if (reqAspect && VALID_ASPECTS.indexOf(reqAspect) !== -1) {
      aspectMode = reqAspect;
    }
    var reqRatio = parseFloat(params.get('lockedRatio') || '');
    if (aspectMode === 'original' && Number.isFinite(reqRatio) && reqRatio >= MIN_IG_ASPECT - 0.01 && reqRatio <= MAX_IG_ASPECT + 0.01) {
      lockedRatio = Math.max(MIN_IG_ASPECT, Math.min(MAX_IG_ASPECT, reqRatio));
    }
    if (aspectWrap) aspectWrap.style.display = 'none';
  }

  var activeStream = null;
  var activeTrack = null;
  var facingMode = 'environment';
  var preferredTorchDeviceId = '';
  var torchOn = false;
  var hwTorchActive = false;
  var flashBusy = false;
  var capturing = false;
  var camZoom = 1;
  var camMinZoom = 1;
  var camMaxZoom = 1;
  var pinchDist0 = 0;
  var pinchZoom0 = 1;
  var zoomBadgeTimer = null;

  function getAspectLabel(mode) {
    if (mode === 'original') return i18n.aspectOriginal;
    return mode;
  }

  function getTargetAspectRatio() {
    if (aspectMode === '1:1') return 1;
    if (aspectMode === '4:5') return 4 / 5;
    if (aspectMode === '3:4') return 3 / 4;
    if (aspectMode === '9:16') return 9 / 16;
    if (aspectMode === '16:9') return 16 / 9;
    if (lockedRatio > 0) return lockedRatio;
    if (videoEl && videoEl.videoWidth > 0 && videoEl.videoHeight > 0) {
      var natR = videoEl.videoWidth / videoEl.videoHeight;
      return Math.max(MIN_IG_ASPECT, Math.min(MAX_IG_ASPECT, natR));
    }
    var cw = viewfinder ? viewfinder.clientWidth : window.innerWidth;
    var ch = viewfinder ? viewfinder.clientHeight : window.innerHeight;
    if (cw > 0 && ch > 0) {
      return Math.max(MIN_IG_ASPECT, Math.min(MAX_IG_ASPECT, cw / ch));
    }
    return 9 / 16;
  }

  function layoutCameraFrame() {
    if (!frameEl || !viewfinder) return;
    var cw = viewfinder.clientWidth || window.innerWidth || 360;
    var ch = viewfinder.clientHeight || window.innerHeight || 640;
    var targetR = getTargetAspectRatio();

    var topInset = 72;
    var bottomInset = 152;
    var safeH = Math.max(140, ch - topInset - bottomInset);
    var isFullLike = aspectMode === '9:16' && ch > cw;

    var w = cw;
    var h = ch;
    var topPos = 0;

    if (isFullLike) {
      w = cw;
      h = w / targetR;
      if (h > ch) {
        h = ch;
        w = h * targetR;
      }
      topPos = Math.round((ch - h) / 2);
      frameEl.classList.remove('is-cropped');
      frameEl.classList.add('is-full');
    } else {
      w = cw;
      h = w / targetR;
      if (h > safeH) {
        h = safeH;
        w = h * targetR;
      }
      if (w > cw) {
        w = cw;
        h = w / targetR;
      }
      topPos = Math.round(topInset + (safeH - h) / 2);
      frameEl.classList.remove('is-full');
      frameEl.classList.add('is-cropped');
    }

    w = Math.max(80, Math.round(w));
    h = Math.max(80, Math.round(h));
    var leftPos = Math.round((cw - w) / 2);

    frameEl.style.width = w + 'px';
    frameEl.style.height = h + 'px';
    frameEl.style.left = leftPos + 'px';
    frameEl.style.top = topPos + 'px';
    frameEl.setAttribute('data-aspect', aspectMode);
  }

  function closeAspectMenu() {
    if (aspectMenu) {
      aspectMenu.classList.remove('visible');
      aspectMenu.setAttribute('aria-hidden', 'true');
    }
    if (aspectToggleBtn) {
      aspectToggleBtn.setAttribute('aria-expanded', 'false');
    }
  }

  function updateAspectUI() {
    if (aspectLabelEl) aspectLabelEl.textContent = getAspectLabel(aspectMode);
    if (aspectMenu) {
      aspectMenu.querySelectorAll('.crop-aspect-option[data-aspect]').forEach(function(btn) {
        if (btn.getAttribute('data-aspect') === aspectMode) btn.classList.add('active');
        else btn.classList.remove('active');
      });
    }
    layoutCameraFrame();
  }

  function setAspectMode(nextMode, persist) {
    aspectMode = sanitizeAspectMode(nextMode);
    if (persist && !isAppendMode) {
      saveAspectMode(aspectMode);
    }
    updateAspectUI();
  }

  function handleDocClick(e) {
    if (!screenEl || !document.body.contains(screenEl)) return;
    if (aspectWrap && !aspectWrap.contains(e.target)) {
      closeAspectMenu();
    }
  }

  function handleKeyDown(e) {
    if (!screenEl || !document.body.contains(screenEl)) return;
    if (e.key === 'Escape') closeAspectMenu();
  }

  function handleResize() {
    if (!screenEl || !document.body.contains(screenEl)) return;
    layoutCameraFrame();
  }

  function handleVisibilityChange() {
    if (document.hidden) stopStream();
  }

  function stopActiveTracks() {
    if (activeStream) {
      try {
        activeStream.getTracks().forEach(function(tr) {
          try { tr.stop(); } catch (e) {}
        });
      } catch (e) {}
      activeStream = null;
      activeTrack = null;
    }
    if (videoEl) {
      try { videoEl.srcObject = null; } catch (e) {}
    }
    window.__pgActiveCameraStream = null;
  }

  function stopStream() {
    stopActiveTracks();
    window.removeEventListener('resize', handleResize);
    window.removeEventListener('orientationchange', handleResize);
    window.removeEventListener('pagehide', stopStream);
    document.removeEventListener('click', handleDocClick);
    document.removeEventListener('keydown', handleKeyDown);
    document.removeEventListener('visibilitychange', handleVisibilityChange);
  }

  window.__pgStopCameraStream = stopStream;

  function updateFlashBtnUI() {
    if (!flashBtn) return;
    flashBtn.innerHTML = torchOn ? i18n.flashOnIcon : i18n.flashOffIcon;
    flashBtn.setAttribute('aria-pressed', torchOn ? 'true' : 'false');
    if (torchOn) flashBtn.classList.add('is-active');
    else flashBtn.classList.remove('is-active');
  }

  function syncTrackCapabilities(track) {
    camZoom = 1;
    camMinZoom = 1;
    camMaxZoom = 1;
    if (!track || typeof track.getCapabilities !== 'function') return null;
    try {
      var caps = track.getCapabilities();
      if (caps && caps.zoom && typeof caps.zoom.max === 'number' && caps.zoom.max > 1) {
        camMinZoom = typeof caps.zoom.min === 'number' ? caps.zoom.min : 1;
        camMaxZoom = Math.min(6, caps.zoom.max);
        camZoom = camMinZoom;
      }
      return caps || null;
    } catch (ce) {
      return null;
    }
  }

  async function tryApplyTrackTorch(track, enable) {
    if (!track || typeof track.applyConstraints !== 'function') return false;
    var caps = null;
    try {
      if (typeof track.getCapabilities === 'function') caps = track.getCapabilities();
    } catch (ce) {}
    if (caps && caps.torch === false) return false;

    var attempts = [
      { advanced: [{ torch: enable }] },
      { torch: enable }
    ];
    for (var i = 0; i < attempts.length; i++) {
      try {
        await track.applyConstraints(attempts[i]);
        var st = null;
        try {
          if (typeof track.getSettings === 'function') st = track.getSettings();
        } catch (se) {}
        if (st && st.torch === enable) return true;
        if ((!st || st.torch === undefined) && caps && caps.torch === true) return true;
      } catch (ae) {}
    }
    return false;
  }

  async function bindStreamToVideo(stream, nextFacing) {
    activeStream = stream;
    window.__pgActiveCameraStream = stream;
    var tracks = stream.getVideoTracks ? stream.getVideoTracks() : [];
    activeTrack = tracks[0] || null;
    if (videoEl) {
      videoEl.srcObject = stream;
      if (nextFacing === 'user') videoEl.classList.add('is-mirrored');
      else videoEl.classList.remove('is-mirrored');
      try { await videoEl.play(); } catch (pe) {}
    }
    layoutCameraFrame();
    return syncTrackCapabilities(activeTrack);
  }

  async function probeTorchBackCamera() {
    if (!navigator.mediaDevices || typeof navigator.mediaDevices.enumerateDevices !== 'function') return false;
    var currentId = '';
    try {
      if (activeTrack && typeof activeTrack.getSettings === 'function') {
        currentId = activeTrack.getSettings().deviceId || '';
      }
    } catch (se) {}

    var devices = [];
    try {
      devices = await navigator.mediaDevices.enumerateDevices();
    } catch (de) {
      return false;
    }

    var candidates = [];
    for (var i = 0; i < devices.length; i++) {
      var d = devices[i];
      if (!d || d.kind !== 'videoinput' || !d.deviceId || d.deviceId === currentId) continue;
      var lbl = String(d.label || '').toLowerCase();
      if (/front|user|selfie|facetime|перед/.test(lbl)) continue;
      var score = /back|rear|environment|тыл|задн|\b0\b/.test(lbl) ? 0 : 1;
      candidates.push({ id: d.deviceId, score: score });
    }
    if (candidates.length === 0) return false;
    candidates.sort(function(a, b) { return a.score - b.score; });

    stopActiveTracks();
    for (var j = 0; j < candidates.length; j++) {
      var devId = candidates[j].id;
      var probeStream = null;
      try {
        probeStream = await navigator.mediaDevices.getUserMedia({
          video: { deviceId: { exact: devId }, width: { ideal: 1920 }, height: { ideal: 1080 } },
          audio: false
        });
      } catch (e1) {
        try {
          probeStream = await navigator.mediaDevices.getUserMedia({
            video: { deviceId: { exact: devId } },
            audio: false
          });
        } catch (e2) {
          probeStream = null;
        }
      }
      if (!probeStream) continue;

      var probeTracks = probeStream.getVideoTracks ? probeStream.getVideoTracks() : [];
      var probeTrack = probeTracks[0] || null;
      var ok = await tryApplyTrackTorch(probeTrack, true);
      if (ok) {
        preferredTorchDeviceId = devId;
        await bindStreamToVideo(probeStream, 'environment');
        return true;
      }
      try {
        probeStream.getTracks().forEach(function(tr) { try { tr.stop(); } catch (te) {} });
      } catch (pe) {}
    }

    await startCamera('environment');
    return false;
  }

  function showFallback(msg) {
    closeAspectMenu();
    if (fallbackText) fallbackText.textContent = msg || i18n.cameraUnavailable;
    if (fallbackEl) fallbackEl.style.display = 'flex';
    if (shutterBtn) shutterBtn.disabled = true;
    if (flashBtn) {
      torchOn = false;
      hwTorchActive = false;
      flashBtn.disabled = true;
      updateFlashBtnUI();
    }
  }

  function hideFallback() {
    if (fallbackEl) fallbackEl.style.display = 'none';
  }

  function showZoomIndicator(val) {
    if (!zoomBadge) return;
    zoomBadge.textContent = val.toFixed(1) + 'x';
    zoomBadge.classList.add('visible');
    if (zoomBadgeTimer) clearTimeout(zoomBadgeTimer);
    zoomBadgeTimer = setTimeout(function() {
      if (zoomBadge) zoomBadge.classList.remove('visible');
    }, 900);
  }

  async function startCamera(nextFacing) {
    stopActiveTracks();

    hideFallback();
    torchOn = false;
    hwTorchActive = false;
    camZoom = 1;
    camMinZoom = 1;
    camMaxZoom = 1;
    if (flashBtn) {
      flashBtn.disabled = true;
      updateFlashBtnUI();
    }
    if (shutterBtn) shutterBtn.disabled = true;

    if (!navigator.mediaDevices || typeof navigator.mediaDevices.getUserMedia !== 'function') {
      showFallback(i18n.cameraUnavailable);
      return;
    }

    var stream = null;
    if (nextFacing === 'environment' && preferredTorchDeviceId) {
      try {
        stream = await navigator.mediaDevices.getUserMedia({
          video: {
            deviceId: { exact: preferredTorchDeviceId },
            width: { ideal: 1920 },
            height: { ideal: 1080 }
          },
          audio: false
        });
      } catch (ep) {
        preferredTorchDeviceId = '';
        stream = null;
      }
    }
    if (!stream) {
      try {
        stream = await navigator.mediaDevices.getUserMedia({
          video: {
            facingMode: { ideal: nextFacing },
            width: { ideal: 1920 },
            height: { ideal: 1080 }
          },
          audio: false
        });
      } catch (err1) {
        try {
          stream = await navigator.mediaDevices.getUserMedia({ video: true, audio: false });
        } catch (err2) {
          var denied = err2 && (err2.name === 'NotAllowedError' || err2.name === 'PermissionDeniedError');
          showFallback(denied ? i18n.cameraPermissionDenied : i18n.cameraUnavailable);
          return;
        }
      }
    }

    var caps = await bindStreamToVideo(stream, nextFacing);
    if (nextFacing === 'environment' && caps && caps.torch === true && activeTrack && typeof activeTrack.getSettings === 'function') {
      try {
        var st = activeTrack.getSettings();
        if (st && st.deviceId) preferredTorchDeviceId = st.deviceId;
      } catch (se) {}
    }

    if (flashBtn) flashBtn.disabled = false;
    if (shutterBtn) shutterBtn.disabled = false;
  }

  function savePendingCapture(blob, capturedAspect) {
    return new Promise(function(resolve, reject) {
      if (typeof indexedDB === 'undefined') return reject(new Error('no_idb'));
      var req = indexedDB.open('pg_camera_handoff', 1);
      req.onupgradeneeded = function() {
        var db = req.result;
        if (!db.objectStoreNames.contains('pending')) {
          db.createObjectStore('pending');
        }
      };
      req.onsuccess = function() {
        var db = req.result;
        var tx = db.transaction('pending', 'readwrite');
        var store = tx.objectStore('pending');
        store.put({
          blob: blob,
          type: blob.type || 'image/jpeg',
          name: 'camera_' + Date.now() + '.jpg',
          aspectMode: sanitizeAspectMode(capturedAspect),
          createdAt: Date.now()
        }, 'latest');
        tx.oncomplete = function() {
          try { db.close(); } catch (e) {}
          resolve();
        };
        tx.onerror = function() {
          try { db.close(); } catch (e) {}
          reject(tx.error || new Error('tx_err'));
        };
      };
      req.onerror = function() {
        reject(req.error || new Error('idb_err'));
      };
    });
  }

  function openStoriesFrontDb() {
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

  function makeMiniThumbDataUrl(blob) {
    return new Promise(function(resolve) {
      try {
        var objUrl = URL.createObjectURL(blob);
        var im = new Image();
        im.onload = function() {
          try {
            var maxSide = 180;
            var w = im.naturalWidth || 1;
            var h = im.naturalHeight || 1;
            var sc = Math.min(1, maxSide / Math.max(w, h));
            var cw = Math.max(1, Math.round(w * sc));
            var ch = Math.max(1, Math.round(h * sc));
            var cv = document.createElement('canvas');
            cv.width = cw;
            cv.height = ch;
            var c2 = cv.getContext('2d');
            if (c2) c2.drawImage(im, 0, 0, cw, ch);
            var out = cv.toDataURL('image/jpeg', 0.8);
            URL.revokeObjectURL(objUrl);
            resolve(out);
          } catch (e1) {
            URL.revokeObjectURL(objUrl);
            resolve('');
          }
        };
        im.onerror = function() {
          URL.revokeObjectURL(objUrl);
          resolve('');
        };
        im.src = objUrl;
      } catch (e0) {
        resolve('');
      }
    });
  }

  async function saveStoryDraftAndThumb(blob, source) {
    var thumbDataUrl = await makeMiniThumbDataUrl(blob);
    var db = await openStoriesFrontDb();
    await new Promise(function(resolve, reject) {
      var tx = db.transaction(['draft', 'thumb'], 'readwrite');
      tx.objectStore('draft').put({
        blob: blob,
        type: blob.type || 'image/jpeg',
        name: (source === 'gallery' ? 'gallery_' : 'camera_') + Date.now() + '.jpg',
        source: source || 'camera',
        createdAt: Date.now()
      }, 'latest');
      if (thumbDataUrl) {
        tx.objectStore('thumb').put({
          dataUrl: thumbDataUrl,
          updatedAt: Date.now()
        }, 'latest');
      }
      tx.oncomplete = function() {
        try { db.close(); } catch (e) {}
        resolve();
      };
      tx.onerror = function() {
        try { db.close(); } catch (e) {}
        reject(tx.error || new Error('tx_err'));
      };
    });
  }

  async function hydrateStoryGalleryThumb() {
    if (!isStoryMode || !storyGalleryThumb) return;
    try {
      var db = await openStoriesFrontDb();
      var rec = await new Promise(function(resolve) {
        var tx = db.transaction('thumb', 'readonly');
        var r = tx.objectStore('thumb').get('latest');
        r.onsuccess = function() {
          try { db.close(); } catch (e) {}
          resolve(r.result || null);
        };
        r.onerror = function() {
          try { db.close(); } catch (e) {}
          resolve(null);
        };
      });
      if (rec && rec.dataUrl && typeof rec.dataUrl === 'string' && rec.dataUrl.indexOf('data:image/') === 0) {
        storyGalleryThumb.src = rec.dataUrl;
        storyGalleryThumb.style.display = 'block';
        if (storyGalleryIcon) storyGalleryIcon.style.display = 'none';
      }
    } catch (e) {}
  }

  async function capturePhoto() {
    if (capturing || !videoEl || !activeStream) return;
    var vw = videoEl.videoWidth || 0;
    var vh = videoEl.videoHeight || 0;
    if (vw < 2 || vh < 2) return;

    closeAspectMenu();
    capturing = true;
    if (shutterBtn) shutterBtn.disabled = true;
    var screenFlashWait = false;
    if (torchOn && !hwTorchActive && flashFx) {
      flashFx.classList.add('active', 'screen-fill');
      screenFlashWait = true;
      await new Promise(function(resolve) { setTimeout(resolve, 160); });
    } else if (flashFx) {
      flashFx.classList.add('active');
      setTimeout(function() { if (flashFx) flashFx.classList.remove('active'); }, 180);
    }

    try {
      var targetR = getTargetAspectRatio();
      var videoR = vw / vh;
      var sx = 0;
      var sy = 0;
      var sw = vw;
      var sh = vh;

      if (videoR > targetR) {
        sh = vh;
        sw = Math.max(1, Math.min(vw, Math.round(vh * targetR)));
        sx = Math.round((vw - sw) / 2);
        sy = 0;
      } else {
        sw = vw;
        sh = Math.max(1, Math.min(vh, Math.round(vw / targetR)));
        sx = 0;
        sy = Math.round((vh - sh) / 2);
      }

      var outW = sw;
      var outH = sh;
      var maxSide = 1920;
      if (outW > maxSide || outH > maxSide) {
        var k = Math.min(maxSide / outW, maxSide / outH);
        outW = Math.max(1, Math.round(outW * k));
        outH = Math.max(1, Math.round(outH * k));
      }

      var canvas = document.createElement('canvas');
      canvas.width = outW;
      canvas.height = outH;
      var ctx = canvas.getContext('2d');
      if (!ctx) throw new Error('canvas');
      ctx.imageSmoothingEnabled = true;
      ctx.imageSmoothingQuality = 'high';
      if (facingMode === 'user') {
        ctx.translate(outW, 0);
        ctx.scale(-1, 1);
      }
      ctx.drawImage(videoEl, sx, sy, sw, sh, 0, 0, outW, outH);

      var blob = await new Promise(function(resolve, reject) {
        canvas.toBlob(function(b) {
          if (b) resolve(b);
          else reject(new Error('blob'));
        }, 'image/jpeg', 0.92);
      });

      if (isStoryMode) {
        await saveStoryDraftAndThumb(blob, 'camera');
      } else {
        await savePendingCapture(blob, aspectMode);
      }
      if (screenFlashWait && flashFx) {
        flashFx.classList.remove('active', 'screen-fill');
      }
      stopStream();
      var nextUrl = isStoryMode
        ? '/publishstories?captured=1'
        : (isAppendMode ? '/publishpost?captured=1&append=1' : '/publishpost?captured=1');
      if (window.spaNavigate) window.spaNavigate(nextUrl);
      else window.location.href = nextUrl;
    } catch (err) {
      if (flashFx) flashFx.classList.remove('active', 'screen-fill');
      capturing = false;
      if (shutterBtn) shutterBtn.disabled = false;
    }
  }

  if (videoEl) {
    videoEl.addEventListener('loadedmetadata', layoutCameraFrame);
    videoEl.addEventListener('resize', layoutCameraFrame);
  }

  if (aspectToggleBtn && aspectMenu) {
    aspectToggleBtn.addEventListener('click', function(e) {
      e.preventDefault();
      e.stopPropagation();
      var open = !aspectMenu.classList.contains('visible');
      if (open) {
        aspectMenu.classList.add('visible');
        aspectMenu.setAttribute('aria-hidden', 'false');
        aspectToggleBtn.setAttribute('aria-expanded', 'true');
      } else {
        closeAspectMenu();
      }
    });

    aspectMenu.addEventListener('click', function(e) {
      var btn = e.target && e.target.closest ? e.target.closest('.crop-aspect-option[data-aspect]') : null;
      if (!btn) return;
      e.preventDefault();
      e.stopPropagation();
      var nextMode = btn.getAttribute('data-aspect') || 'original';
      setAspectMode(nextMode, true);
      closeAspectMenu();
    });
  }

  if (shutterBtn) {
    shutterBtn.addEventListener('click', function() {
      capturePhoto();
    });
  }

  if (flipBtn) {
    flipBtn.addEventListener('click', function() {
      facingMode = facingMode === 'environment' ? 'user' : 'environment';
      startCamera(facingMode);
    });
  }

  if (flashBtn) {
    flashBtn.addEventListener('click', async function() {
      if (!activeTrack || flashBusy) return;
      flashBusy = true;
      flashBtn.disabled = true;
      try {
        var nextTorch = !torchOn;
        if (nextTorch) {
          var applied = await tryApplyTrackTorch(activeTrack, true);
          if (!applied && facingMode === 'environment') {
            applied = await probeTorchBackCamera();
          }
          torchOn = true;
          hwTorchActive = applied;
        } else {
          var turnedOff = true;
          if (hwTorchActive) {
            turnedOff = await tryApplyTrackTorch(activeTrack, false);
          }
          torchOn = false;
          hwTorchActive = false;
          if (!turnedOff) {
            await startCamera(facingMode);
          }
        }
        updateFlashBtnUI();
      } finally {
        flashBusy = false;
        if (activeTrack) flashBtn.disabled = false;
      }
    });
  }

  if (retryBtn) {
    retryBtn.addEventListener('click', function() {
      startCamera(facingMode);
    });
  }

  if (isAppendMode) {
    if (closeBtn) closeBtn.setAttribute('href', '/publishpost?resume=1');
    if (deviceBtn) deviceBtn.setAttribute('href', '/publishpost?resume=1');
    if (fallbackDeviceBtn) fallbackDeviceBtn.setAttribute('href', '/publishpost?resume=1');
  }

  if (closeBtn) {
    closeBtn.addEventListener('click', function(e) {
      stopStream();
      if (isStoryMode) {
        e.preventDefault();
        if (window.__pgPrevSpaUrl === '/feed' && window.history.length > 1) {
          window.history.back();
          return;
        }
        if (window.spaNavigate) window.spaNavigate('/feed');
        else window.location.href = '/feed';
        return;
      }
      if (isAppendMode) {
        e.preventDefault();
        if (window.spaNavigate) window.spaNavigate('/publishpost?resume=1');
        else window.location.href = '/publishpost?resume=1';
        return;
      }
      if (window.history.length > 1 && document.referrer && document.referrer.indexOf(window.location.origin) === 0) {
        e.preventDefault();
        window.history.back();
      }
    });
  }

  if (deviceBtn) {
    deviceBtn.addEventListener('click', function() {
      stopStream();
    });
  }

  if (fallbackDeviceBtn) {
    fallbackDeviceBtn.addEventListener('click', function() {
      stopStream();
    });
  }

  function openStoryGalleryPicker() {
    if (!storyGalleryInput) return;
    storyGalleryInput.value = '';
    storyGalleryInput.click();
  }

  if (storyGalleryBtn) {
    storyGalleryBtn.addEventListener('click', function(e) {
      e.preventDefault();
      e.stopPropagation();
      openStoryGalleryPicker();
    });
  }

  if (fallbackGalleryBtn) {
    fallbackGalleryBtn.addEventListener('click', function(e) {
      e.preventDefault();
      openStoryGalleryPicker();
    });
  }

  if (storyGalleryInput) {
    storyGalleryInput.addEventListener('change', async function() {
      var file = this.files && this.files[0];
      if (!file) return;
      try {
        file = await window.pgPrepareImage(file);
      } catch (prepErr) {
        if (window.showAppToast) window.showAppToast(${safeJsonForScript(t.messages.errInvalidImage)});
        return;
      }
      try {
        await saveStoryDraftAndThumb(file, 'gallery');
        stopStream();
        if (window.spaNavigate) window.spaNavigate('/publishstories?picked=1');
        else window.location.href = '/publishstories?picked=1';
      } catch (e) {}
    });
  }

  if (viewfinder) {
    viewfinder.addEventListener('touchstart', function(e) {
      if (e.touches && e.touches.length === 2 && camMaxZoom > camMinZoom) {
        var t1 = e.touches[0];
        var t2 = e.touches[1];
        pinchDist0 = Math.hypot(t1.clientX - t2.clientX, t1.clientY - t2.clientY);
        pinchZoom0 = camZoom;
      }
    }, { passive: true });

    viewfinder.addEventListener('touchmove', function(e) {
      if (e.touches && e.touches.length === 2 && pinchDist0 > 0 && activeTrack && camMaxZoom > camMinZoom) {
        if (e.cancelable) e.preventDefault();
        var t1 = e.touches[0];
        var t2 = e.touches[1];
        var d = Math.hypot(t1.clientX - t2.clientX, t1.clientY - t2.clientY);
        var nextZ = Math.max(camMinZoom, Math.min(camMaxZoom, pinchZoom0 * (d / pinchDist0)));
        if (Math.abs(nextZ - camZoom) >= 0.05) {
          camZoom = nextZ;
          showZoomIndicator(camZoom);
          try {
            activeTrack.applyConstraints({ advanced: [{ zoom: camZoom }] }).catch(function() {});
          } catch (ze) {}
        }
      }
    }, { passive: false });

    viewfinder.addEventListener('touchend', function(e) {
      if (!e.touches || e.touches.length < 2) pinchDist0 = 0;
    }, { passive: true });
  }

  window.addEventListener('resize', handleResize);
  window.addEventListener('orientationchange', handleResize);
  window.addEventListener('pagehide', stopStream);
  document.addEventListener('click', handleDocClick);
  document.addEventListener('keydown', handleKeyDown);
  document.addEventListener('visibilitychange', handleVisibilityChange);

  updateAspectUI();
  hydrateStoryGalleryThumb();
  startCamera(facingMode);
})();
`;

  return layout(storyMode ? `${t.common.appName} - ${t.stories.publishTitle}` : `${t.common.appName} - PHOTOGRAM MENU`, body, script, t, theme);
}
