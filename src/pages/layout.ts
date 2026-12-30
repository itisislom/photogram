import { renderIosEmojiScript } from './emoji';
import { renderMotionScript, renderTouchMotionScript } from './motion';
import { Translations, ru, renderLangScript, getSitePreviewMeta } from '../languages';
import { SeoPageOptions, renderSeoHeadTags } from '../seo';
import { renderLikeListHtml, renderLikeListScript } from './likelist';
import { renderGifPickerHtml, renderGifPickerScript } from './gifPicker';
import { renderStoryViewerHtml, renderStoryViewerScript } from './storyViewer';
import { renderStoryViewerListHtml, renderStoryViewerListScript } from './storyViewerList';
import { renderShareSheetHtml, renderShareSheetScript } from './share';

export function esc(str: any): string {
  if (str === null || str === undefined) return '';
  if (str instanceof Date) return str.toISOString();
  const s = typeof str === 'string' ? str : String(str);
  return s
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

export const escapeHtml = esc;

export function safeJsonForScript(value: unknown): string {
  return JSON.stringify(value)
    .replace(/</g, '\\u003c')
    .replace(/>/g, '\\u003e')
    .replace(/&/g, '\\u0026')
    .replace(/\u2028/g, '\\u2028')
    .replace(/\u2029/g, '\\u2029');
}

export const EYE_OPEN_ICON = `<svg class="eye-icon eye-open" viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/></svg>`;

export const EYE_CLOSED_ICON = `<svg class="eye-icon eye-closed" viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19m-6.72-1.07a3 3 0 1 1-4.24-4.24"/><line x1="1" y1="1" x2="23" y2="23"/></svg>`;

export const MORE_DOTS_ICON = `<svg viewBox="0 0 24 24" width="20" height="20" fill="currentColor" aria-hidden="true"><circle cx="5" cy="12" r="1.8"/><circle cx="12" cy="12" r="1.8"/><circle cx="19" cy="12" r="1.8"/></svg>`;
export const TRASH_POST_ICON = `<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="3 6 5 6 21 6"/><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/><line x1="10" y1="11" x2="10" y2="17"/><line x1="14" y1="11" x2="14" y2="17"/></svg>`;
export const POST_SOUND_ON_ICON = `<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/><path d="M15.54 8.46a5 5 0 0 1 0 7.07"/><path d="M19.07 4.93a10 10 0 0 1 0 14.14"/></svg>`;
export const POST_SOUND_OFF_ICON = `<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/><line x1="23" y1="9" x2="17" y2="15"/><line x1="17" y1="9" x2="23" y2="15"/></svg>`;
export const POST_MUSIC_MINI_ICON = `<svg viewBox="0 0 24 24" width="13" height="13" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 18V5l12-2v13"/><circle cx="6" cy="18" r="3"/><circle cx="18" cy="16" r="3"/></svg>`;

const DOWNLOAD_ICON = `<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/></svg>`;
const EDIT_POST_ICON = `<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 20h9"/><path d="M16.5 3.5a2.121 2.121 0 0 1 3 3L7 19l-4 1 1-4L16.5 3.5z"/></svg>`;

const CLOSE_MODAL_ICON = `<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>`;
declare const __E2EE_INTEGRITY__: string;

export const APP_STYLE_VERSION = '20261230-v121';
const E2EE_INTEGRITY = typeof __E2EE_INTEGRITY__ === 'string' ? __E2EE_INTEGRITY__ : '';

let activeCspNonce = '';

export function setActiveCspNonce(nonce: string): void {
  activeCspNonce = nonce;
}

export function trustedScriptOpen(extraAttrs: string = ''): string {
  const n = activeCspNonce ? ` nonce="${activeCspNonce}"` : '';
  const extra = extraAttrs ? ` ${extraAttrs}` : '';
  return `<script${n}${extra}>`;
}

export function postMediaUrl(imageKey: string, variant?: 'thumb' | 'full'): string {
  const base = `/media/${encodeURIComponent(imageKey)}`;
  if (!variant || !imageKey || !imageKey.endsWith('.webp')) return base;
  return `${base}?v=${variant}`;
}

export function renderVerifiedBadge(size: number = 13.5): string {
  return `<svg class="verified-badge" viewBox="0 0 24 24" width="${size}" height="${size}" fill="none" style="margin-left: 2px; vertical-align: middle; flex-shrink: 0; display: inline-flex;" aria-label="Verified"><circle cx="12" cy="12" r="9.8" fill="#29B6F6"/><path fill="#FFFFFF" d="M10.43 14.8L7.49 11.86l1.16-1.16 1.78 1.78 5.26-5.26L16.85 8.38z"/></svg>`;
}

export function layout(
  title: string,
  body: string,
  script: string = '',
  t: Translations = ru,
  theme?: string,
  seo?: SeoPageOptions,
): string {
  const langCode = t.code;
  const iosEmojiScript = renderIosEmojiScript();
  const bgHex = theme === 'dark' ? '#000000' : '#FFFFFF';
  const themeAttr = theme === 'dark' || theme === 'light' ? ` data-theme="${theme}" style="color-scheme: ${theme}; background-color: ${bgHex};"` : '';
  const metaThemeColor = theme === 'dark' ? '#000000' : '#FFFFFF';
  const statusBarStyle = theme === 'dark' ? 'black-translucent' : 'default';
  const siteMeta = getSitePreviewMeta(t.code);
  const ogTitle = title === t.auth.loginTitle || title === t.auth.registerTitle ? siteMeta.title : title;
  const ogDesc = siteMeta.description;
  const seoHeadHtml = renderSeoHeadTags(seo, t.code, ogTitle, ogDesc);

  return `<!DOCTYPE html>
<html lang="${langCode}" translate="no" class="notranslate"${themeAttr}>
<head>
<meta charset="UTF-8">
<meta http-equiv="Content-Language" content="${langCode}">
<meta name="google" content="notranslate">
<meta name="viewport" content="width=device-width,initial-scale=1.0,maximum-scale=1.0,user-scalable=no,viewport-fit=cover,interactive-widget=resizes-content">
<meta name="theme-color" content="${metaThemeColor}">
<meta name="mobile-web-app-capable" content="yes">
<meta name="apple-mobile-web-app-capable" content="yes">
<meta name="apple-mobile-web-app-status-bar-style" content="${statusBarStyle}">
<meta name="apple-mobile-web-app-title" content="Photogram">
<meta name="application-name" content="Photogram">
${seoHeadHtml}
<link rel="icon" type="image/svg+xml" href="/favicon.svg">
<link rel="icon" type="image/png" sizes="192x192" href="/favicon.png">
<link rel="shortcut icon" href="/favicon.png">
<link rel="apple-touch-icon" href="/icon.jpg">
<link rel="manifest" href="/manifest.webmanifest">
<title>${esc(title)}</title>
${trustedScriptOpen()}
(function() {
  if (window.__pgErrorReports) return;
  window.__pgErrorReports = true;
  var sent = 0;
  var seen = {};
  function clean(raw) {
    var text = String(raw || '').slice(0, 2000);
    var property = /\\((?:reading|setting) '[A-Za-z_$][\\w$]{0,40}'\\)/.exec(text);
    text = text
      .replace(property ? property[0] : '', '')
      .replace(/["'\\u0060\\u00ab\\u2018\\u201c][\\s\\S]*["'\\u0060\\u00bb\\u2019\\u201d]/, '*')
      .replace(/["\\u0060\\u00ab\\u2018\\u201c][\\s\\S]*$/, '*')
      .replace(/[a-z][a-z0-9+.-]*:\\/\\/\\S+/gi, 'URL')
      .replace(/\\S+@\\S+/g, 'EMAIL')
      .replace(/[^\\x20-\\x7e]+/g, ' ')
      .slice(0, 300);
    return property ? text + ' ' + property[0] : text;
  }
  function frames(raw) {
    return String(raw || '').split('\\n').filter(function(line) {
      return /^\\s*at .*:\\d+\\)?\\s*$/.test(line) || /^[\\w$.<>\\/]*@.*:\\d+\\s*$/.test(line);
    }).slice(0, 8).map(function(line) {
      return line.replace(/[?#][^:)\\s]*/g, '').replace(/(\\/(?:u|messages|requests|media|editpost)\\/)[^:)\\s]*/g, '$1x').slice(0, 300);
    }).join('\\n');
  }
  function report(error, fallback) {
    try {
      var isError = error && typeof error === 'object' && typeof error.message === 'string';
      if (!isError && !fallback) return;
      var name = isError ? String(error.name || 'Error') : 'Error';
      var message = clean(isError ? error.message : fallback);
      var stack = isError ? String(error.stack || '') : '';
      if (name === 'AbortError' || name === 'NotAllowedError') return;
      if (/^Script error|ResizeObserver loop|Failed to fetch|Load failed|NetworkError|network error/i.test(message)) return;
      if (/-extension:\\/\\//.test(stack)) return;
      var key = name + '|' + message;
      if (seen[key] || sent >= 5) return;
      seen[key] = true;
      sent++;
      fetch('/api/client-error', {
        method: 'POST',
        credentials: 'omit',
        keepalive: true,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name: name, message: message, stack: frames(stack), path: location.pathname.replace(/^(\\/[^\\/]*\\/).+/, '$1x'), version: '${APP_STYLE_VERSION}' })
      }).catch(function() {});
    } catch (e) {}
  }
  window.addEventListener('error', function(ev) {
    if (ev.error || ev.message) report(ev.error, ev.message);
  });
  window.addEventListener('unhandledrejection', function(ev) { report(ev.reason, ''); });
})();
</script>
${trustedScriptOpen()}
(function() {
  var t;
  try {
    var rawTheme = localStorage.getItem('theme');
    if (rawTheme === 'dark' || rawTheme === 'light') {
      t = rawTheme;
    }
  } catch(e) {}
  if (!t) {
    var m = (document.cookie || '').match(/(?:^|;\\s*)theme=(dark|light)/);
    if (m && m[1]) {
      t = m[1];
    }
  }
  if (!t) {
    try {
      t = (window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches) ? 'dark' : 'light';
      localStorage.setItem('theme', t);
    } catch(e) {
      t = 'light';
    }
    var s = window.location.protocol === 'https:' ? '; Secure' : '';
    document.cookie = 'theme=' + t + '; Path=/; Max-Age=31536000; SameSite=Lax' + s;
  }
  var bg = t === 'dark' ? '#000000' : '#FFFFFF';
  document.documentElement.setAttribute('data-theme', t);
  document.documentElement.style.colorScheme = t;
  document.documentElement.style.backgroundColor = bg;
  var meta = document.querySelector('meta[name="theme-color"]');
  if (meta) {
    meta.setAttribute('content', bg);
  }
  var appleMeta = document.querySelector('meta[name="apple-mobile-web-app-status-bar-style"]');
  if (appleMeta) {
    appleMeta.setAttribute('content', t === 'dark' ? 'black-translucent' : 'default');
  }
})();
</script>
<link id="appMainStyles" rel="stylesheet" href="/app.css?v=${APP_STYLE_VERSION}" data-app-v="${APP_STYLE_VERSION}">
</head>
<body>
<div id="appPageRoot">
${body}
</div>

<div class="modal-backdrop app-alert-backdrop notranslate" id="appAlertModal" translate="no">
  <div class="modal-content app-alert-content">
    <div class="app-alert-icon-box" id="appAlertIconBox"></div>
    <div class="app-alert-text">
      <h3 class="modal-title" id="appAlertTitle"></h3>
      <p id="appAlertMessage"></p>
    </div>
    <div class="app-alert-actions">
      <button type="button" class="btn btn-secondary btn-sm" id="appAlertCancelBtn" style="display: none;">${esc(t.common.cancel)}</button>
      <button type="button" class="btn btn-primary btn-sm" id="appAlertOkBtn">${esc(t.common.understood)}</button>
    </div>
  </div>
</div>

<div class="modal-backdrop post-menu-backdrop notranslate" id="appPostMenuModal" translate="no">
  <div class="modal-content post-menu-content">
    <div class="modal-header">
      <h3 class="modal-title">${esc(t.post.moreOptions)}</h3>
      <button class="modal-close" id="closeAppPostMenuBtn" type="button" aria-label="${esc(t.common.close)}">${CLOSE_MODAL_ICON}</button>
    </div>
    <button type="button" class="menu-action-btn" id="appPostEditBtn" style="display:none;">
      ${EDIT_POST_ICON}
      <span>${esc(t.post.editPost)}</span>
    </button>
    <button type="button" class="menu-action-btn" id="appPostDownloadBtn">
      ${DOWNLOAD_ICON}
      <span>${esc(t.post.downloadPhoto)}</span>
    </button>
    <button type="button" class="menu-action-btn menu-action-danger" id="appPostDeleteBtn" style="display:none;">
      ${TRASH_POST_ICON}
      <span>${esc(t.post.deletePost)}</span>
    </button>
  </div>
</div>

<div class="modal-backdrop avatar-crop-backdrop notranslate" id="avatarCropModal" translate="no" aria-hidden="true">
  <div class="modal-content avatar-crop-content" role="dialog" aria-modal="true" aria-labelledby="avatarCropTitle">
    <div class="modal-header">
      <h3 class="modal-title" id="avatarCropTitle">${esc(t.profile.changePhoto)}</h3>
      <button class="modal-close" id="closeAvatarCropBtn" type="button" aria-label="${esc(t.common.close)}">${CLOSE_MODAL_ICON}</button>
    </div>
    <div class="crop-viewport avatar-crop-viewport" id="avatarCropViewport">
      <img id="avatarCropImg" src="" alt="" draggable="false">
      <div class="avatar-crop-circle-mask" aria-hidden="true"></div>
      <svg class="crop-grid" id="avatarCropGrid" viewBox="0 0 100 100" preserveAspectRatio="none">
        <line x1="33.333" y1="0" x2="33.333" y2="100" />
        <line x1="66.667" y1="0" x2="66.667" y2="100" />
        <line x1="0" y1="33.333" x2="100" y2="33.333" />
        <line x1="0" y1="66.667" x2="100" y2="66.667" />
        <rect x="0" y="0" width="100" height="100" />
      </svg>
    </div>
    <div class="crop-controls avatar-crop-controls" id="avatarCropControls">
      <span class="crop-zoom-icon"><svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="11" cy="11" r="7"/><line x1="21" y1="21" x2="16.65" y2="16.65"/><line x1="8" y1="11" x2="14" y2="11"/></svg></span>
      <input type="range" id="avatarCropZoomSlider" class="crop-zoom-slider" min="1" max="3.5" step="0.01" value="1" aria-label="Zoom">
      <span class="crop-zoom-icon"><svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="11" cy="11" r="7"/><line x1="21" y1="21" x2="16.65" y2="16.65"/><line x1="11" y1="8" x2="11" y2="14"/><line x1="8" y1="11" x2="14" y2="11"/></svg></span>
    </div>
    <div class="avatar-crop-actions">
      <button type="button" class="btn btn-secondary" id="avatarCropCancelBtn">${esc(t.common.cancel)}</button>
      <button type="button" class="btn btn-primary" id="avatarCropSaveBtn">${esc(t.common.save)}</button>
    </div>
  </div>
</div>

<div class="avatar-zoom-overlay notranslate" id="avatarZoomOverlay" translate="no" aria-hidden="true" role="dialog" aria-modal="true">
  <div class="avatar-zoom-circle" id="avatarZoomCircle">
    <img id="avatarZoomPreviewImg" src="" alt="" draggable="false">
  </div>
</div>

<div class="pg-mention-popup notranslate" id="pgMentionPopup" role="listbox" aria-hidden="true" translate="no"></div>

<div class="modal-backdrop app-device-approve-backdrop notranslate" id="appDeviceApproveModal" translate="no" aria-hidden="true">
  <div class="modal-content app-device-approve-content" role="dialog" aria-modal="true" aria-labelledby="appDeviceApproveTitle">
    <div class="modal-header">
      <h3 class="modal-title" id="appDeviceApproveTitle">${esc(t.security.devicePromptTitle)}</h3>
      <button class="modal-close" id="closeAppDeviceApproveBtn" type="button" aria-label="${esc(t.common.close)}">${CLOSE_MODAL_ICON}</button>
    </div>
    <p class="pg-recover-desc">${esc(t.security.devicePromptDesc)}</p>
    <div class="pg-devices-modal-body" id="appDeviceApproveList"></div>
    <div class="app-device-approve-footer">
      <button type="button" class="btn btn-secondary btn-sm" id="laterAppDeviceApproveBtn">${esc(t.security.devicePromptLaterBtn)}</button>
    </div>
  </div>
</div>

${renderLikeListHtml(t)}
${renderGifPickerHtml(t)}
${renderStoryViewerHtml(t)}
${renderStoryViewerListHtml(t)}
${renderShareSheetHtml(t)}

<div class="app-bottom-toast notranslate" id="appBottomToast" role="status" aria-live="polite" translate="no"></div>

${trustedScriptOpen()}
window.renderVerifiedBadge = function(size) {
  var s = size || 13.5;
  return '<svg class="verified-badge" viewBox="0 0 24 24" width="' + s + '" height="' + s + '" fill="none" style="margin-left: 2px; vertical-align: middle; flex-shrink: 0; display: inline-flex;" aria-label="Verified"><circle cx="12" cy="12" r="9.8" fill="#29B6F6"/><path fill="#FFFFFF" d="M10.43 14.8L7.49 11.86l1.16-1.16 1.78 1.78 5.26-5.26L16.85 8.38z"/></svg>';
};
window.pgBindPostPhotoGestures = function(container, opts) {
  if (!container || container.__pgPhotoGesturesBound) return;
  container.__pgPhotoGesturesBound = true;
  opts = opts || {};

  var ignoreSel = opts.ignoreSelector || '';
  var imgSel = opts.imgSelector || 'img';
  var coordTarget = opts.coordTarget || container;
  var onDoubleTap = typeof opts.onDoubleTap === 'function' ? opts.onDoubleTap : null;
  var onSingleTap = typeof opts.onSingleTap === 'function' ? opts.onSingleTap : null;

  var hadMultiTouch = false;
  var multiTouchCooldownUntil = 0;
  var singleStartX = 0;
  var singleStartY = 0;
  var singleMoved = false;
  var singleDownAt = 0;
  var lastSingleTapAt = 0;
  var lastSingleTapX = 0;
  var lastSingleTapY = 0;
  var lastTouchDoubleTapAt = 0;
  var lastTouchEndAt = 0;
  var singleTapTimer = null;
  var mouseDownX = 0;
  var mouseDownY = 0;
  var mouseMoved = false;

  function cancelSingleTap() {
    if (singleTapTimer) {
      clearTimeout(singleTapTimer);
      singleTapTimer = null;
    }
  }

  var pinchActive = false;
  var pinchImgEl = null;
  var pinchTrackEl = null;
  var pinchTrackPrevOverflow = '';
  var pinchBackdrop = null;
  var pinchClone = null;
  var pinchSnapTimer = null;
  var pinchStartDist = 1;
  var pinchStartMidX = 0;
  var pinchStartMidY = 0;
  var pinchOriginFx = 0;
  var pinchOriginFy = 0;
  var pinchBaseRect = null;

  function isMobileTouch() {
    if (typeof window === 'undefined') return false;
    var coarse = Boolean(window.matchMedia && window.matchMedia('(pointer: coarse)').matches);
    if (coarse) return true;
    return ('ontouchstart' in window) && (window.innerWidth || 0) <= 1024;
  }

  function isIgnoredTarget(target) {
    if (!target || typeof target.closest !== 'function') return false;
    if (target.closest('.pg-carousel-prev, .pg-carousel-next, .pg-carousel-dots, .post-music-bar, .post-music-sound-btn, .pics-music-pill, .post-header-music-link, .pics-music-link, .caption-hashtag, .mention-link')) return true;
    if (!ignoreSel) return false;
    return Boolean(target.closest(ignoreSel));
  }

  function computeLocalCoords(clientX, clientY) {
    var rect = coordTarget.getBoundingClientRect ? coordTarget.getBoundingClientRect() : { left: 0, top: 0, width: 0, height: 0 };
    var rawX = (clientX != null ? clientX : (rect.left + rect.width / 2)) - rect.left;
    var rawY = (clientY != null ? clientY : (rect.top + rect.height / 2)) - rect.top;
    var maxW = Math.max(40, rect.width || 40);
    var maxH = Math.max(40, rect.height || 40);
    return {
      x: Math.max(20, Math.min(maxW - 20, rawX)),
      y: Math.max(20, Math.min(maxH - 20, rawY))
    };
  }

  function cleanupPinchImmediate() {
    if (pinchSnapTimer) {
      clearTimeout(pinchSnapTimer);
      pinchSnapTimer = null;
    }
    if (pinchImgEl) {
      pinchImgEl.style.visibility = '';
      pinchImgEl = null;
    }
    if (pinchTrackEl) {
      pinchTrackEl.style.overflowX = pinchTrackPrevOverflow;
      pinchTrackEl = null;
      pinchTrackPrevOverflow = '';
    }
    if (pinchClone && pinchClone.parentNode) pinchClone.parentNode.removeChild(pinchClone);
    if (pinchBackdrop && pinchBackdrop.parentNode) pinchBackdrop.parentNode.removeChild(pinchBackdrop);
    pinchClone = null;
    pinchBackdrop = null;
    pinchBaseRect = null;
    pinchActive = false;
  }

  function resolvePinchImage() {
    var track = container.querySelector ? container.querySelector('.pg-carousel-track') : null;
    if (track && track.offsetParent !== null && track.clientWidth > 10) {
      var slides = track.querySelectorAll('.pg-carousel-slide');
      if (slides && slides.length > 0) {
        var idxCarrier = (container.hasAttribute && container.hasAttribute('data-carousel-idx'))
          ? container
          : (container.querySelector ? container.querySelector('[data-carousel-idx]') : null);
        var idx = idxCarrier
          ? (parseInt(idxCarrier.getAttribute('data-carousel-idx'), 10) || 0)
          : Math.round((track.scrollLeft || 0) / Math.max(1, track.clientWidth));
        idx = Math.max(0, Math.min(slides.length - 1, idx));
        var activeSlide = slides[idx];
        var slideImg = activeSlide ? (activeSlide.querySelector(imgSel) || activeSlide.querySelector('img')) : null;
        if (slideImg) return { img: slideImg, track: track };
      }
    }
    var candidates = container.querySelectorAll ? container.querySelectorAll(imgSel) : [];
    var best = null;
    var bestArea = 0;
    var vw = window.innerWidth || 1;
    var vh = window.innerHeight || 1;
    for (var i = 0; i < candidates.length; i++) {
      var c = candidates[i];
      if (!c || !c.getBoundingClientRect) continue;
      var cs = window.getComputedStyle ? window.getComputedStyle(c) : null;
      if (cs && cs.display === 'none') continue;
      var r = c.getBoundingClientRect();
      if (r.width < 10 || r.height < 10) continue;
      var ix = Math.max(0, Math.min(r.right, vw) - Math.max(r.left, 0));
      var iy = Math.max(0, Math.min(r.bottom, vh) - Math.max(r.top, 0));
      var area = ix * iy;
      if (area > bestArea) {
        bestArea = area;
        best = c;
      }
    }
    return best ? { img: best, track: null } : null;
  }

  function startPinch(t1, t2) {
    if (!isMobileTouch()) return;
    cleanupPinchImmediate();
    var resolved = resolvePinchImage();
    if (!resolved || !resolved.img || !resolved.img.getBoundingClientRect) return;
    var img = resolved.img;
    var src = img.currentSrc || img.getAttribute('src') || '';
    if (!src) return;

    var rect = img.getBoundingClientRect();
    if (!rect || rect.width < 10 || rect.height < 10) return;
    var vw = window.innerWidth || 1;
    var vh = window.innerHeight || 1;
    var visW = Math.min(rect.right, vw) - Math.max(rect.left, 0);
    var visH = Math.min(rect.bottom, vh) - Math.max(rect.top, 0);
    if (visW < 10 || visH < 10) return;

    var dx = t2.clientX - t1.clientX;
    var dy = t2.clientY - t1.clientY;
    pinchStartDist = Math.max(10, Math.sqrt(dx * dx + dy * dy));
    pinchStartMidX = (t1.clientX + t2.clientX) / 2;
    pinchStartMidY = (t1.clientY + t2.clientY) / 2;
    pinchOriginFx = pinchStartMidX - (rect.left + rect.width / 2);
    pinchOriginFy = pinchStartMidY - (rect.top + rect.height / 2);
    pinchBaseRect = rect;
    pinchImgEl = img;
    if (resolved.track) {
      pinchTrackEl = resolved.track;
      pinchTrackPrevOverflow = resolved.track.style.overflowX || '';
      resolved.track.style.overflowX = 'hidden';
    }
    pinchActive = true;

    var imgCs = window.getComputedStyle ? window.getComputedStyle(img) : null;
    var contCs = window.getComputedStyle ? window.getComputedStyle(container) : null;
    var objectFit = (imgCs && imgCs.objectFit) || 'cover';
    var borderRadius = (imgCs && imgCs.borderRadius && imgCs.borderRadius !== '0px')
      ? imgCs.borderRadius
      : ((contCs && contCs.overflow === 'hidden' && contCs.borderRadius && contCs.borderRadius !== '0px') ? contCs.borderRadius : '0px');

    var bd = document.createElement('div');
    bd.className = 'pg-pinch-zoom-backdrop';
    bd.style.opacity = '0';

    var cl = document.createElement('img');
    cl.className = 'pg-pinch-zoom-img';
    cl.src = src;
    cl.alt = '';
    cl.style.left = rect.left + 'px';
    cl.style.top = rect.top + 'px';
    cl.style.width = rect.width + 'px';
    cl.style.height = rect.height + 'px';
    cl.style.objectFit = objectFit;
    cl.style.borderRadius = borderRadius;
    cl.style.transform = 'translate3d(0px, 0px, 0) scale(1)';

    document.body.appendChild(bd);
    document.body.appendChild(cl);
    img.style.visibility = 'hidden';

    pinchBackdrop = bd;
    pinchClone = cl;
  }

  function updatePinch(t1, t2) {
    if (!pinchActive || !pinchClone || !pinchBackdrop) return;
    var dx = t2.clientX - t1.clientX;
    var dy = t2.clientY - t1.clientY;
    var curDist = Math.max(10, Math.sqrt(dx * dx + dy * dy));
    var rawScale = curDist / pinchStartDist;
    var scale = rawScale < 1
      ? Math.max(0.75, 1 - (1 - rawScale) * 0.45)
      : Math.min(4, rawScale);
    var curMidX = (t1.clientX + t2.clientX) / 2;
    var curMidY = (t1.clientY + t2.clientY) / 2;
    var tx = (curMidX - pinchStartMidX) + pinchOriginFx * (1 - scale);
    var ty = (curMidY - pinchStartMidY) + pinchOriginFy * (1 - scale);

    pinchClone.style.transition = 'none';
    pinchClone.style.transform = 'translate3d(' + tx.toFixed(2) + 'px, ' + ty.toFixed(2) + 'px, 0) scale(' + scale.toFixed(4) + ')';
    var bdOpacity = scale > 1 ? Math.min(0.78, (scale - 1) * 0.48) : 0;
    pinchBackdrop.style.transition = 'none';
    pinchBackdrop.style.opacity = bdOpacity.toFixed(3);
  }

  function endPinchSnapBack() {
    if (!pinchActive) return;
    pinchActive = false;
    var img = pinchImgEl;
    var cl = pinchClone;
    var bd = pinchBackdrop;
    var baseRect = pinchBaseRect;
    if (!cl || !bd) {
      cleanupPinchImmediate();
      return;
    }
    var targetTx = 0;
    var targetTy = 0;
    if (img && baseRect && img.getBoundingClientRect) {
      var curRect = img.getBoundingClientRect();
      if (curRect && curRect.width > 0 && curRect.height > 0) {
        targetTx = curRect.left - baseRect.left;
        targetTy = curRect.top - baseRect.top;
      }
    }
    void cl.offsetWidth;
    cl.style.transition = 'transform 0.28s cubic-bezier(0.22, 1, 0.36, 1)';
    cl.style.transform = 'translate3d(' + targetTx.toFixed(2) + 'px, ' + targetTy.toFixed(2) + 'px, 0) scale(1)';
    bd.style.transition = 'opacity 0.24s ease';
    bd.style.opacity = '0';

    pinchSnapTimer = setTimeout(function() {
      cleanupPinchImmediate();
    }, 295);
  }

  container.addEventListener('touchstart', function(e) {
    if (isIgnoredTarget(e.target)) return;
    var count = e.touches ? e.touches.length : 0;
    if (count >= 2) {
      cancelSingleTap();
      hadMultiTouch = true;
      lastSingleTapAt = 0;
      singleMoved = true;
      if (isMobileTouch()) {
        if (e.cancelable) e.preventDefault();
        if (!pinchActive) {
          startPinch(e.touches[0], e.touches[1]);
        }
      }
      return;
    }
    if (count === 1 && !hadMultiTouch && !pinchActive) {
      var t0 = e.touches[0];
      singleStartX = t0.clientX;
      singleStartY = t0.clientY;
      singleMoved = false;
      singleDownAt = Date.now();
    }
  }, { passive: false });

  container.addEventListener('touchmove', function(e) {
    var count = e.touches ? e.touches.length : 0;
    if (count >= 2) {
      cancelSingleTap();
      hadMultiTouch = true;
      lastSingleTapAt = 0;
      singleMoved = true;
      if (isMobileTouch()) {
        if (e.cancelable) e.preventDefault();
        if (!pinchActive) {
          startPinch(e.touches[0], e.touches[1]);
        } else {
          updatePinch(e.touches[0], e.touches[1]);
        }
      }
      return;
    }
    if (pinchActive) {
      if (e.cancelable) e.preventDefault();
      return;
    }
    if (count === 1 && !hadMultiTouch) {
      var t0 = e.touches[0];
      if (Math.abs(t0.clientX - singleStartX) > 14 || Math.abs(t0.clientY - singleStartY) > 14) {
        singleMoved = true;
      }
    }
  }, { passive: false });

  container.addEventListener('touchend', function(e) {
    var remaining = e.touches ? e.touches.length : 0;
    var changed = e.changedTouches ? e.changedTouches.length : 0;
    if (pinchActive) {
      cancelSingleTap();
      if (remaining < 2) {
        endPinchSnapBack();
      }
      hadMultiTouch = remaining > 0;
      multiTouchCooldownUntil = Date.now() + 450;
      lastSingleTapAt = 0;
      return;
    }
    if (hadMultiTouch) {
      cancelSingleTap();
      if (remaining === 0) {
        hadMultiTouch = false;
        multiTouchCooldownUntil = Date.now() + 450;
      }
      lastSingleTapAt = 0;
      return;
    }
    if (isIgnoredTarget(e.target)) return;
    if (remaining !== 0 || changed !== 1 || singleMoved) {
      cancelSingleTap();
      lastSingleTapAt = 0;
      return;
    }
    var now = Date.now();
    lastTouchEndAt = now;
    if (now < multiTouchCooldownUntil || (singleDownAt > 0 && (now - singleDownAt) > 350)) {
      cancelSingleTap();
      lastSingleTapAt = 0;
      return;
    }
    var ct = e.changedTouches[0];
    if (lastSingleTapAt > 0 && (now - lastSingleTapAt) <= 320 && Math.abs(ct.clientX - lastSingleTapX) <= 44 && Math.abs(ct.clientY - lastSingleTapY) <= 44) {
      cancelSingleTap();
      lastSingleTapAt = 0;
      lastTouchDoubleTapAt = now;
      if (e.cancelable) e.preventDefault();
      if (onDoubleTap) {
        var coords = computeLocalCoords(ct.clientX, ct.clientY);
        onDoubleTap(coords.x, coords.y);
      }
      return;
    }
    lastSingleTapAt = now;
    lastSingleTapX = ct.clientX;
    lastSingleTapY = ct.clientY;
    if (onSingleTap) {
      cancelSingleTap();
      var tapCoords = computeLocalCoords(ct.clientX, ct.clientY);
      singleTapTimer = setTimeout(function() {
        singleTapTimer = null;
        if (pinchActive || hadMultiTouch) return;
        onSingleTap(tapCoords.x, tapCoords.y);
      }, 280);
    }
  }, { passive: false });

  container.addEventListener('touchcancel', function() {
    cancelSingleTap();
    if (pinchActive) endPinchSnapBack();
    else if (pinchBackdrop || pinchClone) cleanupPinchImmediate();
    hadMultiTouch = false;
    singleMoved = true;
    lastSingleTapAt = 0;
    multiTouchCooldownUntil = Date.now() + 300;
  }, { passive: true });

  container.addEventListener('mousedown', function(e) {
    mouseDownX = e.clientX;
    mouseDownY = e.clientY;
    mouseMoved = false;
  });

  container.addEventListener('mousemove', function(e) {
    if (Math.abs(e.clientX - mouseDownX) > 8 || Math.abs(e.clientY - mouseDownY) > 8) {
      mouseMoved = true;
    }
  });

  container.addEventListener('click', function(e) {
    if (!onSingleTap || isIgnoredTarget(e.target) || mouseMoved) return;
    var now = Date.now();
    if (now - lastTouchEndAt < 700 || now < multiTouchCooldownUntil) return;
    cancelSingleTap();
    var clickCoords = computeLocalCoords(e.clientX, e.clientY);
    singleTapTimer = setTimeout(function() {
      singleTapTimer = null;
      onSingleTap(clickCoords.x, clickCoords.y);
    }, 260);
  });

  container.addEventListener('dblclick', function(e) {
    cancelSingleTap();
    if (isIgnoredTarget(e.target)) return;
    var now = Date.now();
    if (now - lastTouchDoubleTapAt < 650 || now < multiTouchCooldownUntil) return;
    e.preventDefault();
    if (onDoubleTap) {
      var coords = computeLocalCoords(e.clientX, e.clientY);
      onDoubleTap(coords.x, coords.y);
    }
  });

  window.addEventListener('pagehide', cleanupPinchImmediate);
};
window.pgSyncMusicMarquee = function(scopeEl) {
  var root = scopeEl || document;
  if (!root || !root.querySelectorAll) return;
  var boxes = root.classList && root.classList.contains('post-header-music-marquee')
    ? [root]
    : root.querySelectorAll('.post-header-music-marquee');
  for (var i = 0; i < boxes.length; i++) {
    var box = boxes[i];
    var track = box.querySelector('.post-header-music-track');
    var boxW = box.clientWidth || 0;
    var txtW = track ? (track.scrollWidth || 0) : 0;
    var overflow = txtW - boxW;
    var dist = boxW > 20 && overflow > 2 ? Math.ceil(overflow + 8) : 0;
    if (dist && box.classList.contains('is-marquee') && box.style.getPropertyValue('--pg-marquee-dist') === '-' + dist + 'px') continue;
    box.classList.remove('is-marquee');
    box.style.removeProperty('--pg-marquee-dist');
    box.style.removeProperty('--pg-marquee-dur');
    if (dist) {
      var scrollSec = Math.max(3.6, Math.min(14, dist / 26));
      var maxSec = Number(box.getAttribute('data-marquee-max')) || Infinity;
      var totalSec = Math.min(maxSec, Math.round((scrollSec / 0.48) * 10) / 10);
      box.style.setProperty('--pg-marquee-dist', '-' + dist + 'px');
      box.style.setProperty('--pg-marquee-dur', totalSec + 's');
      box.classList.add('is-marquee');
    }
  }
};
${renderMotionScript()}
${renderTouchMotionScript()}
window.pgAmbient = (function() {
  var HOSTS = '.pics-image-wrap, .post-view-image-wrap, .feed-card-image-wrap';
  var IMAGES = '.pics-image, .post-view-image, .feed-card-img';
  var SIZE = 40;
  var scratch = null;
  var io = typeof IntersectionObserver === 'function' ? new IntersectionObserver(function(entries) {
    entries.forEach(function(en) {
      var host = en.target;
      if (!host.isConnected) {
        io.unobserve(host);
        return;
      }
      host.__pgAmbientSeen = en.isIntersecting;
      if (en.isIntersecting) paint(host);
      else if (host.__pgAmbient) host.__pgAmbient.classList.add('is-paused');
    });
  }) : null;

  function activeImage(host) {
    var slides = host.querySelectorAll('.pg-carousel-slide');
    if (slides.length) {
      var slide = slides[parseInt(host.getAttribute('data-carousel-idx') || '0', 10) || 0] || slides[0];
      return slide.querySelector(IMAGES);
    }
    return host.querySelector(IMAGES);
  }

  function hasBars(host, img) {
    var w = host.clientWidth;
    var h = host.clientHeight;
    if (!w || !h) return false;
    var scale = Math.min(w / img.naturalWidth, h / img.naturalHeight);
    return img.naturalWidth * scale < w - 2 || img.naturalHeight * scale < h - 2;
  }

  function blurPass(src, dst, step, stride) {
    var R = 4;
    for (var line = 0; line < SIZE; line++) {
      for (var pos = 0; pos < SIZE; pos++) {
        for (var ch = 0; ch < 3; ch++) {
          var sum = 0;
          for (var k = -R; k <= R; k++) {
            var at = Math.max(0, Math.min(SIZE - 1, pos + k));
            sum += src[(line * stride + at * step) * 4 + ch];
          }
          dst[(line * stride + pos * step) * 4 + ch] = sum / (R * 2 + 1);
        }
      }
    }
  }

  function render(img) {
    if (!scratch) {
      scratch = document.createElement('canvas');
      scratch.width = SIZE;
      scratch.height = SIZE;
    }
    var sctx = scratch.getContext('2d', { willReadFrequently: true });
    sctx.clearRect(0, 0, SIZE, SIZE);
    sctx.drawImage(img, 0, 0, SIZE, SIZE);
    var data = sctx.getImageData(0, 0, SIZE, SIZE);
    var a = new Float32Array(data.data);
    var b = new Float32Array(a.length);
    for (var n = 0; n < 2; n++) {
      blurPass(a, b, 1, SIZE);
      blurPass(b, a, SIZE, 1);
    }
    var total = 0;
    var i;
    for (i = 0; i < a.length; i += 4) total += a[i] * 0.299 + a[i + 1] * 0.587 + a[i + 2] * 0.114;
    var gain = Math.max(0.5, Math.min(3, 74 / Math.max(1, total / (SIZE * SIZE))));
    for (i = 0; i < a.length; i += 4) {
      var luma = a[i] * 0.299 + a[i + 1] * 0.587 + a[i + 2] * 0.114;
      for (var c = 0; c < 3; c++) data.data[i + c] = (luma + (a[i + c] - luma) * 1.4) * gain;
      data.data[i + 3] = 255;
    }
    var out = document.createElement('canvas');
    out.width = SIZE;
    out.height = SIZE;
    out.getContext('2d').putImageData(data, 0, 0);
    return out;
  }

  function clear(host) {
    if (!host) return;
    if (host.__pgAmbient) host.__pgAmbient.remove();
    host.__pgAmbient = null;
    host.__pgAmbientKey = '';
  }

  function swap(layer, next) {
    var prev = layer.querySelectorAll('canvas');
    layer.appendChild(next);
    void next.offsetWidth;
    next.className = 'is-front';
    setTimeout(function() {
      prev.forEach(function(el) { el.remove(); });
    }, 650);
  }

  function fill(layer, img) {
    var next;
    try {
      next = render(img);
    } catch (e) {
      return null;
    }
    swap(layer, next);
    return next;
  }

  function paint(host) {
    var img = activeImage(host);
    if (!img || !img.complete || !img.naturalWidth) return;
    if (!hasBars(host, img)) {
      clear(host);
      return;
    }
    var layer = host.__pgAmbient;
    var key = String(img.currentSrc || img.src).split('?')[0];
    if (layer && host.__pgAmbientKey === key) {
      layer.classList.remove('is-paused');
      return;
    }
    var next;
    try {
      next = render(img);
    } catch (e) {
      return;
    }
    if (!layer) {
      layer = document.createElement('div');
      layer.className = 'pg-ambient';
      layer.setAttribute('aria-hidden', 'true');
      host.insertBefore(layer, host.firstChild);
      host.__pgAmbient = layer;
      next.className = 'is-front';
      layer.appendChild(next);
    } else {
      layer.classList.remove('is-paused');
      swap(layer, next);
    }
    host.__pgAmbientKey = key;
  }

  function refresh(host) {
    if (!host || !host.matches || !host.matches(HOSTS)) return;
    if (!io) {
      requestAnimationFrame(function() { paint(host); });
      return;
    }
    if (!host.__pgAmbientBound) {
      host.__pgAmbientBound = true;
      io.observe(host);
    } else if (host.__pgAmbientSeen) {
      requestAnimationFrame(function() { paint(host); });
    }
  }

  function scan() {
    document.querySelectorAll(HOSTS).forEach(refresh);
  }

  document.addEventListener('load', function(e) {
    var img = e.target;
    if (img && img.tagName === 'IMG' && img.matches(IMAGES)) refresh(img.closest(HOSTS));
  }, true);
  var resizeTimer = null;
  window.addEventListener('resize', function() {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(scan, 120);
  });
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', scan);
  else scan();
  return { refresh: refresh, clear: clear, fill: fill };
})();
window.pgSwapImage = function(img, src, isCurrent) {
  var pre = new Image();
  var apply = function() {
    if (isCurrent && !isCurrent()) return;
    img.decoding = 'sync';
    img.src = src;
  };
  pre.src = src;
  if (typeof pre.decode === 'function') pre.decode().then(apply, apply);
  else {
    pre.onload = apply;
    pre.onerror = apply;
  }
};
window.pgBindCarousel = function(wrap, opts) {
  if (!wrap) return null;
  if (typeof wrap.__pgCarouselCleanup === 'function') {
    try { wrap.__pgCarouselCleanup(); } catch (ce) {}
    wrap.__pgCarouselCleanup = null;
  }
  opts = opts || {};
  var track = wrap.querySelector('.pg-carousel-track');
  if (!track) return null;
  var prevBtn = wrap.querySelector('.pg-carousel-prev');
  var nextBtn = wrap.querySelector('.pg-carousel-next');
  var counterEl = wrap.querySelector('.pg-carousel-counter');
  var dotsEl = opts.dotsEl || wrap.querySelector('.pg-carousel-dots') || (wrap.parentElement ? wrap.parentElement.querySelector('.pg-carousel-dots') : null);
  var slideEls = track.querySelectorAll('.pg-carousel-slide');
  var total = slideEls.length;
  var currentIdx = 0;
  var rafId = 0;

  function syncUi(idx) {
    if (total <= 0) return;
    idx = Math.max(0, Math.min(total - 1, idx));
    currentIdx = idx;
    wrap.setAttribute('data-carousel-idx', String(idx));
    if (counterEl) {
      counterEl.textContent = (idx + 1) + '/' + total;
    }
    if (prevBtn) prevBtn.style.display = idx > 0 ? 'flex' : 'none';
    if (nextBtn) nextBtn.style.display = idx < total - 1 ? 'flex' : 'none';
    if (dotsEl) {
      var dots = dotsEl.querySelectorAll('.pg-carousel-dot');
      for (var i = 0; i < dots.length; i++) {
        if (i === idx) dots[i].classList.add('active');
        else dots[i].classList.remove('active');
      }
    }
    if (typeof opts.onIndexChange === 'function') {
      opts.onIndexChange(idx, slideEls[idx] || null);
    }
    if (window.pgAmbient) window.pgAmbient.refresh(wrap);
  }

  function goTo(idx, instant, velocity) {
    if (total <= 1) return;
    idx = Math.max(0, Math.min(total - 1, idx));
    var w = track.clientWidth || wrap.clientWidth || 1;
    if (instant) {
      window.pgGlide.stop(track);
      track.scrollLeft = idx * w;
    } else {
      window.pgGlide(track, 'x', idx * w, { velocity: velocity || 0 });
    }
    if (idx !== currentIdx) syncUi(idx);
  }

  if (!track.__pgCarouselBound) {
    track.__pgCarouselBound = true;
    track.addEventListener('scroll', function() {
      if (rafId) return;
      rafId = window.requestAnimationFrame(function() {
        rafId = 0;
        if (track.__pgGlide) return;
        var w = track.clientWidth || wrap.clientWidth || 1;
        var nextIdx = Math.round(track.scrollLeft / w);
        if (nextIdx !== currentIdx) syncUi(nextIdx);
      });
    }, { passive: true });

    var dragDown = false;
    var dragLocked = false;
    var dragStartX = 0;
    var dragStartY = 0;
    var dragStartLeft = 0;
    var dragLastX = 0;
    var dragBaseIdx = 0;
    var dragOriginX = 0;
    var dragPoints = [];
    var lastTouchTs = -1000;

    function beginDrag(x, y) {
      if (track.__pgGlide) {
        track.classList.add('is-dragging');
        window.pgGlide.stop(track);
      }
      dragDown = true;
      dragLocked = false;
      dragOriginX = x;
      dragStartX = x;
      dragStartY = y;
      dragLastX = x;
      dragBaseIdx = currentIdx;
      dragStartLeft = track.scrollLeft;
      dragPoints = [{ x: x, ts: performance.now() }];
    }

    function moveDrag(x) {
      var w = track.clientWidth || wrap.clientWidth || 1;
      var now = performance.now();
      dragLastX = x;
      dragPoints.push({ x: x, ts: now });
      while (dragPoints.length > 2 && now - dragPoints[0].ts > 90) dragPoints.shift();
      var wanted = dragStartLeft - (x - dragStartX);
      var over = wanted < 0 ? wanted : Math.max(0, wanted - (total - 1) * w);
      track.scrollLeft = Math.max((dragBaseIdx - 1) * w, Math.min((dragBaseIdx + 1) * w, wanted));
      track.style.translate = over ? -window.pgRubber(over).toFixed(1) + 'px 0' : '';
    }

    function lockDrag() {
      dragLocked = true;
      track.classList.add('is-dragging');
    }

    function releaseDrag() {
      if (!dragDown) return;
      if (track.style.translate && window.pgSpringBack) window.pgSpringBack(track);
      var wasLocked = dragLocked;
      dragDown = false;
      dragLocked = false;
      if (!wasLocked) {
        realign();
        track.classList.remove('is-dragging');
        return;
      }
      var first = dragPoints[0];
      var last = dragPoints[dragPoints.length - 1];
      var idle = performance.now() - last.ts > 90;
      var velocity = idle || last.ts - first.ts < 4 ? 0 : (last.x - first.x) / (last.ts - first.ts);
      var dx = dragLastX - dragOriginX;
      var w = track.clientWidth || wrap.clientWidth || 1;
      var threshold = Math.min(60, w * 0.18);
      var targetIdx = dragBaseIdx;
      if (velocity < 0.3 && (dx < -threshold || (dx < -18 && velocity < -0.3))) targetIdx = dragBaseIdx + 1;
      else if (velocity > -0.3 && (dx > threshold || (dx > 18 && velocity > 0.3))) targetIdx = dragBaseIdx - 1;
      goTo(targetIdx, false, -velocity);
      track.classList.remove('is-dragging');
    }

    function realign() {
      var w = track.clientWidth || wrap.clientWidth || 1;
      if (Math.abs(track.scrollLeft - currentIdx * w) > 1) goTo(currentIdx, false);
    }

    track.addEventListener('touchstart', function(e) {
      if (total <= 1) return;
      if (e.touches.length !== 1) {
        releaseDrag();
        return;
      }
      lastTouchTs = performance.now();
      beginDrag(e.touches[0].clientX, e.touches[0].clientY);
    }, { passive: true });

    track.addEventListener('touchmove', function(e) {
      if (!dragDown) return;
      if (e.touches.length !== 1) {
        releaseDrag();
        return;
      }
      var x = e.touches[0].clientX;
      if (!dragLocked) {
        var dx = Math.abs(x - dragStartX);
        var dy = Math.abs(e.touches[0].clientY - dragStartY);
        if (dy > 8 && dy > dx) {
          releaseDrag();
          return;
        }
        if (dx <= 8) return;
        dragStartX = x;
        lockDrag();
      }
      if (e.cancelable) e.preventDefault();
      moveDrag(x);
    }, { passive: false });

    track.addEventListener('touchend', function() {
      lastTouchTs = performance.now();
      releaseDrag();
    }, { passive: true });
    track.addEventListener('touchcancel', releaseDrag, { passive: true });

    track.addEventListener('mousedown', function(e) {
      if (e.button !== 0 || total <= 1) return;
      if (e.target && e.target.closest && e.target.closest('.pg-carousel-prev, .pg-carousel-next, .pg-carousel-dots, .post-music-bar, .post-music-sound-btn')) return;
      if (performance.now() - lastTouchTs < 800) return;
      beginDrag(e.clientX, e.clientY);
    });

    var onWinMove = function(e) {
      if (!dragDown) return;
      var dx = e.clientX - dragStartX;
      var dy = e.clientY - dragStartY;
      if (!dragLocked) {
        if (Math.abs(dy) > Math.abs(dx) && Math.abs(dy) > 8) {
          releaseDrag();
          return;
        }
        if (Math.abs(dx) <= 6) return;
        lockDrag();
      }
      if (e.cancelable) e.preventDefault();
      moveDrag(e.clientX);
    };

    window.addEventListener('mousemove', onWinMove, { passive: false });
    window.addEventListener('mouseup', releaseDrag);
    window.addEventListener('blur', releaseDrag);
    wrap.__pgCarouselCleanup = function() {
      window.removeEventListener('mousemove', onWinMove);
      window.removeEventListener('mouseup', releaseDrag);
      window.removeEventListener('blur', releaseDrag);
    };
  }

  if (prevBtn) {
    prevBtn.onclick = function(e) {
      e.preventDefault();
      e.stopPropagation();
      goTo(currentIdx - 1, false);
    };
  }
  if (nextBtn) {
    nextBtn.onclick = function(e) {
      e.preventDefault();
      e.stopPropagation();
      goTo(currentIdx + 1, false);
    };
  }
  if (dotsEl) {
    var dots = dotsEl.querySelectorAll('.pg-carousel-dot');
    dots.forEach(function(dot, idx) {
      dot.onclick = function(e) {
        e.preventDefault();
        e.stopPropagation();
        goTo(idx, false);
      };
    });
  }

  syncUi(0);
  return {
    goTo: goTo,
    getIndex: function() { return currentIdx; },
    sync: function() {
      var w = track.clientWidth || wrap.clientWidth || 1;
      syncUi(Math.round(track.scrollLeft / w));
    }
  };
};
window.openAvatarCropModal = async function(rawFile, opts) {
  var file = null;
  try {
    file = rawFile ? await window.pgPrepareImage(rawFile) : null;
  } catch (prepErr) {
    if (window.showAppAlert) window.showAppAlert({ message: ${safeJsonForScript(t.messages.errInvalidImage)} });
    return;
  }
  opts = opts || {};
  var modal = document.getElementById('avatarCropModal');
  var vp = document.getElementById('avatarCropViewport');
  var imgEl = document.getElementById('avatarCropImg');
  var gridEl = document.getElementById('avatarCropGrid');
  var slider = document.getElementById('avatarCropZoomSlider');
  var closeBtn = document.getElementById('closeAvatarCropBtn');
  var cancelBtn = document.getElementById('avatarCropCancelBtn');
  var saveBtn = document.getElementById('avatarCropSaveBtn');
  if (!modal || !vp || !imgEl || !file) return;

  var state = modal.__pgAvatarState || (modal.__pgAvatarState = {});
  if (typeof state.cleanup === 'function') {
    try { state.cleanup(); } catch (ce) {}
    state.cleanup = null;
  }

  var objUrl = '';
  try {
    objUrl = URL.createObjectURL(file);
  } catch (e) {
    if (window.showAppAlert) window.showAppAlert({ message: ${safeJsonForScript(t.messages.errInvalidImage)} });
    return;
  }

  var loadedImg = null;
  var vpSize = 0;
  var baseScale = 1.0;
  var zoom = 1.0;
  var curX = 0;
  var curY = 0;
  var saving = false;
  var dragMode = 0;
  var startX = 0;
  var startY = 0;
  var initX = 0;
  var initY = 0;
  var initZoom = 1.0;
  var midFocalX = 0;
  var midFocalY = 0;
  var pinchDist0 = 0;
  var pinchZoom0 = 1.0;
  var pinchFx = 0;
  var pinchFy = 0;
  var gridTimer = null;
  var saveLabel = ${safeJsonForScript(t.common.save)};
  var netErrLabel = ${safeJsonForScript(t.common.networkError)};
  var invalidImgLabel = ${safeJsonForScript(t.messages.errInvalidImage)};

  function setGrid(on) {
    if (!gridEl) return;
    if (on) {
      gridEl.classList.add('active');
      if (gridTimer) clearTimeout(gridTimer);
      gridTimer = setTimeout(function() { if (gridEl) gridEl.classList.remove('active'); }, 450);
    } else {
      if (gridTimer) clearTimeout(gridTimer);
      gridEl.classList.remove('active');
    }
  }

  function updateSlider(z) {
    if (!slider) return;
    slider.value = String(z);
    var pct = Math.max(0, Math.min(100, ((z - 1) / 2.5) * 100));
    slider.style.setProperty('--zoom-progress', pct + '%');
  }

  function clamp() {
    if (!loadedImg || !vpSize) return;
    var dw = loadedImg.naturalWidth * baseScale * zoom;
    var dh = loadedImg.naturalHeight * baseScale * zoom;
    var minX = vpSize - dw;
    var minY = vpSize - dh;
    if (curX < minX) curX = minX;
    if (curX > 0) curX = 0;
    if (curY < minY) curY = minY;
    if (curY > 0) curY = 0;
  }

  function draw() {
    if (!loadedImg || !imgEl) return;
    var dw = loadedImg.naturalWidth * baseScale * zoom;
    var dh = loadedImg.naturalHeight * baseScale * zoom;
    imgEl.style.width = dw + 'px';
    imgEl.style.height = dh + 'px';
    imgEl.style.transform = 'translate3d(' + curX + 'px, ' + curY + 'px, 0)';
  }

  function setZoom(nextZ, fx, fy) {
    if (!loadedImg || !vpSize) return;
    nextZ = Math.max(1.0, Math.min(3.5, nextZ));
    if (typeof fx !== 'number') fx = vpSize / 2;
    if (typeof fy !== 'number') fy = vpSize / 2;
    var prevW = loadedImg.naturalWidth * baseScale * zoom;
    var prevH = loadedImg.naturalHeight * baseScale * zoom;
    var u = (fx - curX) / prevW;
    var v = (fy - curY) / prevH;
    zoom = nextZ;
    updateSlider(zoom);
    var newW = loadedImg.naturalWidth * baseScale * zoom;
    var newH = loadedImg.naturalHeight * baseScale * zoom;
    curX = fx - u * newW;
    curY = fy - v * newH;
    clamp();
    draw();
    setGrid(true);
  }

  function closeCrop(fromPop) {
    modal.classList.remove('visible');
    modal.setAttribute('aria-hidden', 'true');
    if (typeof state.cleanup === 'function') {
      try { state.cleanup(); } catch (ce) {}
      state.cleanup = null;
    }
    if (!fromPop && window.__pgPopOverlay) {
      window.__pgPopOverlay('avatar-crop');
    }
  }

  function onWheel(e) {
    if (!loadedImg) return;
    e.preventDefault();
    var delta = e.deltaY < 0 ? 0.1 : -0.1;
    var r = vp.getBoundingClientRect();
    setZoom(zoom + delta, e.clientX - r.left, e.clientY - r.top);
  }

  function onMouseDown(e) {
    if (!loadedImg) return;
    if (e.button === 1) {
      e.preventDefault();
      dragMode = 2;
      startY = e.clientY;
      initZoom = zoom;
      var r = vp.getBoundingClientRect();
      midFocalX = e.clientX - r.left;
      midFocalY = e.clientY - r.top;
      setGrid(true);
      return;
    }
    if (e.button !== 0) return;
    e.preventDefault();
    dragMode = 1;
    startX = e.clientX;
    startY = e.clientY;
    initX = curX;
    initY = curY;
    setGrid(true);
  }

  function onAuxClick(e) {
    if (e.button === 1) e.preventDefault();
  }

  function onMouseMove(e) {
    if (!dragMode || !loadedImg) return;
    if (dragMode === 2) {
      e.preventDefault();
      var dy = startY - e.clientY;
      setZoom(initZoom + dy * 0.012, midFocalX, midFocalY);
      return;
    }
    curX = initX + (e.clientX - startX);
    curY = initY + (e.clientY - startY);
    clamp();
    draw();
    setGrid(true);
  }

  function onMouseUp() {
    if (dragMode) {
      dragMode = 0;
      setGrid(false);
    }
  }

  function onTouchStart(e) {
    if (!loadedImg) return;
    if (e.touches.length === 1) {
      dragMode = 1;
      startX = e.touches[0].clientX;
      startY = e.touches[0].clientY;
      initX = curX;
      initY = curY;
      setGrid(true);
    } else if (e.touches.length === 2) {
      dragMode = 0;
      var t1 = e.touches[0];
      var t2 = e.touches[1];
      pinchDist0 = Math.hypot(t1.clientX - t2.clientX, t1.clientY - t2.clientY);
      pinchZoom0 = zoom;
      var r = vp.getBoundingClientRect();
      pinchFx = (t1.clientX + t2.clientX) / 2 - r.left;
      pinchFy = (t1.clientY + t2.clientY) / 2 - r.top;
      setGrid(true);
    }
  }

  function onTouchMove(e) {
    if (!loadedImg) return;
    if (e.cancelable) e.preventDefault();
    if (e.touches.length === 2 && pinchDist0 > 0) {
      var t1 = e.touches[0];
      var t2 = e.touches[1];
      var d = Math.hypot(t1.clientX - t2.clientX, t1.clientY - t2.clientY);
      setZoom(pinchZoom0 * (d / pinchDist0), pinchFx, pinchFy);
    } else if (e.touches.length === 1 && dragMode === 1) {
      curX = initX + (e.touches[0].clientX - startX);
      curY = initY + (e.touches[0].clientY - startY);
      clamp();
      draw();
      setGrid(true);
    }
  }

  function onTouchEnd(e) {
    if (e.touches.length === 1) {
      dragMode = 1;
      startX = e.touches[0].clientX;
      startY = e.touches[0].clientY;
      initX = curX;
      initY = curY;
    } else if (e.touches.length === 0) {
      dragMode = 0;
      pinchDist0 = 0;
      setGrid(false);
    }
  }

  function onSliderInput() {
    setZoom(parseFloat(slider.value));
  }

  function onResize() {
    if (!loadedImg || !modal.classList.contains('visible')) return;
    var nextSize = vp.clientWidth;
    if (!nextSize || nextSize === vpSize) return;
    var ratio = vpSize ? (nextSize / vpSize) : 1;
    vpSize = nextSize;
    baseScale = Math.max(vpSize / loadedImg.naturalWidth, vpSize / loadedImg.naturalHeight);
    curX = curX * ratio;
    curY = curY * ratio;
    clamp();
    draw();
  }

  function onKeyDown(e) {
    if (e.key === 'Escape' && modal.classList.contains('visible') && !saving) {
      closeCrop(false);
    }
  }

  function onBackdropClick(e) {
    if (e.target === modal && !saving) closeCrop(false);
  }

  async function onSave() {
    if (!loadedImg || !vpSize || saving) return;
    saving = true;
    if (saveBtn) {
      saveBtn.disabled = true;
      saveBtn.textContent = '...';
    }
    try {
      var natW = loadedImg.naturalWidth;
      var natH = loadedImg.naturalHeight;
      var dispW = natW * baseScale * zoom;
      var scale = natW / dispW;
      var sx = Math.max(0, (-curX) * scale);
      var sy = Math.max(0, (-curY) * scale);
      var sw = Math.min(natW - sx, vpSize * scale);
      var sh = Math.min(natH - sy, vpSize * scale);
      var cropSide = Math.max(1, Math.min(sw, sh));
      var outSize = Math.min(512, Math.max(128, Math.round(cropSide)));
      var canvas = document.createElement('canvas');
      canvas.width = outSize;
      canvas.height = outSize;
      var ctx = canvas.getContext('2d');
      ctx.imageSmoothingEnabled = true;
      ctx.imageSmoothingQuality = 'high';
      ctx.drawImage(loadedImg, sx, sy, cropSide, cropSide, 0, 0, outSize, outSize);

      var blob = await new Promise(function(resolve) {
        canvas.toBlob(function(b) {
          if (b && b.type === 'image/webp') resolve(b);
          else canvas.toBlob(function(jb) { resolve(jb); }, 'image/jpeg', 0.9);
        }, 'image/webp', 0.86);
      });
      if (!blob) throw new Error('blob');

      var fd = new FormData();
      fd.append('avatar', blob, blob.type === 'image/webp' ? 'avatar.webp' : 'avatar.jpg');
      if (opts && opts.targetUserId) {
        fd.append('target_user_id', String(opts.targetUserId));
      }
      var res = await fetch('/api/profile/avatar', { method: 'POST', body: fd });
      var data = {};
      try { data = await res.json(); } catch (pe) {}
      if (res.ok && data && data.avatar_url) {
        closeCrop(false);
        if (typeof opts.onUploaded === 'function') opts.onUploaded(data.avatar_url);
      } else {
        saving = false;
        if (saveBtn) {
          saveBtn.disabled = false;
          saveBtn.textContent = saveLabel;
        }
        if (window.showAppAlert) {
          if (res.status === 401) window.showAppAlert({ isAuth: true, message: (data && data.error) || '' });
          else window.showAppAlert({ message: (data && data.error) || netErrLabel });
        }
      }
    } catch (err) {
      saving = false;
      if (saveBtn) {
        saveBtn.disabled = false;
        saveBtn.textContent = saveLabel;
      }
      if (window.showAppAlert) window.showAppAlert({ message: netErrLabel });
    }
  }

  vp.addEventListener('wheel', onWheel, { passive: false });
  vp.addEventListener('mousedown', onMouseDown);
  vp.addEventListener('auxclick', onAuxClick);
  vp.addEventListener('touchstart', onTouchStart, { passive: false });
  vp.addEventListener('touchmove', onTouchMove, { passive: false });
  vp.addEventListener('touchend', onTouchEnd);
  vp.addEventListener('touchcancel', onTouchEnd);
  window.addEventListener('mousemove', onMouseMove, { passive: false });
  window.addEventListener('mouseup', onMouseUp);
  window.addEventListener('resize', onResize);
  document.addEventListener('keydown', onKeyDown);
  modal.addEventListener('click', onBackdropClick);
  if (slider) slider.addEventListener('input', onSliderInput);
  if (closeBtn) closeBtn.onclick = function() { if (!saving) closeCrop(false); };
  if (cancelBtn) cancelBtn.onclick = function() { if (!saving) closeCrop(false); };
  if (saveBtn) {
    saveBtn.disabled = true;
    saveBtn.textContent = saveLabel;
    saveBtn.onclick = onSave;
  }

  state.cleanup = function() {
    if (gridTimer) clearTimeout(gridTimer);
    vp.removeEventListener('wheel', onWheel);
    vp.removeEventListener('mousedown', onMouseDown);
    vp.removeEventListener('auxclick', onAuxClick);
    vp.removeEventListener('touchstart', onTouchStart);
    vp.removeEventListener('touchmove', onTouchMove);
    vp.removeEventListener('touchend', onTouchEnd);
    vp.removeEventListener('touchcancel', onTouchEnd);
    window.removeEventListener('mousemove', onMouseMove);
    window.removeEventListener('mouseup', onMouseUp);
    window.removeEventListener('resize', onResize);
    document.removeEventListener('keydown', onKeyDown);
    modal.removeEventListener('click', onBackdropClick);
    if (slider) slider.removeEventListener('input', onSliderInput);
    imgEl.src = '';
    imgEl.style.width = '';
    imgEl.style.height = '';
    imgEl.style.transform = '';
    try { URL.revokeObjectURL(objUrl); } catch (re) {}
  };

  modal.classList.add('visible');
  modal.setAttribute('aria-hidden', 'false');
  if (window.__pgPushOverlay) {
    window.__pgPushOverlay('avatar-crop', function(fromPop) {
      closeCrop(fromPop);
    });
  }

  var probe = new Image();
  probe.onload = function() {
    loadedImg = probe;
    imgEl.src = objUrl;
    vpSize = vp.clientWidth || 320;
    baseScale = Math.max(vpSize / probe.naturalWidth, vpSize / probe.naturalHeight);
    zoom = 1.0;
    updateSlider(1.0);
    curX = (vpSize - probe.naturalWidth * baseScale) / 2;
    curY = (vpSize - probe.naturalHeight * baseScale) / 2;
    clamp();
    draw();
    if (saveBtn) saveBtn.disabled = false;
  };
  probe.onerror = function() {
    closeCrop(false);
    if (window.showAppAlert) window.showAppAlert({ message: invalidImgLabel });
  };
  probe.src = objUrl;
};
(function initAvatarZoomPreview() {
  var overlay = document.getElementById('avatarZoomOverlay');
  var circle = document.getElementById('avatarZoomCircle');
  var img = document.getElementById('avatarZoomPreviewImg');
  if (!overlay || !circle || !img) return;

  var isOpen = false;
  var curScale = 1;
  var curTx = 0;
  var curTy = 0;
  var ignoreClickUntil = 0;
  var backdropDownOutside = false;
  var backdropStartX = 0;
  var backdropStartY = 0;
  var backdropMoved = false;
  var wheelSnapTimer = null;

  var pinching = false;
  var pinchStartDist = 1;
  var pinchStartMidX = 0;
  var pinchStartMidY = 0;
  var pinchBaseScale = 1;
  var pinchBaseTx = 0;
  var pinchBaseTy = 0;
  var pinchOriginFx = 0;
  var pinchOriginFy = 0;

  var touchDragging = false;
  var touchDragStartX = 0;
  var touchDragStartY = 0;
  var touchBaseTx = 0;
  var touchBaseTy = 0;

  var mouseDragMode = '';
  var mouseStartX = 0;
  var mouseStartY = 0;
  var mouseBaseTx = 0;
  var mouseBaseTy = 0;
  var mouseBaseScale = 1;

  function clearWheelTimer() {
    if (wheelSnapTimer) {
      clearTimeout(wheelSnapTimer);
      wheelSnapTimer = null;
    }
  }

  function clampTransform(s, x, y) {
    var maxPanX = Math.max(120, Math.round((window.innerWidth || 360) * 0.55));
    var maxPanY = Math.max(120, Math.round((window.innerHeight || 640) * 0.55));
    return {
      s: Math.max(0.82, Math.min(4, s)),
      x: Math.max(-maxPanX, Math.min(maxPanX, x)),
      y: Math.max(-maxPanY, Math.min(maxPanY, y))
    };
  }

  function applyTransform(animate) {
    circle.style.transition = animate ? 'transform 0.28s cubic-bezier(0.22, 1, 0.36, 1)' : 'none';
    circle.style.transform = 'translate3d(' + curTx.toFixed(2) + 'px, ' + curTy.toFixed(2) + 'px, 0) scale(' + curScale.toFixed(4) + ')';
  }

  function snapToRest() {
    clearWheelTimer();
    curScale = 1;
    curTx = 0;
    curTy = 0;
    applyTransform(true);
  }

  function stopInteraction() {
    clearWheelTimer();
    pinching = false;
    touchDragging = false;
    mouseDragMode = '';
    backdropDownOutside = false;
    backdropMoved = false;
    circle.classList.remove('is-grabbing');
  }

  function resetInteractionState() {
    stopInteraction();
    curScale = 1;
    curTx = 0;
    curTy = 0;
    applyTransform(false);
  }

  function closeAvatarZoomPreview(fromPop) {
    if (!isOpen && !overlay.classList.contains('visible')) return;
    isOpen = false;
    stopInteraction();
    overlay.classList.remove('visible');
    overlay.setAttribute('aria-hidden', 'true');
    document.body.style.overflow = '';
    if (!fromPop && window.__pgPopOverlay) {
      window.__pgPopOverlay('avatar-zoom');
    }
  }

  function openAvatarZoomPreview(src) {
    if (!src) return;
    resetInteractionState();
    img.src = src;
    isOpen = true;
    window.__pgAvatarZoomOpenedAt = Date.now();
    ignoreClickUntil = Date.now() + 360;
    overlay.classList.add('visible');
    overlay.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden';
    if (window.__pgPushOverlay) {
      window.__pgPushOverlay('avatar-zoom', function(fromPop) {
        closeAvatarZoomPreview(fromPop);
      });
    }
  }

  overlay.addEventListener('transitionend', function(e) {
    if (isOpen || e.target !== overlay || e.propertyName !== 'opacity') return;
    if (Number(getComputedStyle(overlay).opacity) > 0.01) return;
    resetInteractionState();
    img.removeAttribute('src');
  });

  window.pgOpenAvatarZoomPreview = openAvatarZoomPreview;
  window.pgCloseAvatarZoomPreview = function() { closeAvatarZoomPreview(false); };

  window.pgBindAvatarZoomPreview = function(avatarEl) {
    if (!avatarEl || avatarEl.__pgAvatarZoomBound) return;
    avatarEl.__pgAvatarZoomBound = true;

    var holdTimer = null;
    var downX = 0;
    var downY = 0;
    var activeKind = '';

    function cancelHold() {
      if (holdTimer) {
        clearTimeout(holdTimer);
        holdTimer = null;
      }
      activeKind = '';
    }

    function getAvatarSrc() {
      var avImg = avatarEl.querySelector ? avatarEl.querySelector('img') : null;
      if (!avImg) return '';
      return avImg.currentSrc || avImg.getAttribute('src') || '';
    }

    function startHold(kind, x, y) {
      if (!getAvatarSrc()) return;
      cancelHold();
      activeKind = kind;
      downX = x;
      downY = y;
      holdTimer = setTimeout(function() {
        holdTimer = null;
        var src = getAvatarSrc();
        if (src) openAvatarZoomPreview(src);
      }, 320);
    }

    avatarEl.addEventListener('touchstart', function(e) {
      if (!e.touches || e.touches.length !== 1) {
        cancelHold();
        return;
      }
      var t0 = e.touches[0];
      startHold('touch', t0.clientX, t0.clientY);
    }, { passive: true });

    avatarEl.addEventListener('touchmove', function(e) {
      if (activeKind !== 'touch' || !holdTimer) return;
      if (!e.touches || e.touches.length !== 1) {
        cancelHold();
        return;
      }
      var t0 = e.touches[0];
      if (Math.hypot(t0.clientX - downX, t0.clientY - downY) > 10) {
        cancelHold();
      }
    }, { passive: true });

    avatarEl.addEventListener('touchend', cancelHold, { passive: true });
    avatarEl.addEventListener('touchcancel', cancelHold, { passive: true });

    avatarEl.addEventListener('mousedown', function(e) {
      if (e.button !== 0) return;
      startHold('mouse', e.clientX, e.clientY);
    });

    avatarEl.addEventListener('mousemove', function(e) {
      if (activeKind !== 'mouse' || !holdTimer) return;
      if (Math.hypot(e.clientX - downX, e.clientY - downY) > 10) {
        cancelHold();
      }
    });

    avatarEl.addEventListener('mouseup', cancelHold);
    avatarEl.addEventListener('mouseleave', cancelHold);
  };

  circle.addEventListener('touchstart', function(e) {
    if (!isOpen) return;
    clearWheelTimer();
    backdropDownOutside = false;
    var count = e.touches ? e.touches.length : 0;
    if (count >= 2) {
      if (e.cancelable) e.preventDefault();
      var t1 = e.touches[0];
      var t2 = e.touches[1];
      var rect = circle.getBoundingClientRect();
      pinching = true;
      touchDragging = false;
      pinchStartDist = Math.max(10, Math.hypot(t2.clientX - t1.clientX, t2.clientY - t1.clientY));
      pinchStartMidX = (t1.clientX + t2.clientX) / 2;
      pinchStartMidY = (t1.clientY + t2.clientY) / 2;
      pinchBaseScale = curScale;
      pinchBaseTx = curTx;
      pinchBaseTy = curTy;
      pinchOriginFx = pinchStartMidX - (rect.left + rect.width / 2);
      pinchOriginFy = pinchStartMidY - (rect.top + rect.height / 2);
      return;
    }
    if (count === 1) {
      if (e.cancelable) e.preventDefault();
      var t0 = e.touches[0];
      touchDragging = true;
      touchDragStartX = t0.clientX;
      touchDragStartY = t0.clientY;
      touchBaseTx = curTx;
      touchBaseTy = curTy;
    }
  }, { passive: false });

  circle.addEventListener('touchmove', function(e) {
    if (!isOpen) return;
    var count = e.touches ? e.touches.length : 0;
    if (count >= 2) {
      if (e.cancelable) e.preventDefault();
      var t1 = e.touches[0];
      var t2 = e.touches[1];
      if (!pinching) {
        var rect = circle.getBoundingClientRect();
        pinching = true;
        touchDragging = false;
        pinchStartDist = Math.max(10, Math.hypot(t2.clientX - t1.clientX, t2.clientY - t1.clientY));
        pinchStartMidX = (t1.clientX + t2.clientX) / 2;
        pinchStartMidY = (t1.clientY + t2.clientY) / 2;
        pinchBaseScale = curScale;
        pinchBaseTx = curTx;
        pinchBaseTy = curTy;
        pinchOriginFx = pinchStartMidX - (rect.left + rect.width / 2);
        pinchOriginFy = pinchStartMidY - (rect.top + rect.height / 2);
        return;
      }
      var curDist = Math.max(10, Math.hypot(t2.clientX - t1.clientX, t2.clientY - t1.clientY));
      var rawRatio = curDist / pinchStartDist;
      var targetScale = rawRatio < 1 && pinchBaseScale <= 1
        ? Math.max(0.82, 1 - (1 - rawRatio) * 0.45)
        : Math.max(0.82, Math.min(4, pinchBaseScale * rawRatio));
      var ratio = targetScale / Math.max(0.01, pinchBaseScale);
      var curMidX = (t1.clientX + t2.clientX) / 2;
      var curMidY = (t1.clientY + t2.clientY) / 2;
      var rawX = pinchBaseTx + (curMidX - pinchStartMidX) + pinchOriginFx * (1 - ratio);
      var rawY = pinchBaseTy + (curMidY - pinchStartMidY) + pinchOriginFy * (1 - ratio);
      var cl = clampTransform(targetScale, rawX, rawY);
      curScale = cl.s;
      curTx = cl.x;
      curTy = cl.y;
      applyTransform(false);
      return;
    }
    if (pinching) {
      if (e.cancelable) e.preventDefault();
      return;
    }
    if (touchDragging && count === 1) {
      if (e.cancelable) e.preventDefault();
      var t0 = e.touches[0];
      var clPan = clampTransform(curScale, touchBaseTx + (t0.clientX - touchDragStartX), touchBaseTy + (t0.clientY - touchDragStartY));
      curTx = clPan.x;
      curTy = clPan.y;
      applyTransform(false);
    }
  }, { passive: false });

  function handleCircleTouchEnd(e) {
    if (!isOpen) return;
    var rem = e.touches ? e.touches.length : 0;
    if (pinching && rem < 2) {
      pinching = false;
      touchDragging = false;
      snapToRest();
      return;
    }
    if (touchDragging && rem === 0) {
      touchDragging = false;
      snapToRest();
    }
  }
  circle.addEventListener('touchend', handleCircleTouchEnd, { passive: true });
  circle.addEventListener('touchcancel', handleCircleTouchEnd, { passive: true });

  circle.addEventListener('mousedown', function(e) {
    if (!isOpen) return;
    clearWheelTimer();
    backdropDownOutside = false;
    if (e.button === 1) {
      e.preventDefault();
      mouseDragMode = 'midzoom';
      mouseStartY = e.clientY;
      mouseBaseScale = curScale;
      circle.classList.add('is-grabbing');
      return;
    }
    if (e.button === 0) {
      e.preventDefault();
      mouseDragMode = 'pan';
      mouseStartX = e.clientX;
      mouseStartY = e.clientY;
      mouseBaseTx = curTx;
      mouseBaseTy = curTy;
      circle.classList.add('is-grabbing');
    }
  });

  window.addEventListener('mousemove', function(e) {
    if (!isOpen || !mouseDragMode) return;
    if (mouseDragMode === 'midzoom') {
      var nextS = Math.max(1, Math.min(4, mouseBaseScale + (mouseStartY - e.clientY) / 70));
      var clZ = clampTransform(nextS, curTx, curTy);
      curScale = clZ.s;
      curTx = clZ.x;
      curTy = clZ.y;
      applyTransform(false);
      return;
    }
    if (mouseDragMode === 'pan') {
      var clP = clampTransform(curScale, mouseBaseTx + (e.clientX - mouseStartX), mouseBaseTy + (e.clientY - mouseStartY));
      curTx = clP.x;
      curTy = clP.y;
      applyTransform(false);
    }
  });

  function endMouseDrag() {
    if (!isOpen || !mouseDragMode) return;
    mouseDragMode = '';
    circle.classList.remove('is-grabbing');
    snapToRest();
  }
  window.addEventListener('mouseup', endMouseDrag);
  window.addEventListener('blur', endMouseDrag);

  overlay.addEventListener('wheel', function(e) {
    if (!isOpen) return;
    e.preventDefault();
    var rect = circle.getBoundingClientRect();
    var fx = e.clientX - (rect.left + rect.width / 2);
    var fy = e.clientY - (rect.top + rect.height / 2);
    var factor = e.deltaY < 0 ? 1.12 : (1 / 1.12);
    var nextS = Math.max(1, Math.min(4, curScale * factor));
    var ratio = nextS / Math.max(0.01, curScale);
    var cl = clampTransform(nextS, curTx + fx * (1 - ratio), curTy + fy * (1 - ratio));
    curScale = cl.s;
    curTx = cl.x;
    curTy = cl.y;
    applyTransform(false);
    clearWheelTimer();
    if (!mouseDragMode && !pinching && !touchDragging) {
      wheelSnapTimer = setTimeout(function() {
        wheelSnapTimer = null;
        if (isOpen && !mouseDragMode && !pinching && !touchDragging) {
          snapToRest();
        }
      }, 650);
    }
  }, { passive: false });

  overlay.addEventListener('touchstart', function(e) {
    if (!isOpen) return;
    if (e.target === overlay && e.touches && e.touches.length === 1) {
      backdropDownOutside = true;
      backdropMoved = false;
      backdropStartX = e.touches[0].clientX;
      backdropStartY = e.touches[0].clientY;
    } else if (e.target !== overlay) {
      backdropDownOutside = false;
    }
  }, { passive: true });

  overlay.addEventListener('touchmove', function(e) {
    if (!isOpen || !backdropDownOutside) return;
    if (!e.touches || e.touches.length !== 1) {
      backdropDownOutside = false;
      return;
    }
    if (Math.hypot(e.touches[0].clientX - backdropStartX, e.touches[0].clientY - backdropStartY) > 14) {
      backdropMoved = true;
    }
  }, { passive: true });

  overlay.addEventListener('touchend', function(e) {
    if (!isOpen) return;
    if (backdropDownOutside && !backdropMoved && e.target === overlay && (!e.touches || e.touches.length === 0)) {
      backdropDownOutside = false;
      ignoreClickUntil = Date.now() + 350;
      if (e.cancelable) e.preventDefault();
      closeAvatarZoomPreview(false);
    }
  }, { passive: false });

  overlay.addEventListener('mousedown', function(e) {
    if (!isOpen) return;
    if (e.button === 0 && e.target === overlay && Date.now() >= ignoreClickUntil) {
      backdropDownOutside = true;
    } else if (e.target !== overlay) {
      backdropDownOutside = false;
    }
  });

  overlay.addEventListener('click', function(e) {
    if (!isOpen) return;
    if (Date.now() < ignoreClickUntil) {
      backdropDownOutside = false;
      return;
    }
    if (backdropDownOutside && e.target === overlay) {
      backdropDownOutside = false;
      closeAvatarZoomPreview(false);
      return;
    }
    backdropDownOutside = false;
  });

  document.addEventListener('keydown', function(e) {
    if (e.key === 'Escape' && isOpen) {
      closeAvatarZoomPreview(false);
    }
  });
})();
window.pgBindPlainEditable = function(el, opts) {
  if (!el || el.__pgCeBound) return;
  el.__pgCeBound = true;
  opts = opts || {};
  var maxLen = parseInt(el.getAttribute('data-maxlength') || '0', 10) || 0;
  var multiline = Boolean(opts.multiline);
  var composing = false;
  if (!el.isContentEditable) {
    el.setAttribute('contenteditable', 'true');
  }
  function cleanText(rawStr) {
    var s = String(rawStr == null ? '' : rawStr);
    return multiline ? s.replace(/\\r\\n?/g, '\\n') : s.replace(/\\r?\\n/g, ' ');
  }
  function moveCaretToEnd() {
    try {
      var range = document.createRange();
      range.selectNodeContents(el);
      range.collapse(false);
      var sel = window.getSelection ? window.getSelection() : null;
      if (sel) {
        sel.removeAllRanges();
        sel.addRange(range);
      }
    } catch (e) {}
  }
  function normalize() {
    var raw = cleanText(el.textContent || '');
    if (!raw || (multiline && raw === '\\n' && !el.textContent.replace(/\\n/g, ''))) {
      if (el.innerHTML !== '') el.innerHTML = '';
      return;
    }
    if (maxLen > 0 && raw.length > maxLen) {
      el.textContent = raw.slice(0, maxLen);
      moveCaretToEnd();
    } else if (!multiline && (el.childNodes.length > 1 || (el.firstChild && el.firstChild.nodeType !== 3))) {
      el.textContent = raw;
      moveCaretToEnd();
    }
  }
  var existingValDesc = Object.getOwnPropertyDescriptor(el, 'value');
  if (!existingValDesc || typeof existingValDesc.get !== 'function') {
    Object.defineProperty(el, 'value', {
      configurable: true,
      get: function() {
        return cleanText(el.textContent || '');
      },
      set: function(v) {
        var s = cleanText(v);
        if (maxLen > 0 && s.length > maxLen) s = s.slice(0, maxLen);
        if (!s) el.innerHTML = '';
        else el.textContent = s;
      }
    });
  }
  el.setSelectionRange = function() {
    moveCaretToEnd();
  };
  el.addEventListener('compositionstart', function() { composing = true; });
  el.addEventListener('compositionend', function() {
    composing = false;
    normalize();
  });
  el.addEventListener('input', function() {
    if (!composing) normalize();
  });
  el.addEventListener('keydown', function(e) {
    if (e.key === 'Enter' && !e.shiftKey && !e.isComposing && !composing) {
      if (el.__pgMentionOpen) return;
      e.preventDefault();
      if (typeof opts.onEnter === 'function') opts.onEnter();
    }
  });
  el.addEventListener('paste', function(e) {
    try {
      var clip = e.clipboardData || window.clipboardData;
      if (!clip) return;
      e.preventDefault();
      var txt = cleanText(clip.getData('text/plain') || '');
      if (!txt) return;
      if (document.queryCommandSupported && document.queryCommandSupported('insertText')) {
        document.execCommand('insertText', false, txt);
      } else {
        el.value = (el.value || '') + txt;
        moveCaretToEnd();
        el.dispatchEvent(new Event('input', { bubbles: true }));
      }
    } catch (pe) {}
  });
};
(function initMentionAutocomplete() {
  var popup = document.getElementById('pgMentionPopup');
  if (!popup) return;

  var activeInput = null;
  var activeAnchor = null;
  var activeMention = null;
  var items = [];
  var activeIndex = 0;
  var debounceTimer = null;
  var abortCtrl = null;
  var reqSeq = 0;
  var suppressInput = false;
  var cache = new Map();
  var CACHE_TTL = 30000;
  var MAX_CACHE = 40;

  function isTextControl(el) {
    return el && (el.tagName === 'INPUT' || el.tagName === 'TEXTAREA');
  }

  function getInputText(el) {
    if (!el) return '';
    if (typeof el.value === 'string') return el.value;
    return el.textContent || '';
  }

  function getCaretOffset(el) {
    if (!el) return 0;
    if (isTextControl(el)) {
      return typeof el.selectionStart === 'number' ? el.selectionStart : getInputText(el).length;
    }
    try {
      var sel = window.getSelection ? window.getSelection() : null;
      if (!sel || sel.rangeCount === 0) return getInputText(el).length;
      var range = sel.getRangeAt(0);
      if (!el.contains(range.endContainer)) return getInputText(el).length;
      var pre = document.createRange();
      pre.selectNodeContents(el);
      pre.setEnd(range.endContainer, range.endOffset);
      return pre.toString().length;
    } catch (e) {
      return getInputText(el).length;
    }
  }

  function setCaretOffset(el, offset) {
    if (!el) return;
    try {
      el.focus();
      if (isTextControl(el)) {
        el.setSelectionRange(offset, offset);
        return;
      }
      var sel = window.getSelection ? window.getSelection() : null;
      if (!sel) return;
      var walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT, null);
      var remaining = Math.max(0, offset);
      var node;
      while ((node = walker.nextNode())) {
        var len = node.nodeValue ? node.nodeValue.length : 0;
        if (remaining <= len) {
          var range = document.createRange();
          range.setStart(node, remaining);
          range.collapse(true);
          sel.removeAllRanges();
          sel.addRange(range);
          return;
        }
        remaining -= len;
      }
      var endRange = document.createRange();
      endRange.selectNodeContents(el);
      endRange.collapse(false);
      sel.removeAllRanges();
      sel.addRange(endRange);
    } catch (e) {}
  }

  function extractMention(el) {
    var text = getInputText(el);
    var caret = getCaretOffset(el);
    if (caret < 1 || caret > text.length) return null;
    var before = text.slice(0, caret);
    var m = /(^|[\\s(\\[{"'«])@([a-zA-Z0-9._]{0,24})$/.exec(before);
    if (!m) return null;
    var query = m[2] || '';
    var start = caret - query.length - 1;
    if (start < 0) return null;
    return { start: start, end: caret, query: query };
  }

  function closePopup() {
    reqSeq++;
    if (debounceTimer) {
      clearTimeout(debounceTimer);
      debounceTimer = null;
    }
    if (abortCtrl) {
      try { abortCtrl.abort(); } catch (e) {}
      abortCtrl = null;
    }
    if (activeInput) activeInput.__pgMentionOpen = false;
    activeMention = null;
    items = [];
    activeIndex = 0;
    popup.classList.remove('visible');
    popup.setAttribute('aria-hidden', 'true');
    while (popup.firstChild) popup.removeChild(popup.firstChild);
  }

  window.pgCloseMentionPopup = closePopup;

  function positionPopup() {
    if (!popup.classList.contains('visible') || !activeInput) return;
    if (!document.body.contains(activeInput)) {
      closePopup();
      return;
    }
    var anchor = (activeAnchor && document.body.contains(activeAnchor)) ? activeAnchor : activeInput;
    var rect = anchor.getBoundingClientRect();
    if (!rect || rect.width < 20 || rect.height < 10) {
      closePopup();
      return;
    }
    var vw = window.innerWidth || 360;
    var vh = window.innerHeight || 640;
    var width = Math.min(Math.max(rect.width, 220), Math.min(vw - 16, 420));
    var left = Math.max(8, Math.min(vw - width - 8, rect.left));
    var spaceAbove = Math.max(0, rect.top - 10);

    popup.style.width = Math.round(width) + 'px';
    popup.style.left = Math.round(left) + 'px';

    if (spaceAbove >= 110) {
      popup.style.top = 'auto';
      popup.style.bottom = Math.max(8, Math.round(vh - rect.top + 6)) + 'px';
      popup.style.maxHeight = Math.min(240, Math.round(spaceAbove - 6)) + 'px';
    } else {
      popup.style.bottom = 'auto';
      popup.style.top = Math.round(rect.bottom + 6) + 'px';
      popup.style.maxHeight = Math.min(240, Math.max(96, Math.round(vh - rect.bottom - 12))) + 'px';
    }
  }

  function updateActiveRow() {
    var rows = popup.querySelectorAll('.pg-mention-item');
    rows.forEach(function(row, idx) {
      if (idx === activeIndex) {
        row.classList.add('active');
        row.setAttribute('aria-selected', 'true');
        if (row.scrollIntoView) {
          try { row.scrollIntoView({ block: 'nearest' }); } catch (e) {}
        }
      } else {
        row.classList.remove('active');
        row.setAttribute('aria-selected', 'false');
      }
    });
  }

  function selectItem(idx) {
    if (!activeInput || !activeMention || idx < 0 || idx >= items.length) {
      closePopup();
      return;
    }
    var user = items[idx];
    var uname = user && user.username ? String(user.username) : '';
    if (!uname) {
      closePopup();
      return;
    }
    var targetEl = activeInput;
    var text = getInputText(targetEl);
    var beforeStart = text.slice(0, activeMention.start);
    var afterEnd = text.slice(activeMention.end);
    var suffix = afterEnd.charAt(0) === ' ' ? '' : ' ';
    var insertion = '@' + uname + suffix;
    var maxLen = parseInt(targetEl.getAttribute('data-maxlength') || targetEl.getAttribute('maxlength') || '0', 10) || 0;
    var nextVal = beforeStart + insertion + afterEnd;
    if (maxLen > 0 && nextVal.length > maxLen) {
      nextVal = nextVal.slice(0, maxLen);
    }
    var nextCaret = Math.min(nextVal.length, beforeStart.length + insertion.length);

    closePopup();
    targetEl.value = nextVal;
    setCaretOffset(targetEl, nextCaret);
    suppressInput = true;
    try {
      targetEl.dispatchEvent(new Event('input', { bubbles: true }));
    } finally {
      suppressInput = false;
    }
  }

  function renderItems(list, el, anchor, mention) {
    if (!el || !document.body.contains(el) || !Array.isArray(list) || list.length === 0) {
      closePopup();
      return;
    }
    activeInput = el;
    activeAnchor = anchor || el;
    activeMention = mention;
    items = list.slice(0, 8);
    activeIndex = 0;

    while (popup.firstChild) popup.removeChild(popup.firstChild);

    items.forEach(function(u, idx) {
      var btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'pg-mention-item' + (idx === 0 ? ' active' : '');
      btn.setAttribute('role', 'option');
      btn.setAttribute('aria-selected', idx === 0 ? 'true' : 'false');
      btn.setAttribute('data-mention-username', u.username || '');

      var avWrap = document.createElement('span');
      avWrap.className = 'pg-mention-avatar';
      if (u.avatar_key) {
        var avImg = document.createElement('img');
        avImg.src = '/media/' + encodeURIComponent(u.avatar_key);
        avImg.alt = '';
        avImg.loading = 'lazy';
        avWrap.appendChild(avImg);
      } else {
        var initialSpan = document.createElement('span');
        var srcName = String(u.display_name || u.username || '?');
        initialSpan.textContent = srcName.charAt(0).toUpperCase();
        avWrap.appendChild(initialSpan);
      }

      var meta = document.createElement('span');
      meta.className = 'pg-mention-meta';

      var uRow = document.createElement('span');
      uRow.className = 'pg-mention-username';
      var uText = document.createElement('span');
      uText.textContent = '@' + String(u.username || '');
      uRow.appendChild(uText);
      if (u.is_verified && window.renderVerifiedBadge) {
        var badgeWrap = document.createElement('span');
        badgeWrap.className = 'pg-mention-verified';
        badgeWrap.innerHTML = window.renderVerifiedBadge(13);
        uRow.appendChild(badgeWrap);
      }
      meta.appendChild(uRow);

      var disp = String(u.display_name || '').trim();
      if (disp && disp.toLowerCase() !== String(u.username || '').toLowerCase()) {
        var nameEl = document.createElement('span');
        nameEl.className = 'pg-mention-name';
        nameEl.textContent = disp;
        meta.appendChild(nameEl);
      }

      btn.appendChild(avWrap);
      btn.appendChild(meta);

      btn.addEventListener('mousedown', function(e) {
        e.preventDefault();
      });
      btn.addEventListener('mouseenter', function() {
        activeIndex = idx;
        updateActiveRow();
      });
      btn.addEventListener('click', function(e) {
        e.preventDefault();
        e.stopPropagation();
        selectItem(idx);
      });

      popup.appendChild(btn);
    });

    el.__pgMentionOpen = true;
    popup.classList.add('visible');
    popup.setAttribute('aria-hidden', 'false');
    positionPopup();
  }

  function getCached(key) {
    var entry = cache.get(key);
    if (!entry) return null;
    if (Date.now() - entry.ts > CACHE_TTL) {
      cache.delete(key);
      return null;
    }
    return entry.users;
  }

  function setCached(key, users) {
    if (cache.has(key)) cache.delete(key);
    cache.set(key, { users: users, ts: Date.now() });
    while (cache.size > MAX_CACHE) {
      var oldest = cache.keys().next().value;
      if (oldest === undefined) break;
      cache.delete(oldest);
    }
  }

  function triggerSearch(el, anchor) {
    var mention = extractMention(el);
    if (!mention) {
      if (activeInput === el) closePopup();
      return;
    }

    activeInput = el;
    activeAnchor = anchor || el;
    activeMention = mention;
    var key = mention.query.toLowerCase();
    var cached = getCached(key);
    if (cached) {
      if (debounceTimer) {
        clearTimeout(debounceTimer);
        debounceTimer = null;
      }
      renderItems(cached, el, anchor, mention);
      return;
    }

    if (debounceTimer) clearTimeout(debounceTimer);
    var delay = key.length === 0 ? 40 : 140;
    var mySeq = ++reqSeq;
    debounceTimer = setTimeout(async function() {
      debounceTimer = null;
      if (abortCtrl) {
        try { abortCtrl.abort(); } catch (e) {}
      }
      abortCtrl = typeof AbortController !== 'undefined' ? new AbortController() : null;
      try {
        var res = await fetch('/api/users/search?mode=mention&q=' + encodeURIComponent(mention.query), {
          credentials: 'same-origin',
          signal: abortCtrl ? abortCtrl.signal : undefined
        });
        if (mySeq !== reqSeq || activeInput !== el) return;
        if (!res.ok) {
          closePopup();
          return;
        }
        var data = await res.json();
        if (mySeq !== reqSeq || activeInput !== el) return;
        var freshMention = extractMention(el);
        if (!freshMention || freshMention.query.toLowerCase() !== key) {
          if (!freshMention) closePopup();
          return;
        }
        var users = (data && Array.isArray(data.users)) ? data.users : [];
        setCached(key, users);
        renderItems(users, el, anchor, freshMention);
      } catch (err) {
        if (err && err.name === 'AbortError') return;
        if (mySeq === reqSeq && activeInput === el) closePopup();
      }
    }, delay);
  }

  window.pgBindMentionAutocomplete = function(inputEl, opts) {
    if (!inputEl || inputEl.__pgMentionBound) return;
    inputEl.__pgMentionBound = true;
    opts = opts || {};
    var anchorEl = opts.anchor || inputEl;

    inputEl.addEventListener('input', function() {
      if (suppressInput) return;
      triggerSearch(inputEl, anchorEl);
    });

    inputEl.addEventListener('keyup', function(e) {
      if (e.key === 'ArrowLeft' || e.key === 'ArrowRight' || e.key === 'Home' || e.key === 'End') {
        triggerSearch(inputEl, anchorEl);
      }
    });

    inputEl.addEventListener('click', function() {
      triggerSearch(inputEl, anchorEl);
    });

    inputEl.addEventListener('keydown', function(e) {
      if (!inputEl.__pgMentionOpen || activeInput !== inputEl || items.length === 0) return;
      if (e.key === 'ArrowDown') {
        e.preventDefault();
        e.stopPropagation();
        activeIndex = (activeIndex + 1) % items.length;
        updateActiveRow();
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        e.stopPropagation();
        activeIndex = (activeIndex - 1 + items.length) % items.length;
        updateActiveRow();
      } else if (e.key === 'Enter' || e.key === 'Tab') {
        if (e.key === 'Enter' && e.shiftKey) return;
        e.preventDefault();
        e.stopPropagation();
        e.stopImmediatePropagation();
        selectItem(activeIndex);
      } else if (e.key === 'Escape') {
        e.preventDefault();
        e.stopPropagation();
        e.stopImmediatePropagation();
        closePopup();
      }
    }, true);
  };

  document.addEventListener('mousedown', function(e) {
    if (!popup.classList.contains('visible')) return;
    if (popup.contains(e.target)) return;
    if (activeInput && activeInput.contains(e.target)) return;
    closePopup();
  });

  document.addEventListener('touchstart', function(e) {
    if (!popup.classList.contains('visible')) return;
    if (popup.contains(e.target)) return;
    if (activeInput && activeInput.contains(e.target)) return;
    closePopup();
  }, { passive: true });

  window.addEventListener('resize', positionPopup);
  if (window.visualViewport) {
    window.visualViewport.addEventListener('resize', positionPopup);
    window.visualViewport.addEventListener('scroll', positionPopup);
  }
})();
(function initPostMusicPlayer() {
  var FADE_IN_SEC = 1.2;
  var FADE_OUT_SEC = 2.0;
  var CROSSFADE_OUT_SEC = 0.42;

  var decks = [
    { audio: null, sourceNode: null, gainNode: null, fadeTimer: null, fallbackRaf: null, fadingOut: false, unlocked: false },
    { audio: null, sourceNode: null, gainNode: null, fadeTimer: null, fallbackRaf: null, fadingOut: false, unlocked: false }
  ];
  var activeDeckIdx = 0;
  var audio = null;
  var audioCtx = null;
  var gainNode = null;
  var sourceNode = null;
  var activeTrack = null;
  var activePostId = '';
  var playSeq = 0;
  var clipStart = 0;
  var clipEnd = 0;
  var isMuted = false;
  var soundOff = false;
  try { soundOff = sessionStorage.getItem('pg_sound_off') === '1'; } catch (se) {}

  function setSoundOff(off) {
    soundOff = Boolean(off);
    try {
      if (soundOff) sessionStorage.setItem('pg_sound_off', '1');
      else sessionStorage.removeItem('pg_sound_off');
    } catch (se) {}
  }

  function userMute() {
    setSoundOff(true);
    muteInstant();
  }

  function userUnmute() {
    setSoundOff(false);
    unmuteInstant();
  }
  var isHeld = false;
  var isPlaying = false;
  var isLoadingTrack = false;
  var fadeOutStarted = false;
  var monitorTimer = null;
  var unlockBound = false;
  var globalGestureBound = false;
  var silentWavUrl = '';
  var listeners = [];
  var soundOnHtml = ${safeJsonForScript(POST_SOUND_ON_ICON)};
  var soundOffHtml = ${safeJsonForScript(POST_SOUND_OFF_ICON)};

  (function initPgItunesHelper() {
    var mem = {};
    var inflight = {};
    var blobCache = {};
    var blobOrder = [];
    var STORE_KEY = 'pg_itunes_media_v1';

    function loadStore() {
      try {
        var raw = sessionStorage.getItem(STORE_KEY);
        if (!raw) return;
        var parsed = JSON.parse(raw);
        if (parsed && typeof parsed === 'object') {
          Object.keys(parsed).forEach(function(k) {
            if (/^[0-9]{1,18}$/.test(k) && parsed[k] && typeof parsed[k] === 'object') {
              mem[k] = parsed[k];
            }
          });
        }
      } catch (e) {}
    }

    function saveStore() {
      try {
        var keys = Object.keys(mem);
        if (keys.length > 150) {
          var trim = {};
          keys.slice(keys.length - 120).forEach(function(k) { trim[k] = mem[k]; });
          mem = trim;
        }
        sessionStorage.setItem(STORE_KEY, JSON.stringify(mem));
      } catch (e) {}
    }

    function normalizeArtwork(raw) {
      if (!raw || typeof raw !== 'string') return '';
      try {
        var u = new URL(raw.trim());
        if (u.protocol !== 'https:' || u.username || u.password) return '';
        var h = u.hostname.toLowerCase();
        if (!/^is[1-5]-ssl\\.mzstatic\\.com$/.test(h)) return '';
        if (u.pathname.indexOf('/image/thumb/') !== 0) return '';
        var p = u.pathname.replace(/\\/\\d+x\\d+bb\\.(?:jpg|jpeg|png|webp)$/i, '/250x250bb.jpg');
        return 'https://' + h + p;
      } catch (e) {
        return '';
      }
    }

    function normalizePreview(raw) {
      if (!raw || typeof raw !== 'string') return '';
      try {
        var u = new URL(raw.trim());
        if (u.protocol !== 'https:' || u.username || u.password) return '';
        var h = u.hostname.toLowerCase();
        if (h !== 'audio-ssl.itunes.apple.com') return '';
        var lp = u.pathname.toLowerCase();
        if (!(lp.endsWith('.m4a') || lp.endsWith('.mp3') || lp.endsWith('.aac'))) return '';
        return u.href;
      } catch (e) {
        return '';
      }
    }

    function remember(id, previewUrl, artworkUrl) {
      var cleanId = String(id || '').trim();
      if (!/^[0-9]{1,18}$/.test(cleanId)) return;
      var p = normalizePreview(previewUrl);
      var a = normalizeArtwork(artworkUrl);
      if (!p && !a) return;
      var cur = mem[cleanId] || {};
      mem[cleanId] = {
        previewUrl: p || cur.previewUrl || '',
        artworkUrl: a || cur.artworkUrl || ''
      };
      saveStore();
    }

    function getCached(id) {
      var cleanId = String(id || '').trim();
      return mem[cleanId] || null;
    }

    function resolve(id) {
      var cleanId = String(id || '').trim();
      if (!/^[0-9]{1,18}$/.test(cleanId)) return Promise.resolve(null);
      if (mem[cleanId] && (mem[cleanId].previewUrl || mem[cleanId].artworkUrl)) {
        return Promise.resolve(mem[cleanId]);
      }
      if (inflight[cleanId]) return inflight[cleanId];
      var prom = fetch('https://itunes.apple.com/lookup?id=' + encodeURIComponent(cleanId), { method: 'GET' })
        .then(function(r) { return r.ok ? r.json() : null; })
        .then(function(data) {
          var list = data && Array.isArray(data.results) ? data.results : [];
          for (var i = 0; i < list.length; i++) {
            var row = list[i];
            if (!row) continue;
            var p = normalizePreview(row.previewUrl);
            var a = normalizeArtwork(row.artworkUrl100 || row.artworkUrl60 || row.artworkUrl30);
            if (p || a) {
              remember(cleanId, p, a);
              return mem[cleanId];
            }
          }
          return null;
        })
        .catch(function() { return null; })
        .finally(function() { delete inflight[cleanId]; });
      inflight[cleanId] = prom;
      return prom;
    }

    function getAudioBlobUrl(id, knownPreviewUrl) {
      var cleanId = String(id || '').trim();
      if (blobCache[cleanId]) return Promise.resolve(blobCache[cleanId]);
      var pUrl = normalizePreview(knownPreviewUrl);
      var startProm = pUrl
        ? Promise.resolve({ previewUrl: pUrl })
        : resolve(cleanId);
      return startProm.then(function(info) {
        var target = info && info.previewUrl ? normalizePreview(info.previewUrl) : '';
        if (!target) return '';
        return fetch(target, { method: 'GET' })
          .then(function(r) { return r.ok ? r.arrayBuffer() : null; })
          .then(function(buf) {
            if (!buf || !buf.byteLength) return '';
            var blob = new Blob([buf], { type: 'audio/mp4' });
            var url = URL.createObjectURL(blob);
            blobCache[cleanId] = url;
            blobOrder.push(cleanId);
            while (blobOrder.length > 20) {
              var oldId = blobOrder.shift();
              if (oldId && oldId !== cleanId && blobCache[oldId]) {
                var oldUrl = blobCache[oldId];
                var isUrlBusy = decks.some(function(dk) { return dk.audio && dk.audio.src === oldUrl; });
                if (!isUrlBusy) {
                  try { URL.revokeObjectURL(oldUrl); } catch (re) {}
                  delete blobCache[oldId];
                }
              }
            }
            return url;
          })
          .catch(function() { return ''; });
      });
    }

    function getCoverFallback(imgEl) {
      if (!imgEl || imgEl.tagName !== 'IMG') return;
      var rawSrc = imgEl.getAttribute('src') || '';
      var m = rawSrc.match(/^\\/api\\/itunes\\/cover\\/([0-9]{1,18})(?:$|\\?)/);
      if (!m) return;
      var tid = m[1];
      if (imgEl.getAttribute('data-itunes-fallback-id') === tid) return;
      imgEl.setAttribute('data-itunes-fallback-id', tid);
      resolve(tid).then(function(info) {
        if (info && info.artworkUrl && imgEl.isConnected && imgEl.getAttribute('data-itunes-fallback-id') === tid) {
          imgEl.src = info.artworkUrl;
        }
      });
    }

    loadStore();
    document.addEventListener('error', function(ev) {
      var target = ev && ev.target;
      if (target && target.tagName === 'IMG') {
        getCoverFallback(target);
      }
    }, true);

    window.pgItunes = {
      normalizeArtwork: normalizeArtwork,
      normalizePreview: normalizePreview,
      remember: remember,
      getCached: getCached,
      resolve: resolve,
      getAudioBlobUrl: getAudioBlobUrl
    };
  })();

  function emitState() {
    var st = {
      active: Boolean(activeTrack && activeTrack.id),
      postId: activePostId,
      trackId: activeTrack ? activeTrack.id : '',
      muted: isMuted,
      playing: isPlaying,
      gain: getCurrentGain()
    };
    for (var i = 0; i < listeners.length; i++) {
      try { listeners[i](st); } catch (e) {}
    }
    document.querySelectorAll('[data-music-toggle-post]').forEach(function(btn) {
      var pid = btn.getAttribute('data-music-toggle-post') || '';
      var isThis = Boolean(activeTrack && pid && pid === activePostId);
      var showOn = isThis && !isMuted && isPlaying;
      btn.classList.toggle('is-playing', showOn);
      btn.classList.toggle('is-muted', !showOn);
      btn.innerHTML = showOn ? soundOnHtml : soundOffHtml;
    });
  }

  function syncActiveRefs() {
    var d = decks[activeDeckIdx];
    audio = d.audio;
    gainNode = d.gainNode;
    sourceNode = d.sourceNode;
  }

  function initDeck(d) {
    if (!d.audio) {
      d.audio = new Audio();
      d.audio.preload = 'auto';
      d.audio.crossOrigin = 'anonymous';
      d.audio.addEventListener('loadedmetadata', function() {
        if (d.fadingOut || d !== decks[activeDeckIdx] || !activeTrack || !d.audio) return;
        if (clipStart > 0) {
          var dur = Number(d.audio.duration);
          var safeStart = Number.isFinite(dur) && dur > 1 ? Math.min(Math.max(0, clipStart), Math.max(0, dur - 1)) : clipStart;
          if (Math.abs((d.audio.currentTime || 0) - safeStart) > 0.25) {
            try { d.audio.currentTime = safeStart; } catch (e) {}
          }
        }
      });
      d.audio.addEventListener('ended', function() {
        if (d.fadingOut) {
          stopDeckImmediate(d);
          return;
        }
        if (d !== decks[activeDeckIdx]) return;
        if (!activeTrack) {
          isPlaying = false;
          fadeOutStarted = true;
          cancelDeckFallbackRamp(d);
          setDeckGainImmediate(d, 0);
          clearMonitor();
          emitState();
          return;
        }
        fadeOutStarted = false;
        cancelDeckFallbackRamp(d);
        try { d.audio.currentTime = clipStart > 0 ? clipStart : 0; } catch (e) {}
        setDeckGainImmediate(d, isMuted ? 0 : 0.0001);
        d.audio.muted = isMuted;
        var durE = Number(d.audio.duration);
        var effEndE = (clipEnd > clipStart + 1) ? (Number.isFinite(durE) ? Math.min(durE, clipEnd) : clipEnd) : (Number.isFinite(durE) ? durE : 30);
        var fadeInLenE = Math.min(FADE_IN_SEC, Math.max(0.3, (effEndE - clipStart) * 0.22));
        try {
          var rp = d.audio.play();
          if (rp && typeof rp.then === 'function') {
            rp.then(function() {
              if (d.fadingOut || d !== decks[activeDeckIdx] || !activeTrack) return;
              d.unlocked = true;
              isPlaying = true;
              if (!isMuted) {
                rampDeckGain(d, 0.0001, 1.0, fadeInLenE, false);
              }
              startMonitor();
              emitState();
            }).catch(function() {
              if (d === decks[activeDeckIdx]) {
                isPlaying = false;
                emitState();
              }
            });
          } else {
            d.unlocked = true;
            isPlaying = true;
            if (!isMuted) rampDeckGain(d, 0.0001, 1.0, fadeInLenE, false);
            startMonitor();
            emitState();
          }
        } catch (e) {
          isPlaying = false;
          emitState();
        }
      });
      d.audio.addEventListener('pause', function() {
        if (d.fadingOut || d !== decks[activeDeckIdx]) return;
        if (!isMuted && !d.audio.ended) {
          isPlaying = false;
          emitState();
        }
      });
      d.audio.addEventListener('play', function() {
        if (d.fadingOut || d !== decks[activeDeckIdx]) return;
        d.unlocked = true;
        isPlaying = true;
        emitState();
      });
      d.audio.addEventListener('error', function() {
        if (d.fadingOut) {
          stopDeckImmediate(d);
          return;
        }
        if (d !== decks[activeDeckIdx]) return;
        isLoadingTrack = false;
        isPlaying = false;
        clearMonitor();
        emitState();
      });
    }
    if (audioCtx && !d.sourceNode) {
      try {
        d.sourceNode = audioCtx.createMediaElementSource(d.audio);
        d.gainNode = audioCtx.createGain();
        d.gainNode.gain.setValueAtTime(0, audioCtx.currentTime);
        d.sourceNode.connect(d.gainNode);
        d.gainNode.connect(audioCtx.destination);
      } catch (e) {
        d.sourceNode = null;
        d.gainNode = null;
      }
    }
  }

  function ensureAudioGraph() {
    if (!audioCtx) {
      var Ctx = window.AudioContext || window.webkitAudioContext;
      if (Ctx) {
        try {
          audioCtx = new Ctx();
        } catch (e) {
          audioCtx = null;
        }
      }
    }
    for (var i = 0; i < decks.length; i++) {
      initDeck(decks[i]);
    }
    syncActiveRefs();
    if (audioCtx && audioCtx.state === 'suspended') {
      try { audioCtx.resume(); } catch (e) {}
    }
  }

  function cancelDeckFallbackRamp(d) {
    if (d && d.fallbackRaf) {
      cancelAnimationFrame(d.fallbackRaf);
      d.fallbackRaf = null;
    }
  }

  function cancelFallbackRamp() {
    for (var i = 0; i < decks.length; i++) {
      cancelDeckFallbackRamp(decks[i]);
    }
  }

  function getDeckGain(d) {
    if (!d) return 0;
    if (d.gainNode && audioCtx) {
      return Number(d.gainNode.gain.value || 0);
    }
    return d.audio ? Number(d.audio.volume || 0) : 0;
  }

  function getCurrentGain() {
    return getDeckGain(decks[activeDeckIdx]);
  }

  function setDeckGainImmediate(d, val) {
    if (!d) return;
    cancelDeckFallbackRamp(d);
    var clamped = Math.max(0, Math.min(1, Number(val) || 0));
    if (d.gainNode && audioCtx) {
      var now = audioCtx.currentTime;
      try {
        d.gainNode.gain.cancelScheduledValues(now);
        d.gainNode.gain.setValueAtTime(clamped, now);
      } catch (e) {}
    }
    if (d.audio) {
      try {
        if (!d.gainNode) d.audio.volume = clamped;
        else d.audio.volume = 1;
      } catch (e) {}
    }
  }

  function setGainImmediate(val) {
    setDeckGainImmediate(decks[activeDeckIdx], val);
  }

  function rampDeckGain(d, fromVal, toVal, durationSec, isFadeOutRamp) {
    if (!d) return;
    cancelDeckFallbackRamp(d);
    var dur = Math.max(0.05, Number(durationSec) || 0.2);
    if (d.gainNode && audioCtx) {
      var now = audioCtx.currentTime;
      var safeFrom = Math.max(0.0001, Math.min(1, Number(fromVal) || 0.0001));
      var safeTo = Math.max(0.0001, Math.min(1, Number(toVal) || 0.0001));
      try {
        d.gainNode.gain.cancelScheduledValues(now);
        d.gainNode.gain.setValueAtTime(safeFrom, now);
        if (isFadeOutRamp) {
          try {
            d.gainNode.gain.exponentialRampToValueAtTime(safeTo, now + dur);
          } catch (expErr) {
            d.gainNode.gain.linearRampToValueAtTime(safeTo, now + dur);
          }
        } else {
          d.gainNode.gain.linearRampToValueAtTime(safeTo, now + dur);
        }
        if (toVal <= 0.0001) {
          d.gainNode.gain.setValueAtTime(0, now + dur + 0.01);
        }
        return;
      } catch (e) {}
    }
    if (!d.audio) return;
    if (document.hidden) {
      try { d.audio.volume = Math.max(0, Math.min(1, toVal)); } catch (e) {}
      return;
    }
    var startTs = performance.now();
    var startV = Math.max(0, Math.min(1, fromVal));
    var endV = Math.max(0, Math.min(1, toVal));
    function step(ts) {
      var rawP = Math.min(1, (ts - startTs) / (dur * 1000));
      var easedP = isFadeOutRamp ? (1 - Math.pow(1 - rawP, 1.8)) : rawP;
      try { d.audio.volume = startV + (endV - startV) * easedP; } catch (e) {}
      var canContinue = isFadeOutRamp ? d.fadingOut : (!d.fadingOut && d === decks[activeDeckIdx] && activeTrack && !isMuted);
      if (rawP < 1 && canContinue) {
        d.fallbackRaf = requestAnimationFrame(step);
      } else {
        d.fallbackRaf = null;
      }
    }
    d.fallbackRaf = requestAnimationFrame(step);
  }

  function rampGain(fromVal, toVal, durationSec) {
    rampDeckGain(decks[activeDeckIdx], fromVal, toVal, durationSec, toVal <= 0.0001);
  }

  function clearDeckTimer(d) {
    if (d && d.fadeTimer) {
      clearTimeout(d.fadeTimer);
      d.fadeTimer = null;
    }
  }

  function stopDeckImmediate(d) {
    if (!d) return;
    clearDeckTimer(d);
    cancelDeckFallbackRamp(d);
    d.fadingOut = false;
    setDeckGainImmediate(d, 0);
    if (d.audio) {
      try {
        d.audio.pause();
        d.audio.removeAttribute('src');
        d.audio.load();
      } catch (e) {}
    }
  }

  function fadeOutDeck(d, durationSec) {
    if (!d || !d.audio) return;
    clearDeckTimer(d);
    cancelDeckFallbackRamp(d);
    var curG = getDeckGain(d);
    if (d.audio.paused || d.audio.ended || d.audio.muted || curG <= 0.001) {
      stopDeckImmediate(d);
      return;
    }
    var dur = Math.max(0.08, Number(durationSec) || CROSSFADE_OUT_SEC);
    d.fadingOut = true;
    rampDeckGain(d, Math.max(0.001, curG), 0.0001, dur, true);
    d.fadeTimer = setTimeout(function() {
      stopDeckImmediate(d);
    }, Math.round(dur * 1000) + 45);
  }

  function clearMonitor() {
    if (monitorTimer) {
      clearInterval(monitorTimer);
      monitorTimer = null;
    }
  }

  function startMonitor() {
    clearMonitor();
    monitorTimer = setInterval(function() {
      if (!audio || !activeTrack || audio.paused) return;
      var dur = Number(audio.duration);
      var cur = Number(audio.currentTime);
      if (!Number.isFinite(cur)) return;
      var effEnd = 0;
      if (clipEnd > clipStart + 1) {
        effEnd = Number.isFinite(dur) && dur > 1 ? Math.min(dur, clipEnd) : clipEnd;
      } else if (Number.isFinite(dur) && dur > 3) {
        effEnd = dur;
      } else {
        return;
      }
      var span = Math.max(1, effEnd - clipStart);
      var fadeOutLen = Math.min(FADE_OUT_SEC, Math.max(0.4, span * 0.28));
      var fadeInLen = Math.min(FADE_IN_SEC, Math.max(0.3, span * 0.22));
      var remaining = effEnd - cur;
      if (clipEnd > clipStart + 1 && remaining <= 0.06) {
        fadeOutStarted = false;
        cancelFallbackRamp();
        try { audio.currentTime = clipStart; } catch (e) {}
        if (!isMuted) {
          setGainImmediate(0.0001);
          rampGain(0.0001, 1.0, fadeInLen);
        }
        return;
      }
      if (!isMuted && !fadeOutStarted && remaining <= fadeOutLen) {
        fadeOutStarted = true;
        var fadeDur = Math.max(0.15, remaining - 0.05);
        rampGain(Math.max(0.01, getCurrentGain()), 0, fadeDur);
      }
    }, 60);
  }

  function getSilentWavUrl() {
    if (silentWavUrl) return silentWavUrl;
    try {
      var dataLen = 160;
      var buf = new ArrayBuffer(44 + dataLen);
      var dv = new DataView(buf);
      function writeStr(off, str) {
        for (var i = 0; i < str.length; i++) dv.setUint8(off + i, str.charCodeAt(i));
      }
      writeStr(0, 'RIFF');
      dv.setUint32(4, 36 + dataLen, true);
      writeStr(8, 'WAVE');
      writeStr(12, 'fmt ');
      dv.setUint32(16, 16, true);
      dv.setUint16(20, 1, true);
      dv.setUint16(22, 1, true);
      dv.setUint32(24, 8000, true);
      dv.setUint32(28, 16000, true);
      dv.setUint16(32, 2, true);
      dv.setUint16(34, 16, true);
      writeStr(36, 'data');
      dv.setUint32(40, dataLen, true);
      silentWavUrl = URL.createObjectURL(new Blob([buf], { type: 'audio/wav' }));
    } catch (e) {}
    return silentWavUrl;
  }

  function unlockIdleDecksSync() {
    var wav = getSilentWavUrl();
    if (!wav) return;
    for (var i = 0; i < decks.length; i++) {
      (function(d) {
        if (!d || !d.audio || d.unlocked || d.fadingOut) return;
        if (d === decks[activeDeckIdx] && activeTrack) return;
        if (d.audio.getAttribute('src')) return;
        try {
          d.audio.src = wav;
          d.audio.muted = true;
          setDeckGainImmediate(d, 0);
          var up = d.audio.play();
          if (up && typeof up.then === 'function') {
            up.then(function() {
              d.unlocked = true;
              if (!d.fadingOut && !(d === decks[activeDeckIdx] && activeTrack)) {
                try {
                  d.audio.pause();
                  d.audio.removeAttribute('src');
                  d.audio.load();
                } catch (ce) {}
              }
            }).catch(function() {});
          } else {
            d.unlocked = true;
          }
        } catch (ue) {}
      })(decks[i]);
    }
  }

  function prepareGesture() {
    ensureAudioGraph();
    if (audioCtx && audioCtx.state === 'suspended') {
      try { audioCtx.resume().catch(function() {}); } catch (e) {}
    }
    unlockIdleDecksSync();
    if (activeTrack && audio && !isMuted && !isHeld && audio.paused && !isLoadingTrack && audio.getAttribute('src')) {
      setGainImmediate(0.0001);
      audio.muted = false;
      try {
        var rp = audio.play();
        if (rp && typeof rp.then === 'function') {
          rp.then(function() {
            var actDk = decks[activeDeckIdx];
            if (actDk) actDk.unlocked = true;
            if (!activeTrack || isMuted) return;
            unbindUnlock();
            isPlaying = true;
            rampGain(0.0001, 1.0, FADE_IN_SEC);
            startMonitor();
            emitState();
          }).catch(function() {});
        }
      } catch (e) {}
    }
  }

  function bindGlobalGesturePreUnlock() {
    if (globalGestureBound) return;
    globalGestureBound = true;
    var onGesture = function() {
      var needDeck = decks.some(function(dk) { return !dk.unlocked; });
      var needCtx = Boolean(audioCtx && audioCtx.state === 'suspended');
      var needRetry = Boolean(activeTrack && audio && !isMuted && !isHeld && audio.paused && !isLoadingTrack && audio.getAttribute('src'));
      if (needDeck || needCtx || needRetry || !audioCtx) {
        prepareGesture();
      }
    };
    document.addEventListener('touchend', onGesture, true);
    document.addEventListener('click', onGesture, true);
    document.addEventListener('keydown', onGesture, true);
  }
  bindGlobalGesturePreUnlock();

  function unbindUnlock() {
    if (!unlockBound) return;
    unlockBound = false;
    document.removeEventListener('touchend', onFirstGestureUnlock, true);
    document.removeEventListener('click', onFirstGestureUnlock, true);
    document.removeEventListener('keydown', onFirstGestureUnlock, true);
  }

  function onFirstGestureUnlock() {
    if (!activeTrack || !audio || isMuted) {
      unbindUnlock();
      return;
    }
    ensureAudioGraph();
    if (audioCtx && audioCtx.state === 'suspended') {
      try { audioCtx.resume().catch(function() {}); } catch (e) {}
    }
    unlockIdleDecksSync();
    if (isLoadingTrack || !audio.getAttribute('src') || !audio.paused) return;
    setGainImmediate(0.0001);
    audio.muted = false;
    try {
      var p = audio.play();
      if (p && typeof p.then === 'function') {
        p.then(function() {
          var actDk = decks[activeDeckIdx];
          if (actDk) actDk.unlocked = true;
          unbindUnlock();
          if (!activeTrack || isMuted) return;
          isPlaying = true;
          rampGain(0.0001, 1.0, FADE_IN_SEC);
          startMonitor();
          emitState();
        }).catch(function() {});
      }
    } catch (e) {}
  }

  function bindUnlockOnce() {
    if (unlockBound) return;
    unlockBound = true;
    document.addEventListener('touchend', onFirstGestureUnlock, true);
    document.addEventListener('click', onFirstGestureUnlock, true);
    document.addEventListener('keydown', onFirstGestureUnlock, true);
  }

  function muteInstant() {
    if (!activeTrack || !audio) return;
    isMuted = true;
    unbindUnlock();
    setGainImmediate(0);
    audio.muted = true;
    emitState();
  }

  function hold() {
    if (!activeTrack || isHeld) return;
    isHeld = true;
    unbindUnlock();
    clearMonitor();
    setGainImmediate(0);
    if (audio && !audio.paused) {
      try { audio.pause(); } catch (e) {}
    }
    isPlaying = false;
    emitState();
  }

  function release() {
    if (!activeTrack || !isHeld) return;
    isHeld = false;
    if (!audio || !audio.getAttribute('src')) {
      emitState();
      return;
    }
    ensureAudioGraph();
    if (audioCtx && audioCtx.state === 'suspended') {
      try { audioCtx.resume().catch(function() {}); } catch (e) {}
    }
    var mySeq = playSeq;
    fadeOutStarted = false;
    audio.muted = isMuted;
    if (audio.ended || (clipEnd > clipStart + 1 && (audio.currentTime || 0) >= clipEnd)) {
      try { audio.currentTime = clipStart; } catch (e) {}
    }
    var onResumed = function() {
      if (mySeq !== playSeq || !activeTrack) return;
      if (isHeld) {
        try { audio.pause(); } catch (e) {}
        return;
      }
      var actDk = decks[activeDeckIdx];
      if (actDk) actDk.unlocked = true;
      isLoadingTrack = false;
      isPlaying = true;
      if (!isMuted) rampGain(0.0001, 1.0, 0.18);
      startMonitor();
      emitState();
    };
    try {
      var p = audio.play();
      if (p && typeof p.then === 'function') {
        p.then(onResumed).catch(function(e) {
          if (e && e.name === 'NotAllowedError' && mySeq === playSeq && !isHeld) bindUnlockOnce();
        });
      } else {
        onResumed();
      }
    } catch (e) {}
  }

  function unmuteInstant() {
    if (!activeTrack || !audio) return;
    if (isHeld) {
      isMuted = false;
      audio.muted = false;
      emitState();
      return;
    }
    ensureAudioGraph();
    if (audioCtx && audioCtx.state === 'suspended') {
      try { audioCtx.resume().catch(function() {}); } catch (e) {}
    }
    isMuted = false;
    audio.muted = false;
    if (audio.ended || (clipEnd > clipStart + 1 && (audio.currentTime || 0) >= clipEnd)) {
      try { audio.currentTime = clipStart > 0 ? clipStart : 0; } catch (e) {}
      fadeOutStarted = false;
    }
    setGainImmediate(1.0);
    if (audio.paused) {
      try {
        var p = audio.play();
        if (p && typeof p.then === 'function') {
          p.then(function() {
            var actDk = decks[activeDeckIdx];
            if (actDk) actDk.unlocked = true;
            isPlaying = true;
            startMonitor();
            emitState();
          }).catch(function(e) {
            if (e && e.name === 'NotAllowedError') bindUnlockOnce();
          });
        }
      } catch (e) {}
    } else {
      startMonitor();
    }
    emitState();
  }

  function stop(opts) {
    unbindUnlock();
    clearMonitor();
    playSeq++;
    isHeld = false;
    isLoadingTrack = false;
    activeTrack = null;
    activePostId = '';
    clipStart = 0;
    clipEnd = 0;
    isPlaying = false;
    fadeOutStarted = false;
    var immediate = Boolean(opts === true || (opts && opts.immediate));
    var fadeDur = (opts && typeof opts === 'object' && typeof opts.fadeOutSec === 'number')
      ? opts.fadeOutSec
      : CROSSFADE_OUT_SEC;
    if (immediate) {
      for (var i = 0; i < decks.length; i++) {
        stopDeckImmediate(decks[i]);
      }
    } else {
      var d = decks[activeDeckIdx];
      if (d && d.audio) {
        fadeOutDeck(d, fadeDur);
      }
    }
    emitState();
  }

  function play(track, opts) {
    opts = opts || {};
    if (!track || !track.id || !/^[0-9]{1,18}$/.test(String(track.id))) {
      stop(opts);
      return;
    }
    var postId = opts.postId ? String(opts.postId) : String(track.id);
    var wantMuted = opts.startMuted === undefined ? soundOff : Boolean(opts.startMuted);
    if (
      activeTrack
      && activeTrack.id === String(track.id)
      && activePostId === postId
      && !opts.forceRestart
      && (isLoadingTrack || (audio && !audio.paused && !audio.ended))
    ) {
      if (wantMuted && !isMuted) muteInstant();
      else if (!wantMuted && isMuted) unmuteInstant();
      return;
    }

    unbindUnlock();
    clearMonitor();
    ensureAudioGraph();
    if (audioCtx && audioCtx.state === 'suspended') {
      try { audioCtx.resume().catch(function() {}); } catch (e) {}
    }

    var prevDeck = decks[activeDeckIdx];
    var useCrossfade = !opts.immediate && Boolean(prevDeck && prevDeck.audio && !prevDeck.audio.paused && !prevDeck.audio.ended && !isMuted);
    if (useCrossfade) {
      var crossFadeOutDur = typeof opts.fadeOutSec === 'number' ? opts.fadeOutSec : CROSSFADE_OUT_SEC;
      fadeOutDeck(prevDeck, crossFadeOutDur);
      activeDeckIdx = 1 - activeDeckIdx;
    } else {
      for (var i = 0; i < decks.length; i++) {
        stopDeckImmediate(decks[i]);
      }
    }
    syncActiveRefs();
    var targetDeck = decks[activeDeckIdx];
    stopDeckImmediate(targetDeck);

    var rawS = track.start !== undefined && track.start !== null && track.start !== '' ? Number(track.start) : NaN;
    var rawE = track.end !== undefined && track.end !== null && track.end !== '' ? Number(track.end) : NaN;
    if (Number.isFinite(rawS) && Number.isFinite(rawE) && rawS >= 0 && rawE - rawS >= 4.5 && rawE <= 31) {
      clipStart = rawS;
      clipEnd = rawE;
    } else {
      clipStart = 0;
      clipEnd = 0;
    }

    activeTrack = {
      id: String(track.id),
      title: String(track.title || ''),
      artist: String(track.artist || ''),
      cover_hash: String(track.cover_hash || ''),
      start: clipStart,
      end: clipEnd
    };
    activePostId = postId;
    isMuted = wantMuted;
    isHeld = false;
    isLoadingTrack = true;
    fadeOutStarted = false;
    var initSpan = clipEnd > clipStart + 1 ? (clipEnd - clipStart) : 30;
    var reqFadeIn = typeof opts.fadeInSec === 'number' ? opts.fadeInSec : FADE_IN_SEC;
    var initFadeIn = Math.min(reqFadeIn, Math.max(0.3, initSpan * 0.22));

    var myPlaySeq = ++playSeq;

    if (typeof navigator !== 'undefined' && navigator.mediaSession && typeof MediaMetadata !== 'undefined') {
      try {
        var metaCoverId = (activeTrack.cover_hash && /^[0-9]{1,18}$/.test(activeTrack.cover_hash))
          ? activeTrack.cover_hash
          : (/^[0-9]{1,18}$/.test(activeTrack.id) ? activeTrack.id : '');
        var cachedMeta = metaCoverId && window.pgItunes ? window.pgItunes.getCached(metaCoverId) : null;
        var artwork = metaCoverId
          ? [{ src: (cachedMeta && cachedMeta.artworkUrl) ? cachedMeta.artworkUrl : (window.location.origin + '/api/itunes/cover/' + encodeURIComponent(metaCoverId)), sizes: '250x250', type: 'image/jpeg' }]
          : [];
        navigator.mediaSession.metadata = new MediaMetadata({
          title: activeTrack.title,
          artist: activeTrack.artist,
          album: 'iTunes',
          artwork: artwork
        });
      } catch (e) {}
    }

    function startAudioWithSrc(srcUrl, allowBlobRetry, rawPreviewUrl, deckIndexToUse) {
      var dIdx = typeof deckIndexToUse === 'number' ? deckIndexToUse : activeDeckIdx;
      var dk = decks[dIdx];
      var dkAudio = dk && dk.audio;
      if (!dkAudio || myPlaySeq !== playSeq || !activeTrack || activePostId !== postId) return;
      dk.fadingOut = false;
      clearDeckTimer(dk);
      dkAudio.src = srcUrl;
      if (clipStart > 0) {
        try { dkAudio.currentTime = clipStart; } catch (e) {}
      }
      dkAudio.muted = isMuted;
      setDeckGainImmediate(dk, isMuted ? 0 : 0.0001);
      if (isHeld) {
        isLoadingTrack = false;
        return;
      }

      var onSrcError = function() {
        dkAudio.removeEventListener('error', onSrcError);
        if (myPlaySeq !== playSeq || !activeTrack || activePostId !== postId || dIdx !== activeDeckIdx) return;
        if (allowBlobRetry && window.pgItunes) {
          window.pgItunes.getAudioBlobUrl(activeTrack.id, rawPreviewUrl || '').then(function(bUrl) {
            if (myPlaySeq !== playSeq || !activeTrack || activePostId !== postId || dIdx !== activeDeckIdx) return;
            if (bUrl) {
              startAudioWithSrc(bUrl, false, '', dIdx);
            } else if (srcUrl.indexOf('/api/itunes/stream/') === -1) {
              startAudioWithSrc('/api/itunes/stream/' + encodeURIComponent(activeTrack.id), false, '', dIdx);
            }
          });
        }
      };
      if (allowBlobRetry) {
        dkAudio.addEventListener('error', onSrcError, { once: true });
      }

      try {
        if (audioCtx && audioCtx.state === 'suspended') {
          try { audioCtx.resume().catch(function() {}); } catch (re) {}
        }
        var p = dkAudio.play();
        if (p && typeof p.then === 'function') {
          p.then(function() {
            dkAudio.removeEventListener('error', onSrcError);
            dk.unlocked = true;
            if (myPlaySeq !== playSeq || !activeTrack || activePostId !== postId || dIdx !== activeDeckIdx) {
              if (dIdx !== activeDeckIdx && !dk.fadingOut) stopDeckImmediate(dk);
              return;
            }
            isLoadingTrack = false;
            if (isHeld) {
              try { dkAudio.pause(); } catch (he) {}
              return;
            }
            if (clipStart > 0 && Math.abs((dkAudio.currentTime || 0) - clipStart) > 0.35) {
              try { dkAudio.currentTime = clipStart; } catch (se) {}
            }
            isPlaying = true;
            if (!isMuted) {
              rampDeckGain(dk, 0.0001, 1.0, initFadeIn, false);
            }
            startMonitor();
            emitState();
          }).catch(function(playErr) {
            if (myPlaySeq !== playSeq || !activeTrack || activePostId !== postId || dIdx !== activeDeckIdx) return;
            var altIdx = 1 - dIdx;
            if (playErr && playErr.name === 'NotAllowedError' && !dk.unlocked && decks[altIdx] && decks[altIdx].unlocked) {
              dkAudio.removeEventListener('error', onSrcError);
              stopDeckImmediate(decks[altIdx]);
              activeDeckIdx = altIdx;
              syncActiveRefs();
              startAudioWithSrc(srcUrl, allowBlobRetry, rawPreviewUrl, altIdx);
              return;
            }
            if (playErr && playErr.name === 'AbortError') {
              isLoadingTrack = false;
              return;
            }
            if (playErr && playErr.name !== 'NotAllowedError' && allowBlobRetry && window.pgItunes) {
              dkAudio.removeEventListener('error', onSrcError);
              window.pgItunes.getAudioBlobUrl(activeTrack.id, rawPreviewUrl || '').then(function(bUrl) {
                if (myPlaySeq !== playSeq || !activeTrack || activePostId !== postId || dIdx !== activeDeckIdx) return;
                if (bUrl) {
                  startAudioWithSrc(bUrl, false, '', dIdx);
                } else if (srcUrl.indexOf('/api/itunes/stream/') === -1) {
                  startAudioWithSrc('/api/itunes/stream/' + encodeURIComponent(activeTrack.id), false, '', dIdx);
                } else {
                  isLoadingTrack = false;
                  isPlaying = false;
                  emitState();
                }
              });
              return;
            }
            isLoadingTrack = false;
            isPlaying = false;
            if (!playErr || playErr.name === 'NotAllowedError') {
              bindUnlockOnce();
            }
            emitState();
          });
        } else {
          dk.unlocked = true;
          isLoadingTrack = false;
          isPlaying = true;
          if (!isMuted) rampDeckGain(dk, 0.0001, 1.0, initFadeIn, false);
          startMonitor();
          emitState();
        }
      } catch (e) {
        isLoadingTrack = false;
        isPlaying = false;
        bindUnlockOnce();
        emitState();
      }
    }

    var knownPreview = track.preview_url && window.pgItunes ? window.pgItunes.normalizePreview(track.preview_url) : '';
    var cachedInfo = window.pgItunes ? window.pgItunes.getCached(activeTrack.id) : null;
    var immediatePreview = knownPreview || (cachedInfo && cachedInfo.previewUrl ? cachedInfo.previewUrl : '');
    if (immediatePreview) {
      startAudioWithSrc(immediatePreview, true, immediatePreview, activeDeckIdx);
    } else if (window.pgItunes) {
      window.pgItunes.resolve(activeTrack.id).then(function(info) {
        if (myPlaySeq !== playSeq || !activeTrack || activePostId !== postId) return;
        if (info && info.previewUrl) {
          startAudioWithSrc(info.previewUrl, true, info.previewUrl, activeDeckIdx);
        } else {
          startAudioWithSrc('/api/itunes/stream/' + encodeURIComponent(activeTrack.id), false, '', activeDeckIdx);
        }
      });
    } else {
      startAudioWithSrc('/api/itunes/stream/' + encodeURIComponent(activeTrack.id), false, '', activeDeckIdx);
    }
  }

  document.addEventListener('keydown', function(e) {
    if (!activeTrack) return;
    var k = e.key || '';
    if (k === 'AudioVolumeDown' || k === 'VolumeDown' || k === 'AudioVolumeMute' || k === 'VolumeMute') {
      muteInstant();
    } else if (k === 'AudioVolumeUp' || k === 'VolumeUp') {
      userUnmute();
    }
  }, true);

  function playsInBackground() {
    return Boolean(window.matchMedia && window.matchMedia('(hover: hover) and (pointer: fine)').matches);
  }

  function pauseFromOutside() {
    if (!activeTrack || !audio) return;
    muteInstant();
    clearMonitor();
    try { audio.pause(); } catch (e) {}
    isPlaying = false;
    emitState();
  }

  var heldByHiddenTab = false;
  document.addEventListener('visibilitychange', function() {
    if (document.hidden) {
      if (!activeTrack) return;
      if (playsInBackground()) {
        decks.forEach(function(d) {
          if (!d.fallbackRaf) return;
          cancelDeckFallbackRamp(d);
          setDeckGainImmediate(d, d.fadingOut || (d === decks[activeDeckIdx] && isMuted) ? 0 : 1);
        });
      } else if (!isHeld) {
        heldByHiddenTab = true;
        hold();
      }
      return;
    }
    if (heldByHiddenTab) {
      heldByHiddenTab = false;
      release();
    }
  });

  if (typeof navigator !== 'undefined' && navigator.mediaSession && navigator.mediaSession.setActionHandler) {
    var ownsMediaKeys = false;
    listeners.push(function(st) {
      if (st.active === ownsMediaKeys) return;
      ownsMediaKeys = st.active;
      try {
        navigator.mediaSession.setActionHandler('pause', st.active ? pauseFromOutside : null);
        navigator.mediaSession.setActionHandler('play', st.active ? userUnmute : null);
      } catch (e) {}
    });
  }

  if (typeof BroadcastChannel === 'function') {
    try {
      var tabsChannel = new BroadcastChannel('pg-post-music');
      var wasAudible = false;
      listeners.push(function(st) {
        var audible = Boolean(st.playing && !st.muted);
        if (audible && !wasAudible) tabsChannel.postMessage('playing');
        wasAudible = audible;
      });
      tabsChannel.onmessage = function() {
        if (document.hidden) pauseFromOutside();
      };
    } catch (e) {}
  }

  window.addEventListener('pagehide', function() {
    stop({ immediate: true });
  });

  window.pgPostMusic = {
    playsInBackground: playsInBackground,
    play: play,
    stop: stop,
    prepareGesture: prepareGesture,
    muteInstant: userMute,
    unmuteInstant: userUnmute,
    isSoundOff: function() { return soundOff; },
    setSoundOff: setSoundOff,
    hold: hold,
    release: release,
    toggleMute: function() {
      if (!activeTrack) return;
      if (isMuted || !isPlaying) userUnmute();
      else userMute();
    },
    getState: function() {
      return {
        active: Boolean(activeTrack && activeTrack.id),
        postId: activePostId,
        trackId: activeTrack ? activeTrack.id : '',
        clipStart: clipStart,
        clipEnd: clipEnd,
        muted: isMuted,
        playing: isPlaying,
        held: isHeld,
        currentTime: audio ? Number(audio.currentTime || 0) : 0,
        gain: getCurrentGain()
      };
    },
    subscribe: function(fn) {
      if (typeof fn === 'function') listeners.push(fn);
    }
  };
})();
window.showAppAlert = function(opts) {
  var modal = document.getElementById('appAlertModal');
  if (!modal) return;
  var titleEl = document.getElementById('appAlertTitle');
  var msgEl = document.getElementById('appAlertMessage');
  var okBtn = document.getElementById('appAlertOkBtn');
  var cancelBtn = document.getElementById('appAlertCancelBtn');
  var iconBox = document.getElementById('appAlertIconBox');

  if (typeof opts === 'string') {
    opts = { message: opts };
  }
  opts = opts || {};

  var isAuth = Boolean(opts.isAuth) || (opts.message && (
    opts.message.toLowerCase().includes('авториз') ||
    opts.message.toLowerCase().includes('войти') ||
    opts.message.toLowerCase().includes('authoriz') ||
    opts.message.toLowerCase().includes('log in') ||
    opts.message.toLowerCase().includes('kirish') ||
    opts.message.toLowerCase().includes('кіру')
  ));

  iconBox.className = 'app-alert-icon-box ' + (isAuth ? 'auth' : (opts.type || 'error'));
  if (isAuth) {
    iconBox.innerHTML = '<svg viewBox="0 0 24 24" width="28" height="28" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/></svg>';
    titleEl.textContent = opts.title || ${safeJsonForScript(t.common.authRequired)};
    msgEl.textContent = opts.message || ${safeJsonForScript(t.common.authRequiredMsg)};
    okBtn.className = 'btn btn-sm ' + (opts.danger ? 'btn-danger' : (opts.okClass || 'btn-primary'));
    okBtn.textContent = opts.okText || ${safeJsonForScript(t.auth.loginBtn)};
  } else {
    iconBox.innerHTML = '<svg viewBox="0 0 24 24" width="28" height="28" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/></svg>';
    titleEl.textContent = opts.title || ${safeJsonForScript(t.common.attention)};
    msgEl.textContent = opts.message || ${safeJsonForScript(t.common.networkError)};
    okBtn.textContent = opts.okText || ${safeJsonForScript(t.common.understood)};
  }

  cancelBtn.style.display = 'none';

  okBtn.onclick = function() {
    modal.classList.remove('visible');
    if (isAuth) {
      window.location.href = '/login';
    } else if (typeof opts.onOk === 'function') {
      opts.onOk();
    }
  };

  modal.classList.add('visible');
};

window.showAppConfirm = function(opts) {
  var modal = document.getElementById('appAlertModal');
  if (!modal) return;
  var titleEl = document.getElementById('appAlertTitle');
  var msgEl = document.getElementById('appAlertMessage');
  var okBtn = document.getElementById('appAlertOkBtn');
  var cancelBtn = document.getElementById('appAlertCancelBtn');
  var iconBox = document.getElementById('appAlertIconBox');

  opts = opts || {};
  iconBox.className = 'app-alert-icon-box ' + (opts.type || 'error');
  if (opts.type === 'unfollow') {
    iconBox.innerHTML = '<svg viewBox="0 0 24 24" width="28" height="28" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M16 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="8.5" cy="7" r="4"/><line x1="18" y1="8" x2="23" y2="13"/><line x1="23" y1="8" x2="18" y2="13"/></svg>';
  } else {
    iconBox.innerHTML = '<svg viewBox="0 0 24 24" width="26" height="26" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="3 6 5 6 21 6"/><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/><line x1="10" y1="11" x2="10" y2="17"/><line x1="14" y1="11" x2="14" y2="17"/></svg>';
  }

  titleEl.textContent = opts.title || ${safeJsonForScript(t.common.attention)};
  msgEl.textContent = opts.message || '';
  okBtn.textContent = opts.okText || ${safeJsonForScript(t.common.delete)};
  okBtn.className = 'btn ' + (opts.danger !== false ? 'btn-danger' : 'btn-primary') + ' btn-sm';
  cancelBtn.textContent = opts.cancelText || ${safeJsonForScript(t.common.cancel)};
  cancelBtn.style.display = 'block';

  cancelBtn.onclick = function() {
    modal.classList.remove('visible');
    if (typeof opts.onCancel === 'function') opts.onCancel();
  };

  okBtn.onclick = function() {
    modal.classList.remove('visible');
    if (typeof opts.onOk === 'function') opts.onOk();
  };

  modal.classList.add('visible');
};

(function() {
  var alertModal = document.getElementById('appAlertModal');
  if (alertModal) {
    alertModal.addEventListener('click', function(e) {
      if (e.target === alertModal) {
        alertModal.classList.remove('visible');
      }
    });
    document.addEventListener('keydown', function(e) {
      if (e.key === 'Escape' && alertModal.classList.contains('visible')) {
        alertModal.classList.remove('visible');
      }
    });
  }

  var toastTimer = null;
  window.showAppToast = function(message, durationMs) {
    var toast = document.getElementById('appBottomToast');
    if (!toast || !message) return;
    toast.textContent = String(message);
    toast.classList.add('visible');
    if (toastTimer) clearTimeout(toastTimer);
    toastTimer = setTimeout(function() {
      toast.classList.remove('visible');
    }, Number(durationMs) || 2600);
  };

${renderLikeListScript(t)}
${renderGifPickerScript(t)}
${renderStoryViewerScript(t)}
${renderStoryViewerListScript(t)}
${renderShareSheetScript(0, t)}

  window.updateUnreadMessagesBadge = function(count) {
    var n = Number(count) || 0;
    document.querySelectorAll('#navMessagesBadge').forEach(function(el) {
      if (n > 0) {
        el.textContent = n > 99 ? '99+' : String(n);
        el.style.display = 'inline-flex';
      } else {
        el.textContent = '';
        el.style.display = 'none';
      }
    });
  };

  window.refreshUnreadMessagesBadge = function() {
    if (!document.getElementById('navMessagesBadge')) return;
    if (document.visibilityState === 'hidden') return;
    fetch('/api/messages/unread', { credentials: 'same-origin', cache: 'no-store' })
      .then(function(r) { return r.ok ? r.json() : null; })
      .then(function(d) {
        if (d && typeof d.unread_total === 'number') {
          window.updateUnreadMessagesBadge(d.unread_total);
        }
      })
      .catch(function() {});
  };

  window.updateNotificationsBadge = function(count) {
    var n = Number(count) || 0;
    document.querySelectorAll('#topNotificationsBadge').forEach(function(el) {
      if (n > 0) {
        el.textContent = n > 99 ? '99+' : String(n);
        el.style.display = 'inline-flex';
      } else {
        el.textContent = '';
        el.style.display = 'none';
      }
    });
  };

  var notifToastLabels = ${safeJsonForScript({
    like: t.notifications.likedYourPost,
    comment: t.notifications.commentedYourPost,
    comment_like: t.notifications.likedYourComment,
    comment_like_gif: t.notifications.likedYourGif,
    comment_reply: t.notifications.repliedYourComment,
    follow: t.notifications.startedFollowingYou,
    mention: t.notifications.mentionedYou
  })};

  function showNotifToastIfNew(latest) {
    if (!latest || !latest.id || window.location.pathname === '/notifications') return;
    var prevId = 0;
    try { prevId = parseInt(sessionStorage.getItem('pg_last_notif_id') || '0', 10) || 0; } catch (e) {}
    var nextId = Number(latest.id);
    if (prevId > 0 && nextId > prevId && window.showAppToast) {
      var rawPrev = String(latest.comment_preview || '').trim();
      var isGifPrev = rawPrev === 'GIF' || rawPrev.indexOf('[gif:') === 0;
      var safePrev = isGifPrev ? 'GIF' : rawPrev;
      var msg = '';
      if (latest.type === 'comment_like' && isGifPrev) {
        msg = '@' + latest.actor_username + ' ' + (notifToastLabels.comment_like_gif || notifToastLabels.comment_like || '');
      } else {
        var label = notifToastLabels[latest.type] || '';
        msg = '@' + latest.actor_username + ' ' + label;
        if ((latest.type === 'comment' || latest.type === 'comment_like' || latest.type === 'comment_reply' || latest.type === 'mention') && safePrev) {
          msg += ' «' + safePrev.slice(0, 48) + '»';
        }
      }
      window.showAppToast(msg);
    }
    if (nextId > prevId) {
      try { sessionStorage.setItem('pg_last_notif_id', String(nextId)); } catch (e) {}
    }
  }

  window.refreshNotificationsBadge = function() {
    if (!document.getElementById('navMessagesBadge') && !document.getElementById('topNotificationsBadge')) return;
    if (document.visibilityState === 'hidden') return;
    fetch('/api/notifications/unread', { credentials: 'same-origin', cache: 'no-store' })
      .then(function(r) { return r.ok ? r.json() : null; })
      .then(function(d) {
        if (!d) return;
        if (!d.enabled) {
          window.updateNotificationsBadge(0);
          return;
        }
        window.updateNotificationsBadge(d.unread_count || 0);
        if (d.latest) {
          showNotifToastIfNew(d.latest);
        }
      })
      .catch(function() {});
  };

  if (!window.PhotogramRealtime) {
    window.PhotogramRealtime = (function() {
      var ws = null;
      var listeners = [];
      var connected = false;
      var hadConnected = false;
      var stopped = false;
      var attempt = 0;
      var failCount = 0;
      var reconnectTimer = null;
      var pingTimer = null;
      var pongTimer = null;
      var fallbackTimer = null;
      var seenMap = {};
      var seenOrder = [];
      var MAX_SEEN = 300;

      function isLoggedInDom() {
        return Boolean(document.getElementById('navMessagesBadge') || document.getElementById('topNotificationsBadge'));
      }

      function markSeen(id) {
        if (!id) return false;
        var k = String(id);
        if (seenMap[k]) return true;
        seenMap[k] = true;
        seenOrder.push(k);
        if (seenOrder.length > MAX_SEEN) {
          var oldest = seenOrder.shift();
          if (oldest) delete seenMap[oldest];
        }
        return false;
      }

      function dispatch(ev) {
        for (var i = 0; i < listeners.length; i++) {
          try { listeners[i](ev); } catch (e) {}
        }
      }

      function stopHeartbeat() {
        if (pingTimer) { clearInterval(pingTimer); pingTimer = null; }
        if (pongTimer) { clearTimeout(pongTimer); pongTimer = null; }
      }

      function startHeartbeat() {
        stopHeartbeat();
        pingTimer = setInterval(function() {
          if (!ws || ws.readyState !== 1) return;
          try { ws.send('ping'); } catch (e) {}
          if (pongTimer) clearTimeout(pongTimer);
          pongTimer = setTimeout(function() {
            if (ws && ws.readyState === 1) {
              try { ws.close(); } catch (e) {}
            }
          }, 10000);
        }, 25000);
      }

      function stopFallbackPoll() {
        if (fallbackTimer) {
          clearInterval(fallbackTimer);
          fallbackTimer = null;
        }
      }

      function startFallbackPoll() {
        if (fallbackTimer) return;
        fallbackTimer = setInterval(function() {
          if (connected || stopped) {
            stopFallbackPoll();
            return;
          }
          if (document.visibilityState === 'visible' && isLoggedInDom()) {
            if (window.refreshUnreadMessagesBadge) window.refreshUnreadMessagesBadge();
            if (window.refreshNotificationsBadge) window.refreshNotificationsBadge();
          }
        }, 30000);
      }

      function scheduleReconnect() {
        if (stopped || reconnectTimer || !isLoggedInDom()) return;
        var base = Math.min(30000, 1000 * Math.pow(2, Math.min(attempt, 5)));
        var jitter = Math.floor(Math.random() * 500);
        attempt += 1;
        reconnectTimer = setTimeout(function() {
          reconnectTimer = null;
          connect();
        }, base + jitter);
      }

      function handleGlobalEvent(ev) {
        if (!ev || typeof ev.type !== 'string') return;
        if (ev.type === 'story.viewed') {
          if (window.pgOnStoryViewed) window.pgOnStoryViewed(ev);
          return;
        }
        if (ev.type === 'unread.updated') {
          if (typeof ev.messages === 'number' && window.updateUnreadMessagesBadge) {
            window.updateUnreadMessagesBadge(ev.messages);
          }
          if (typeof ev.notifications === 'number' && window.updateNotificationsBadge) {
            window.updateNotificationsBadge(ev.notifications);
          }
          return;
        }
        if (ev.type === 'notification.new') {
          if (typeof ev.unread_count === 'number' && window.updateNotificationsBadge) {
            window.updateNotificationsBadge(ev.unread_count);
          }
          if (ev.notification) {
            showNotifToastIfNew(ev.notification);
          }
          return;
        }
        if (ev.type === 'e2ee.device_pending') {
          setTimeout(function() {
            if (window.checkPendingE2eeDevices) {
              window.checkPendingE2eeDevices({ force: false, triggeredDeviceId: Number(ev.device_id || 0) });
            }
          }, 5000);
          return;
        }
        if (ev.type === 'e2ee.device_approved' || ev.type === 'e2ee.device_revoked') {
          if (window.handleE2eeDeviceResolved) {
            window.handleE2eeDeviceResolved(Number(ev.device_id || 0), ev.type, Boolean(ev.by_account));
          }
          return;
        }
        if (ev.type === 'e2ee.transfer_requested') {
          if (window.handleE2eeTransferRequested) {
            window.handleE2eeTransferRequested(ev);
          }
          return;
        }
        if (ev.type === 'e2ee.transfer_ready') {
          if (window.handleE2eeTransferReady) {
            window.handleE2eeTransferReady(ev);
          }
          return;
        }
        if (ev.type === 'e2ee.devices_reset') {
          if (window.closePendingE2eeDeviceModal) {
            window.closePendingE2eeDeviceModal(false);
          }
          return;
        }
        if (ev.type === 'session.revoked') {
          stopped = true;
          stopHeartbeat();
          stopFallbackPoll();
          if (ws) {
            try { ws.close(4003, 'Session revoked'); } catch (e) {}
            ws = null;
          }
          var p = window.location.pathname;
          if (p !== '/login' && p !== '/register') {
            window.location.href = '/login';
          }
        }
      }

      function connect() {
        if (stopped || !isLoggedInDom()) return;
        if (typeof WebSocket === 'undefined') {
          failCount = 3;
          startFallbackPoll();
          dispatch({ type: '__disconnected_fallback' });
          return;
        }
        if (ws && (ws.readyState === 0 || ws.readyState === 1)) return;
        if (reconnectTimer) {
          clearTimeout(reconnectTimer);
          reconnectTimer = null;
        }
        var proto = window.location.protocol === 'https:' ? 'wss://' : 'ws://';
        var wsUrl = proto + window.location.host + '/api/realtime/ws';
        var sock;
        try {
          sock = new WebSocket(wsUrl);
        } catch (e) {
          failCount += 1;
          if (failCount >= 3) {
            startFallbackPoll();
            dispatch({ type: '__disconnected_fallback' });
          }
          scheduleReconnect();
          return;
        }
        ws = sock;

        sock.onopen = function() {
          if (ws !== sock) return;
          connected = true;
          attempt = 0;
          failCount = 0;
          stopFallbackPoll();
          startHeartbeat();
          if (hadConnected) {
            if (window.refreshUnreadMessagesBadge) window.refreshUnreadMessagesBadge();
            if (window.refreshNotificationsBadge) window.refreshNotificationsBadge();
            if (window.checkPendingE2eeDevices) window.checkPendingE2eeDevices({ force: false });
            dispatch({ type: '__reconnected' });
          } else {
            hadConnected = true;
            dispatch({ type: '__connected' });
          }
        };

        sock.onmessage = function(e) {
          if (ws !== sock) return;
          if (pongTimer) { clearTimeout(pongTimer); pongTimer = null; }
          if (!e || typeof e.data !== 'string') return;
          if (e.data === 'pong') return;
          var ev;
          try { ev = JSON.parse(e.data); } catch (err) { return; }
          if (!ev || typeof ev !== 'object' || typeof ev.type !== 'string') return;
          if (ev.id && markSeen(ev.id)) return;
          handleGlobalEvent(ev);
          dispatch(ev);
        };

        sock.onerror = function() {};

        sock.onclose = function(e) {
          if (ws !== sock) return;
          ws = null;
          connected = false;
          stopHeartbeat();
          var code = e && typeof e.code === 'number' ? e.code : 0;
          if (code === 4003 || code === 4401) {
            stopped = true;
            stopFallbackPoll();
            return;
          }
          failCount += 1;
          if (failCount >= 3) {
            startFallbackPoll();
            dispatch({ type: '__disconnected_fallback' });
          }
          scheduleReconnect();
        };
      }

      document.addEventListener('visibilitychange', function() {
        if (document.visibilityState === 'visible' && isLoggedInDom()) {
          if (!stopped && !connected) {
            attempt = 0;
            connect();
          }
          if (window.__pgE2eeUserId && window.checkPendingE2eeDevices) {
            window.checkPendingE2eeDevices({ force: false });
          }
        }
      });

      window.addEventListener('online', function() {
        if (!stopped && !connected && isLoggedInDom()) {
          attempt = 0;
          connect();
        }
      });

      window.addEventListener('pagehide', function() {
        stopHeartbeat();
      });

      return {
        on: function(fn) {
          if (typeof fn !== 'function') return function() {};
          listeners.push(fn);
          return function() {
            var idx = listeners.indexOf(fn);
            if (idx !== -1) listeners.splice(idx, 1);
          };
        },
        off: function(fn) {
          var idx = listeners.indexOf(fn);
          if (idx !== -1) listeners.splice(idx, 1);
        },
        isConnected: function() {
          return connected;
        },
        isFallback: function() {
          return !connected && failCount >= 3;
        },
        sendTyping: function(convId, isTyping, action) {
          if (!connected || !ws || ws.readyState !== 1) return false;
          var cid = Number(convId);
          if (!cid || cid <= 0) return false;
          var act = (action === 'voice' || action === 'photo') ? action : 'text';
          try {
            ws.send(JSON.stringify({
              type: isTyping ? 'typing.start' : 'typing.stop',
              action: act,
              conversation_id: cid
            }));
            return true;
          } catch (e) {
            return false;
          }
        },
        ensureConnected: function() {
          if (stopped) return;
          if (!connected && isLoggedInDom()) {
            connect();
          }
        },
        close: function() {
          stopped = true;
          stopHeartbeat();
          stopFallbackPoll();
          if (reconnectTimer) { clearTimeout(reconnectTimer); reconnectTimer = null; }
          if (ws) {
            try { ws.close(1000, 'Closed'); } catch (e) {}
            ws = null;
          }
          connected = false;
        }
      };
    })();
  }

  function urlBase64ToUint8Array(base64String) {
    var padding = '='.repeat((4 - (base64String.length % 4)) % 4);
    var base64 = (base64String + padding).replace(/-/g, '+').replace(/_/g, '/');
    var rawData = window.atob(base64);
    var outputArray = new Uint8Array(rawData.length);
    for (var i = 0; i < rawData.length; i++) {
      outputArray[i] = rawData.charCodeAt(i);
    }
    return outputArray;
  }

  window.ensurePushSubscription = async function(askPermission) {
    try {
      if (!('serviceWorker' in navigator) || !('PushManager' in window) || !('Notification' in window)) {
        return false;
      }
      var perm = Notification.permission;
      if (perm === 'denied') return false;
      if (perm === 'default') {
        if (!askPermission) return false;
        perm = await Notification.requestPermission();
        if (perm !== 'granted') return false;
      }
      var keyRes = await fetch('/api/push/vapid-key', { credentials: 'same-origin', cache: 'no-store' });
      if (!keyRes.ok) return false;
      var keyData = await keyRes.json();
      if (!keyData || !keyData.public_key) return false;

      var expectedKey = urlBase64ToUint8Array(keyData.public_key);
      var reg = await Promise.race([
        navigator.serviceWorker.ready,
        new Promise(function(resolve) { setTimeout(function() { resolve(null); }, 3000); })
      ]);
      if (!reg || !reg.pushManager) return false;
      var sub = await reg.pushManager.getSubscription();
      if (sub && sub.options && sub.options.applicationServerKey) {
        var curKey = new Uint8Array(sub.options.applicationServerKey);
        var mismatch = curKey.length !== expectedKey.length;
        if (!mismatch) {
          for (var ki = 0; ki < curKey.length; ki++) {
            if (curKey[ki] !== expectedKey[ki]) {
              mismatch = true;
              break;
            }
          }
        }
        if (mismatch) {
          try { await sub.unsubscribe(); } catch (e) {}
          sub = null;
        }
      }
      if (!sub) {
        sub = await reg.pushManager.subscribe({
          userVisibleOnly: true,
          applicationServerKey: expectedKey
        });
      }
      var subJson = sub && typeof sub.toJSON === 'function' ? sub.toJSON() : null;
      if (!subJson || !subJson.endpoint || !subJson.keys) return false;
      var saveRes = await fetch('/api/push/subscribe', {
        method: 'POST',
        credentials: 'same-origin',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(subJson)
      });
      return saveRes.ok;
    } catch (e) {
      return false;
    }
  };

  window.unsubscribePushNotifications = async function() {
    var withTimeout = function(p, ms) {
      return Promise.race([
        Promise.resolve(p).catch(function() { return null; }),
        new Promise(function(resolve) { setTimeout(function() { resolve(null); }, ms); })
      ]);
    };
    try {
      var endpoint = '';
      if ('serviceWorker' in navigator && typeof navigator.serviceWorker.getRegistration === 'function') {
        var reg = await withTimeout(navigator.serviceWorker.getRegistration(), 1200);
        if (reg && reg.pushManager) {
          var sub = await withTimeout(reg.pushManager.getSubscription(), 1200);
          if (sub) {
            endpoint = sub.endpoint || '';
            await withTimeout(sub.unsubscribe(), 1500);
          }
        }
      }
      var ac = typeof AbortController !== 'undefined' ? new AbortController() : null;
      var tid = ac ? setTimeout(function() { try { ac.abort(); } catch (ae) {} }, 1800) : null;
      try {
        await fetch('/api/push/unsubscribe', {
          method: 'POST',
          credentials: 'same-origin',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ endpoint: endpoint }),
          signal: ac ? ac.signal : undefined
        });
      } finally {
        if (tid) clearTimeout(tid);
      }
    } catch (e) {}
  };

  if (!window.__pgTzSynced) {
    window.__pgTzSynced = true;
    try {
      var deviceTz = Intl.DateTimeFormat().resolvedOptions().timeZone;
      if (deviceTz && /^[A-Za-z0-9_+-]+(?:\\/[A-Za-z0-9_+-]+){0,2}$/.test(deviceTz)) {
        var curTzMatch = (document.cookie || '').match(/(?:^|;\\s*)tz=([^;]+)/);
        var curTz = curTzMatch ? decodeURIComponent(curTzMatch[1]) : '';
        if (curTz !== deviceTz) {
          var tzSec = window.location.protocol === 'https:' ? '; Secure' : '';
          document.cookie = 'tz=' + encodeURIComponent(deviceTz) + '; Path=/; Max-Age=31536000; SameSite=Lax' + tzSec;
        }
      }
    } catch (e) {}
  }

  window.wipeLocalAccountData = async function(userId) {
    try {
      sessionStorage.removeItem('pg_last_notif_id');
      if (userId) sessionStorage.removeItem('pg_dismissed_pending_devs_' + Number(userId));
    } catch (e) {}
    window.__pgE2eeUserId = 0;
    if (window.closePendingE2eeDeviceModal) {
      window.closePendingE2eeDeviceModal(false);
    }
    var uid = Number(userId || 0);
    if (!uid || uid <= 0) return;
    if (window.PhotogramE2EE && typeof window.PhotogramE2EE.wipeLocalData === 'function') {
      try {
        await window.PhotogramE2EE.wipeLocalData(uid);
        return;
      } catch (e) {}
    }
    setPendingWipe(uid, true);
    await Promise.race([
      deleteAccountDatabase(uid),
      new Promise(function(resolve) { setTimeout(resolve, 1500); })
    ]);
  };

  function readPendingWipes() {
    try {
      var ids = JSON.parse(localStorage.getItem('pg_e2ee_wipe') || '[]');
      return Array.isArray(ids) ? ids.map(Number).filter(function(id) { return id > 0; }) : [];
    } catch (e) {
      return [];
    }
  }

  function setPendingWipe(uid, pending) {
    var ids = readPendingWipes().filter(function(id) { return id !== uid; });
    if (pending) ids.push(uid);
    try {
      if (ids.length) localStorage.setItem('pg_e2ee_wipe', JSON.stringify(ids));
      else localStorage.removeItem('pg_e2ee_wipe');
    } catch (e) {}
  }

  function deleteAccountDatabase(uid) {
    return new Promise(function(resolve) {
      try {
        var req = indexedDB.deleteDatabase('pg_signal_e2ee_u_' + uid);
        req.onsuccess = function() { setPendingWipe(uid, false); resolve(); };
        req.onerror = function() { resolve(); };
      } catch (e) {
        resolve();
      }
    });
  }

  readPendingWipes().forEach(deleteAccountDatabase);

  window.clearSignedOutChats = async function(signedInIds) {
    try {
      if (typeof indexedDB === 'undefined' || typeof indexedDB.databases !== 'function') return;
      var left = (await indexedDB.databases()).some(function(db) {
        var match = /^pg_signal_e2ee_u_(\\d+)$/.exec(db.name || '');
        return match && signedInIds.indexOf(Number(match[1])) === -1;
      });
      if (left) await (await window.loadPhotogramE2ee()).clearSignedOutData(signedInIds);
    } catch (e) {}
  };

  function addE2eeScript(attempt) {
    return new Promise(function(resolve, reject) {
      var s = document.createElement('script');
      s.src = '/e2ee.js?v=${APP_STYLE_VERSION}' + (attempt ? '&r=' + Date.now() : '');
      s.integrity = '${E2EE_INTEGRITY}';
      s.async = true;
      s.onload = function() {
        if (window.PhotogramE2EE) resolve(window.PhotogramE2EE);
        else reject(new Error('E2EE module unavailable'));
      };
      s.onerror = function() {
        s.remove();
        if (attempt >= 2 || navigator.onLine === false) {
          reject(new Error('Failed to load E2EE module'));
          return;
        }
        setTimeout(function() { addE2eeScript(attempt + 1).then(resolve, reject); }, attempt ? 2500 : 800);
      };
      document.head.appendChild(s);
    });
  }

  window.loadPhotogramE2ee = function() {
    if (window.PhotogramE2EE) return Promise.resolve(window.PhotogramE2EE);
    if (!window.__pgE2eeLoadPromise) {
      window.__pgE2eeLoadPromise = addE2eeScript(0).catch(function(err) {
        window.__pgE2eeLoadPromise = null;
        throw err;
      });
    }
    return window.__pgE2eeLoadPromise;
  };

  function sniffImageKind(head, type) {
    function text(from, to) {
      var out = '';
      for (var i = from; i < to && i < head.length; i++) out += String.fromCharCode(head[i]);
      return out;
    }
    if (head[0] === 0xff && head[1] === 0xd8) return 'jpeg';
    if (head[0] === 0x89 && text(1, 4) === 'PNG') return 'png';
    if (text(0, 4) === 'RIFF' && text(8, 12) === 'WEBP') return 'webp';
    if (text(0, 4) === 'GIF8') return 'gif';
    if ((head[0] === 0xff && head[1] === 0x0a) || text(4, 8) === 'JXL ') return 'jxl';
    if (text(4, 8) === 'ftyp') return text(8, 32).indexOf('avif') !== -1 ? 'avif' : 'heic';
    if (text(0, 4) === 'II*' + String.fromCharCode(0) || text(0, 4) === 'MM' + String.fromCharCode(0) + '*') return 'tiff';
    if (type === 'image/svg+xml' || /^[^<]{0,3}<(\\?xml|svg|!--|!doctype svg)/i.test(text(0, 32))) return 'svg';
    return 'other';
  }

  function openNativeImage(blob) {
    return new Promise(function(resolve, reject) {
      var url = URL.createObjectURL(blob);
      var img = new Image();
      function done() { setTimeout(function() { URL.revokeObjectURL(url); }, 30000); }
      img.onload = function() { done(); resolve(img); };
      img.onerror = function() { done(); reject(new Error('unsupported')); };
      img.src = url;
    });
  }

  async function decodeInWorker(kind, file) {
    var input = await file.arrayBuffer();
    var worker = new Worker('/imgdec-' + kind + '.js?v=${APP_STYLE_VERSION}');
    try {
      var decoded = await new Promise(function(resolve, reject) {
        var timer = setTimeout(function() { reject(new Error('timeout')); }, 60000);
        worker.onmessage = function(e) {
          clearTimeout(timer);
          if (e.data && e.data.buffer) resolve(e.data);
          else reject(new Error('unsupported'));
        };
        worker.onerror = function() { clearTimeout(timer); reject(new Error('unsupported')); };
        worker.postMessage(input, [input]);
      });
      var canvas = document.createElement('canvas');
      canvas.width = decoded.width;
      canvas.height = decoded.height;
      canvas.getContext('2d').putImageData(new ImageData(new Uint8ClampedArray(decoded.buffer), decoded.width, decoded.height), 0, 0);
      canvas.pgOrientation = decoded.orientation;
      return canvas;
    } finally {
      worker.terminate();
    }
  }

  async function encodePreparedImage(source, isVector, maxBytes) {
    var w = source.naturalWidth || source.width || 1024;
    var h = source.naturalHeight || source.height || 1024;
    var turn = { 3: 180, 6: 90, 8: 270 }[source.pgOrientation] || 0;
    var side = Math.max(w, h);
    var scale = isVector ? 2048 / side : Math.min(1, 4096 / side);
    for (var step = 0; step < 6; step++) {
      var cw = Math.max(1, Math.round(w * scale));
      var ch = Math.max(1, Math.round(h * scale));
      var canvas = document.createElement('canvas');
      canvas.width = turn % 180 ? ch : cw;
      canvas.height = turn % 180 ? cw : ch;
      var ctx = canvas.getContext('2d');
      if (!ctx) break;
      ctx.imageSmoothingQuality = 'high';
      ctx.translate(canvas.width / 2, canvas.height / 2);
      ctx.rotate(turn * Math.PI / 180);
      ctx.drawImage(source, -cw / 2, -ch / 2, cw, ch);
      var blob = await new Promise(function(resolve) { canvas.toBlob(resolve, 'image/webp', 0.9); });
      if (!blob || blob.type !== 'image/webp') {
        ctx.setTransform(1, 0, 0, 1, 0, 0);
        ctx.globalCompositeOperation = 'destination-over';
        ctx.fillStyle = '#FFFFFF';
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        blob = await new Promise(function(resolve) { canvas.toBlob(resolve, 'image/jpeg', 0.9); });
      }
      if (blob && blob.size <= maxBytes) return blob;
      scale *= 0.75;
    }
    throw new Error('unsupported');
  }

  window.pgPrepareImage = async function(file, maxBytes) {
    if (!file || !file.size || file.size > 100 * 1024 * 1024) throw new Error('unsupported');
    var head = new Uint8Array(await file.slice(0, 32).arrayBuffer());
    var kind = sniffImageKind(head, String(file.type || '').toLowerCase());
    var baseName = String(file.name || 'photo').replace(/\\.[^.]*$/, '') || 'photo';
    if (kind === 'jpeg' || kind === 'png' || kind === 'webp' || kind === 'gif') {
      if (file.type === 'image/' + kind) return file;
      return new File([file], baseName + '.' + kind, { type: 'image/' + kind });
    }
    var isVector = kind === 'svg';
    var source;
    try {
      source = await openNativeImage(isVector ? new Blob([file], { type: 'image/svg+xml' }) : file);
    } catch (e) {
      if (kind !== 'heic' && kind !== 'tiff' && kind !== 'jxl') throw e;
      if (window.showAppToast) window.showAppToast(${safeJsonForScript(t.common.loading)});
      source = await decodeInWorker(kind, file);
    }
    var blob = await encodePreparedImage(source, isVector, maxBytes || 20 * 1024 * 1024);
    return new File([blob], baseName + (blob.type === 'image/webp' ? '.webp' : '.jpg'), { type: blob.type });
  };

  window.loadPhotogramPassword = function() {
    return window.loadPhotogramE2ee().then(function(mod) { return mod.password; });
  };

  window.bindPasswordHint = function(input, hint, getUsername) {
    if (!input || !hint) return;
    var api = null;
    function sync() {
      var val = input.value;
      if (!val || !api) {
        hint.className = 'pw-hint';
        hint.textContent = ${safeJsonForScript(t.auth.passwordHint)};
        return;
      }
      var problem = api.problem(val, getUsername ? getUsername() : '');
      hint.className = 'pw-hint ' + (problem ? 'is-bad' : 'is-good');
      hint.textContent = problem === 'short'
        ? ${safeJsonForScript(t.auth.errPasswordMin)}
        : problem === 'weak'
          ? ${safeJsonForScript(t.auth.errPasswordWeak)}
          : ${safeJsonForScript(t.auth.passwordStrong)};
    }
    input.addEventListener('input', sync);
    input.addEventListener('focus', function() {
      if (api) return;
      window.loadPhotogramPassword().then(function(loaded) { api = loaded; sync(); }).catch(function() {});
    });
  };

  try {
    if (sessionStorage.getItem('pgWeakPassword')) {
      sessionStorage.removeItem('pgWeakPassword');
      setTimeout(function() {
        window.showAppToast(${safeJsonForScript(t.auth.weakPasswordNotice)}, 9000);
      }, 1200);
    }
  } catch (e) {}

  var devPromptI18n = ${safeJsonForScript({
    codeLabel: t.security.deviceCodeLabel,
    pendingBadge: t.security.devicePendingBadge,
    approveBtn: t.security.deviceApproveBtn,
    approvingBtn: t.security.deviceApprovingBtn,
    approveSuccess: t.security.deviceApproveSuccess,
    errUnverified: t.security.deviceErrUnverified,
    rejectBtn: t.security.devicePromptRejectBtn,
    revokeSuccess: t.security.deviceRevokeSuccess,
    newLoginToast: t.security.accountNewLoginToast,
    networkError: t.common.networkError
  })};

  var devApproveModal = document.getElementById('appDeviceApproveModal');
  var devApproveList = document.getElementById('appDeviceApproveList');
  var closeDevApproveBtn = document.getElementById('closeAppDeviceApproveBtn');
  var laterDevApproveBtn = document.getElementById('laterAppDeviceApproveBtn');
  var checkingPendingDevs = false;
  var lastPendingDevCheckAt = 0;
  var shownPendingDevIds = [];

  function getDismissedPendingMap(uid) {
    if (!uid) return {};
    try {
      var raw = sessionStorage.getItem('pg_dismissed_pending_devs_' + uid);
      var parsed = raw ? JSON.parse(raw) : null;
      return parsed && typeof parsed === 'object' ? parsed : {};
    } catch (e) {
      return {};
    }
  }

  function markDismissedPendingIds(uid, ids) {
    if (!uid || !ids || !ids.length) return;
    try {
      var map = getDismissedPendingMap(uid);
      for (var i = 0; i < ids.length; i++) {
        map[String(ids[i])] = 1;
      }
      sessionStorage.setItem('pg_dismissed_pending_devs_' + uid, JSON.stringify(map));
    } catch (e) {}
  }

  window.closePendingE2eeDeviceModal = function(rememberDismissed) {
    if (rememberDismissed && window.__pgE2eeUserId && shownPendingDevIds.length > 0) {
      markDismissedPendingIds(window.__pgE2eeUserId, shownPendingDevIds);
    }
    shownPendingDevIds = [];
    if (devApproveModal) {
      devApproveModal.classList.remove('visible');
      devApproveModal.setAttribute('aria-hidden', 'true');
    }
  };

  window.handleE2eeDeviceResolved = function(deviceId, evType, byAccount) {
    var did = Number(deviceId || 0);
    if (did > 0 && devApproveList) {
      var card = devApproveList.querySelector('.pg-device-card[data-device-id="' + did + '"]');
      if (card && card.parentNode) card.parentNode.removeChild(card);
      shownPendingDevIds = shownPendingDevIds.filter(function(x) { return Number(x) !== did; });
      if (devApproveList.children.length === 0 && devApproveModal && devApproveModal.classList.contains('visible')) {
        window.closePendingE2eeDeviceModal(false);
      }
    }
    if (evType === 'e2ee.device_approved' && window.__pgE2eeUserId && window.loadPhotogramE2ee) {
      window.loadPhotogramE2ee()
        .then(function(mod) {
          if (!mod || !mod.getClient) return;
          var c = mod.getClient(Number(window.__pgE2eeUserId));
          return c.refreshDeviceStatus().then(function(st) {
            if (byAccount && st && did > 0 && Number(st.deviceId) !== did && window.showAppToast) {
              window.showAppToast(devPromptI18n.newLoginToast, 9000);
            }
            if (st && st.approvalStatus === 'approved' && did > 0 && Number(st.deviceId) === did && typeof c.requestAutoHistoryTransfer === 'function') {
              return c.requestAutoHistoryTransfer();
            }
          });
        })
        .catch(function() {});
    }
  };

  window.handleE2eeTransferRequested = function(ev) {
    if (!ev || !window.__pgE2eeUserId || !window.loadPhotogramE2ee) return;
    window.loadPhotogramE2ee()
      .then(function(mod) {
        if (!mod || !mod.getClient) return;
        var c = mod.getClient(Number(window.__pgE2eeUserId));
        if (typeof c.fulfillAutoTransferIfEligible === 'function') {
          return c.fulfillAutoTransferIfEligible({
            transfer_id: ev.transfer_id || '',
            requester_device_id: Number(ev.requester_device_id || 0)
          });
        }
      })
      .catch(function() {});
  };

  window.handleE2eeTransferReady = function(ev) {
    if (!ev || !ev.transfer_id || !window.__pgE2eeUserId || !window.loadPhotogramE2ee) return;
    window.loadPhotogramE2ee()
      .then(function(mod) {
        if (!mod || !mod.getClient) return;
        var c = mod.getClient(Number(window.__pgE2eeUserId));
        if (typeof c.tryCompleteAutoHistoryTransfer === 'function') {
          return c.tryCompleteAutoHistoryTransfer(String(ev.transfer_id));
        }
      })
      .catch(function() {});
  };

  if (closeDevApproveBtn) {
    closeDevApproveBtn.addEventListener('click', function() {
      window.closePendingE2eeDeviceModal(true);
    });
  }
  if (laterDevApproveBtn) {
    laterDevApproveBtn.addEventListener('click', function() {
      window.closePendingE2eeDeviceModal(true);
    });
  }
  if (devApproveModal) {
    devApproveModal.addEventListener('click', function(e) {
      if (e.target === devApproveModal) window.closePendingE2eeDeviceModal(true);
    });
    document.addEventListener('keydown', function(e) {
      if (e.key === 'Escape' && devApproveModal.classList.contains('visible')) {
        window.closePendingE2eeDeviceModal(true);
      }
    });
  }

  window.checkPendingE2eeDevices = async function(opts) {
    if (!devApproveModal || !devApproveList) return;
    if (!document.getElementById('navMessagesBadge')) return;
    opts = opts || {};
    var settingsDevModal = document.getElementById('devicesModal');
    if (settingsDevModal && settingsDevModal.classList.contains('visible')) return;
    var triggeredId = Number(opts.triggeredDeviceId || 0);
    var nowMs = Date.now();
    if (!opts.force && !triggeredId && (nowMs - lastPendingDevCheckAt) < 20000) return;
    if (checkingPendingDevs) return;
    checkingPendingDevs = true;
    lastPendingDevCheckAt = nowMs;
    try {
      var uid = Number(window.__pgE2eeUserId || 0);
      if (!uid) {
        var cntRes = await fetch('/api/e2ee/keys/count', { credentials: 'same-origin', cache: 'no-store' });
        if (!cntRes.ok) return;
        var cntData = await cntRes.json();
        uid = Number(cntData && cntData.user_id || 0);
        if (!uid) return;
        window.__pgE2eeUserId = uid;
      }
      var mod = await window.loadPhotogramE2ee();
      var c = mod.getClient(uid);
      await c.ensureInitialized();
      var st = await c.refreshDeviceStatus();
      if (!st || st.approvalStatus !== 'approved' || !(Number(st.pendingCount || 0) > 0)) {
        if (devApproveModal.classList.contains('visible')) {
          window.closePendingE2eeDeviceModal(false);
        }
        return;
      }
      var listRes = await c.listOwnDevices();
      var allDevs = Array.isArray(listRes && listRes.devices) ? listRes.devices : [];
      var pending = allDevs.filter(function(d) {
        return d && !d.is_current && d.approval_status === 'pending';
      });
      if (pending.length === 0) {
        if (devApproveModal.classList.contains('visible')) {
          window.closePendingE2eeDeviceModal(false);
        }
        return;
      }
      var dismissed = getDismissedPendingMap(uid);
      if (!opts.force) {
        var hasUnseen = pending.some(function(d) { return !dismissed[String(d.device_id)]; });
        if (!hasUnseen) return;
      }
      var toRender = opts.force ? pending : pending.filter(function(d) { return !dismissed[String(d.device_id)]; });
      if (toRender.length === 0) return;

      while (devApproveList.firstChild) devApproveList.removeChild(devApproveList.firstChild);
      shownPendingDevIds = [];

      for (var i = 0; i < toRender.length; i++) {
        (function(dev) {
          shownPendingDevIds.push(Number(dev.device_id));
          var card = document.createElement('div');
          card.className = 'pg-device-card';
          card.setAttribute('data-device-id', String(dev.device_id));

          var top = document.createElement('div');
          top.className = 'pg-device-top';
          var nameEl = document.createElement('div');
          nameEl.className = 'pg-device-name';
          nameEl.textContent = dev.device_label || ('Device #' + dev.device_id);
          top.appendChild(nameEl);

          var badge = document.createElement('span');
          badge.className = 'pg-device-badge is-pending';
          badge.textContent = devPromptI18n.pendingBadge;
          top.appendChild(badge);
          card.appendChild(top);

          var codeEl = document.createElement('div');
          codeEl.className = 'pg-device-code';
          codeEl.textContent = devPromptI18n.codeLabel + ': ' + (dev.verification_code || '');
          card.appendChild(codeEl);

          var actions = document.createElement('div');
          actions.className = 'pg-device-actions';

          var apprBtn = document.createElement('button');
          apprBtn.type = 'button';
          apprBtn.className = 'btn btn-primary btn-sm';
          apprBtn.textContent = devPromptI18n.approveBtn;

          var rejBtn = document.createElement('button');
          rejBtn.type = 'button';
          rejBtn.className = 'btn btn-danger btn-sm';
          rejBtn.textContent = devPromptI18n.rejectBtn;

          apprBtn.addEventListener('click', async function() {
            apprBtn.disabled = true;
            rejBtn.disabled = true;
            apprBtn.textContent = devPromptI18n.approvingBtn;
            try {
              await c.approvePendingDevice(Number(dev.device_id), dev.verification_code);
              if (card.parentNode) card.parentNode.removeChild(card);
              shownPendingDevIds = shownPendingDevIds.filter(function(x) { return Number(x) !== Number(dev.device_id); });
              if (window.showAppToast) window.showAppToast(devPromptI18n.approveSuccess);
              if (devApproveList.children.length === 0) window.closePendingE2eeDeviceModal(false);
            } catch (err) {
              if (window.showAppToast) window.showAppToast(err && (err.code === 'TARGET_CHANGED' || err.code === 'UNVERIFIED_DEVICE_LIST') ? devPromptI18n.errUnverified : (err && err.message) || devPromptI18n.networkError);
              apprBtn.disabled = false;
              rejBtn.disabled = false;
              apprBtn.textContent = devPromptI18n.approveBtn;
            }
          });

          rejBtn.addEventListener('click', async function() {
            apprBtn.disabled = true;
            rejBtn.disabled = true;
            try {
              await c.revokeDevice(Number(dev.device_id));
              if (card.parentNode) card.parentNode.removeChild(card);
              shownPendingDevIds = shownPendingDevIds.filter(function(x) { return Number(x) !== Number(dev.device_id); });
              if (window.showAppToast) window.showAppToast(devPromptI18n.revokeSuccess);
              if (devApproveList.children.length === 0) window.closePendingE2eeDeviceModal(false);
            } catch (err) {
              if (window.showAppToast) window.showAppToast(err && (err.code === 'TARGET_CHANGED' || err.code === 'UNVERIFIED_DEVICE_LIST') ? devPromptI18n.errUnverified : (err && err.message) || devPromptI18n.networkError);
              apprBtn.disabled = false;
              rejBtn.disabled = false;
            }
          });

          actions.appendChild(apprBtn);
          actions.appendChild(rejBtn);
          card.appendChild(actions);
          devApproveList.appendChild(card);
        })(toRender[i]);
      }

      devApproveModal.classList.add('visible');
      devApproveModal.setAttribute('aria-hidden', 'false');
    } catch (e) {
    } finally {
      checkingPendingDevs = false;
    }
  };

  if (!window.__pgE2eeBgInit) {
    window.__pgE2eeBgInit = true;
    setTimeout(function() {
      if (!document.getElementById('navMessagesBadge')) return;
      fetch('/api/e2ee/keys/count', { credentials: 'same-origin', cache: 'no-store' })
        .then(function(r) { return r.ok ? r.json() : null; })
        .then(function(d) {
          if (!d || !d.user_id) return;
          var uid = Number(d.user_id);
          window.__pgE2eeUserId = uid;
          return window.loadPhotogramE2ee().then(function(mod) {
            var bgClient = mod.getClient(uid);
            return bgClient.ensureInitialized().then(function() {
              if (typeof bgClient.syncLocalHistoryToCloud === 'function') {
                bgClient.syncLocalHistoryToCloud().catch(function() {});
              }
              if (window.checkPendingE2eeDevices) {
                window.checkPendingE2eeDevices({ force: false });
              }
            });
          });
        })
        .catch(function() {});
    }, 1200);
  }

  if (!window.__pgPushInitBound) {
    window.__pgPushInitBound = true;
    setTimeout(function() {
      if (!document.getElementById('navMessagesBadge')) return;
      if ('Notification' in window && Notification.permission === 'granted') {
        window.ensurePushSubscription(false);
      }
    }, 600);
    document.addEventListener('click', function onFirstPushGesture() {
      if (!document.getElementById('navMessagesBadge')) return;
      document.removeEventListener('click', onFirstPushGesture);
      try {
        if (localStorage.getItem('pg_push_prompted') === '1') return;
        localStorage.setItem('pg_push_prompted', '1');
      } catch (e) {}
      if ('Notification' in window && Notification.permission === 'default') {
        window.ensurePushSubscription(true);
      }
    });
  }

  setTimeout(function() {
    if (window.refreshUnreadMessagesBadge) window.refreshUnreadMessagesBadge();
    if (window.refreshNotificationsBadge) window.refreshNotificationsBadge();
    if (window.PhotogramRealtime) window.PhotogramRealtime.ensureConnected();
  }, 150);

  var activePostMenuTarget = null;
  var postMenuModal = document.getElementById('appPostMenuModal');
  var closePostMenuBtn = document.getElementById('closeAppPostMenuBtn');
  var postEditBtn = document.getElementById('appPostEditBtn');
  var postDownloadBtn = document.getElementById('appPostDownloadBtn');
  var postDeleteBtn = document.getElementById('appPostDeleteBtn');
  var isDownloadingPostPhoto = false;
  var isDeletingPostFromMenu = false;

  function closePostOptionsMenu() {
    if (postMenuModal) postMenuModal.classList.remove('visible');
  }

  window.openPostOptionsMenu = function(opts) {
    if (!postMenuModal || !opts || !opts.img) return;
    var pid = opts.postId ? String(opts.postId) : '';
    var canEdit = Boolean(opts.canEdit) && /^[0-9]+$/.test(pid);
    var canDelete = Boolean(opts.canDelete) && /^[0-9]+$/.test(pid);
    activePostMenuTarget = {
      img: String(opts.img),
      postId: pid,
      username: opts.username ? String(opts.username) : '',
      canEdit: canEdit,
      canDelete: canDelete
    };
    if (postEditBtn) {
      postEditBtn.style.display = canEdit ? 'flex' : 'none';
    }
    if (postDeleteBtn) {
      postDeleteBtn.style.display = canDelete ? 'flex' : 'none';
    }
    postMenuModal.classList.add('visible');
  };

  window.downloadPostPhoto = async function(imgUrl, postId, username) {
    if (!imgUrl || isDownloadingPostPhoto) return;
    var cleanUrl = String(imgUrl).trim();
    var ownBlobPrefix = 'blob:' + window.location.origin + '/';
    var hasTraversal = cleanUrl.indexOf('..') !== -1 || /%2e/i.test(cleanUrl) || cleanUrl.indexOf('\\\\') !== -1 || /[\\r\\n\\0]/.test(cleanUrl);
    var isAllowedPost = !hasTraversal && (cleanUrl.indexOf('/media/posts/') === 0 || cleanUrl.indexOf('/media/posts%2F') === 0);
    var isAllowedDm = !hasTraversal && (cleanUrl.indexOf('/media/dm/') === 0 || cleanUrl.indexOf('/media/dm%2F') === 0);
    var isOwnBlob = !hasTraversal && cleanUrl.indexOf(ownBlobPrefix) === 0;
    if (!isAllowedPost && !isAllowedDm && !isOwnBlob) {
      window.showAppToast(${safeJsonForScript(t.post.downloadError)});
      return;
    }
    isDownloadingPostPhoto = true;
    try {
      var safeUser = String(username || '').replace(/[^a-z0-9_-]/gi, '').slice(0, 24);
      var safeId = String(postId || '').replace(/[^0-9]/g, '').slice(0, 16);
      if (isOwnBlob) {
        var directFilename = 'photogram-' + (safeUser || 'photo') + (safeId ? '-' + safeId : '') + '.jpg';
        var da = document.createElement('a');
        da.href = cleanUrl;
        da.download = directFilename;
        da.rel = 'noopener';
        da.style.display = 'none';
        document.body.appendChild(da);
        da.click();
        if (da.parentNode) da.parentNode.removeChild(da);
        else if (da.remove) da.remove();
        window.showAppToast(${safeJsonForScript(t.post.downloadSuccess)});
        return;
      }
      var res = await fetch(cleanUrl, { credentials: 'same-origin' });
      if (!res.ok) {
        window.showAppToast(${safeJsonForScript(t.post.downloadError)});
        return;
      }
      var blob = await res.blob();
      var mime = (blob.type || '').toLowerCase();
      var ext = mime.indexOf('png') !== -1 ? 'png' : mime.indexOf('webp') !== -1 ? 'webp' : mime.indexOf('gif') !== -1 ? 'gif' : 'jpg';
      var filename = 'photogram-' + (safeUser || 'photo') + (safeId ? '-' + safeId : '') + '.' + ext;

      if (typeof URL !== 'undefined' && typeof URL.createObjectURL === 'function') {
        var blobUrl = URL.createObjectURL(blob);
        var a = document.createElement('a');
        a.href = blobUrl;
        a.download = filename;
        a.rel = 'noopener';
        a.style.display = 'none';
        document.body.appendChild(a);
        a.click();
        a.remove();
        setTimeout(function() {
          try { URL.revokeObjectURL(blobUrl); } catch (err) {}
        }, 5000);
      } else {
        window.location.href = cleanUrl + (cleanUrl.indexOf('?') === -1 ? '?download=1' : '&download=1');
      }
      window.showAppToast(${safeJsonForScript(t.post.downloadSuccess)});
    } catch (err) {
      window.showAppToast(${safeJsonForScript(t.post.downloadError)});
    } finally {
      isDownloadingPostPhoto = false;
    }
  };

  if (closePostMenuBtn) {
    closePostMenuBtn.addEventListener('click', closePostOptionsMenu);
  }
  if (postMenuModal) {
    postMenuModal.addEventListener('click', function(e) {
      if (e.target === postMenuModal) closePostOptionsMenu();
    });
    document.addEventListener('keydown', function(e) {
      if (e.key === 'Escape' && postMenuModal.classList.contains('visible')) {
        closePostOptionsMenu();
      }
    });
  }
  if (postEditBtn) {
    postEditBtn.addEventListener('click', function() {
      var target = activePostMenuTarget;
      closePostOptionsMenu();
      if (target && target.canEdit && target.postId && /^[0-9]+$/.test(target.postId)) {
        var editUrl = '/editpost/' + encodeURIComponent(target.postId);
        if (window.spaNavigate) window.spaNavigate(editUrl);
        else window.location.href = editUrl;
      }
    });
  }
  if (postDownloadBtn) {
    postDownloadBtn.addEventListener('click', function() {
      var target = activePostMenuTarget;
      closePostOptionsMenu();
      if (target && target.img) {
        window.downloadPostPhoto(target.img, target.postId, target.username);
      }
    });
  }
  if (postDeleteBtn) {
    postDeleteBtn.addEventListener('click', function() {
      var target = activePostMenuTarget;
      closePostOptionsMenu();
      if (!target || !target.canDelete || !target.postId || !/^[0-9]+$/.test(target.postId) || isDeletingPostFromMenu) return;
      var pid = parseInt(target.postId, 10);
      if (!pid) return;

      function executeDeletePost() {
        if (isDeletingPostFromMenu) return;
        isDeletingPostFromMenu = true;
        fetch('/api/posts/delete', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ post_id: pid })
        }).then(function(r) {
          return r.json().then(function(d) { return { ok: r.ok, d: d }; });
        }).then(function(res) {
          isDeletingPostFromMenu = false;
          if (res.ok && res.d && res.d.success) {
            if (window.pgPostMusic && window.pgPostMusic.getState) {
              var st = window.pgPostMusic.getState();
              if (st && String(st.postId) === String(pid) && window.pgPostMusic.stop) {
                window.pgPostMusic.stop({ immediate: true });
              }
            }
            var feedCard = document.querySelector('.feed-card[data-post-id="' + pid + '"]');
            if (feedCard) feedCard.remove();
            try {
              window.dispatchEvent(new CustomEvent('pg:post-deleted', { detail: { postId: String(pid) } }));
            } catch (evErr) {}
          } else if (window.showAppAlert) {
            window.showAppAlert({ message: (res.d && res.d.error) || ${safeJsonForScript(t.common.networkError)} });
          }
        }).catch(function() {
          isDeletingPostFromMenu = false;
          if (window.showAppAlert) {
            window.showAppAlert({ message: ${safeJsonForScript(t.common.networkError)} });
          }
        });
      }

      if (window.showAppConfirm) {
        window.showAppConfirm({
          title: ${safeJsonForScript(t.profile.deletePostConfirmTitle)},
          message: ${safeJsonForScript(t.profile.deletePostConfirmDesc)},
          okText: ${safeJsonForScript(t.common.delete)},
          cancelText: ${safeJsonForScript(t.common.cancel)},
          danger: true,
          onOk: executeDeletePost
        });
      } else if (window.confirm(${safeJsonForScript(t.profile.deletePostConfirmDesc)})) {
        executeDeletePost();
      }
    });
  }

  document.addEventListener('click', function(e) {
    var moreBtn = e.target && e.target.closest ? e.target.closest('[data-post-more-img]') : null;
    if (!moreBtn) return;
    var imgUrl = moreBtn.getAttribute('data-post-more-img');
    if (!imgUrl) return;
    e.preventDefault();
    e.stopPropagation();
    window.openPostOptionsMenu({
      img: imgUrl,
      postId: moreBtn.getAttribute('data-post-more-id') || '',
      username: moreBtn.getAttribute('data-post-more-user') || '',
      canEdit: moreBtn.getAttribute('data-post-more-edit') === '1' || moreBtn.getAttribute('data-post-more-owner') === '1',
      canDelete: moreBtn.getAttribute('data-post-more-delete') === '1' || moreBtn.getAttribute('data-post-more-owner') === '1'
    });
  });

  document.addEventListener('contextmenu', function(e) {
    if (e.target && e.target.closest && e.target.closest('input, textarea')) return;
    e.preventDefault();
    return false;
  }, { passive: false });

  document.addEventListener('dragstart', function(e) {
    e.preventDefault();
    return false;
  }, false);

  document.addEventListener('gesturestart', function(e) {
    if (e.target && e.target.closest && e.target.closest('#cropperContainer, .cropper-area, .crop-container, .post-crop-wrap, .publishpost-crop-wrap, .crop-viewport, .publishpost-crop-viewport, #cropViewport, #avatarZoomOverlay, .avatar-zoom-circle')) return;
    e.preventDefault();
  }, { passive: false });

  document.addEventListener('gesturechange', function(e) {
    if (e.target && e.target.closest && e.target.closest('#cropperContainer, .cropper-area, .crop-container, .post-crop-wrap, .publishpost-crop-wrap, .crop-viewport, .publishpost-crop-viewport, #cropViewport, #avatarZoomOverlay, .avatar-zoom-circle')) return;
    e.preventDefault();
  }, { passive: false });

  document.addEventListener('touchmove', function(e) {
    if (e.touches && e.touches.length > 1) {
      if (e.target && e.target.closest && e.target.closest('#cropperContainer, .cropper-area, .crop-container, .post-crop-wrap, .publishpost-crop-wrap, .crop-viewport, .publishpost-crop-viewport, #cropViewport, #avatarZoomOverlay, .avatar-zoom-circle')) return;
      e.preventDefault();
    }
  }, { passive: false });

  function disableImgDrag() {
    document.querySelectorAll('img').forEach(function(img) {
      if (img.id !== 'cropImage' && img.id !== 'avatarCropImg' && img.id !== 'avatarZoomPreviewImg') {
        img.setAttribute('draggable', 'false');
      }
    });
  }
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', disableImgDrag);
  } else {
    disableImgDrag();
  }
  if (window.MutationObserver) {
    new MutationObserver(function() {
      disableImgDrag();
    }).observe(document.documentElement, { childList: true, subtree: true });
  }
})();
</script>

${trustedScriptOpen()}
${renderLangScript()}
</script>

${trustedScriptOpen()}
(function() {
  function applyTheme(t) {
    if (t !== 'dark' && t !== 'light') return;
    var bg = t === 'dark' ? '#000000' : '#FFFFFF';
    document.documentElement.setAttribute('data-theme', t);
    document.documentElement.style.colorScheme = t;
    document.documentElement.style.backgroundColor = bg;
    var meta = document.querySelector('meta[name="theme-color"]');
    if (meta) {
      meta.setAttribute('content', bg);
    }
    var appleMeta = document.querySelector('meta[name="apple-mobile-web-app-status-bar-style"]');
    if (appleMeta) {
      appleMeta.setAttribute('content', t === 'dark' ? 'black-translucent' : 'default');
    }
    try {
      localStorage.setItem('theme', t);
    } catch(e) {}
    var s = window.location.protocol === 'https:' ? '; Secure' : '';
    document.cookie = 'theme=' + t + '; Path=/; Max-Age=31536000; SameSite=Lax' + s;
    syncThemeButtons(t);
    try {
      if ('serviceWorker' in navigator && navigator.serviceWorker.controller) {
        navigator.serviceWorker.controller.postMessage({ type: 'REFRESH_OFFLINE' });
      }
    } catch(e) {}
  }

  window.syncThemeButtons = syncThemeButtons;

  function syncThemeButtons(current) {
    var theme = current || document.documentElement.getAttribute('data-theme') || 'light';
    document.querySelectorAll('.theme-switch-btn').forEach(function(btn) {
      var target = btn.getAttribute('data-set-theme');
      if (target === theme) {
        btn.classList.add('active');
      } else {
        btn.classList.remove('active');
      }
    });
  }

  window.switchTheme = applyTheme;

  document.addEventListener('click', function(e) {
    var btn = e.target && e.target.closest ? e.target.closest('[data-set-theme]') : null;
    if (btn) {
      var t = btn.getAttribute('data-set-theme');
      if (t) {
        e.preventDefault();
        applyTheme(t);
      }
    }
  });

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', function() {
      syncThemeButtons();
    });
  } else {
    syncThemeButtons();
  }
})();
</script>

${trustedScriptOpen()}
(function() {
  if (typeof window === 'undefined') return;

  var isDown = false;
  var isDragging = false;
  var hasDragged = false;
  var startX = 0;
  var startY = 0;
  var lastX = 0;
  var lastY = 0;
  var scrollTarget = null;
  var points = [];
  var momentumRaf = null;
  var dragThreshold = 6;
  var savedSnap = '';
  var snapsX = false;
  var caughtGlide = false;
  var pageFrozen = false;

  function stopMomentum() {
    if (momentumRaf) {
      cancelAnimationFrame(momentumRaf);
      momentumRaf = null;
    }
  }

  function isPageFrozen(target) {
    if (window.getComputedStyle(document.body).overflowY === 'hidden') return true;
    var el = target;
    while (el && el.nodeType === 1 && el !== document.body) {
      if (window.getComputedStyle(el).position === 'fixed') return true;
      el = el.parentElement;
    }
    return false;
  }

  function scrollPage(dx, dy) {
    if (pageFrozen || document.body.style.overflow === 'hidden') return;
    window.scrollBy(dx, dy);
  }

  function findScrollable(target, axis) {
    var el = target;
    while (el && el !== document.body && el !== document.documentElement) {
      if (el.nodeType === 1) {
        var style = window.getComputedStyle(el);
        if (axis === 'x') {
          var ox = style.overflowX;
          if ((ox === 'auto' || ox === 'scroll') && el.scrollWidth > el.clientWidth + 4) {
            return el;
          }
        } else {
          var oy = style.overflowY;
          if ((oy === 'auto' || oy === 'scroll') && el.scrollHeight > el.clientHeight + 4) {
            return el;
          }
        }
        if (style.position === 'fixed') return null;
      }
      el = el.parentElement;
    }
    return null;
  }

  function isInteractive(el) {
    if (!el || !el.closest) return false;
    return !!el.closest('input, textarea, select, option, label[for], .crop-viewport, .post-crop-wrap, .publishpost-crop-wrap, .publishpost-crop-viewport, #cropViewport, #postCropWrap, .crop-controls, .publishpost-dropzone, .comments-sheet-header, [contenteditable="true"], .pics-feed, .pg-carousel-track');
  }

  window.addEventListener('mousedown', function(e) {
    if (e.button !== 0) return;
    if (e.sourceCapabilities && e.sourceCapabilities.firesTouchEvents) return;
    if (isInteractive(e.target)) return;

    stopMomentum();
    isDown = true;
    isDragging = false;
    hasDragged = false;
    startX = e.clientX;
    startY = e.clientY;
    lastX = e.clientX;
    lastY = e.clientY;
    points = [{ x: e.clientX, y: e.clientY, time: performance.now() }];

    pageFrozen = isPageFrozen(e.target);
    var h = findScrollable(e.target, 'x');
    var v = findScrollable(e.target, 'y');
    scrollTarget = { h: h, v: v };
    caughtGlide = Boolean(h && h.__pgGlide);
    if (caughtGlide) {
      savedSnap = h.__pgGlide.snap;
      snapsX = true;
      window.pgGlide.stop(h);
      h.style.scrollSnapType = 'none';
    }
  }, { passive: true });

  window.addEventListener('mousemove', function(e) {
    if (!isDown) return;

    var dx = e.clientX - lastX;
    var dy = e.clientY - lastY;
    var totalDist = Math.hypot(e.clientX - startX, e.clientY - startY);

    if (!isDragging) {
      if (totalDist > dragThreshold) {
        isDragging = true;
        hasDragged = true;
        document.body.classList.add('is-mouse-dragging');
        if (scrollTarget && scrollTarget.h && !caughtGlide) {
          savedSnap = scrollTarget.h.style.scrollSnapType || '';
          snapsX = window.getComputedStyle(scrollTarget.h).scrollSnapType.indexOf('x') === 0;
          scrollTarget.h.style.scrollSnapType = 'none';
        }
      } else {
        return;
      }
    }

    if (e.cancelable) {
      e.preventDefault();
    }

    lastX = e.clientX;
    lastY = e.clientY;

    var now = performance.now();
    points.push({ x: e.clientX, y: e.clientY, time: now });
    while (points.length > 0 && now - points[0].time > 100) {
      points.shift();
    }

    var hEl = scrollTarget ? scrollTarget.h : null;
    var vEl = scrollTarget ? scrollTarget.v : null;

    if (hEl && (Math.abs(e.clientX - startX) >= Math.abs(e.clientY - startY) || !vEl)) {
      hEl.scrollLeft -= dx;
      if (dy && !vEl) {
        scrollPage(0, -dy);
      } else if (dy && vEl) {
        vEl.scrollTop -= dy;
      }
    } else if (vEl) {
      vEl.scrollTop -= dy;
      if (dx && vEl.scrollWidth > vEl.clientWidth) {
        vEl.scrollLeft -= dx;
      }
    } else {
      scrollPage(-dx, -dy);
    }
  }, { passive: false });

  function endDrag() {
    if (!isDown) return;
    isDown = false;
    if (!isDragging && caughtGlide) window.pgGlide.settle(scrollTarget.h, 0, savedSnap);

    if (isDragging) {
      document.body.classList.remove('is-mouse-dragging');

      var now = performance.now();
      var recent = points.filter(function(p) { return now - p.time <= 100; });
      var vx = 0;
      var vy = 0;
      if (recent.length >= 2) {
        var first = recent[0];
        var last = recent[recent.length - 1];
        var dt = last.time - first.time;
        if (dt > 10) {
          vx = (last.x - first.x) / dt;
          vy = (last.y - first.y) / dt;
        }
      }

      var hEl = scrollTarget ? scrollTarget.h : null;
      var vEl = scrollTarget ? scrollTarget.v : null;
      var useH = hEl && (Math.abs(vx) >= Math.abs(vy) || !vEl);

      if (hEl && snapsX) {
        window.pgGlide.settle(hEl, useH ? -vx : 0, savedSnap);
        hEl = null;
        if (useH) vy = 0;
        useH = false;
      }

      var curVx = useH ? vx * 16 : 0;
      var curVy = vy * 16;

      if (Math.abs(curVx) > 2 || Math.abs(curVy) > 2) {
        var friction = 0.94;
        function momentumStep() {
          var keepGoing = false;
          if (useH && hEl) {
            hEl.scrollLeft -= curVx;
            curVx *= friction;
            if (Math.abs(curVx) > 0.5) keepGoing = true;
          } else if (vEl) {
            vEl.scrollTop -= curVy;
            curVy *= friction;
            if (Math.abs(curVy) > 0.5) keepGoing = true;
          } else {
            scrollPage(0, -curVy);
            curVy *= friction;
            if (Math.abs(curVy) > 0.5) keepGoing = true;
          }

          if (keepGoing) {
            momentumRaf = requestAnimationFrame(momentumStep);
          } else {
            if (hEl) hEl.style.scrollSnapType = savedSnap;
            momentumRaf = null;
          }
        }
        momentumRaf = requestAnimationFrame(momentumStep);
      } else {
        if (hEl) hEl.style.scrollSnapType = savedSnap;
      }

      setTimeout(function() {
        hasDragged = false;
      }, 50);
    }
  }

  window.addEventListener('mouseup', endDrag);

  window.addEventListener('click', function(e) {
    if (hasDragged) {
      e.preventDefault();
      e.stopPropagation();
      hasDragged = false;
    }
  }, true);

  window.addEventListener('blur', function() {
    if (isDown) endDrag();
  });
})();
</script>

${trustedScriptOpen()}
if ('serviceWorker' in navigator) {
  window.addEventListener('load', function() {
    navigator.serviceWorker.register('/sw.js').then(function(reg) {
      reg.update();
    }).catch(function() {});
  });
}
</script>

${trustedScriptOpen()}
(function() {
  var seenInSession = new Set();
  var skippedInSession = new Set();
  var engagedPosts = new Set();
  var telemetryQueue = [];
  var flushTimer = null;
  var observer = null;
  var timerMap = new WeakMap();
  var activeVisibleMap = new Map();
  var activeModalDwell = null;
  var telemetryBatchSeq = 0;
  var telemetrySessionPrefix = (typeof crypto !== 'undefined' && crypto.randomUUID)
    ? crypto.randomUUID().replace(/-/g, '').slice(0, 12)
    : (Date.now().toString(36) + Math.random().toString(36).slice(2, 8)).slice(0, 12);
  var TELEMETRY_FLUSH_DELAY_MS = 45000;
  var TELEMETRY_BATCH_LIMIT = 30;

  function makeTelemetryEventId() {
    telemetryBatchSeq++;
    return telemetrySessionPrefix + '_' + telemetryBatchSeq.toString(36) + '_' + (Date.now() & 0xfffff).toString(36);
  }

  function scheduleTelemetryFlush() {
    if (flushTimer || telemetryQueue.length === 0) return;
    flushTimer = setTimeout(function() {
      flushTimer = null;
      flushTelemetry();
    }, TELEMETRY_FLUSH_DELAY_MS);
  }

  function flushTelemetry() {
    if (flushTimer) {
      clearTimeout(flushTimer);
      flushTimer = null;
    }
    if (telemetryQueue.length === 0) return;
    while (telemetryQueue.length > 0) {
      var batch = telemetryQueue.splice(0, TELEMETRY_BATCH_LIMIT);
      var payload = JSON.stringify({ events: batch });
      try {
        if (navigator.sendBeacon) {
          var blob = new Blob([payload], { type: 'application/json' });
          var sent = navigator.sendBeacon('/api/telemetry', blob);
          if (!sent) {
            fetch('/api/telemetry', {
              method: 'POST',
              keepalive: true,
              headers: { 'Content-Type': 'application/json' },
              body: payload
            }).catch(function() {});
          }
        } else {
          fetch('/api/telemetry', {
            method: 'POST',
            keepalive: true,
            headers: { 'Content-Type': 'application/json' },
            body: payload
          }).catch(function() {});
        }
      } catch (e) {}
    }
  }

  function queueEvent(ev) {
    if (!ev || !ev.type) return;
    var item = Object.assign({}, ev);
    if (!item.event_id) {
      item.event_id = makeTelemetryEventId();
    }
    telemetryQueue.push(item);
    if (telemetryQueue.length >= TELEMETRY_BATCH_LIMIT) {
      flushTelemetry();
    } else {
      scheduleTelemetryFlush();
    }
  }

  function finishPostExposure(el, info) {
    var timer = timerMap.get(el);
    if (timer) {
      clearTimeout(timer);
      timerMap.delete(el);
    }
    if (!info || !info.startTime) return;
    var dwell = Math.min(120000, Math.max(0, Date.now() - info.startTime));
    var pid = info.postId;
    var authorId = info.authorId;

    if (dwell >= 1500) {
      if (!seenInSession.has(pid)) {
        seenInSession.add(pid);
        queueEvent({ type: 'impression', post_id: pid, author_id: authorId });
      }
      queueEvent({ type: 'dwell', post_id: pid, author_id: authorId, dwell_ms: dwell });
    } else if (dwell >= 250 && !engagedPosts.has(pid) && !skippedInSession.has(pid)) {
      skippedInSession.add(pid);
      queueEvent({ type: 'skip', post_id: pid, author_id: authorId });
    }
  }

  window.trackTelemetryEvent = queueEvent;

  window.markPostEngaged = function(postId) {
    var pid = parseInt(postId, 10);
    if (pid > 0) engagedPosts.add(pid);
  };

  window.flushActivePostDwell = function() {
    activeVisibleMap.forEach(function(info, el) {
      finishPostExposure(el, info);
    });
    activeVisibleMap.clear();
  };

  window.startModalDwell = function(postId, authorId) {
    window.endModalDwell();
    var pid = parseInt(postId, 10);
    if (!pid) return;
    activeModalDwell = {
      postId: pid,
      authorId: parseInt(authorId, 10) || undefined,
      startTime: Date.now()
    };
  };

  window.endModalDwell = function() {
    if (!activeModalDwell) return;
    var info = activeModalDwell;
    activeModalDwell = null;
    var dwell = Math.min(120000, Math.max(0, Date.now() - info.startTime));
    if (dwell >= 1500) {
      if (!seenInSession.has(info.postId)) {
        seenInSession.add(info.postId);
        queueEvent({ type: 'impression', post_id: info.postId, author_id: info.authorId });
      }
      queueEvent({ type: 'dwell', post_id: info.postId, author_id: info.authorId, dwell_ms: dwell });
    }
  };

  window.initTelemetryObserver = function() {
    window.flushActivePostDwell();
    if (observer) {
      observer.disconnect();
    }
    if (!('IntersectionObserver' in window)) return;

    observer = new IntersectionObserver(function(entries) {
      var picsModal = document.getElementById('picsModal');
      var picsVisible = Boolean(picsModal && picsModal.classList.contains('visible'));

      entries.forEach(function(entry) {
        var el = entry.target;
        var isPicsSlide = el.classList && el.classList.contains('pics-slide');
        if (isPicsSlide && !picsVisible) {
          if (activeVisibleMap.has(el)) {
            finishPostExposure(el, activeVisibleMap.get(el));
            activeVisibleMap.delete(el);
          }
          return;
        }

        var pid = parseInt(el.dataset.postId, 10);
        if (!pid) return;
        var authorId = parseInt(el.dataset.authorId, 10) || undefined;

        if (entry.isIntersecting) {
          if (!activeVisibleMap.has(el)) {
            activeVisibleMap.set(el, { postId: pid, authorId: authorId, startTime: Date.now() });
            var t = setTimeout(function() {
              if (!seenInSession.has(pid) && activeVisibleMap.has(el)) {
                seenInSession.add(pid);
                queueEvent({ type: 'impression', post_id: pid, author_id: authorId });
              }
            }, 1500);
            timerMap.set(el, t);
          }
        } else {
          if (activeVisibleMap.has(el)) {
            finishPostExposure(el, activeVisibleMap.get(el));
            activeVisibleMap.delete(el);
          }
        }
      });
    }, { threshold: 0.65 });

    document.querySelectorAll('.feed-card[data-post-id], .pics-slide[data-post-id]').forEach(function(el) {
      observer.observe(el);
    });
  };

  document.addEventListener('visibilitychange', function() {
    if (document.visibilityState === 'hidden') {
      window.endModalDwell();
      window.flushActivePostDwell();
      flushTelemetry();
    }
  });
  window.addEventListener('pagehide', function() {
    window.endModalDwell();
    window.flushActivePostDwell();
    flushTelemetry();
  });

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', window.initTelemetryObserver);
  } else {
    window.initTelemetryObserver();
  }
})();
</script>

${trustedScriptOpen('type="text/plain" id="appPageScript" data-initial-page-script="true" data-page-script="true"')}(function(){var s=document.getElementById('appMainStyles');if(!s||s.getAttribute('data-app-v')!=='${APP_STYLE_VERSION}'){var k='pg_css_reload_${APP_STYLE_VERSION}';try{if(sessionStorage.getItem(k)!=='1'){sessionStorage.setItem(k,'1');window.location.reload();return;}}catch(e){window.location.reload();return;}}})();
${script || ''}</script>

${iosEmojiScript ? `${trustedScriptOpen()}${iosEmojiScript}</script>

` : ''}${trustedScriptOpen()}
(function() {
  var pgScriptNonce = (document.currentScript && document.currentScript.nonce) ? document.currentScript.nonce : '';
  var origDocAdd = document.addEventListener.bind(document);
  var origWinAdd = window.addEventListener.bind(window);
  var origFetch = window.fetch.bind(window);
  var pageAbort = null;
  var navAbort = null;
  var navSeq = 0;
  var pageCleanups = [];
  var overlayStack = [];
  var ignorePopCount = 0;
  var lastSpaPath = window.location.pathname;
  var lastSpaSearch = window.location.search;
  var spaCache = new Map();
  var inflightPrefetch = new Map();
  var prefetchCooldown = new Map();
  var navSnapshots = new Map();
  var MAX_NAV_SNAPSHOTS = 16;
  var navKeySeq = 0;
  var MAX_CACHE_ENTRIES = 16;
  var CACHE_TTL_MS = 600000;
  var STALE_REVALIDATE_MS = 12000;
  var bgRevalidateCooldown = new Map();

  var origPushState = history.pushState.bind(history);
  var origReplaceState = history.replaceState.bind(history);
  var navState0 = (history.state && typeof history.state === 'object') ? history.state : {};
  var navIdx = Number.isInteger(navState0.pgNavIdx) ? navState0.pgNavIdx : 0;
  var navUrls = {};
  var ownProfilePath = '';

  function currentNavUrl() {
    return window.location.pathname + window.location.search;
  }

  function stampNavState(state, idx) {
    return Object.assign({}, (state && typeof state === 'object') ? state : {}, { pgNavIdx: idx });
  }

  history.pushState = function(state, title, url) {
    origPushState(stampNavState(state, navIdx + 1), title, url);
    navIdx++;
    navUrls[navIdx] = currentNavUrl();
    delete navUrls[navIdx + 1];
  };

  history.replaceState = function(state, title, url) {
    origReplaceState(stampNavState(state, navIdx), title, url);
    navUrls[navIdx] = currentNavUrl();
  };

  try {
    history.replaceState(history.state, '', currentNavUrl() + window.location.hash);
  } catch (e) {}

  function trackPopEntry() {
    var st = (history.state && typeof history.state === 'object') ? history.state : {};
    navIdx = Number.isInteger(st.pgNavIdx) ? st.pgNavIdx : Math.max(0, navIdx - 1);
    navUrls[navIdx] = currentNavUrl();
  }

  function normalizeNavUrl(href) {
    try {
      var u = new URL(href, window.location.href);
      if (u.origin !== window.location.origin) return '';
      var path = u.pathname;
      if (path === '/profile' && ownProfilePath) path = ownProfilePath;
      return path.toLowerCase() + u.search;
    } catch (e) {
      return '';
    }
  }

  window.__pgIsPrevEntry = function(href) {
    var prev = navUrls[navIdx - 1];
    return Boolean(prev && normalizeNavUrl(prev) === normalizeNavUrl(href));
  };

  window.pgNavBack = function(href) {
    if (window.__pgIsPrevEntry(href)) {
      history.back();
      return;
    }
    return spaNavigate(href, true, false, null);
  };

  if ('scrollRestoration' in history) {
    try { history.scrollRestoration = 'manual'; } catch (e) {}
  }

  function makeNavKey() {
    navKeySeq++;
    return 'pgn_' + Date.now() + '_' + navKeySeq;
  }

  function currentHistoryStateObj() {
    var st = history.state;
    return (st && typeof st === 'object') ? Object.assign({}, st) : {};
  }

  function ensureCurrentNavKey() {
    var st = currentHistoryStateObj();
    if (st.pgNavKey && typeof st.pgNavKey === 'string') {
      return st.pgNavKey;
    }
    var key = makeNavKey();
    st.spa = true;
    st.pgNavKey = key;
    try {
      history.replaceState(st, '', window.location.pathname + window.location.search + window.location.hash);
    } catch (e) {}
    return key;
  }

  function putNavSnapshot(key, snap) {
    if (!key || !snap) return;
    if (navSnapshots.has(key)) navSnapshots.delete(key);
    navSnapshots.set(key, snap);
    while (navSnapshots.size > MAX_NAV_SNAPSHOTS) {
      var oldestKey = navSnapshots.keys().next().value;
      if (oldestKey === undefined) break;
      navSnapshots.delete(oldestKey);
    }
  }

  function captureCurrentNavSnapshot() {
    var curKey = ensureCurrentNavKey();
    var pageSnap = null;
    if (typeof window.__pgCapturePageState === 'function') {
      try {
        pageSnap = window.__pgCapturePageState();
      } catch (e) {
        pageSnap = null;
      }
    }
    var snap = (pageSnap && typeof pageSnap === 'object') ? pageSnap : {};
    if (typeof snap.scrollY !== 'number') {
      snap.scrollY = window.scrollY || document.documentElement.scrollTop || 0;
    }
    snap.url = window.location.pathname + window.location.search;
    snap.ts = Date.now();
    putNavSnapshot(curKey, snap);
    return curKey;
  }

  ensureCurrentNavKey();

  window.__pgClearSpaCache = function() {
    spaCache.clear();
    inflightPrefetch.clear();
  };

  window.fetch = function(input, init) {
    try {
      var method = init && init.method
        ? String(init.method).toUpperCase()
        : (input && typeof input === 'object' && input.method ? String(input.method).toUpperCase() : 'GET');
      if (method === 'POST' || method === 'PUT' || method === 'PATCH' || method === 'DELETE') {
        var reqUrl = typeof input === 'string' ? input : (input && input.url ? input.url : '');
        if (
          reqUrl.indexOf('/api/telemetry') === -1 &&
          reqUrl.indexOf('/api/messages/read') === -1 &&
          reqUrl.indexOf('/api/messages/listened') === -1
        ) {
          spaCache.clear();
          inflightPrefetch.clear();
        }
      }
    } catch (e) {}
    return origFetch(input, init);
  };

  window.__pgRegisterCleanup = function(fn) {
    if (typeof fn === 'function') pageCleanups.push(fn);
  };

  function runPageCleanups() {
    var fns = pageCleanups;
    pageCleanups = [];
    for (var i = 0; i < fns.length; i++) {
      try { fns[i](); } catch (e) {}
    }
  }

  window.__pgPushOverlay = function(id, closeFn) {
    if (!id || typeof closeFn !== 'function') return;
    for (var i = 0; i < overlayStack.length; i++) {
      if (overlayStack[i].id === id) {
        overlayStack[i].closeFn = closeFn;
        return;
      }
    }
    ensureCurrentNavKey();
    overlayStack.push({ id: id, closeFn: closeFn });
    lastSpaPath = window.location.pathname;
    lastSpaSearch = window.location.search;
    try {
      history.pushState(
        { spa: true, pgOverlay: id, pgDepth: overlayStack.length, pgNavKey: makeNavKey() },
        '',
        window.location.pathname + window.location.search + window.location.hash
      );
    } catch (e) {}
  };

  window.__pgAttachOverlay = function(id, closeFn) {
    if (!id || typeof closeFn !== 'function') return;
    for (var i = 0; i < overlayStack.length; i++) {
      if (overlayStack[i].id === id) {
        overlayStack[i].closeFn = closeFn;
        return;
      }
    }
    overlayStack.push({ id: id, closeFn: closeFn });
    lastSpaPath = window.location.pathname;
    lastSpaSearch = window.location.search;
  };

  window.__pgPopOverlay = function(id) {
    var idx = -1;
    for (var i = overlayStack.length - 1; i >= 0; i--) {
      if (overlayStack[i].id === id) {
        idx = i;
        break;
      }
    }
    if (idx === -1) return;
    overlayStack.splice(idx, 1);
    ignorePopCount++;
    try {
      history.back();
    } catch (e) {
      ignorePopCount = Math.max(0, ignorePopCount - 1);
    }
  };

  window.pgMenuLock = (function() {
    var active = null;
    var suppressClickUntil = 0;

    function isInside(el, target) {
      if (!el || !target) return false;
      try { return el === target || (el.contains && el.contains(target)); } catch (e) { return false; }
    }

    function onBlockScroll(e) {
      if (!active) return;
      if (isInside(active.menuEl, e.target)) return;
      if (e.cancelable) e.preventDefault();
      e.stopPropagation();
    }

    function swallow(e) {
      if (e.cancelable) e.preventDefault();
      e.stopPropagation();
      e.stopImmediatePropagation();
    }

    function onPressOutside(e) {
      if (!active || isInside(active.menuEl, e.target)) return;
      swallow(e);
      if (Date.now() - active.openedAt < active.guardMs) return;
      var cb = active.onClose;
      close(active.menuEl);
      suppressClickUntil = Date.now() + 360;
      if (typeof cb === 'function') {
        try { cb(); } catch (err) {}
      }
    }

    function onReleaseOrClick(e) {
      if (!active) {
        if (Date.now() < suppressClickUntil) swallow(e);
        return;
      }
      if (isInside(active.menuEl, e.target)) return;
      if (e.type === 'click') swallow(e);
      else if (e.cancelable) e.preventDefault();
    }

    function onContextMenu(e) {
      if (active && !isInside(active.menuEl, e.target)) swallow(e);
    }

    function onKeyDown(e) {
      if (!active || e.key !== 'Escape') return;
      e.preventDefault();
      e.stopPropagation();
      var cb = active.onClose;
      close(active.menuEl);
      if (typeof cb === 'function') {
        try { cb(); } catch (err) {}
      }
    }

    var bound = false;
    function ensureBound() {
      if (bound) return;
      bound = true;
      window.addEventListener('wheel', onBlockScroll, { passive: false, capture: true });
      window.addEventListener('touchmove', onBlockScroll, { passive: false, capture: true });
      window.addEventListener('pointerdown', onPressOutside, true);
      window.addEventListener('pointerup', onReleaseOrClick, true);
      window.addEventListener('mouseup', onReleaseOrClick, true);
      window.addEventListener('touchstart', onPressOutside, { passive: false, capture: true });
      window.addEventListener('touchend', onReleaseOrClick, { passive: false, capture: true });
      window.addEventListener('click', onReleaseOrClick, true);
      window.addEventListener('contextmenu', onContextMenu, true);
      window.addEventListener('keydown', onKeyDown, true);
    }

    function open(menuEl, onClose, opts) {
      if (!menuEl) return;
      ensureBound();
      if (active && active.menuEl !== menuEl) {
        var prevCb = active.onClose;
        active = null;
        if (typeof prevCb === 'function') {
          try { prevCb(); } catch (err) {}
        }
      }
      active = {
        menuEl: menuEl,
        onClose: onClose || null,
        openedAt: Date.now(),
        guardMs: (opts && typeof opts.guardMs === 'number') ? opts.guardMs : 120
      };
    }

    function close(menuEl) {
      if (!active) return;
      if (menuEl && active.menuEl !== menuEl) return;
      active = null;
    }

    return {
      open: open,
      close: close,
      isOpen: function() { return Boolean(active); }
    };
  })();

  function closeAllOverlaysImmediate() {
    if (window.pgMenuLock) {
      try { window.pgMenuLock.close(); } catch (e) {}
    }
    if (window.pgPostMusic && window.pgPostMusic.stop) {
      window.pgPostMusic.stop({ immediate: true });
    }
    if (window.__pgStopChooseMusicPreview) {
      try { window.__pgStopChooseMusicPreview(); } catch (e) {}
    }
    if (window.__pgStopExploreMusicAudio) {
      try { window.__pgStopExploreMusicAudio(); } catch (e) {}
    }
    if (window.__pgCleanupExploreTag) {
      try { window.__pgCleanupExploreTag(); } catch (e) {}
    }
    if (window.__pgPostModalCleanup) {
      try { window.__pgPostModalCleanup(); } catch (e) {}
    }
    if (window.closeStoryViewer) {
      try { window.closeStoryViewer(); } catch (e) {}
    }
    var ids = [
      'viewPostModal',
      'storyViewerModal',
      'picsModal',
      'chooseMusicModal',
      'avatarCropModal',
      'avatarZoomOverlay',
      'pgMentionPopup',
      'addPhotoSourceModal',
      'permHelpModal',
      'appCommentsSheet',
      'accountSwitcherSheet',
      'appLikeListSheet',
      'appGifPickerSheet',
      'appShareSheet',
      'dmPhotoLightbox',
      'dmVideoPlayerModal',
      'appPostMenuModal',
      'menuModal',
      'activityConfirmModal',
      'dmDeleteChatModal',
      'deletePostModal',
      'deleteAccountModal'
    ];
    for (var i = 0; i < ids.length; i++) {
      var el = document.getElementById(ids[i]);
      if (!el) continue;
      el.classList.add('pg-no-transition');
      el.classList.remove('visible');
      if (ids[i] === 'appCommentsSheet' || ids[i] === 'accountSwitcherSheet' || ids[i] === 'appLikeListSheet' || ids[i] === 'appGifPickerSheet') {
        el.style.display = 'none';
      }
      if (ids[i] === 'dmVideoPlayerModal') {
        var vIframe = document.getElementById('dmVideoIframe');
        if (vIframe) vIframe.setAttribute('src', 'about:blank');
      }
      void el.offsetWidth;
      el.classList.remove('pg-no-transition');
    }
    document.body.style.overflow = '';
    document.documentElement.style.overflow = '';
    document.documentElement.style.overscrollBehavior = '';
  }

  function makeSignalOpts(opts, signal) {
    if (!signal) return opts;
    if (typeof opts === 'boolean') return { capture: opts, signal: signal };
    if (opts && typeof opts === 'object') return Object.assign({}, opts, { signal: signal });
    return { signal: signal };
  }

  function runScopedPageScript(code) {
    runPageCleanups();
    if (pageAbort) {
      try { pageAbort.abort(); } catch (e) {}
    }
    pageAbort = typeof AbortController !== 'undefined' ? new AbortController() : null;
    var sig = pageAbort ? pageAbort.signal : null;
    if (!code || !code.trim()) return;

    document.addEventListener = function(type, fn, opts) {
      return origDocAdd(type, fn, makeSignalOpts(opts, sig));
    };
    window.addEventListener = function(type, fn, opts) {
      return origWinAdd(type, fn, makeSignalOpts(opts, sig));
    };

    try {
      var s = document.createElement('script');
      if (pgScriptNonce) s.nonce = pgScriptNonce;
      s.setAttribute('data-page-script', 'true');
      s.textContent = code;
      var root = document.getElementById('appPageRoot');
      if (root) root.appendChild(s);
      else document.body.appendChild(s);
    } finally {
      document.addEventListener = origDocAdd;
      window.addEventListener = origWinAdd;
    }
    if (window.pgStories && typeof window.pgStories.hydrateRings === 'function') {
      window.pgStories.hydrateRings(document);
    }
  }

  function isSoftNavigable(url) {
    if (!url || url.origin !== window.location.origin) return false;
    var p = url.pathname;
    if (p.startsWith('/api/') || p.startsWith('/media/')) return false;
    if (p === '/login' || p === '/register' || p === '/offline' || p.startsWith('/auth/')) return false;
    return true;
  }

  function isCacheableUrl(url) {
    if (!isSoftNavigable(url)) return false;
    var p = url.pathname;
    if (p === '/feed' || p === '/explore' || p === '/messages' || p === '/profile' || p === '/settings' || p === '/activity') {
      return !url.search;
    }
    if (p.startsWith('/u/') && !url.search) {
      return true;
    }
    return false;
  }

  function rememberOwnProfile(path, activeHref) {
    if (activeHref === '/profile' && /^\\/u\\/[^\\/]+$/.test(path)) ownProfilePath = path;
  }

  function revalidateCacheEntryInBg(targetUrl, key, entry) {
    if (!entry || Date.now() - entry.ts < STALE_REVALIDATE_MS) return;
    if (inflightPrefetch.has(key) || inflightPrefetch.size >= 2) return;
    var lastBg = bgRevalidateCooldown.get(key) || 0;
    if (Date.now() - lastBg < STALE_REVALIDATE_MS) return;
    bgRevalidateCooldown.set(key, Date.now());
    var p = fetchParsedPage(targetUrl, undefined)
      .catch(function() { return null; })
      .finally(function() {
        inflightPrefetch.delete(key);
      });
    inflightPrefetch.set(key, p);
  }

  function isPrefetchableUrl(url) {
    if (isCacheableUrl(url)) return true;
    if (!isSoftNavigable(url)) return false;
    return url.pathname === '/messages' && !url.search;
  }

  function cacheKeyFor(url) {
    return url.pathname + url.search;
  }

  function setCacheEntry(key, entry) {
    if (!key || !entry) return;
    if (spaCache.has(key)) spaCache.delete(key);
    spaCache.set(key, entry);
    while (spaCache.size > MAX_CACHE_ENTRIES) {
      var oldestKey = spaCache.keys().next().value;
      if (oldestKey === undefined) break;
      spaCache.delete(oldestKey);
    }
  }

  function getFreshCacheEntry(key) {
    var entry = spaCache.get(key);
    if (!entry) return null;
    if (Date.now() - entry.ts > CACHE_TTL_MS) {
      spaCache.delete(key);
      return null;
    }
    var curStyle = document.getElementById('appMainStyles');
    if (!curStyle || curStyle.getAttribute('data-app-v') !== entry.appV) {
      spaCache.delete(key);
      return null;
    }
    return entry;
  }

  function parseSpaHtml(htmlText, finalUrl) {
    var doc = new DOMParser().parseFromString(htmlText, 'text/html');
    var curStyle = document.getElementById('appMainStyles');
    var nextStyle = doc.getElementById('appMainStyles');
    if (!curStyle || !nextStyle || curStyle.getAttribute('data-app-v') !== nextStyle.getAttribute('data-app-v')) {
      return null;
    }
    var nextRoot = doc.getElementById('appPageRoot');
    if (!nextRoot) return null;
    nextRoot.querySelectorAll('script').forEach(function(sc) {
      sc.remove();
    });
    var nextScripts = doc.querySelectorAll('body > script#appPageScript[data-page-script="true"]');
    var nextScriptCode = '';
    nextScripts.forEach(function(sc) {
      if (!nextRoot.contains(sc)) {
        nextScriptCode += (sc.textContent || '') + '\\n';
      }
      sc.remove();
    });
    return {
      html: nextRoot.innerHTML,
      script: nextScriptCode,
      title: doc.title || document.title,
      appV: nextStyle.getAttribute('data-app-v') || '',
      finalUrl: finalUrl.pathname + finalUrl.search + finalUrl.hash,
      finalPathname: finalUrl.pathname,
      finalSearch: finalUrl.search,
      ts: Date.now()
    };
  }

  function updateBottomNavActive(pathname) {
    var nav = document.querySelector('.bottom-nav');
    if (!nav) return;
    var activeHref = '';
    if (pathname === '/feed' || pathname === '/notifications') activeHref = '/feed';
    else if (pathname === '/explore' || pathname === '/exploremusic' || pathname === '/exploretag' || pathname === '/hashtag') activeHref = '/explore';
    else if (pathname === '/publishpost') activeHref = '/publishpost';
    else if (pathname === '/messages' || pathname.startsWith('/messages/') || pathname === '/requests' || pathname.startsWith('/requests/')) activeHref = '/messages';
    else if (pathname === '/profile' || pathname.startsWith('/u/') || pathname === '/settings' || pathname === '/activity' || pathname === '/accountlist' || pathname === '/editprofile') activeHref = '/profile';
    if (!activeHref) return;
    nav.querySelectorAll('.bottom-nav-item').forEach(function(item) {
      var href = item.getAttribute('href') || '';
      item.classList.toggle('active', href === activeHref);
    });
  }

  async function fetchParsedPage(targetUrl, signal) {
    var res = await origFetch(targetUrl.href, {
      credentials: 'same-origin',
      cache: 'no-store',
      headers: { 'X-Requested-With': 'photogram-spa' },
      signal: signal
    });
    var finalUrl = new URL(res.url || targetUrl.href, window.location.href);
    var contentType = res.headers.get('Content-Type') || '';
    if (!res.ok || contentType.indexOf('text/html') === -1 || !isSoftNavigable(finalUrl)) {
      if (finalUrl.pathname === '/login' || res.status === 401) {
        spaCache.clear();
        inflightPrefetch.clear();
      }
      return { redirect: finalUrl.href };
    }
    var htmlText = await res.text();
    var parsed = parseSpaHtml(htmlText, finalUrl);
    if (!parsed) {
      return { redirect: finalUrl.href };
    }
    if (isCacheableUrl(finalUrl)) {
      var finalKey = cacheKeyFor(finalUrl);
      setCacheEntry(finalKey, parsed);
      var reqKey = cacheKeyFor(targetUrl);
      if (reqKey !== finalKey && isCacheableUrl(targetUrl)) {
        setCacheEntry(reqKey, parsed);
      }
    }
    return { parsed: parsed };
  }

  function prefetchUrl(href) {
    var url;
    try { url = new URL(href, window.location.href); } catch (e) { return; }
    if (!isPrefetchableUrl(url)) return;
    var key = cacheKeyFor(url);
    if (key === window.location.pathname + window.location.search) return;
    if (getFreshCacheEntry(key)) return;
    if (inflightPrefetch.has(key) || inflightPrefetch.size >= 2) return;
    var lastTry = prefetchCooldown.get(key) || 0;
    if (Date.now() - lastTry < 800) return;
    prefetchCooldown.set(key, Date.now());

    var p = fetchParsedPage(url, undefined)
      .catch(function() { return null; })
      .finally(function() {
        inflightPrefetch.delete(key);
      });
    inflightPrefetch.set(key, p);
  }

  function commitParsedPage(parsed, pushHistory, prevSpaUrl, restoreSnap) {
    var root = document.getElementById('appPageRoot');
    if (!root) return false;
    closeAllOverlaysImmediate();
    document.title = parsed.title || document.title;
    var parsedActive = /<a[^>]*class="[^"]*bottom-nav-item[^"]*\\bactive\\b[^"]*"[^>]*>/.exec(parsed.html || '');
    var parsedActiveHref = parsedActive ? (/href="([^"]*)"/.exec(parsedActive[0]) || [])[1] : '';
    var nextPath = parsed.finalPathname || window.location.pathname;
    rememberOwnProfile(nextPath, parsedActiveHref);
    if (pushHistory) {
      history.pushState({ spa: true, pgNavKey: makeNavKey() }, '', parsed.finalUrl);
      window.__pgPrevSpaUrl = prevSpaUrl || '';
    } else {
      window.__pgPrevSpaUrl = '';
    }
    lastSpaPath = parsed.finalPathname || window.location.pathname;
    lastSpaSearch = typeof parsed.finalSearch === 'string' ? parsed.finalSearch : window.location.search;
    document.documentElement.setAttribute('data-nav-kind', 'tab');
    var liveNav = root.querySelector('.bottom-nav');
    if (liveNav) {
      var tmpRoot = document.createElement('div');
      tmpRoot.innerHTML = parsed.html;
      var nextNav = tmpRoot.querySelector('.bottom-nav');
      if (nextNav && nextNav.parentNode) {
        var nextActiveItem = nextNav.querySelector('.bottom-nav-item.active');
        var nextActiveHref = nextActiveItem ? (nextActiveItem.getAttribute('href') || '') : '';
        nextNav.parentNode.replaceChild(liveNav, nextNav);
        var fragMount = document.createDocumentFragment();
        while (tmpRoot.firstChild) fragMount.appendChild(tmpRoot.firstChild);
        root.textContent = '';
        root.appendChild(fragMount);
        if (nextActiveHref) {
          liveNav.querySelectorAll('.bottom-nav-item').forEach(function(item) {
            item.classList.toggle('active', (item.getAttribute('href') || '') === nextActiveHref);
          });
        } else {
          updateBottomNavActive(lastSpaPath);
        }
      } else {
        root.innerHTML = parsed.html;
      }
    } else {
      root.innerHTML = parsed.html;
    }
    root.style.opacity = '1';
    window.__pgCapturePageState = null;
    window.__pgPendingRestore = (!pushHistory && restoreSnap) ? restoreSnap : null;
    window.__pgRestoreHandled = false;
    if (!window.__pgPendingRestore) {
      window.scrollTo(0, 0);
    }
    runScopedPageScript(parsed.script);
    lastSpaPath = window.location.pathname;
    lastSpaSearch = window.location.search;
    if (!pushHistory && restoreSnap && !window.__pgRestoreHandled) {
      var targetScrollY = typeof restoreSnap.scrollY === 'number' ? restoreSnap.scrollY : 0;
      window.scrollTo(0, targetScrollY);
      requestAnimationFrame(function() {
        window.scrollTo(0, targetScrollY);
      });
    } else if (pushHistory && !window.__pgRestoreHandled) {
      window.scrollTo(0, 0);
    }
    window.__pgPendingRestore = null;
    window.__pgRestoreHandled = false;

    if (window.syncThemeButtons) window.syncThemeButtons();
    if (window.syncLangButtons) window.syncLangButtons();
    if (window.initTelemetryObserver) window.initTelemetryObserver();
    if (window.PhotogramRealtime) window.PhotogramRealtime.ensureConnected();
    if (!window.PhotogramRealtime || !window.PhotogramRealtime.isConnected()) {
      if (window.refreshUnreadMessagesBadge) window.refreshUnreadMessagesBadge();
      if (window.refreshNotificationsBadge) window.refreshNotificationsBadge();
    }
    return true;
  }

  function setNavWaiting(on) {
    var bar = document.getElementById('pgNavWait');
    if (!on) {
      if (bar) bar.remove();
      return;
    }
    if (bar) return;
    bar = document.createElement('div');
    bar.id = 'pgNavWait';
    bar.className = 'pg-nav-wait';
    bar.setAttribute('aria-hidden', 'true');
    document.body.appendChild(bar);
  }

  async function spaNavigate(targetHref, pushHistory, forceFresh, restoreSnap) {
    if (typeof window.__pgStopCameraStream === 'function') {
      try { window.__pgStopCameraStream(); } catch (ce) {}
    }
    var targetUrl;
    try {
      targetUrl = new URL(targetHref, window.location.href);
    } catch (e) {
      return;
    }
    if (targetUrl.protocol !== 'http:' && targetUrl.protocol !== 'https:') {
      return;
    }

    if (!isSoftNavigable(targetUrl)) {
      window.location.href = targetUrl.href;
      return;
    }

    var mySeq = ++navSeq;
    var prevSpaUrl = window.location.pathname + window.location.search;
    if (pushHistory) {
      captureCurrentNavSnapshot();
    }
    overlayStack = [];
    closeAllOverlaysImmediate();

    if (navAbort) {
      try { navAbort.abort(); } catch (e) {}
    }
    navAbort = typeof AbortController !== 'undefined' ? new AbortController() : null;

    if (window.endModalDwell) window.endModalDwell();
    if (window.flushActivePostDwell) window.flushActivePostDwell();
    if (window.__dmPollTimer) {
      clearInterval(window.__dmPollTimer);
      window.__dmPollTimer = null;
    }
    if (window.__dmConvPollTimer) {
      clearInterval(window.__dmConvPollTimer);
      window.__dmConvPollTimer = null;
    }
    if (window.__dmViewportCleanup) {
      try { window.__dmViewportCleanup(); } catch (e) {}
      window.__dmViewportCleanup = null;
    }
    document.documentElement.classList.remove('dm-lock-scroll');
    document.body.classList.remove('dm-lock-scroll');

    updateBottomNavActive(targetUrl.pathname);

    setNavWaiting(false);
    var reqKey = cacheKeyFor(targetUrl);
    if (!forceFresh && isCacheableUrl(targetUrl)) {
      var cached = getFreshCacheEntry(reqKey);
      if (cached) {
        if (mySeq !== navSeq) return;
        revalidateCacheEntryInBg(targetUrl, reqKey, cached);
        commitParsedPage(cached, pushHistory, prevSpaUrl, restoreSnap || null);
        return;
      }
    }

    var waited = false;
    var waitTimer = setTimeout(function() {
      if (mySeq !== navSeq) return;
      waited = true;
      setNavWaiting(true);
    }, 180);
    try {
      var result = null;
      var inflight = !forceFresh ? inflightPrefetch.get(reqKey) : null;
      if (inflight) {
        result = await inflight;
        if (mySeq !== navSeq) return;
      }
      if (!result) {
        result = await fetchParsedPage(targetUrl, navAbort ? navAbort.signal : undefined);
      }
      if (mySeq !== navSeq) return;
      if (!result || result.redirect) {
        window.location.href = (result && result.redirect) || targetUrl.href;
        return;
      }
      if (!commitParsedPage(result.parsed, pushHistory, prevSpaUrl, restoreSnap || null)) {
        window.location.href = targetUrl.href;
      } else if (waited) {
        window.pgSoftIn(document.querySelector('#appPageRoot main'), 220);
      }
    } catch (err) {
      if (mySeq !== navSeq) return;
      if (err && err.name === 'AbortError') return;
      window.location.href = targetUrl.href;
    } finally {
      clearTimeout(waitTimer);
      if (mySeq === navSeq) setNavWaiting(false);
    }
  }

  window.spaNavigate = function(url) {
    return spaNavigate(url, true, false, null);
  };

  async function fetchCurrentLangDoc() {
    var res = await origFetch(window.location.href, {
      credentials: 'same-origin',
      cache: 'no-store',
      headers: { 'X-Requested-With': 'photogram-spa' }
    });
    var contentType = res.headers.get('Content-Type') || '';
    if (!res.ok || contentType.indexOf('text/html') === -1) return null;
    var htmlText = await res.text();
    var doc = new DOMParser().parseFromString(htmlText, 'text/html');
    var curStyle = document.getElementById('appMainStyles');
    var nextStyle = doc.getElementById('appMainStyles');
    if (!curStyle || !nextStyle || curStyle.getAttribute('data-app-v') !== nextStyle.getAttribute('data-app-v')) {
      return null;
    }
    var nextRoot = doc.getElementById('appPageRoot');
    if (!nextRoot) return null;
    nextRoot.querySelectorAll('script').forEach(function(sc) {
      sc.remove();
    });
    var nextScripts = doc.querySelectorAll('body > script#appPageScript[data-page-script="true"]');
    var nextScriptCode = '';
    nextScripts.forEach(function(sc) {
      if (!nextRoot.contains(sc)) {
        nextScriptCode += (sc.textContent || '') + '\\n';
      }
      sc.remove();
    });
    return { doc: doc, nextRoot: nextRoot, nextScriptCode: nextScriptCode };
  }

  window.softReloadPageLanguage = async function(langCode) {
    var root = document.getElementById('appPageRoot');
    if (!root) return false;
    var prevScrollY = window.scrollY || 0;
    try {
      var parsed = await fetchCurrentLangDoc();
      if (!parsed) return false;
      var doc = parsed.doc;
      if (window.__pgClearSpaCache) window.__pgClearSpaCache();
      var activeNonceEl = document.querySelector('script[nonce]');
      var activeNonce = activeNonceEl ? (activeNonceEl.nonce || activeNonceEl.getAttribute('nonce') || '') : '';
      document.documentElement.setAttribute('lang', langCode);
      document.title = doc.title || document.title;
      root.innerHTML = parsed.nextRoot.innerHTML;

      ['appAlertCancelBtn', 'appAlertOkBtn', 'avatarCropTitle', 'avatarCropCancelBtn', 'avatarCropSaveBtn', 'appDeviceApproveTitle', 'laterAppDeviceApproveBtn'].forEach(function(id) {
        var curEl = document.getElementById(id);
        var nextEl = doc.getElementById(id);
        if (curEl && nextEl) curEl.textContent = nextEl.textContent;
      });
      var curPmTitle = document.querySelector('#appPostMenuModal .modal-title');
      var nextPmTitle = doc.querySelector('#appPostMenuModal .modal-title');
      if (curPmTitle && nextPmTitle) curPmTitle.textContent = nextPmTitle.textContent;
      var curEditSpan = document.querySelector('#appPostEditBtn span');
      var nextEditSpan = doc.querySelector('#appPostEditBtn span');
      if (curEditSpan && nextEditSpan) curEditSpan.textContent = nextEditSpan.textContent;
      var curDlSpan = document.querySelector('#appPostDownloadBtn span');
      var nextDlSpan = doc.querySelector('#appPostDownloadBtn span');
      if (curDlSpan && nextDlSpan) curDlSpan.textContent = nextDlSpan.textContent;
      var curDelSpan = document.querySelector('#appPostDeleteBtn span');
      var nextDelSpan = doc.querySelector('#appPostDeleteBtn span');
      if (curDelSpan && nextDelSpan) curDelSpan.textContent = nextDelSpan.textContent;

      runScopedPageScript(parsed.nextScriptCode);
      window.scrollTo(0, prevScrollY);
      if (window.syncThemeButtons) window.syncThemeButtons();
      if (window.syncLangButtons) window.syncLangButtons(langCode);
      return true;
    } catch (e) {
      return false;
    }
  };

  window.softReloadAuthLanguage = async function(langCode) {
    var root = document.getElementById('appPageRoot');
    if (!root) return false;
    var savedFields = {};
    root.querySelectorAll('input[id], textarea[id]').forEach(function(el) {
      if (el.type === 'checkbox' || el.type === 'radio') {
        savedFields[el.id] = { kind: 'check', checked: el.checked };
      } else {
        var isRevealedPw = el.classList.contains('pw-masked')
          ? el.classList.contains('pw-revealed')
          : el.type === 'text';
        savedFields[el.id] = { kind: 'text', value: el.value, revealed: isRevealedPw };
      }
    });
    var oldTermsModal = document.getElementById('termsModal');
    var wasTermsOpen = Boolean(oldTermsModal && oldTermsModal.classList.contains('visible'));

    try {
      var parsed = await fetchCurrentLangDoc();
      if (!parsed) {
        savedFields = null;
        return false;
      }
      var doc = parsed.doc;
      var activeNonceEl = document.querySelector('script[nonce]');
      var activeNonce = activeNonceEl ? (activeNonceEl.nonce || activeNonceEl.getAttribute('nonce') || '') : '';
      document.documentElement.setAttribute('lang', langCode);
      document.title = doc.title || document.title;
      root.innerHTML = parsed.nextRoot.innerHTML;

      Object.keys(savedFields).forEach(function(id) {
        var el = document.getElementById(id);
        if (!el) return;
        var st = savedFields[id];
        if (st.kind === 'check') {
          el.checked = st.checked;
        } else {
          el.value = st.value;
        }
      });

      runScopedPageScript(parsed.nextScriptCode);
      if (window.syncLangButtons) window.syncLangButtons(langCode);

      Object.keys(savedFields).forEach(function(id) {
        var el = document.getElementById(id);
        if (!el) return;
        var st = savedFields[id];
        if (st.kind === 'check') {
          el.dispatchEvent(new Event('change'));
        } else {
          if (id === 'password' && st.revealed) {
            var toggleBtn = document.getElementById('togglePasswordBtn');
            if (toggleBtn) {
              toggleBtn.click();
              el.blur();
            }
          }
          el.dispatchEvent(new Event('input'));
        }
      });

      if (wasTermsOpen) {
        var newTermsModal = document.getElementById('termsModal');
        if (newTermsModal) newTermsModal.classList.add('visible');
      }

      savedFields = null;
      return true;
    } catch (e) {
      savedFields = null;
      return false;
    }
  };

  function onPrefetchIntent(e) {
    var link = e.target && e.target.closest ? e.target.closest('a[href]') : null;
    if (!link || link.hasAttribute('download')) return;
    var href = link.getAttribute('href') || '';
    if (!href || href.charAt(0) === '#') return;
    prefetchUrl(link.href);
  }

  origDocAdd('pointerdown', onPrefetchIntent, { passive: true });
  origDocAdd('touchstart', function(e) {
    var link = e.target && e.target.closest ? e.target.closest('.bottom-nav a[href]') : null;
    if (link) prefetchUrl(link.href);
  }, { passive: true });
  origDocAdd('mouseover', function(e) {
    var link = e.target && e.target.closest ? e.target.closest('.bottom-nav a[href]') : null;
    if (link) prefetchUrl(link.href);
  }, { passive: true });

  origDocAdd('click', function(e) {
    if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    var link = e.target && e.target.closest ? e.target.closest('a[href]') : null;
    if (!link) return;
    if (link.hasAttribute('download')) return;
    var target = link.getAttribute('target');
    if (target && target !== '_self') return;
    var href = link.getAttribute('href') || '';
    if (!href || href.charAt(0) === '#' || href.indexOf('mailto:') === 0 || href.indexOf('tel:') === 0 || href.indexOf('javascript:') === 0) return;

    var url;
    try {
      url = new URL(link.href, window.location.href);
    } catch (err) {
      return;
    }
    if (link.classList.contains('bottom-nav-center')) {
      var isMobileCreate = (window.innerWidth <= 768) || Boolean(window.matchMedia && window.matchMedia('(hover: none) and (pointer: coarse)').matches);
      if (isMobileCreate) {
        url = new URL('/publishmenu', window.location.origin);
      }
    }
    if (!isSoftNavigable(url)) return;

    e.preventDefault();
    var isSameLoc = url.pathname === window.location.pathname && url.search === window.location.search && url.hash === window.location.hash;
    if (isSameLoc) {
      if (link.closest('.bottom-nav')) {
        if (window.scrollY > 40) {
          window.pgGlide(document.scrollingElement || document.documentElement, 'y', 0);
        } else {
          spaNavigate(url.href, false, true, null);
        }
      }
      return;
    }
    if (link.matches('[class*="back-btn"], [class*="back-link"]')) {
      window.pgNavBack(url.href);
      return;
    }
    spaNavigate(url.href, true, false);
  });

  origWinAdd('popstate', function() {
    trackPopEntry();
    if (ignorePopCount > 0) {
      ignorePopCount--;
      return;
    }
    var sameRoute = (window.location.pathname === lastSpaPath && window.location.search === lastSpaSearch);
    if (overlayStack.length > 0 && sameRoute) {
      var top = overlayStack.pop();
      if (top && typeof top.closeFn === 'function') {
        window.__pgClosingByBack = true;
        try { top.closeFn(!window.matchMedia('(hover: hover) and (pointer: fine)').matches); } catch (e) {}
        window.__pgClosingByBack = false;
      }
      return;
    }
    if (window.location.pathname === '/activity' && lastSpaPath === '/activity') {
      lastSpaSearch = window.location.search;
      return;
    }
    if (typeof window.__pgHandleDmPopstate === 'function' && window.__pgHandleDmPopstate()) {
      lastSpaPath = window.location.pathname;
      lastSpaSearch = window.location.search;
      return;
    }
    var popKey = (history.state && typeof history.state === 'object' && typeof history.state.pgNavKey === 'string') ? history.state.pgNavKey : '';
    var popSnap = popKey ? (navSnapshots.get(popKey) || null) : null;
    overlayStack = [];
    closeAllOverlaysImmediate();
    spaNavigate(window.location.href, false, false, popSnap);
  });

  origWinAdd('pageshow', function(e) {
    if (e && e.persisted) {
      spaCache.clear();
      inflightPrefetch.clear();
      overlayStack = [];
      closeAllOverlaysImmediate();
    }
  });

  var initialNavActive = document.querySelector('.bottom-nav-item.active');
  rememberOwnProfile(window.location.pathname, initialNavActive ? (initialNavActive.getAttribute('href') || '') : '');

  var initialScript = document.querySelector('script[data-initial-page-script="true"]');
  if (initialScript) {
    var initialCode = initialScript.textContent || '';
    initialScript.remove();
    try {
      var initRoot = document.getElementById('appPageRoot');
      var initStyle = document.getElementById('appMainStyles');
      var initUrl = new URL(window.location.href);
      if (initRoot && initStyle && isCacheableUrl(initUrl)) {
        setCacheEntry(cacheKeyFor(initUrl), {
          html: initRoot.innerHTML,
          script: initialCode,
          title: document.title,
          appV: initStyle.getAttribute('data-app-v') || '',
          finalUrl: initUrl.pathname + initUrl.search + initUrl.hash,
          finalPathname: initUrl.pathname,
          finalSearch: initUrl.search,
          ts: Date.now()
        });
      }
    } catch (e) {}
    runScopedPageScript(initialCode);
    if (document.querySelector('.bottom-nav') && !(navigator.connection && navigator.connection.saveData)) {
      var warmQueue = ['/feed', '/explore', '/messages', '/profile'];
      var warmIdx = 0;
      function stepWarmMainTabs() {
        while (warmIdx < warmQueue.length) {
          var nextTab = warmQueue[warmIdx++];
          if (nextTab === window.location.pathname) continue;
          if (!getFreshCacheEntry(nextTab) && !inflightPrefetch.has(nextTab)) {
            prefetchUrl(nextTab);
            break;
          }
        }
        if (warmIdx < warmQueue.length) {
          setTimeout(stepWarmMainTabs, 380);
        }
      }
      if (typeof window.requestIdleCallback === 'function') {
        window.requestIdleCallback(function() { setTimeout(stepWarmMainTabs, 450); }, { timeout: 1500 });
      } else {
        setTimeout(stepWarmMainTabs, 750);
      }
    }
  }
})();
</script>
</body>
</html>`;
}
