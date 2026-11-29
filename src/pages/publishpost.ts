import { User } from '../types';
import { EditablePostData } from '../posts';
import { layout, esc, safeJsonForScript, postMediaUrl } from './layout';
import { SEND_COMMENT_ICON } from './commentsModal';
import { MUSIC_NOTE_ICON, renderChooseMusicHtml, renderChooseMusicScript } from './choosemusic';
import { Translations } from '../languages/types';
import { ru } from '../languages/ru';

const BACK_ARROW_ICON = `<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="19" y1="12" x2="5" y2="12"></line><polyline points="12 19 5 12 12 5"></polyline></svg>`;
const CHECK_SAVE_ICON = `<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"></polyline></svg>`;
const UPLOAD_ICON = `<svg viewBox="0 0 24 24" width="44" height="44" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="18" height="18" rx="3" ry="3"></rect><circle cx="8.5" cy="8.5" r="1.5"></circle><polyline points="21 15 16 10 5 21"></polyline></svg>`;
const ZOOM_OUT_ICON = `<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="11" cy="11" r="7"/><line x1="21" y1="21" x2="16.65" y2="16.65"/><line x1="8" y1="11" x2="14" y2="11"/></svg>`;
const ZOOM_IN_ICON = `<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="11" cy="11" r="7"/><line x1="21" y1="21" x2="16.65" y2="16.65"/><line x1="11" y1="8" x2="11" y2="14"/><line x1="8" y1="11" x2="14" y2="11"/></svg>`;
const ASPECT_RATIO_ICON = `<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="15 3 21 3 21 9"/><polyline points="9 21 3 21 3 15"/><line x1="21" y1="3" x2="14" y2="10"/><line x1="3" y1="21" x2="10" y2="14"/></svg>`;
const CHEVRON_LEFT_ICON = `<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><polyline points="15 18 9 12 15 6"/></svg>`;
const CHEVRON_RIGHT_ICON = `<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><polyline points="9 18 15 12 9 6"/></svg>`;
const PLUS_ICON = `<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>`;
const CAMERA_ICON = `<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2z"/><circle cx="12" cy="13" r="4"/></svg>`;
const GALLERY_ICON = `<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="18" height="18" rx="3" ry="3"/><circle cx="8.5" cy="8.5" r="1.5"/><polyline points="21 15 16 10 5 21"/></svg>`;

