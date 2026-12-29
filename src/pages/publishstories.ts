import { User } from '../types';
import { layout, esc, safeJsonForScript } from './layout';
import { CLOSE_ICON } from './nav';
import { MUSIC_NOTE_ICON, renderChooseMusicHtml, renderChooseMusicScript } from './choosemusic';
import { Translations } from '../languages/types';
import { ru } from '../languages/ru';

const BACK_ICON = `<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><line x1="19" y1="12" x2="5" y2="12"/><polyline points="12 19 5 12 12 5"/></svg>`;
const RESET_ICON = `<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="1 4 1 10 7 10"/><path d="M3.51 15a9 9 0 1 0 2.13-9.36L1 10"/></svg>`;
const GALLERY_ICON = `<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="18" height="18" rx="3"/><circle cx="8.5" cy="8.5" r="1.5"/><polyline points="21 15 16 10 5 21"/></svg>`;
const TEXT_AA_ICON = `<svg viewBox="0 0 24 24" width="21" height="21" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 18L7.5 6L12 18"/><line x1="4.7" y1="14" x2="10.3" y2="14"/><path d="M15.2 12.2c.6-.8 1.5-1.2 2.6-1.2 1.7 0 2.7 1 2.7 2.7V18"/><path d="M20.5 14.9h-2.4c-1.5 0-2.6.7-2.6 1.7 0 .9.8 1.5 2 1.5 1.3 0 2.4-.7 3-1.7"/></svg>`;
const TRASH_ICON = `<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="3 6 5 6 21 6"/><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/><line x1="10" y1="11" x2="10" y2="17"/><line x1="14" y1="11" x2="14" y2="17"/></svg>`;
const PUBLISH_ARROW_ICON = `<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><line x1="5" y1="12" x2="19" y2="12"/><polyline points="12 5 19 12 12 19"/></svg>`;

const TEXT_COLORS = ['#FFFFFF', '#111111', '#2196F3', '#FF3040', '#FFD54F', '#4CAF50', '#F48FB1', '#9C27B0'];