export function publishPostPage(
  currentUser: User,
  t: Translations = ru,
  theme?: string,
  editPost?: EditablePostData
): string {
  const isEditMode = Boolean(editPost && editPost.id > 0);
  const pageTitle = isEditMode ? t.post.editPostTitle : t.post.newPostTitle;
  const actionBtnLabel = isEditMode ? t.post.saveChanges : t.post.publishBtn;
  const actionBusyLabel = isEditMode ? t.post.saving : t.post.publishing;
  const actionIcon = isEditMode ? CHECK_SAVE_ICON : SEND_COMMENT_ICON;
  const initialCaption = isEditMode && editPost ? String(editPost.caption || '') : '';

  const editPayload = isEditMode && editPost
    ? {
        id: editPost.id,
        caption: initialCaption,
        media: editPost.media.map((m) => ({
          key: m.image_key,
          url: postMediaUrl(m.image_key, 'full'),
          width: m.image_width || 0,
          height: m.image_height || 0,
        })),
        music: editPost.music || null,
      }
    : null;

  const clientI18n = safeJsonForScript({
    isEditMode,
    editPost: editPayload,
    publishBtn: actionBtnLabel,
    publishing: actionBusyLabel,
    postUpdated: t.post.postUpdated,
    networkError: t.common.networkError,
    errInvalidImage: t.messages.errInvalidImage,
    carouselMaxError: t.post.carouselMaxError,
    carouselAddPhoto: t.post.carouselAddPhoto,
    carouselRemovePhoto: t.post.carouselRemovePhoto,
    targetProfileUrl: `/u/${encodeURIComponent(currentUser.username)}`,
  });

  const body = `
<div class="app-layout publishpost-layout">
  <header class="publishpost-top-bar">
    <a href="${isEditMode ? `/u/${encodeURIComponent(currentUser.username)}` : '/feed'}" class="publishpost-back-btn" id="publishBackBtn" aria-label="${esc(t.post.back)}">
      ${BACK_ARROW_ICON}
    </a>
    <h1 class="publishpost-title">${esc(pageTitle)}</h1>
    <div class="publishpost-top-actions">
      <button type="button" class="publishpost-music-btn" id="postMusicBtn" aria-label="${esc(t.post.addMusic)}" title="${esc(t.post.addMusic)}">
        ${MUSIC_NOTE_ICON}
      </button>
      <button type="submit" form="publishPostForm" class="publishpost-submit-btn" id="submitPostBtn" aria-label="${esc(actionBtnLabel)}" title="${esc(actionBtnLabel)}" disabled>
        ${actionIcon}
      </button>
    </div>
  </header>

  <main class="publishpost-container">
    <form id="publishPostForm" class="publishpost-form" autocomplete="off">
      <div class="publishpost-media-section">
        <label for="postFileInput" class="publishpost-dropzone" id="postDropzone">
          <span class="publishpost-dropzone-icon">${UPLOAD_ICON}</span>
          <span class="publishpost-dropzone-text">${esc(t.post.selectPhotoDropzone)}</span>
          <span class="publishpost-select-btn">${esc(t.post.selectPhotoBtn)}</span>
        </label>
        <input type="file" id="postFileInput" accept="image/jpeg,image/png,image/webp,image/gif,image/heic,image/heif" multiple style="display:none">
        <input type="file" id="postReplaceInput" accept="image/jpeg,image/png,image/webp,image/gif,image/heic,image/heif" style="display:none">

        <div class="post-crop-wrap publishpost-crop-wrap" id="postCropWrap" style="display:none;">
          <div class="crop-viewport-stage" id="cropViewportStage">
            <div class="crop-viewport-frame">
              <div class="crop-viewport publishpost-crop-viewport" id="cropViewport">
                <img id="cropImage" src="" alt="${esc(t.post.newPostTitle)}" draggable="false">
                <svg class="crop-grid" id="cropGrid" viewBox="0 0 100 100" preserveAspectRatio="none">
                  <line x1="33.333" y1="0" x2="33.333" y2="100" />
                  <line x1="66.667" y1="0" x2="66.667" y2="100" />
                  <line x1="0" y1="33.333" x2="100" y2="33.333" />
                  <line x1="0" y1="66.667" x2="100" y2="66.667" />
                  <rect x="0" y="0" width="100" height="100" />
                </svg>
              </div>
              <div class="publishpost-slide-counter" id="cropSlideCounter" style="display:none;">1 / 1</div>
              <button type="button" class="publishpost-nav-btn publishpost-nav-prev" id="cropPrevBtn" aria-label="${esc(t.post.carouselPrev)}" style="display:none;">${CHEVRON_LEFT_ICON}</button>
              <button type="button" class="publishpost-nav-btn publishpost-nav-next" id="cropNextBtn" aria-label="${esc(t.post.carouselNext)}" style="display:none;">${CHEVRON_RIGHT_ICON}</button>
              <div class="crop-aspect-wrap" id="cropAspectWrap">
                <div class="crop-aspect-menu" id="cropAspectMenu" role="menu" aria-hidden="true">
                  <button type="button" class="crop-aspect-option active" data-aspect="original" role="menuitem">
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
                  <button type="button" class="crop-aspect-option" data-aspect="9:16" role="menuitem">
                    <span class="crop-aspect-icon crop-aspect-icon-9-16"></span>
                    <span>9:16</span>
                  </button>
                  <button type="button" class="crop-aspect-option" data-aspect="16:9" role="menuitem">
                    <span class="crop-aspect-icon crop-aspect-icon-16-9"></span>
                    <span>16:9</span>
                  </button>
                </div>
                <button type="button" class="crop-aspect-toggle" id="cropAspectToggleBtn" aria-label="${esc(t.post.aspectRatioLabel)}" title="${esc(t.post.aspectRatioLabel)}" aria-haspopup="menu" aria-expanded="false">
                  ${ASPECT_RATIO_ICON}
                </button>
              </div>
            </div>
          </div>

          <div class="publishpost-carousel-strip" id="cropCarouselStrip">
            <div class="publishpost-thumbs-row" id="cropThumbsRow"></div>
            <button type="button" class="publishpost-add-tile" id="cropAddMoreBtn" aria-label="${esc(t.post.carouselAddPhoto)}" title="${esc(t.post.carouselAddPhoto)}">
              ${PLUS_ICON}
            </button>
          </div>

          <div class="crop-controls">
            <span class="crop-zoom-icon">${ZOOM_OUT_ICON}</span>
            <input type="range" id="cropZoomSlider" class="crop-zoom-slider" min="1" max="3" step="0.01" value="1" aria-label="Zoom">
            <span class="crop-zoom-icon">${ZOOM_IN_ICON}</span>
            <button type="button" class="publishpost-replace-btn" id="postChangePhotoBtn">${esc(t.post.replacePhoto)}</button>
          </div>
        </div>
      </div>

      <div class="publishpost-body">
        <div class="publishpost-error" id="publishPostError" role="alert"></div>

        <div class="publishpost-music-chip" id="postMusicChip" style="display:none;">
          <button type="button" class="publishpost-music-chip-main" id="postMusicChipMain">
            <span class="publishpost-music-chip-cover" id="postMusicChipCover">${MUSIC_NOTE_ICON}</span>
            <span class="publishpost-music-chip-meta">
              <span class="publishpost-music-chip-title" id="postMusicChipTitle"></span>
              <span class="publishpost-music-chip-artist" id="postMusicChipArtist"></span>
            </span>
          </button>
          <button type="button" class="publishpost-music-chip-remove" id="postMusicRemoveBtn" aria-label="${esc(t.post.removeMusic)}" title="${esc(t.post.removeMusic)}">×</button>
        </div>

        <div class="post-caption-block">
          <div class="post-caption-header">
            <label for="postCaptionInput" class="post-caption-label">${esc(t.post.captionLabel)}</label>
            <span class="post-caption-counter" id="postCaptionCounter">${initialCaption.length} / 1000</span>
          </div>
          <textarea id="postCaptionInput" name="caption" maxlength="1000" rows="4" class="post-caption-textarea" autocomplete="off" data-lpignore="true" data-1p-ignore="true" data-form-type="other" placeholder="${esc(t.post.captionPlaceholder)}">${esc(initialCaption)}</textarea>
        </div>
      </div>
    </form>
  </main>

  <div class="add-source-modal" id="addPhotoSourceModal" role="dialog" aria-modal="true" aria-labelledby="addSourceModalTitle" aria-hidden="true">
    <div class="add-source-card">
      <div class="add-source-header">
        <h2 class="add-source-title" id="addSourceModalTitle">${esc(t.post.addPhotoSourceTitle)}</h2>
      </div>
      <div class="add-source-actions">
        <button type="button" class="add-source-option" id="addSourceCameraBtn">
          <span class="add-source-option-icon">${CAMERA_ICON}</span>
          <span>${esc(t.post.addPhotoFromCamera)}</span>
        </button>
        <button type="button" class="add-source-option" id="addSourceGalleryBtn">
          <span class="add-source-option-icon">${GALLERY_ICON}</span>
          <span>${esc(t.post.addPhotoFromGallery)}</span>
        </button>
      </div>
      <button type="button" class="add-source-cancel" id="addSourceCancelBtn">${esc(t.common.cancel)}</button>
    </div>
  </div>
  ${renderChooseMusicHtml(t)}
</div>`;

  const script = `
${renderChooseMusicScript(t)}
(function() {
  var i18n = ${clientI18n};
  var backBtn = document.getElementById('publishBackBtn');
  var fileInput = document.getElementById('postFileInput');
  var replaceInput = document.getElementById('postReplaceInput');
  var dropzone = document.getElementById('postDropzone');
  var cropWrap = document.getElementById('postCropWrap');
  var cropStage = document.getElementById('cropViewportStage');
  var cropViewport = document.getElementById('cropViewport');
  var cropImg = document.getElementById('cropImage');
  var cropGrid = document.getElementById('cropGrid');
  var cropSlideCounter = document.getElementById('cropSlideCounter');
  var cropPrevBtn = document.getElementById('cropPrevBtn');
  var cropNextBtn = document.getElementById('cropNextBtn');
  var cropAspectWrap = document.getElementById('cropAspectWrap');
  var cropAspectMenu = document.getElementById('cropAspectMenu');
  var cropAspectToggleBtn = document.getElementById('cropAspectToggleBtn');
  var cropThumbsRow = document.getElementById('cropThumbsRow');
  var cropAddMoreBtn = document.getElementById('cropAddMoreBtn');
  var zoomSlider = document.getElementById('cropZoomSlider');
  var changePhotoBtn = document.getElementById('postChangePhotoBtn');
  var captionInput = document.getElementById('postCaptionInput');
  var captionCounter = document.getElementById('postCaptionCounter');
  var submitBtn = document.getElementById('submitPostBtn');
  var errorEl = document.getElementById('publishPostError');
  var form = document.getElementById('publishPostForm');
  var addSourceModal = document.getElementById('addPhotoSourceModal');
  var addSourceCameraBtn = document.getElementById('addSourceCameraBtn');
  var addSourceGalleryBtn = document.getElementById('addSourceGalleryBtn');
  var addSourceCancelBtn = document.getElementById('addSourceCancelBtn');

  var MAX_SLIDES = 10;
  var MIN_IG_ASPECT = 9 / 16;
  var MAX_IG_ASPECT = 1.91;
  var isEditMode = Boolean(i18n.isEditMode && i18n.editPost && i18n.editPost.id);
  var initialCoverKey = isEditMode && i18n.editPost.media && i18n.editPost.media[0] ? String(i18n.editPost.media[0].key || '') : '';
  var postMusicBtn = document.getElementById('postMusicBtn');
  var postMusicChip = document.getElementById('postMusicChip');
  var postMusicChipMain = document.getElementById('postMusicChipMain');
  var postMusicChipCover = document.getElementById('postMusicChipCover');
  var postMusicChipTitle = document.getElementById('postMusicChipTitle');
  var postMusicChipArtist = document.getElementById('postMusicChipArtist');
  var postMusicRemoveBtn = document.getElementById('postMusicRemoveBtn');
  var selectedMusic = (isEditMode && i18n.editPost && i18n.editPost.music && i18n.editPost.music.id) ? i18n.editPost.music : null;

  function formatMusicRangeLabel(m) {
    if (!m || typeof m.start !== 'number' || typeof m.end !== 'number' || !Number.isFinite(m.start) || !Number.isFinite(m.end)) {
      return '';
    }
    var fmt = function(sec) {
      var s = Math.max(0, Math.round(sec));
      var mm = Math.floor(s / 60);
      var rr = s % 60;
      return mm + ':' + (rr < 10 ? '0' : '') + rr;
    };
    return ' (' + fmt(m.start) + '–' + fmt(m.end) + ')';
  }

  function renderSelectedMusicUi() {
    if (postMusicBtn) {
      postMusicBtn.classList.toggle('is-active', Boolean(selectedMusic && selectedMusic.id));
    }
    if (!postMusicChip) return;
    if (!selectedMusic || !selectedMusic.id) {
      postMusicChip.style.display = 'none';
      return;
    }
    postMusicChip.style.display = 'flex';
    if (postMusicChipTitle) postMusicChipTitle.textContent = String(selectedMusic.title || '');
    if (postMusicChipArtist) {
      postMusicChipArtist.textContent = String(selectedMusic.artist || '') + formatMusicRangeLabel(selectedMusic);
    }
    if (postMusicChipCover) {
      while (postMusicChipCover.firstChild) postMusicChipCover.removeChild(postMusicChipCover.firstChild);
      if (selectedMusic.cover_hash && /^[a-f0-9]{32}$/.test(String(selectedMusic.cover_hash))) {
        var cImg = document.createElement('img');
        cImg.src = '/api/deezer/cover/' + encodeURIComponent(String(selectedMusic.cover_hash));
        cImg.alt = '';
        postMusicChipCover.appendChild(cImg);
      } else {
        postMusicChipCover.innerHTML = ${safeJsonForScript(MUSIC_NOTE_ICON)};
      }
    }
  }

  function openMusicPicker(openTrimmerDirect) {
    if (window.openChooseMusicModal) {
      window.openChooseMusicModal({
        selectedId: selectedMusic && selectedMusic.id ? selectedMusic.id : '',
        selectedTrack: selectedMusic && selectedMusic.id ? selectedMusic : null,
        openTrimmer: Boolean(openTrimmerDirect && selectedMusic && selectedMusic.id),
        onSelect: function(track) {
          selectedMusic = track;
          renderSelectedMusicUi();
        }
      });
    }
  }

  if (postMusicBtn) {
    postMusicBtn.addEventListener('click', function() { openMusicPicker(false); });
  }
  if (postMusicChipMain) {
    postMusicChipMain.addEventListener('click', function() { openMusicPicker(true); });
  }
  if (postMusicRemoveBtn) {
    postMusicRemoveBtn.addEventListener('click', function(e) {
      e.preventDefault();
      e.stopPropagation();
      selectedMusic = null;
      renderSelectedMusicUi();
    });
  }
  renderSelectedMusicUi();

  var slides = [];
  var activeIdx = 0;
  var viewportW = 0;
  var viewportH = 0;
  var aspectMode = 'original';
  var currentAspectRatio = 1.0;
  var isSubmitting = false;

  var isDragging = false;
  var isMidZooming = false;
  var dragStartX = 0;
  var dragStartY = 0;
  var dragInitialX = 0;
  var dragInitialY = 0;
  var midZoomInit = 1.0;
  var midZoomFx = 0;
  var midZoomFy = 0;

  var initialPinchDistance = 0;
  var initialPinchZoom = 1;
  var pinchFocalX = 0;
  var pinchFocalY = 0;

  var gridActiveTimeout = null;
  var errorHideTimer = null;

  if (backBtn) {
    backBtn.addEventListener('click', function(e) {
      if (window.history.length > 1 && (!document.referrer || document.referrer.indexOf(window.location.origin) === 0)) {
        e.preventDefault();
        window.history.back();
      }
    });
  }

  function getActiveSlide() {
    return slides.length > 0 && activeIdx >= 0 && activeIdx < slides.length ? slides[activeIdx] : null;
  }

  function showError(msg, autoHideMs) {
    if (!errorEl) return;
    if (errorHideTimer) {
      clearTimeout(errorHideTimer);
      errorHideTimer = null;
    }
    errorEl.textContent = msg || i18n.networkError;
    errorEl.classList.add('visible');
    if (autoHideMs && autoHideMs > 0) {
      errorHideTimer = setTimeout(function() {
        errorHideTimer = null;
        hideError();
      }, autoHideMs);
    }
  }

  function hideError() {
    if (errorHideTimer) {
      clearTimeout(errorHideTimer);
      errorHideTimer = null;
    }
    if (!errorEl) return;
    errorEl.textContent = '';
    errorEl.classList.remove('visible');
  }

  function setGridActive(active) {
    if (!cropGrid) return;
    if (active) {
      cropGrid.classList.add('active');
      if (gridActiveTimeout) clearTimeout(gridActiveTimeout);
      gridActiveTimeout = setTimeout(function() {
        if (cropGrid) cropGrid.classList.remove('active');
      }, 500);
    } else {
      if (gridActiveTimeout) clearTimeout(gridActiveTimeout);
      cropGrid.classList.remove('active');
    }
  }

  function computeTargetAspect(mode) {
    if (mode === '1:1') return 1.0;
    if (mode === '4:5') return 4 / 5;
    if (mode === '3:4') return 3 / 4;
    if (mode === '9:16') return 9 / 16;
    if (mode === '16:9') return 16 / 9;
    var first = slides[0];
    if (first && first.img && first.img.naturalWidth > 0 && first.img.naturalHeight > 0) {
      var natRatio = first.img.naturalWidth / first.img.naturalHeight;
      return Math.max(MIN_IG_ASPECT, Math.min(MAX_IG_ASPECT, natRatio));
    }
    return 1.0;
  }

  function closeAspectMenu() {
    if (cropAspectMenu) {
      cropAspectMenu.classList.remove('visible');
      cropAspectMenu.setAttribute('aria-hidden', 'true');
    }
    if (cropAspectToggleBtn) {
      cropAspectToggleBtn.setAttribute('aria-expanded', 'false');
    }
  }

  function updateAspectOptionActive() {
    if (!cropAspectMenu) return;
    cropAspectMenu.querySelectorAll('.crop-aspect-option').forEach(function(btn) {
      if (btn.getAttribute('data-aspect') === aspectMode) btn.classList.add('active');
      else btn.classList.remove('active');
    });
  }

  function updateAspectToggleVisibility() {
    if (!cropAspectWrap) return;
    if (activeIdx === 0 && slides.length > 0) {
      cropAspectWrap.style.display = '';
    } else {
      closeAspectMenu();
      cropAspectWrap.style.display = 'none';
    }
  }

  function measureCropViewport(ratio) {
    if (!cropViewport) return { w: 340, h: 340 };
    var stageW = (cropStage && cropStage.clientWidth) || (cropWrap && cropWrap.clientWidth) || 340;
    var maxH = Math.max(220, Math.min(Math.round(window.innerHeight * 0.64), 560));
    var w = stageW;
    var h = w / ratio;
    if (h > maxH) {
      h = maxH;
      w = h * ratio;
    }
    w = Math.max(120, Math.round(w));
    h = Math.max(120, Math.round(h));
    cropViewport.style.width = w + 'px';
    cropViewport.style.height = h + 'px';
    return { w: w, h: h };
  }

  function clampSlideOffsets(slide) {
    if (!slide || !slide.img || !viewportW || !viewportH) return;
    var dispW = slide.img.naturalWidth * slide.baseScale * slide.zoom;
    var dispH = slide.img.naturalHeight * slide.baseScale * slide.zoom;

    var minX = viewportW - dispW;
    var maxX = 0;
    if (slide.currentX < minX) slide.currentX = minX;
    if (slide.currentX > maxX) slide.currentX = maxX;

    var minY = viewportH - dispH;
    var maxY = 0;
    if (slide.currentY < minY) slide.currentY = minY;
    if (slide.currentY > maxY) slide.currentY = maxY;
  }

  function fitSlideToViewport(slide) {
    if (!slide || !slide.img || !viewportW || !viewportH) return;
    var natW = slide.img.naturalWidth;
    var natH = slide.img.naturalHeight;
    slide.baseScale = Math.max(viewportW / natW, viewportH / natH);
    slide.zoom = 1.0;
    var dispW = natW * slide.baseScale;
    var dispH = natH * slide.baseScale;
    slide.currentX = (viewportW - dispW) / 2;
    slide.currentY = (viewportH - dispH) / 2;
    clampSlideOffsets(slide);
  }

  function updateSliderProgress(val) {
    if (!zoomSlider) return;
    var pct = Math.max(0, Math.min(100, ((val - 1) / 2) * 100));
    zoomSlider.style.setProperty('--zoom-progress', pct + '%');
  }

  function applyTransform() {
    var slide = getActiveSlide();
    if (!cropImg || !slide || !slide.img) return;
    var dispW = slide.img.naturalWidth * slide.baseScale * slide.zoom;
    var dispH = slide.img.naturalHeight * slide.baseScale * slide.zoom;
    cropImg.style.width = dispW + 'px';
    cropImg.style.height = dispH + 'px';
    cropImg.style.transform = 'translate3d(' + slide.currentX + 'px, ' + slide.currentY + 'px, 0)';
  }

  function renderCarouselChrome() {
    var total = slides.length;
    if (cropSlideCounter) {
      if (total > 1) {
        cropSlideCounter.textContent = (activeIdx + 1) + ' / ' + total;
        cropSlideCounter.style.display = '';
      } else {
        cropSlideCounter.style.display = 'none';
      }
    }
    if (cropPrevBtn) {
      cropPrevBtn.style.display = total > 1 && activeIdx > 0 ? 'flex' : 'none';
    }
    if (cropNextBtn) {
      cropNextBtn.style.display = total > 1 && activeIdx < total - 1 ? 'flex' : 'none';
    }
    if (cropAddMoreBtn) {
      cropAddMoreBtn.style.display = total < MAX_SLIDES ? 'flex' : 'none';
    }
    updateAspectToggleVisibility();

    if (cropThumbsRow) {
      while (cropThumbsRow.firstChild) cropThumbsRow.removeChild(cropThumbsRow.firstChild);
      slides.forEach(function(s, idx) {
        var tile = document.createElement('div');
        tile.className = 'publishpost-thumb-tile' + (idx === activeIdx ? ' active' : '');
        tile.setAttribute('data-slide-idx', String(idx));

        var imgBtn = document.createElement('button');
        imgBtn.type = 'button';
        imgBtn.className = 'publishpost-thumb-btn';
        imgBtn.setAttribute('aria-label', String(idx + 1));
        var tImg = document.createElement('img');
        tImg.src = s.objectUrl;
        tImg.alt = '';
        tImg.draggable = false;
        imgBtn.appendChild(tImg);
        imgBtn.addEventListener('click', function() {
          selectSlide(idx);
        });
        tile.appendChild(imgBtn);

        if (total > 1) {
          var rmBtn = document.createElement('button');
          rmBtn.type = 'button';
          rmBtn.className = 'publishpost-thumb-remove';
          rmBtn.setAttribute('aria-label', i18n.carouselRemovePhoto);
          rmBtn.textContent = '×';
          rmBtn.addEventListener('click', function(e) {
            e.preventDefault();
            e.stopPropagation();
            removeSlide(idx);
          });
          tile.appendChild(rmBtn);
        }

        cropThumbsRow.appendChild(tile);
      });
    }
  }

  function selectSlide(idx) {
    if (idx < 0 || idx >= slides.length) return;
    activeIdx = idx;
    var slide = slides[activeIdx];
    if (cropImg && slide) {
      cropImg.src = slide.objectUrl;
    }
    if (zoomSlider && slide) {
      zoomSlider.value = String(slide.zoom);
      updateSliderProgress(slide.zoom);
    }
    applyTransform();
    renderCarouselChrome();
  }

  function applyAspectMode(mode, keepGridFlash, markIncompatibleDirty) {
    aspectMode = mode || 'original';
    updateAspectOptionActive();
    if (slides.length === 0) return;
    currentAspectRatio = computeTargetAspect(aspectMode);
    var dims = measureCropViewport(currentAspectRatio);
    viewportW = dims.w;
    viewportH = dims.h;
    for (var i = 0; i < slides.length; i++) {
      var sl = slides[i];
      fitSlideToViewport(sl);
      if (markIncompatibleDirty && sl && sl.existingKey && !sl.dirty && sl.img && sl.img.naturalWidth > 0 && sl.img.naturalHeight > 0) {
        var natRatio = sl.img.naturalWidth / sl.img.naturalHeight;
        if (Math.abs(natRatio - currentAspectRatio) > 0.03) {
          sl.dirty = true;
        }
      }
    }
    selectSlide(activeIdx);
    if (keepGridFlash) setGridActive(true);
  }

  function setZoom(newZoom, focalX, focalY) {
    var slide = getActiveSlide();
    if (!slide || !slide.img || !viewportW || !viewportH) return;
    newZoom = Math.max(1.0, Math.min(3.0, newZoom));
    if (typeof focalX !== 'number') focalX = viewportW / 2;
    if (typeof focalY !== 'number') focalY = viewportH / 2;

    var prevW = slide.img.naturalWidth * slide.baseScale * slide.zoom;
    var prevH = slide.img.naturalHeight * slide.baseScale * slide.zoom;

    var u = (focalX - slide.currentX) / prevW;
    var v = (focalY - slide.currentY) / prevH;

    if (Math.abs(newZoom - slide.zoom) > 0.001) {
      slide.dirty = true;
    }
    slide.zoom = newZoom;
    if (zoomSlider) zoomSlider.value = String(slide.zoom);
    updateSliderProgress(slide.zoom);

    var newW = slide.img.naturalWidth * slide.baseScale * slide.zoom;
    var newH = slide.img.naturalHeight * slide.baseScale * slide.zoom;

    slide.currentX = focalX - u * newW;
    slide.currentY = focalY - v * newH;

    clampSlideOffsets(slide);
    applyTransform();
    setGridActive(true);
  }

  function revokeAllObjectUrls() {
    for (var i = 0; i < slides.length; i++) {
      if (slides[i] && slides[i].objectUrl && slides[i].isBlobUrl) {
        try { URL.revokeObjectURL(slides[i].objectUrl); } catch (e) {}
      }
    }
  }

  function clearUploadState() {
    revokeAllObjectUrls();
    slides = [];
    activeIdx = 0;
    viewportW = 0;
    viewportH = 0;
    aspectMode = 'original';
    currentAspectRatio = 1.0;
    closeAspectMenu();
    updateAspectOptionActive();
    if (fileInput) fileInput.value = '';
    if (replaceInput) replaceInput.value = '';
    if (cropViewport) {
      cropViewport.style.width = '';
      cropViewport.style.height = '';
    }
    if (cropImg) {
      cropImg.src = '';
      cropImg.style.transform = '';
      cropImg.style.width = '';
      cropImg.style.height = '';
    }
    if (cropWrap) cropWrap.style.display = 'none';
    if (dropzone) dropzone.style.display = 'flex';
    if (zoomSlider) {
      zoomSlider.value = '1';
      updateSliderProgress(1);
    }
    if (submitBtn) {
      submitBtn.disabled = true;
      submitBtn.classList.remove('sending');
      submitBtn.setAttribute('aria-label', i18n.publishBtn);
      submitBtn.title = i18n.publishBtn;
    }
    renderCarouselChrome();
  }

  function removeSlide(idx) {
    if (idx < 0 || idx >= slides.length) return;
    hideError();
    var removed = slides.splice(idx, 1)[0];
    if (removed && removed.objectUrl && removed.isBlobUrl) {
      try { URL.revokeObjectURL(removed.objectUrl); } catch (e) {}
    }
    if (slides.length === 0) {
      clearUploadState();
      return;
    }
    if (activeIdx >= slides.length) activeIdx = slides.length - 1;
    if (idx === 0 && aspectMode === 'original') {
      applyAspectMode('original', false, true);
    } else {
      selectSlide(activeIdx);
    }
  }

  function loadImageFile(file) {
    return new Promise(function(resolve, reject) {
      if (!file) return reject(new Error('invalid'));
      var mime = String(file.type || '').toLowerCase();
      if (mime && mime.indexOf('image/') !== 0) return reject(new Error('invalid'));
      var objUrl = '';
      try {
        objUrl = URL.createObjectURL(file);
      } catch (e) {
        return reject(new Error('invalid'));
      }
      var img = new Image();
      img.onload = function() {
        resolve({
          file: file,
          objectUrl: objUrl,
          img: img,
          zoom: 1.0,
          baseScale: 1.0,
          currentX: 0,
          currentY: 0,
          existingKey: null,
          dirty: true,
          isBlobUrl: true
        });
      };
      img.onerror = function() {
        try { URL.revokeObjectURL(objUrl); } catch (re) {}
        reject(new Error('invalid'));
      };
      img.src = objUrl;
    });
  }

  function loadExistingSlide(item) {
    return new Promise(function(resolve, reject) {
      if (!item || !item.key || !item.url) return reject(new Error('invalid'));
      var img = new Image();
      img.onload = function() {
        resolve({
          file: null,
          objectUrl: item.url,
          img: img,
          zoom: 1.0,
          baseScale: 1.0,
          currentX: 0,
          currentY: 0,
          existingKey: String(item.key),
          dirty: false,
          isBlobUrl: false
        });
      };
      img.onerror = function() {
        reject(new Error('invalid'));
      };
      img.src = item.url;
    });
  }

  async function addFiles(fileList) {
    if (!fileList || fileList.length === 0) return;
    hideError();
    var arr = Array.prototype.slice.call(fileList);
    var remaining = MAX_SLIDES - slides.length;
    if (remaining <= 0) {
      showError(i18n.carouselMaxError, 3500);
      return;
    }
    var clipped = false;
    if (arr.length > remaining) {
      arr = arr.slice(0, remaining);
      clipped = true;
    }

    var wasEmpty = slides.length === 0;
    var loaded = [];
    for (var i = 0; i < arr.length; i++) {
      try {
        var s = await loadImageFile(arr[i]);
        loaded.push(s);
      } catch (e) {}
    }
    if (loaded.length === 0) {
      if (wasEmpty) clearUploadState();
      showError(i18n.errInvalidImage);
      return;
    }

    for (var j = 0; j < loaded.length; j++) {
      slides.push(loaded[j]);
    }

    if (dropzone) dropzone.style.display = 'none';
    if (cropWrap) cropWrap.style.display = 'flex';
    if (submitBtn && !isSubmitting) {
      submitBtn.disabled = false;
      submitBtn.classList.remove('sending');
      submitBtn.setAttribute('aria-label', i18n.publishBtn);
      submitBtn.title = i18n.publishBtn;
    }

    if (wasEmpty) {
      activeIdx = 0;
      closeAspectMenu();
      applyAspectMode('original', false);
    } else {
      for (var k = slides.length - loaded.length; k < slides.length; k++) {
        fitSlideToViewport(slides[k]);
      }
      selectSlide(slides.length - loaded.length);
    }

    if (clipped) {
      showError(i18n.carouselMaxError, 3500);
    }
  }

  async function replaceActiveFile(file) {
    if (!file || slides.length === 0) return;
    hideError();
    var nextSlide;
    try {
      nextSlide = await loadImageFile(file);
    } catch (e) {
      showError(i18n.errInvalidImage);
      return;
    }
    var prev = slides[activeIdx];
    slides[activeIdx] = nextSlide;
    if (prev && prev.objectUrl && prev.isBlobUrl) {
      try { URL.revokeObjectURL(prev.objectUrl); } catch (re) {}
    }
    if (activeIdx === 0 && aspectMode === 'original') {
      applyAspectMode('original', false, true);
    } else {
      fitSlideToViewport(nextSlide);
      selectSlide(activeIdx);
    }
  }

  if (changePhotoBtn && replaceInput) {
    changePhotoBtn.addEventListener('click', function() {
      replaceInput.value = '';
      replaceInput.click();
    });
  }

  function isMobileDevice() {
    return (window.innerWidth <= 768) || Boolean(window.matchMedia && window.matchMedia('(hover: none) and (pointer: coarse)').matches);
  }

  function openAddSourceModal() {
    if (!addSourceModal) return;
    if (addSourceCameraBtn) addSourceCameraBtn.disabled = false;
    addSourceModal.classList.add('visible');
    addSourceModal.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden';
  }

  function closeAddSourceModal() {
    if (!addSourceModal) return;
    addSourceModal.classList.remove('visible');
    addSourceModal.setAttribute('aria-hidden', 'true');
    document.body.style.overflow = '';
  }

  if (cropAddMoreBtn && fileInput) {
    cropAddMoreBtn.addEventListener('click', function() {
      if (slides.length >= MAX_SLIDES) {
        showError(i18n.carouselMaxError, 3500);
        return;
      }
      if (!isEditMode && isMobileDevice() && addSourceModal) {
        openAddSourceModal();
        return;
      }
      fileInput.value = '';
      fileInput.click();
    });
  }

  if (addSourceGalleryBtn && fileInput) {
    addSourceGalleryBtn.addEventListener('click', function() {
      closeAddSourceModal();
      fileInput.value = '';
      fileInput.click();
    });
  }

  if (addSourceCameraBtn) {
    addSourceCameraBtn.addEventListener('click', async function() {
      addSourceCameraBtn.disabled = true;
      try {
        await savePublishDraft();
      } catch (e) {}
      closeAddSourceModal();
      var appendUrl = '/publishmenu?append=1&lockedAspect=' + encodeURIComponent(aspectMode);
      if (aspectMode === 'original' && currentAspectRatio > 0) {
        appendUrl += '&lockedRatio=' + encodeURIComponent(currentAspectRatio.toFixed(4));
      }
      if (window.spaNavigate) window.spaNavigate(appendUrl);
      else window.location.href = appendUrl;
    });
  }

  if (addSourceCancelBtn) {
    addSourceCancelBtn.addEventListener('click', function() {
      closeAddSourceModal();
    });
  }

  if (addSourceModal) {
    addSourceModal.addEventListener('click', function(e) {
      if (e.target === addSourceModal) closeAddSourceModal();
    });
  }

  document.addEventListener('keydown', function(e) {
    if (e.key === 'Escape' && addSourceModal && addSourceModal.classList.contains('visible')) {
      closeAddSourceModal();
    }
  });

  if (cropPrevBtn) {
    cropPrevBtn.addEventListener('click', function(e) {
      e.preventDefault();
      e.stopPropagation();
      if (activeIdx > 0) selectSlide(activeIdx - 1);
    });
  }

  if (cropNextBtn) {
    cropNextBtn.addEventListener('click', function(e) {
      e.preventDefault();
      e.stopPropagation();
      if (activeIdx < slides.length - 1) selectSlide(activeIdx + 1);
    });
  }

  if (captionInput) {
    captionInput.addEventListener('input', function() {
      if (captionCounter) {
        captionCounter.textContent = captionInput.value.length + ' / 1000';
      }
    });
    if (window.pgBindMentionAutocomplete) {
      window.pgBindMentionAutocomplete(captionInput, { anchor: captionInput });
    }
  }

  window.addEventListener('pagehide', function() {
    revokeAllObjectUrls();
  });

  if (fileInput) {
    fileInput.addEventListener('change', function(e) {
      if (e.target.files && e.target.files.length > 0) {
        addFiles(e.target.files);
      }
    });
  }

  if (replaceInput) {
    replaceInput.addEventListener('change', function(e) {
      var f = e.target.files && e.target.files[0];
      if (f) replaceActiveFile(f);
    });
  }

  if (dropzone) {
    dropzone.addEventListener('dragover', function(e) {
      e.preventDefault();
      dropzone.classList.add('dragover');
    });
    dropzone.addEventListener('dragleave', function() {
      dropzone.classList.remove('dragover');
    });
    dropzone.addEventListener('drop', function(e) {
      e.preventDefault();
      dropzone.classList.remove('dragover');
      var files = e.dataTransfer && e.dataTransfer.files;
      if (files && files.length > 0) addFiles(files);
    });
  }

  if (zoomSlider) {
    zoomSlider.addEventListener('input', function() {
      setZoom(parseFloat(this.value));
    });
  }

  if (cropAspectWrap) {
    cropAspectWrap.addEventListener('mousedown', function(e) { e.stopPropagation(); });
    cropAspectWrap.addEventListener('touchstart', function(e) { e.stopPropagation(); }, { passive: true });
  }

  function positionAspectMenu() {
    if (!cropAspectMenu || !cropViewport) return;
    var vpH = cropViewport.clientHeight || 0;
    var menuH = cropAspectMenu.scrollHeight || 276;
    var openDown = (vpH - 72) < menuH;
    cropAspectMenu.classList.toggle('open-down', openDown);
  }

  if (cropAspectToggleBtn && cropAspectMenu) {
    cropAspectToggleBtn.addEventListener('click', function(e) {
      e.preventDefault();
      e.stopPropagation();
      var open = !cropAspectMenu.classList.contains('visible');
      if (open) {
        positionAspectMenu();
        cropAspectMenu.classList.add('visible');
        cropAspectMenu.setAttribute('aria-hidden', 'false');
        cropAspectToggleBtn.setAttribute('aria-expanded', 'true');
      } else {
        closeAspectMenu();
      }
    });

    cropAspectMenu.addEventListener('click', function(e) {
      var btn = e.target && e.target.closest ? e.target.closest('.crop-aspect-option[data-aspect]') : null;
      if (!btn) return;
      e.preventDefault();
      e.stopPropagation();
      var mode = btn.getAttribute('data-aspect') || 'original';
      applyAspectMode(mode, true, true);
      closeAspectMenu();
    });

    document.addEventListener('click', function(e) {
      if (!cropAspectMenu.classList.contains('visible')) return;
      if (cropAspectWrap && cropAspectWrap.contains(e.target)) return;
      closeAspectMenu();
    });
  }

  window.addEventListener('resize', function() {
    if (slides.length === 0 || !cropViewport || cropWrap.style.display === 'none') return;
    var prevW = viewportW || 1;
    var prevH = viewportH || 1;
    var dims = measureCropViewport(currentAspectRatio);
    if (dims.w === viewportW && dims.h === viewportH) return;
    var rx = dims.w / prevW;
    var ry = dims.h / prevH;
    viewportW = dims.w;
    viewportH = dims.h;
    for (var i = 0; i < slides.length; i++) {
      var s = slides[i];
      s.baseScale = Math.max(viewportW / s.img.naturalWidth, viewportH / s.img.naturalHeight);
      s.currentX = s.currentX * rx;
      s.currentY = s.currentY * ry;
      clampSlideOffsets(s);
    }
    applyTransform();
  });

  if (cropViewport) {
    cropViewport.addEventListener('wheel', function(e) {
      e.preventDefault();
      var slide = getActiveSlide();
      if (!slide) return;
      var delta = e.deltaY < 0 ? 0.08 : -0.08;
      var rect = cropViewport.getBoundingClientRect();
      setZoom(slide.zoom + delta, e.clientX - rect.left, e.clientY - rect.top);
    }, { passive: false });

    cropViewport.addEventListener('mousedown', function(e) {
      var slide = getActiveSlide();
      if (!slide) return;
      if (e.button === 1) {
        e.preventDefault();
        isMidZooming = true;
        dragStartY = e.clientY;
        midZoomInit = slide.zoom;
        var rect = cropViewport.getBoundingClientRect();
        midZoomFx = e.clientX - rect.left;
        midZoomFy = e.clientY - rect.top;
        setGridActive(true);
        return;
      }
      if (e.button !== 0) return;
      e.preventDefault();
      isDragging = true;
      dragStartX = e.clientX;
      dragStartY = e.clientY;
      dragInitialX = slide.currentX;
      dragInitialY = slide.currentY;
      setGridActive(true);
    });

    cropViewport.addEventListener('auxclick', function(e) {
      if (e.button === 1) e.preventDefault();
    });

    window.addEventListener('mousemove', function(e) {
      if (isMidZooming) {
        e.preventDefault();
        var dy = dragStartY - e.clientY;
        setZoom(midZoomInit + dy * 0.012, midZoomFx, midZoomFy);
        return;
      }
      if (!isDragging) return;
      var slide = getActiveSlide();
      if (!slide) return;
      var prevX = slide.currentX;
      var prevY = slide.currentY;
      slide.currentX = dragInitialX + (e.clientX - dragStartX);
      slide.currentY = dragInitialY + (e.clientY - dragStartY);
      clampSlideOffsets(slide);
      if (Math.abs(slide.currentX - prevX) > 0.5 || Math.abs(slide.currentY - prevY) > 0.5) {
        slide.dirty = true;
      }
      applyTransform();
      setGridActive(true);
    });

    window.addEventListener('mouseup', function() {
      if (isDragging || isMidZooming) {
        isDragging = false;
        isMidZooming = false;
        setGridActive(false);
      }
    });

    cropViewport.addEventListener('touchstart', function(e) {
      var slide = getActiveSlide();
      if (!slide) return;
      if (e.touches.length === 1) {
        isDragging = true;
        dragStartX = e.touches[0].clientX;
        dragStartY = e.touches[0].clientY;
        dragInitialX = slide.currentX;
        dragInitialY = slide.currentY;
        setGridActive(true);
      } else if (e.touches.length === 2) {
        isDragging = false;
        var t1 = e.touches[0];
        var t2 = e.touches[1];
        initialPinchDistance = Math.hypot(t1.clientX - t2.clientX, t1.clientY - t2.clientY);
        initialPinchZoom = slide.zoom;
        var rect = cropViewport.getBoundingClientRect();
        pinchFocalX = (t1.clientX + t2.clientX) / 2 - rect.left;
        pinchFocalY = (t1.clientY + t2.clientY) / 2 - rect.top;
        setGridActive(true);
      }
    }, { passive: false });

    cropViewport.addEventListener('touchmove', function(e) {
      e.preventDefault();
      var slide = getActiveSlide();
      if (!slide) return;
      if (e.touches.length === 2 && initialPinchDistance > 0) {
        var t1 = e.touches[0];
        var t2 = e.touches[1];
        var dist = Math.hypot(t1.clientX - t2.clientX, t1.clientY - t2.clientY);
        var factor = dist / initialPinchDistance;
        setZoom(initialPinchZoom * factor, pinchFocalX, pinchFocalY);
      } else if (e.touches.length === 1 && isDragging) {
        var prevTx = slide.currentX;
        var prevTy = slide.currentY;
        slide.currentX = dragInitialX + (e.touches[0].clientX - dragStartX);
        slide.currentY = dragInitialY + (e.touches[0].clientY - dragStartY);
        clampSlideOffsets(slide);
        if (Math.abs(slide.currentX - prevTx) > 0.5 || Math.abs(slide.currentY - prevTy) > 0.5) {
          slide.dirty = true;
        }
        applyTransform();
        setGridActive(true);
      }
    }, { passive: false });

    function handleTouchEnd(e) {
      var slide = getActiveSlide();
      if (e.touches.length === 1 && slide) {
        isDragging = true;
        dragStartX = e.touches[0].clientX;
        dragStartY = e.touches[0].clientY;
        dragInitialX = slide.currentX;
        dragInitialY = slide.currentY;
      } else if (e.touches.length === 0) {
        isDragging = false;
        initialPinchDistance = 0;
        setGridActive(false);
      }
    }

    cropViewport.addEventListener('touchend', handleTouchEnd);
    cropViewport.addEventListener('touchcancel', handleTouchEnd);
  }

  function computeOutputDims(sw, sh, maxW, maxH) {
    var safeW = Math.max(1, sw);
    var safeH = Math.max(1, sh);
    var scaleDown = Math.min(1, maxW / safeW, maxH / safeH);
    var outW = Math.max(1, Math.round(safeW * scaleDown));
    var outH = Math.max(1, Math.round(safeH * scaleDown));
    return { w: outW, h: outH };
  }

  function renderCroppedBlob(imgEl, sx, sy, sw, sh, outW, outH, mime, quality) {
    return new Promise(function(resolve, reject) {
      var canvas = document.createElement('canvas');
      canvas.width = Math.max(1, outW);
      canvas.height = Math.max(1, outH);
      var ctx = canvas.getContext('2d');
      if (!ctx) return reject(new Error('Canvas error'));
      ctx.imageSmoothingEnabled = true;
      ctx.imageSmoothingQuality = 'high';
      ctx.drawImage(imgEl, sx, sy, sw, sh, 0, 0, canvas.width, canvas.height);

      canvas.toBlob(function(blob) {
        if (!blob) return reject(new Error('Canvas error'));
        resolve(blob);
      }, mime, quality);
    });
  }

  async function getCroppedVariantsForSlide(slide, includeThumb) {
    if (!slide || !slide.img || !viewportW || !viewportH) throw new Error('No image');
    var natW = slide.img.naturalWidth;
    var natH = slide.img.naturalHeight;
    var dispW = natW * slide.baseScale * slide.zoom;
    var scale = natW / dispW;

    var sx = (-slide.currentX) * scale;
    var sy = (-slide.currentY) * scale;
    var sw = viewportW * scale;
    var sh = viewportH * scale;

    if (sx < 0) sx = 0;
    if (sy < 0) sy = 0;
    if (sx + sw > natW) sw = natW - sx;
    if (sy + sh > natH) sh = natH - sy;
    sw = Math.max(1, sw);
    sh = Math.max(1, sh);

    var feedDims = computeOutputDims(sw, sh, 1080, 1920);
    var feedBlob = await renderCroppedBlob(slide.img, sx, sy, sw, sh, feedDims.w, feedDims.h, 'image/webp', 0.82);

    if (feedBlob && feedBlob.type === 'image/webp') {
      var thumbBlob = null;
      if (includeThumb) {
        var thumbDims = computeOutputDims(sw, sh, 480, 480);
        thumbBlob = await renderCroppedBlob(slide.img, sx, sy, sw, sh, thumbDims.w, thumbDims.h, 'image/webp', 0.78);
      }
      var fullDims = computeOutputDims(sw, sh, 1920, 1920);
      var fullBlob = await renderCroppedBlob(slide.img, sx, sy, sw, sh, fullDims.w, fullDims.h, 'image/webp', 0.86);
      return {
        feed: feedBlob,
        feedName: 'post.webp',
        thumb: thumbBlob && thumbBlob.type === 'image/webp' ? thumbBlob : null,
        full: fullBlob && fullBlob.type === 'image/webp' ? fullBlob : null
      };
    }

    var fallbackBlob = await renderCroppedBlob(slide.img, sx, sy, sw, sh, feedDims.w, feedDims.h, 'image/jpeg', 0.88);
    return {
      feed: fallbackBlob,
      feedName: 'post.jpg',
      thumb: null,
      full: null
    };
  }

  if (form) {
    form.addEventListener('submit', async function(e) {
      e.preventDefault();
      if (slides.length === 0 || isSubmitting) return;

      isSubmitting = true;
      if (submitBtn) {
        submitBtn.disabled = true;
        submitBtn.classList.add('sending');
        submitBtn.setAttribute('aria-label', i18n.publishing);
        submitBtn.title = i18n.publishing;
      }
      hideError();

      var fd = new FormData();
      var endpoint = isEditMode ? '/api/posts/update' : '/api/posts/create';
      try {
        if (isEditMode) {
          fd.append('post_id', String(i18n.editPost.id));
          var mediaPlan = [];
          var nextFileIdx = 0;
          for (var ei = 0; ei < slides.length; ei++) {
            var sl = slides[ei];
            if (sl.existingKey && !sl.dirty) {
              mediaPlan.push({ kind: 'existing', key: sl.existingKey });
              if (ei === 0 && initialCoverKey && sl.existingKey !== initialCoverKey && sl.img && sl.img.naturalWidth > 0 && sl.img.naturalHeight > 0) {
                try {
                  var cDims = computeOutputDims(sl.img.naturalWidth, sl.img.naturalHeight, 480, 480);
                  var cThumb = await renderCroppedBlob(sl.img, 0, 0, sl.img.naturalWidth, sl.img.naturalHeight, cDims.w, cDims.h, 'image/webp', 0.78);
                  if (cThumb && cThumb.type === 'image/webp') {
                    fd.append('cover_thumb', cThumb, 'cover_thumb.webp');
                  }
                } catch (ctErr) {}
              }
            } else {
              var ev = await getCroppedVariantsForSlide(sl, ei === 0);
              var fIdx = nextFileIdx++;
              fd.append('image_' + fIdx, ev.feed, 'post_' + fIdx + (ev.feedName === 'post.webp' ? '.webp' : '.jpg'));
              if (ei === 0 && ev.thumb) fd.append('image_thumb_0', ev.thumb, 'post_thumb_0.webp');
              if (ev.full) fd.append('image_full_' + fIdx, ev.full, 'post_full_' + fIdx + '.webp');
              mediaPlan.push({ kind: 'new', file_index: fIdx });
            }
          }
          fd.append('media_plan', JSON.stringify(mediaPlan));
        } else if (slides.length === 1) {
          var v0 = await getCroppedVariantsForSlide(slides[0], true);
          fd.append('image', v0.feed, v0.feedName);
          if (v0.thumb) fd.append('image_thumb', v0.thumb, 'post_thumb.webp');
          if (v0.full) fd.append('image_full', v0.full, 'post_full.webp');
        } else {
          fd.append('media_count', String(slides.length));
          for (var i = 0; i < slides.length; i++) {
            var vi = await getCroppedVariantsForSlide(slides[i], i === 0);
            fd.append('image_' + i, vi.feed, 'post_' + i + (vi.feedName === 'post.webp' ? '.webp' : '.jpg'));
            if (i === 0 && vi.thumb) fd.append('image_thumb_0', vi.thumb, 'post_thumb_0.webp');
            if (vi.full) fd.append('image_full_' + i, vi.full, 'post_full_' + i + '.webp');
          }
        }
      } catch (cropErr) {
        isSubmitting = false;
        if (submitBtn) {
          submitBtn.disabled = false;
          submitBtn.classList.remove('sending');
          submitBtn.setAttribute('aria-label', i18n.publishBtn);
          submitBtn.title = i18n.publishBtn;
        }
        showError(i18n.networkError);
        return;
      }

      fd.append('caption', captionInput ? captionInput.value : '');
      if (selectedMusic && selectedMusic.id) {
        fd.append('music_id', String(selectedMusic.id));
        fd.append('music_title', String(selectedMusic.title || ''));
        fd.append('music_artist', String(selectedMusic.artist || ''));
        fd.append('music_cover', String(selectedMusic.cover_hash || ''));
        if (typeof selectedMusic.start === 'number' && typeof selectedMusic.end === 'number' && Number.isFinite(selectedMusic.start) && Number.isFinite(selectedMusic.end)) {
          fd.append('music_start', String(selectedMusic.start));
          fd.append('music_end', String(selectedMusic.end));
        }
      } else {
        fd.append('music_id', '');
      }

      try {
        var res = await fetch(endpoint, {
          method: 'POST',
          body: fd
        });
        if (res.status === 401) {
          window.location.href = '/login';
          return;
        }
        var data = {};
        try {
          data = await res.json();
        } catch (parseErr) {}

        if (res.ok) {
          if (isEditMode) {
            if (window.__pgClearSpaCache) window.__pgClearSpaCache();
            if (window.showAppToast && i18n.postUpdated) window.showAppToast(i18n.postUpdated);
          } else {
            clearPublishDraft();
          }
          if (window.spaNavigate) window.spaNavigate(i18n.targetProfileUrl);
          else window.location.href = i18n.targetProfileUrl;
        } else {
          showError((data && data.error) ? data.error : i18n.networkError);
          isSubmitting = false;
          if (submitBtn) {
            submitBtn.disabled = false;
            submitBtn.classList.remove('sending');
            submitBtn.setAttribute('aria-label', i18n.publishBtn);
            submitBtn.title = i18n.publishBtn;
          }
        }
      } catch (err) {
        showError(i18n.networkError);
        isSubmitting = false;
        if (submitBtn) {
          submitBtn.disabled = false;
          submitBtn.classList.remove('sending');
          submitBtn.setAttribute('aria-label', i18n.publishBtn);
          submitBtn.title = i18n.publishBtn;
        }
      }
    });
  }

  function openHandoffDb() {
    return new Promise(function(resolve, reject) {
      if (typeof indexedDB === 'undefined') return reject(new Error('no_idb'));
      var req = indexedDB.open('pg_camera_handoff', 1);
      req.onupgradeneeded = function() {
        var db = req.result;
        if (!db.objectStoreNames.contains('pending')) {
          db.createObjectStore('pending');
        }
      };
      req.onsuccess = function() { resolve(req.result); };
      req.onerror = function() { reject(req.error || new Error('idb_err')); };
    });
  }

  function savePublishDraft() {
    return openHandoffDb().then(function(db) {
      return new Promise(function(resolve, reject) {
        var payloadSlides = [];
        for (var i = 0; i < slides.length; i++) {
          var s = slides[i];
          if (!s || !s.file) continue;
          payloadSlides.push({
            blob: s.file,
            type: s.file.type || 'image/jpeg',
            name: s.file.name || ('photo_' + i + '.jpg'),
            zoom: s.zoom,
            currentX: s.currentX,
            currentY: s.currentY,
            viewportW: viewportW,
            viewportH: viewportH
          });
        }
        var tx = db.transaction('pending', 'readwrite');
        var store = tx.objectStore('pending');
        store.put({
          slides: payloadSlides,
          aspectMode: aspectMode,
          activeIdx: activeIdx,
          caption: captionInput ? captionInput.value : '',
          createdAt: Date.now()
        }, 'draft');
        tx.oncomplete = function() {
          try { db.close(); } catch (e) {}
          resolve();
        };
        tx.onerror = function() {
          try { db.close(); } catch (e) {}
          reject(tx.error || new Error('tx_err'));
        };
      });
    });
  }

  function clearPublishDraft() {
    openHandoffDb().then(function(db) {
      try {
        var tx = db.transaction('pending', 'readwrite');
        tx.objectStore('pending').delete('draft');
        tx.oncomplete = function() { try { db.close(); } catch (e) {} };
        tx.onerror = function() { try { db.close(); } catch (e) {} };
      } catch (e) {
        try { db.close(); } catch (ce) {}
      }
    }).catch(function() {});
  }

  function consumeHandoffKeys(keys) {
    return openHandoffDb().then(function(db) {
      return new Promise(function(resolve) {
        if (!db.objectStoreNames.contains('pending')) {
          try { db.close(); } catch (e) {}
          return resolve({});
        }
        var out = {};
        var tx = db.transaction('pending', 'readwrite');
        var store = tx.objectStore('pending');
        keys.forEach(function(k) {
          var g = store.get(k);
          g.onsuccess = function() {
            out[k] = g.result || null;
            try { store.delete(k); } catch (de) {}
          };
        });
        tx.oncomplete = function() {
          try { db.close(); } catch (e) {}
          resolve(out);
        };
        tx.onerror = function() {
          try { db.close(); } catch (e) {}
          resolve({});
        };
      });
    }).catch(function() { return {}; });
  }

  function blobRecordToFile(rec, fallbackName) {
    if (!rec || !rec.blob) return null;
    try {
      return new File([rec.blob], rec.name || fallbackName || 'camera.jpg', { type: rec.type || rec.blob.type || 'image/jpeg' });
    } catch (fe) {
      return rec.blob;
    }
  }

  async function restoreDraftAndMaybeAppend(draftRec, latestRec) {
    var now = Date.now();
    var validDraft = draftRec && Array.isArray(draftRec.slides) && draftRec.slides.length > 0 && (!draftRec.createdAt || (now - draftRec.createdAt) <= 1800000);
    var validLatest = latestRec && latestRec.blob && (!latestRec.createdAt || (now - latestRec.createdAt) <= 120000);

    if (validDraft && captionInput && typeof draftRec.caption === 'string') {
      captionInput.value = draftRec.caption.slice(0, 1000);
      if (captionCounter) captionCounter.textContent = captionInput.value.length + ' / 1000';
    }

    if (validDraft) {
      var restoredMeta = [];
      var maxDraft = Math.min(draftRec.slides.length, MAX_SLIDES);
      for (var i = 0; i < maxDraft; i++) {
        var rec = draftRec.slides[i];
        var f = blobRecordToFile(rec, 'photo_' + i + '.jpg');
        if (!f) continue;
        try {
          var loadedSlide = await loadImageFile(f);
          slides.push(loadedSlide);
          restoredMeta.push(rec);
        } catch (e) {}
      }

      if (slides.length > 0) {
        if (dropzone) dropzone.style.display = 'none';
        if (cropWrap) cropWrap.style.display = 'flex';
        if (submitBtn && !isSubmitting) {
          submitBtn.disabled = false;
          submitBtn.classList.remove('sending');
          submitBtn.setAttribute('aria-label', i18n.publishBtn);
          submitBtn.title = i18n.publishBtn;
        }
        var targetAspect = (typeof draftRec.aspectMode === 'string' && draftRec.aspectMode) ? draftRec.aspectMode : 'original';
        activeIdx = 0;
        closeAspectMenu();
        applyAspectMode(targetAspect, false);

        for (var j = 0; j < slides.length; j++) {
          var meta = restoredMeta[j];
          var sl = slides[j];
          if (!meta || !sl) continue;
          if (typeof meta.zoom === 'number' && meta.zoom >= 1 && meta.zoom <= 3) {
            sl.zoom = meta.zoom;
          }
          var scaleRatioX = (meta.viewportW && viewportW) ? (viewportW / meta.viewportW) : 1;
          var scaleRatioY = (meta.viewportH && viewportH) ? (viewportH / meta.viewportH) : 1;
          if (typeof meta.currentX === 'number') sl.currentX = meta.currentX * scaleRatioX;
          if (typeof meta.currentY === 'number') sl.currentY = meta.currentY * scaleRatioY;
          clampSlideOffsets(sl);
        }

        var nextActive = typeof draftRec.activeIdx === 'number' ? Math.max(0, Math.min(slides.length - 1, draftRec.activeIdx)) : 0;
        if (validLatest) {
          if (slides.length < MAX_SLIDES) {
            var capturedFile = blobRecordToFile(latestRec, 'camera.jpg');
            if (capturedFile) {
              try {
                var newSlide = await loadImageFile(capturedFile);
                slides.push(newSlide);
                fitSlideToViewport(newSlide);
                nextActive = slides.length - 1;
              } catch (ce) {}
            }
          } else {
            showError(i18n.carouselMaxError, 3500);
          }
        }
        selectSlide(nextActive);
        return;
      }
    }

    if (validLatest) {
      var freshFile = blobRecordToFile(latestRec, 'camera.jpg');
      if (freshFile) {
        await addFiles([freshFile]);
        var validModes = ['original', '1:1', '4:5', '3:4', '9:16', '16:9'];
        if (latestRec.aspectMode && validModes.indexOf(latestRec.aspectMode) !== -1 && latestRec.aspectMode !== 'original') {
          applyAspectMode(latestRec.aspectMode, false);
        }
      }
    }
  }

  async function initEditSlides(editData) {
    if (!editData || !Array.isArray(editData.media) || editData.media.length === 0) return;
    var loaded = [];
    for (var i = 0; i < editData.media.length && i < MAX_SLIDES; i++) {
      try {
        var sl = await loadExistingSlide(editData.media[i]);
        loaded.push(sl);
      } catch (e) {}
    }
    if (loaded.length === 0) return;
    for (var j = 0; j < loaded.length; j++) {
      slides.push(loaded[j]);
    }
    if (dropzone) dropzone.style.display = 'none';
    if (cropWrap) cropWrap.style.display = 'flex';
    if (submitBtn && !isSubmitting) {
      submitBtn.disabled = false;
      submitBtn.classList.remove('sending');
      submitBtn.setAttribute('aria-label', i18n.publishBtn);
      submitBtn.title = i18n.publishBtn;
    }
    activeIdx = 0;
    closeAspectMenu();
    applyAspectMode('original', false, false);
  }

  var initSearch = window.location.search || '';
  var isCaptured = initSearch.indexOf('captured=1') !== -1;
  var isAppend = initSearch.indexOf('append=1') !== -1;
  var isResume = initSearch.indexOf('resume=1') !== -1;

  if (isEditMode) {
    initEditSlides(i18n.editPost);
  } else if (isCaptured || isResume) {
    try {
      history.replaceState(history.state, '', '/publishpost');
    } catch (he) {}
    if (isCaptured && isAppend) {
      consumeHandoffKeys(['draft', 'latest']).then(function(res) {
        restoreDraftAndMaybeAppend(res.draft, res.latest);
      });
    } else if (isResume) {
      consumeHandoffKeys(['draft']).then(function(res) {
        restoreDraftAndMaybeAppend(res.draft, null);
      });
    } else {
      consumeHandoffKeys(['draft', 'latest']).then(function(res) {
        restoreDraftAndMaybeAppend(null, res.latest);
      });
    }
  } else {
    clearPublishDraft();
  }
})();
`;

  return layout(`${t.common.appName} — ${pageTitle}`, body, script, t, theme);
}