export function publishStoriesPage(
  currentUser: User,
  t: Translations = ru,
  theme?: string
): string {
  const clientCfg = safeJsonForScript({
    userId: Number(currentUser.id) || 0,
    username: currentUser.username || '',
    displayName: currentUser.display_name || currentUser.username || '',
    avatarKey: currentUser.avatar_key || '',
    isVerified: Boolean(currentUser.is_verified),
    networkError: t.common.networkError,
    noPhotoSelected: t.stories.noPhotoSelected,
    choosePhotoBtn: t.stories.choosePhotoBtn,
    textPlaceholder: t.stories.textPlaceholder,
    musicNoteIcon: MUSIC_NOTE_ICON,
  });

  const swatchButtonsHtml = TEXT_COLORS.map((hex, i) =>
    `<button type="button" class="ps-color-swatch${i === 0 ? ' active' : ''}" data-color="${hex}" style="background:${hex};" aria-label="${hex}"></button>`,
  ).join('');

  const body = `
<div class="publishstories-screen" id="publishStoriesScreen">
  <div class="publishstories-viewport" id="psViewport">
    <div class="publishstories-stage" id="psStage">
      <div class="pg-ambient" id="psAmbient" aria-hidden="true"></div>
      <img id="psPreviewImg" class="publishstories-img" alt="" draggable="false" style="display:none;">
      <div class="publishstories-text-layer" id="psTextLayer"></div>
      <div class="publishstories-guide publishstories-guide-v" id="psGuideV" aria-hidden="true"></div>
      <div class="publishstories-guide publishstories-guide-h" id="psGuideH" aria-hidden="true"></div>
      <div class="publishstories-empty" id="psEmptyState" style="display:none;">
        <p class="publishstories-empty-text">${esc(t.stories.noPhotoSelected)}</p>
        <button type="button" class="btn btn-primary btn-sm" id="psEmptyPickBtn">${esc(t.stories.choosePhotoBtn)}</button>
      </div>

      <header class="publishstories-top-bar">
        <a href="/publishmenu?mode=story" class="publishstories-icon-btn" id="psBackBtn" aria-label="${esc(t.post.back)}">${BACK_ICON}</a>

        <div class="publishstories-music-chip" id="psMusicChip" style="display:none;">
          <button type="button" class="publishstories-music-chip-main" id="psMusicChipMain">
            <span class="publishstories-music-chip-cover" id="psMusicChipCover">${MUSIC_NOTE_ICON}</span>
            <span class="post-header-music-marquee publishstories-music-chip-text"><span class="post-header-music-track" id="psMusicChipText"></span></span>
          </button>
          <button type="button" class="publishstories-music-chip-remove" id="psMusicRemoveBtn" aria-label="${esc(t.stories.removeMusic)}">${CLOSE_ICON}</button>
        </div>

        <div class="publishstories-right-rail">
          <button type="button" class="publishstories-icon-btn" id="psPickBtn" aria-label="${esc(t.stories.openGallery)}" title="${esc(t.stories.openGallery)}">${GALLERY_ICON}</button>
          <button type="button" class="publishstories-icon-btn" id="psMusicBtn" aria-label="${esc(t.stories.addMusic)}" title="${esc(t.stories.addMusic)}">${MUSIC_NOTE_ICON}</button>
          <button type="button" class="publishstories-icon-btn" id="psTextBtn" aria-label="${esc(t.stories.addText)}" title="${esc(t.stories.addText)}">${TEXT_AA_ICON}</button>
          <button type="button" class="publishstories-icon-btn" id="psResetBtn" aria-label="${esc(t.stories.resetAdjust)}" title="${esc(t.stories.resetAdjust)}" style="display:none;">${RESET_ICON}</button>
        </div>
      </header>

      <div class="publishstories-trash-zone" id="psTrashZone" aria-hidden="true">
        <span class="publishstories-trash-circle">${TRASH_ICON}</span>
      </div>

      <div class="publishstories-bottom-bar">
        <button type="button" class="publishstories-publish-btn" id="psPublishBtn" aria-label="${esc(t.stories.publishBtn)}" title="${esc(t.stories.publishBtn)}" disabled>
          <span>${esc(t.post.publishBtn)}</span>
          ${PUBLISH_ARROW_ICON}
        </button>
      </div>

      <div class="publishstories-text-overlay" id="psTextOverlay" aria-hidden="true">
        <div class="ps-text-editor-top">
          <button type="button" class="ps-text-style-btn" id="psTextStyleBtn" aria-label="${esc(t.stories.textStyle)}" title="${esc(t.stories.textStyle)}">A</button>
          <button type="button" class="ps-text-done-btn" id="psTextDoneBtn">${esc(t.stories.textDone)}</button>
        </div>
        <div class="ps-text-editor-center">
          <textarea id="psTextEditorInput" class="ps-text-editor-input" rows="1" maxlength="200" spellcheck="false" placeholder="${esc(t.stories.textPlaceholder)}"></textarea>
        </div>
        <div class="ps-text-colors" id="psTextColors">${swatchButtonsHtml}</div>
      </div>
    </div>
  </div>
  <input type="file" id="psFileInput" accept=".jpg,.jpeg,.jfif,.png,.webp,.gif,.heic,.heif,.avif,.bmp,.tif,.tiff,.jxl,.svg,.ico" style="display:none;">
  ${renderChooseMusicHtml(t)}
</div>`;

  const script = `
${renderChooseMusicScript(t)}
(function() {
  var cfg = ${clientCfg};
  var screenEl = document.getElementById('publishStoriesScreen');
  var stageEl = document.getElementById('psStage');
  var imgEl = document.getElementById('psPreviewImg');
  var textLayer = document.getElementById('psTextLayer');
  var ambientEl = document.getElementById('psAmbient');
  var ambientCanvas = null;
  var guideV = document.getElementById('psGuideV');
  var guideH = document.getElementById('psGuideH');
  var emptyEl = document.getElementById('psEmptyState');
  var emptyPickBtn = document.getElementById('psEmptyPickBtn');
  var backBtn = document.getElementById('psBackBtn');
  var resetBtn = document.getElementById('psResetBtn');
  var pickBtn = document.getElementById('psPickBtn');
  var musicBtn = document.getElementById('psMusicBtn');
  var textBtn = document.getElementById('psTextBtn');
  var musicChip = document.getElementById('psMusicChip');
  var musicChipMain = document.getElementById('psMusicChipMain');
  var musicChipCover = document.getElementById('psMusicChipCover');
  var musicChipText = document.getElementById('psMusicChipText');
  var musicRemoveBtn = document.getElementById('psMusicRemoveBtn');
  var trashZone = document.getElementById('psTrashZone');
  var publishBtn = document.getElementById('psPublishBtn');
  var fileInput = document.getElementById('psFileInput');

  var textOverlay = document.getElementById('psTextOverlay');
  var textStyleBtn = document.getElementById('psTextStyleBtn');
  var textDoneBtn = document.getElementById('psTextDoneBtn');
  var textEditorInput = document.getElementById('psTextEditorInput');
  var textColorsEl = document.getElementById('psTextColors');

  var currentBlob = null;
  var currentObjUrl = '';
  var natW = 0;
  var natH = 0;
  var tx = 0;
  var ty = 0;
  var scale = 1;
  var MIN_SCALE = 0.6;
  var MAX_SCALE = 3.5;
  var SNAP_THRESHOLD = 12;
  var snappedX = false;
  var snappedY = false;
  var isPublishing = false;

  var selectedMusic = null;
  var textItems = [];
  var textIdSeq = 1;
  var editingTextId = 0;
  var draftTextColor = '#FFFFFF';
  var draftTextBg = 'none';
  var draftTextSize = 26;

  var activePointers = {};
  var dragStartX = 0;
  var dragStartY = 0;
  var dragBaseTx = 0;
  var dragBaseTy = 0;
  var pinchStartDist = 0;
  var pinchStartScale = 1;
  var pinchMidX = 0;
  var pinchMidY = 0;
  var pinchBaseTx = 0;
  var pinchBaseTy = 0;
  var lastTapTs = 0;

  var activeTextDrag = null;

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

  function stopStoryDraftMusic() {
    if (window.pgPostMusic && window.pgPostMusic.stop) {
      try { window.pgPostMusic.stop(); } catch (e) {}
    }
  }

  function syncSelectedMusicUi() {
    if (musicBtn) {
      musicBtn.classList.toggle('is-active', Boolean(selectedMusic && selectedMusic.id));
    }
    if (!musicChip) return;
    if (!selectedMusic || !selectedMusic.id) {
      musicChip.style.display = 'none';
      stopStoryDraftMusic();
      return;
    }
    musicChip.style.display = 'inline-flex';
    if (musicChipText) {
      musicChipText.textContent = selectedMusic.artist
        ? (selectedMusic.artist + ' • ' + selectedMusic.title)
        : (selectedMusic.title || '');
    }
    if (musicChipCover) {
      var coverId = (selectedMusic.cover_hash && /^[0-9]{1,18}$/.test(selectedMusic.cover_hash))
        ? selectedMusic.cover_hash
        : (/^[0-9]{1,18}$/.test(String(selectedMusic.id)) ? String(selectedMusic.id) : '');
      if (coverId) {
        musicChipCover.innerHTML = '<img src="/api/itunes/cover/' + encodeURIComponent(coverId) + '" alt="">';
      } else {
        musicChipCover.innerHTML = cfg.musicNoteIcon;
      }
    }
    if (window.pgPostMusic && window.pgPostMusic.play) {
      window.pgPostMusic.play(
        {
          id: selectedMusic.id,
          title: selectedMusic.title,
          artist: selectedMusic.artist,
          cover_hash: selectedMusic.cover_hash,
          start: selectedMusic.start,
          end: selectedMusic.end
        },
        { postId: 'story-draft', startMuted: false }
      );
    }
  }

  function openMusicPicker(openTrimmerDirect) {
    if (!window.openChooseMusicModal) return;
    stopStoryDraftMusic();
    window.openChooseMusicModal({
      selectedId: selectedMusic && selectedMusic.id ? selectedMusic.id : '',
      selectedTrack: selectedMusic && selectedMusic.id ? selectedMusic : null,
      openTrimmer: Boolean(openTrimmerDirect && selectedMusic && selectedMusic.id),
      maxClipSec: 15,
      onSelect: function(track) {
        selectedMusic = track || null;
        syncSelectedMusicUi();
      }
    });
  }

  function updateResetVisibility() {
    if (!resetBtn) return;
    var dirty = Math.abs(tx) > 1 || Math.abs(ty) > 1 || Math.abs(scale - 1) > 0.01;
    resetBtn.style.display = (currentBlob && dirty) ? 'flex' : 'none';
  }

  function hideSnapGuides() {
    if (guideV) guideV.classList.remove('visible');
    if (guideH) guideH.classList.remove('visible');
    snappedX = false;
    snappedY = false;
  }

  function triggerSnapHaptic() {
    try {
      if (navigator && typeof navigator.vibrate === 'function') navigator.vibrate(8);
    } catch (he) {}
  }

  function clampAndSnapPosition(rawTx, rawTy, showGuides) {
    var sw = stageEl ? (stageEl.clientWidth || 360) : 360;
    var sh = stageEl ? (stageEl.clientHeight || 640) : 640;
    var baseW = imgEl ? (parseFloat(imgEl.style.width) || sw) : sw;
    var baseH = imgEl ? (parseFloat(imgEl.style.height) || sh) : sh;
    var drawW = baseW * scale;
    var drawH = baseH * scale;
    var maxTx = Math.max(sw * 0.45, Math.abs(drawW - sw) / 2 + sw * 0.2);
    var maxTy = Math.max(sh * 0.45, Math.abs(drawH - sh) / 2 + sh * 0.2);

    var nextX = Math.max(-maxTx, Math.min(maxTx, rawTx));
    var nextY = Math.max(-maxTy, Math.min(maxTy, rawTy));
    var hitX = false;
    var hitY = false;

    if (showGuides) {
      if (Math.abs(nextX) <= SNAP_THRESHOLD) {
        nextX = 0;
        hitX = true;
      }
      if (Math.abs(nextY) <= SNAP_THRESHOLD) {
        nextY = 0;
        hitY = true;
      }
      if ((hitX && !snappedX) || (hitY && !snappedY)) {
        triggerSnapHaptic();
      }
      snappedX = hitX;
      snappedY = hitY;
      if (guideV) guideV.classList.toggle('visible', hitX);
      if (guideH) guideH.classList.toggle('visible', hitY);
    } else {
      hideSnapGuides();
    }

    tx = nextX;
    ty = nextY;
  }

  function applyTransform(animated) {
    if (!imgEl) return;
    if (animated) {
      imgEl.classList.add('is-animating');
      setTimeout(function() { if (imgEl) imgEl.classList.remove('is-animating'); }, 220);
    } else {
      imgEl.classList.remove('is-animating');
    }
    imgEl.style.transform = 'translate(-50%, -50%) translate3d(' + tx.toFixed(1) + 'px, ' + ty.toFixed(1) + 'px, 0) scale(' + scale.toFixed(4) + ')';
    updateResetVisibility();
  }

  function layoutBaseImage() {
    if (!imgEl || !stageEl || !natW || !natH) return;
    var sw = stageEl.clientWidth || 360;
    var sh = stageEl.clientHeight || 640;
    var stageR = sw / sh;
    var imgR = natW / natH;
    var baseW = sw;
    var baseH = sh;
    if (imgR > stageR) {
      baseW = sw;
      baseH = sw / imgR;
    } else {
      baseH = sh;
      baseW = sh * imgR;
    }
    if (Math.abs(imgR - stageR) < 0.08) {
      if (imgR > stageR) {
        baseH = sh;
        baseW = sh * imgR;
      } else {
        baseW = sw;
        baseH = sw / imgR;
      }
    }
    imgEl.style.width = Math.round(baseW) + 'px';
    imgEl.style.height = Math.round(baseH) + 'px';
    clampAndSnapPosition(tx, ty, false);
    applyTransform(false);
  }

  function getTextBgAndFg(color, bgMode) {
    if (bgMode === 'solid') {
      var isLight = color === '#FFFFFF' || color === '#FFD54F' || color === '#F48FB1';
      return { bg: color, fg: isLight ? '#111111' : '#FFFFFF' };
    }
    if (bgMode === 'translucent') {
      return { bg: 'rgba(0, 0, 0, 0.58)', fg: color };
    }
    return { bg: 'transparent', fg: color };
  }

  function syncTextEditorPreview() {
    if (!textEditorInput) return;
    var style = getTextBgAndFg(draftTextColor, draftTextBg);
    textEditorInput.style.color = style.fg;
    textEditorInput.style.background = style.bg;
    textEditorInput.style.fontSize = draftTextSize + 'px';
    textEditorInput.classList.toggle('has-pill', draftTextBg !== 'none');
    textEditorInput.style.height = 'auto';
    textEditorInput.style.height = Math.min(260, Math.max(44, textEditorInput.scrollHeight)) + 'px';
    if (textStyleBtn) {
      textStyleBtn.classList.toggle('is-solid', draftTextBg === 'solid');
      textStyleBtn.classList.toggle('is-translucent', draftTextBg === 'translucent');
    }
    if (textColorsEl) {
      textColorsEl.querySelectorAll('.ps-color-swatch').forEach(function(sw) {
        sw.classList.toggle('active', sw.getAttribute('data-color') === draftTextColor);
      });
    }
  }

  function openTextEditor(existingItem) {
    if (!textOverlay || !textEditorInput) return;
    if (existingItem) {
      editingTextId = existingItem.id;
      draftTextColor = existingItem.color || '#FFFFFF';
      draftTextBg = existingItem.bgMode || 'none';
      draftTextSize = existingItem.fontSize || 26;
      textEditorInput.value = existingItem.text || '';
    } else {
      editingTextId = 0;
      draftTextColor = '#FFFFFF';
      draftTextBg = 'none';
      draftTextSize = 26;
      textEditorInput.value = '';
    }
    textOverlay.classList.add('visible');
    textOverlay.setAttribute('aria-hidden', 'false');
    syncTextEditorPreview();
    setTimeout(function() {
      if (textEditorInput) {
        textEditorInput.focus();
        var len = textEditorInput.value.length;
        try { textEditorInput.setSelectionRange(len, len); } catch (se) {}
      }
    }, 30);
  }

  function renderTextStickers() {
    if (!textLayer) return;
    textLayer.innerHTML = '';
    for (var i = 0; i < textItems.length; i++) {
      (function(item) {
        var el = document.createElement('div');
        el.className = 'ps-text-sticker' + (item.bgMode !== 'none' ? ' has-pill' : '');
        el.setAttribute('data-text-id', String(item.id));
        var st = getTextBgAndFg(item.color, item.bgMode);
        el.style.color = st.fg;
        el.style.background = st.bg;
        el.style.fontSize = item.fontSize + 'px';
        el.style.transform = 'translate(-50%, -50%) translate3d(' + item.x.toFixed(1) + 'px, ' + item.y.toFixed(1) + 'px, 0) scale(' + item.scale.toFixed(3) + ')';
        el.textContent = item.text;

        el.addEventListener('pointerdown', function(e) {
          e.stopPropagation();
          if (e.button && e.button !== 0) return;
          if (el.setPointerCapture) {
            try { el.setPointerCapture(e.pointerId); } catch (ce) {}
          }
          activeTextDrag = {
            id: item.id,
            el: el,
            pointerId: e.pointerId,
            startX: e.clientX,
            startY: e.clientY,
            baseX: item.x,
            baseY: item.y,
            moved: false,
            overTrash: false
          };
        });

        el.addEventListener('pointermove', function(e) {
          if (!activeTextDrag || activeTextDrag.id !== item.id || activeTextDrag.pointerId !== e.pointerId) return;
          e.stopPropagation();
          var dx = e.clientX - activeTextDrag.startX;
          var dy = e.clientY - activeTextDrag.startY;
          if (!activeTextDrag.moved && Math.hypot(dx, dy) > 5) {
            activeTextDrag.moved = true;
            if (trashZone) trashZone.classList.add('visible');
          }
          if (!activeTextDrag.moved) return;
          var sw = stageEl ? (stageEl.clientWidth || 360) : 360;
          var sh = stageEl ? (stageEl.clientHeight || 640) : 640;
          var rawX = Math.max(-sw * 0.44, Math.min(sw * 0.44, activeTextDrag.baseX + dx));
          var rawY = Math.max(-sh * 0.42, Math.min(sh * 0.44, activeTextDrag.baseY + dy));
          var hitX = Math.abs(rawX) <= SNAP_THRESHOLD;
          var hitY = Math.abs(rawY) <= SNAP_THRESHOLD;
          if (hitX) rawX = 0;
          if (hitY) rawY = 0;
          if ((hitX && !snappedX) || (hitY && !snappedY)) triggerSnapHaptic();
          snappedX = hitX;
          snappedY = hitY;
          if (guideV) guideV.classList.toggle('visible', hitX);
          if (guideH) guideH.classList.toggle('visible', hitY);
          item.x = rawX;
          item.y = rawY;
          el.style.transform = 'translate(-50%, -50%) translate3d(' + item.x.toFixed(1) + 'px, ' + item.y.toFixed(1) + 'px, 0) scale(' + item.scale.toFixed(3) + ')';

          if (trashZone) {
            var tr = trashZone.getBoundingClientRect();
            var inTrash = e.clientY >= tr.top - 18 && e.clientX >= tr.left - 24 && e.clientX <= tr.right + 24;
            activeTextDrag.overTrash = inTrash;
            trashZone.classList.toggle('is-hot', inTrash);
            el.style.opacity = inTrash ? '0.45' : '1';
          }
        });

        var endTextPtr = function(e) {
          if (!activeTextDrag || activeTextDrag.id !== item.id || activeTextDrag.pointerId !== e.pointerId) return;
          e.stopPropagation();
          var wasMoved = activeTextDrag.moved;
          var shouldDelete = activeTextDrag.overTrash;
          activeTextDrag = null;
          hideSnapGuides();
          if (trashZone) {
            trashZone.classList.remove('visible', 'is-hot');
          }
          el.style.opacity = '1';
          if (shouldDelete) {
            textItems = textItems.filter(function(tItem) { return tItem.id !== item.id; });
            renderTextStickers();
            return;
          }
          if (!wasMoved) {
            openTextEditor(item);
          }
        };
        el.addEventListener('pointerup', endTextPtr);
        el.addEventListener('pointercancel', endTextPtr);
        el.addEventListener('wheel', function(e) {
          e.preventDefault();
          e.stopPropagation();
          var factor = e.deltaY < 0 ? 1.07 : 0.93;
          item.scale = Math.max(0.55, Math.min(2.6, item.scale * factor));
          el.style.transform = 'translate(-50%, -50%) translate3d(' + item.x.toFixed(1) + 'px, ' + item.y.toFixed(1) + 'px, 0) scale(' + item.scale.toFixed(3) + ')';
        }, { passive: false });

        textLayer.appendChild(el);
      })(textItems[i]);
    }
  }

  function closeTextEditor(commit) {
    if (!textOverlay || !textEditorInput) return;
    var val = (textEditorInput.value || '').trim();
    textOverlay.classList.remove('visible');
    textOverlay.setAttribute('aria-hidden', 'true');
    try { textEditorInput.blur(); } catch (be) {}
    if (!commit) return;
    if (editingTextId > 0) {
      if (!val) {
        textItems = textItems.filter(function(it) { return it.id !== editingTextId; });
      } else {
        for (var i = 0; i < textItems.length; i++) {
          if (textItems[i].id === editingTextId) {
            textItems[i].text = val;
            textItems[i].color = draftTextColor;
            textItems[i].bgMode = draftTextBg;
            textItems[i].fontSize = draftTextSize;
            break;
          }
        }
      }
    } else if (val) {
      textItems.push({
        id: textIdSeq++,
        text: val,
        color: draftTextColor,
        bgMode: draftTextBg,
        fontSize: draftTextSize,
        x: 0,
        y: 0,
        scale: 1
      });
    }
    editingTextId = 0;
    renderTextStickers();
  }

  function loadBlobIntoStage(blob) {
    if (!blob || !imgEl) return;
    if (currentObjUrl) {
      try { URL.revokeObjectURL(currentObjUrl); } catch (e) {}
      currentObjUrl = '';
    }
    currentBlob = blob;
    tx = 0;
    ty = 0;
    scale = 1;
    currentObjUrl = URL.createObjectURL(blob);
    imgEl.onload = function() {
      natW = imgEl.naturalWidth || 1;
      natH = imgEl.naturalHeight || 1;
      imgEl.style.display = 'block';
      if (emptyEl) emptyEl.style.display = 'none';
      if (publishBtn) publishBtn.disabled = false;
      layoutBaseImage();
      ambientCanvas = ambientEl && window.pgAmbient ? window.pgAmbient.fill(ambientEl, imgEl) : null;
    };
    imgEl.onerror = function() {
      showEmptyState();
    };
    imgEl.src = currentObjUrl;
  }

  function showEmptyState() {
    currentBlob = null;
    ambientCanvas = null;
    if (ambientEl) ambientEl.textContent = '';
    if (imgEl) imgEl.style.display = 'none';
    if (emptyEl) emptyEl.style.display = 'flex';
    if (publishBtn) publishBtn.disabled = true;
    updateResetVisibility();
  }

  async function loadLatestDraft() {
    try {
      var db = await openStoriesDb();
      var rec = await new Promise(function(resolve) {
        var txDb = db.transaction('draft', 'readonly');
        var r = txDb.objectStore('draft').get('latest');
        r.onsuccess = function() {
          try { db.close(); } catch (e) {}
          resolve(r.result || null);
        };
        r.onerror = function() {
          try { db.close(); } catch (e) {}
          resolve(null);
        };
      });
      if (rec && rec.blob) {
        loadBlobIntoStage(rec.blob);
      } else {
        showEmptyState();
      }
    } catch (e) {
      showEmptyState();
    }
  }

  async function saveDraftAndThumb(blob) {
    var thumbUrl = '';
    try {
      var tmpUrl = URL.createObjectURL(blob);
      thumbUrl = await new Promise(function(resolve) {
        var im = new Image();
        im.onload = function() {
          try {
            var sc = Math.min(1, 180 / Math.max(im.naturalWidth || 1, im.naturalHeight || 1));
            var cv = document.createElement('canvas');
            cv.width = Math.max(1, Math.round((im.naturalWidth || 1) * sc));
            cv.height = Math.max(1, Math.round((im.naturalHeight || 1) * sc));
            var c2 = cv.getContext('2d');
            if (c2) c2.drawImage(im, 0, 0, cv.width, cv.height);
            var u = cv.toDataURL('image/jpeg', 0.8);
            URL.revokeObjectURL(tmpUrl);
            resolve(u);
          } catch (e1) {
            URL.revokeObjectURL(tmpUrl);
            resolve('');
          }
        };
        im.onerror = function() {
          URL.revokeObjectURL(tmpUrl);
          resolve('');
        };
        im.src = tmpUrl;
      });
    } catch (e0) {}
    try {
      var db = await openStoriesDb();
      await new Promise(function(resolve, reject) {
        var txDb = db.transaction(['draft', 'thumb'], 'readwrite');
        txDb.objectStore('draft').put({
          blob: blob,
          type: blob.type || 'image/jpeg',
          name: 'story_' + Date.now() + '.jpg',
          source: 'gallery',
          createdAt: Date.now()
        }, 'latest');
        if (thumbUrl) {
          txDb.objectStore('thumb').put({ dataUrl: thumbUrl, updatedAt: Date.now() }, 'latest');
        }
        txDb.oncomplete = function() { try { db.close(); } catch (e) {} resolve(); };
        txDb.onerror = function() { try { db.close(); } catch (e) {} reject(txDb.error); };
      });
    } catch (e) {}
  }

  function drawRoundedRect(ctx, x, y, w, h, r) {
    var rad = Math.min(r, w / 2, h / 2);
    ctx.beginPath();
    ctx.moveTo(x + rad, y);
    ctx.arcTo(x + w, y, x + w, y + h, rad);
    ctx.arcTo(x + w, y + h, x, y + h, rad);
    ctx.arcTo(x, y + h, x, y, rad);
    ctx.arcTo(x, y, x + w, y, rad);
    ctx.closePath();
  }

  function wrapCanvasLines(ctx, text, maxWidth) {
    var paragraphs = String(text || '').split(/\\r?\\n/);
    var out = [];
    for (var p = 0; p < paragraphs.length; p++) {
      var words = paragraphs[p].split(' ');
      var line = '';
      for (var w = 0; w < words.length; w++) {
        var test = line ? (line + ' ' + words[w]) : words[w];
        if (ctx.measureText(test).width <= maxWidth || !line) {
          line = test;
        } else {
          out.push(line);
          line = words[w];
        }
      }
      out.push(line);
    }
    return out;
  }

  function renderFramedStoryDataUrl(maxWidth, quality) {
    if (!stageEl || !imgEl || !natW || !natH) return '';
    var sw = stageEl.clientWidth || 360;
    var sh = stageEl.clientHeight || 640;
    var outW = Math.min(maxWidth, 1080);
    var outH = Math.round(outW * (sh / sw));
    var ratioX = outW / sw;
    var ratioY = outH / sh;
    var cv = document.createElement('canvas');
    cv.width = outW;
    cv.height = outH;
    var ctx = cv.getContext('2d');
    if (!ctx) return '';
    ctx.fillStyle = '#000000';
    ctx.fillRect(0, 0, outW, outH);
    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = 'high';
    if (ambientCanvas) ctx.drawImage(ambientCanvas, -0.2 * outW, -0.2 * outH, 1.4 * outW, 1.4 * outH);
    var baseW = parseFloat(imgEl.style.width) || sw;
    var baseH = parseFloat(imgEl.style.height) || sh;
    var drawW = baseW * scale * ratioX;
    var drawH = baseH * scale * ratioY;
    var cx = outW / 2 + tx * ratioX;
    var cy = outH / 2 + ty * ratioY;
    ctx.drawImage(imgEl, cx - drawW / 2, cy - drawH / 2, drawW, drawH);

    for (var ti = 0; ti < textItems.length; ti++) {
      var item = textItems[ti];
      if (!item || !item.text) continue;
      ctx.save();
      var itemCx = outW / 2 + item.x * ratioX;
      var itemCy = outH / 2 + item.y * ratioY;
      var fontPx = Math.round(item.fontSize * item.scale * ratioX);
      var lineH = Math.round(fontPx * 1.24);
      var maxLineW = Math.round(outW * 0.84);
      ctx.font = '700 ' + fontPx + 'px -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      var lines = wrapCanvasLines(ctx, item.text, maxLineW);
      var maxMeasured = 0;
      for (var li = 0; li < lines.length; li++) {
        var lw = ctx.measureText(lines[li]).width;
        if (lw > maxMeasured) maxMeasured = lw;
      }
      var blockH = lines.length * lineH;
      var st = getTextBgAndFg(item.color, item.bgMode);
      if (item.bgMode !== 'none') {
        var padX = Math.round(fontPx * 0.5);
        var padY = Math.round(fontPx * 0.28);
        var boxW = maxMeasured + padX * 2;
        var boxH = blockH + padY * 2;
        ctx.fillStyle = st.bg;
        drawRoundedRect(ctx, itemCx - boxW / 2, itemCy - boxH / 2, boxW, boxH, Math.round(fontPx * 0.36));
        ctx.fill();
      } else {
        ctx.shadowColor = 'rgba(0, 0, 0, 0.72)';
        ctx.shadowBlur = Math.round(fontPx * 0.35);
        ctx.shadowOffsetY = Math.round(fontPx * 0.08);
      }
      ctx.fillStyle = st.fg;
      var startY = itemCy - blockH / 2 + lineH / 2;
      for (var lj = 0; lj < lines.length; lj++) {
        ctx.fillText(lines[lj], itemCx, startY + lj * lineH);
      }
      ctx.restore();
    }

    try {
      var webp = cv.toDataURL('image/webp', quality);
      if (webp && webp.indexOf('data:image/webp') === 0) return webp;
    } catch (ew) {}
    return cv.toDataURL('image/jpeg', quality);
  }

  function dataUrlToBlob(dataUrl) {
    var parts = String(dataUrl || '').split(',');
    if (parts.length < 2) return null;
    var mimeMatch = parts[0].match(/data:([^;]+);base64/i);
    var mime = mimeMatch ? mimeMatch[1] : 'image/jpeg';
    var bin = atob(parts[1]);
    var bytes = new Uint8Array(bin.length);
    for (var i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
    return new Blob([bytes], { type: mime });
  }

  async function clearLatestStoryDraft() {
    try {
      var db = await openStoriesDb();
      await new Promise(function(resolve) {
        var txW = db.transaction('draft', 'readwrite');
        txW.objectStore('draft').delete('latest');
        txW.oncomplete = function() { try { db.close(); } catch (e) {} resolve(); };
        txW.onerror = function() { try { db.close(); } catch (e) {} resolve(); };
      });
    } catch (e) {}
  }

  function getPointerList() {
    return Object.keys(activePointers).map(function(k) { return activePointers[k]; });
  }

  if (stageEl) {
    stageEl.addEventListener('pointerdown', function(e) {
      if (!currentBlob) return;
      if (textOverlay && textOverlay.classList.contains('visible')) return;
      if (e.target && e.target.closest && e.target.closest('button, a, input, textarea, .ps-text-sticker, .publishstories-music-chip')) return;
      activePointers[e.pointerId] = { x: e.clientX, y: e.clientY };
      if (stageEl.setPointerCapture) {
        try { stageEl.setPointerCapture(e.pointerId); } catch (ce) {}
      }
      var pts = getPointerList();
      if (pts.length === 1) {
        var nowTs = Date.now();
        if (nowTs - lastTapTs < 280) {
          tx = 0;
          ty = 0;
          scale = 1;
          hideSnapGuides();
          applyTransform(true);
          lastTapTs = 0;
          return;
        }
        lastTapTs = nowTs;
        dragStartX = e.clientX;
        dragStartY = e.clientY;
        dragBaseTx = tx;
        dragBaseTy = ty;
      } else if (pts.length === 2) {
        pinchStartDist = Math.hypot(pts[1].x - pts[0].x, pts[1].y - pts[0].y) || 1;
        pinchStartScale = scale;
        pinchMidX = (pts[0].x + pts[1].x) / 2;
        pinchMidY = (pts[0].y + pts[1].y) / 2;
        pinchBaseTx = tx;
        pinchBaseTy = ty;
      }
    });

    stageEl.addEventListener('pointermove', function(e) {
      if (!activePointers[e.pointerId] || !currentBlob) return;
      activePointers[e.pointerId] = { x: e.clientX, y: e.clientY };
      var pts = getPointerList();
      if (pts.length === 1) {
        clampAndSnapPosition(dragBaseTx + (pts[0].x - dragStartX), dragBaseTy + (pts[0].y - dragStartY), true);
        applyTransform(false);
      } else if (pts.length >= 2) {
        var d = Math.hypot(pts[1].x - pts[0].x, pts[1].y - pts[0].y) || 1;
        var nextScale = Math.max(MIN_SCALE, Math.min(MAX_SCALE, pinchStartScale * (d / pinchStartDist)));
        var curMidX = (pts[0].x + pts[1].x) / 2;
        var curMidY = (pts[0].y + pts[1].y) / 2;
        scale = nextScale;
        clampAndSnapPosition(pinchBaseTx + (curMidX - pinchMidX), pinchBaseTy + (curMidY - pinchMidY), true);
        applyTransform(false);
      }
    });

    var endPtr = function(e) {
      if (activePointers[e.pointerId]) delete activePointers[e.pointerId];
      var pts = getPointerList();
      if (pts.length === 1) {
        dragStartX = pts[0].x;
        dragStartY = pts[0].y;
        dragBaseTx = tx;
        dragBaseTy = ty;
      } else if (pts.length === 0) {
        hideSnapGuides();
      }
    };
    stageEl.addEventListener('pointerup', endPtr);
    stageEl.addEventListener('pointercancel', endPtr);

    stageEl.addEventListener('wheel', function(e) {
      if (!currentBlob) return;
      if (textOverlay && textOverlay.classList.contains('visible')) return;
      e.preventDefault();
      var delta = e.deltaY < 0 ? 1.08 : 0.92;
      scale = Math.max(MIN_SCALE, Math.min(MAX_SCALE, scale * delta));
      clampAndSnapPosition(tx, ty, false);
      applyTransform(false);
    }, { passive: false });
  }

  function triggerPickFile() {
    if (!fileInput) return;
    fileInput.value = '';
    fileInput.click();
  }

  if (pickBtn) pickBtn.addEventListener('click', triggerPickFile);
  if (emptyPickBtn) emptyPickBtn.addEventListener('click', triggerPickFile);
  if (musicBtn) musicBtn.addEventListener('click', function() { openMusicPicker(Boolean(selectedMusic && selectedMusic.id)); });
  if (musicChipMain) musicChipMain.addEventListener('click', function() { openMusicPicker(true); });
  if (musicRemoveBtn) {
    musicRemoveBtn.addEventListener('click', function(e) {
      e.preventDefault();
      e.stopPropagation();
      selectedMusic = null;
      syncSelectedMusicUi();
    });
  }
  if (textBtn) {
    textBtn.addEventListener('click', function() {
      if (!currentBlob) return;
      openTextEditor(null);
    });
  }
  if (textStyleBtn) {
    textStyleBtn.addEventListener('click', function() {
      draftTextBg = draftTextBg === 'none' ? 'solid' : (draftTextBg === 'solid' ? 'translucent' : 'none');
      syncTextEditorPreview();
      if (textEditorInput) textEditorInput.focus();
    });
  }
  if (textColorsEl) {
    textColorsEl.addEventListener('click', function(e) {
      var sw = e.target && e.target.closest ? e.target.closest('.ps-color-swatch[data-color]') : null;
      if (!sw) return;
      draftTextColor = sw.getAttribute('data-color') || '#FFFFFF';
      syncTextEditorPreview();
      if (textEditorInput) textEditorInput.focus();
    });
  }
  if (textEditorInput) {
    textEditorInput.addEventListener('input', syncTextEditorPreview);
  }
  if (textDoneBtn) {
    textDoneBtn.addEventListener('click', function() { closeTextEditor(true); });
  }
  if (textOverlay) {
    textOverlay.addEventListener('click', function(e) {
      if (e.target === textOverlay || (e.target && e.target.classList && e.target.classList.contains('ps-text-editor-center'))) {
        closeTextEditor(true);
      }
    });
  }

  if (fileInput) {
    fileInput.addEventListener('change', async function() {
      var f = this.files && this.files[0];
      if (!f) return;
      try {
        f = await window.pgPrepareImage(f);
      } catch (prepErr) {
        if (window.showAppToast) window.showAppToast(${safeJsonForScript(t.messages.errInvalidImage)});
        return;
      }
      loadBlobIntoStage(f);
      await saveDraftAndThumb(f);
    });
  }

  if (resetBtn) {
    resetBtn.addEventListener('click', function() {
      tx = 0;
      ty = 0;
      scale = 1;
      hideSnapGuides();
      applyTransform(true);
    });
  }

  if (backBtn) {
    backBtn.addEventListener('click', function(e) {
      e.preventDefault();
      stopStoryDraftMusic();
      if (window.__pgPrevSpaUrl && window.__pgPrevSpaUrl.indexOf('/publishmenu') === 0 && window.history.length > 1) {
        window.history.back();
        return;
      }
      if (window.spaNavigate) window.spaNavigate('/publishmenu?mode=story');
      else window.location.href = '/publishmenu?mode=story';
    });
  }

  if (publishBtn) {
    publishBtn.addEventListener('click', async function() {
      if (isPublishing || !currentBlob || !stageEl) return;
      isPublishing = true;
      publishBtn.disabled = true;
      publishBtn.classList.add('is-busy');
      stopStoryDraftMusic();
      try {
        var fullDataUrl = renderFramedStoryDataUrl(1080, 0.88);
        if (!fullDataUrl) throw new Error('render');
        var blob = dataUrlToBlob(fullDataUrl);
        if (!blob) throw new Error('render');
        var animThumbUrl = renderFramedStoryDataUrl(480, 0.8);
        var rect = stageEl.getBoundingClientRect();

        var fd = new FormData();
        var ext = blob.type === 'image/webp' ? 'webp' : 'jpg';
        fd.append('image', blob, 'story.' + ext);
        if (selectedMusic && selectedMusic.id) {
          fd.append('music_id', String(selectedMusic.id));
          fd.append('music_title', String(selectedMusic.title || ''));
          fd.append('music_artist', String(selectedMusic.artist || ''));
          fd.append('music_cover', String(selectedMusic.cover_hash || ''));
          fd.append('music_start', String(typeof selectedMusic.start === 'number' ? selectedMusic.start : 0));
          fd.append('music_end', String(typeof selectedMusic.end === 'number' ? selectedMusic.end : 15));
        }

        var res = await fetch('/api/stories/create', {
          method: 'POST',
          credentials: 'same-origin',
          body: fd
        });
        var data = await res.json().catch(function() { return {}; });
        if (!res.ok || !data || !data.success || !data.story) {
          throw new Error((data && data.error) ? String(data.error) : cfg.networkError);
        }

        await clearLatestStoryDraft();
        var animPayload = {
          storyId: String(data.story.id),
          story: data.story,
          dataUrl: animThumbUrl || fullDataUrl,
          rect: {
            left: Math.round(rect.left),
            top: Math.round(rect.top),
            width: Math.round(rect.width),
            height: Math.round(rect.height)
          },
          ts: Date.now()
        };
        window.__pgPendingStoryAnim = animPayload;
        try {
          sessionStorage.setItem('pg_story_publish_anim', JSON.stringify({
            storyId: animPayload.storyId,
            story: data.story,
            dataUrl: animThumbUrl || '',
            rect: animPayload.rect,
            ts: animPayload.ts
          }));
        } catch (se) {}
        if (window.spaNavigate) window.spaNavigate('/feed');
        else window.location.href = '/feed';
      } catch (err) {
        isPublishing = false;
        publishBtn.disabled = false;
        publishBtn.classList.remove('is-busy');
        if (window.showAppToast) window.showAppToast((err && err.message) ? err.message : cfg.networkError);
      }
    });
  }

  var onWinResize = function() {
    if (!screenEl || !document.body.contains(screenEl)) {
      window.removeEventListener('resize', onWinResize);
      return;
    }
    layoutBaseImage();
  };
  window.addEventListener('resize', onWinResize);

  loadLatestDraft();
})();
`;

  return layout(`${t.common.appName} - ${t.stories.publishTitle}`, body, script, t, theme);
}
