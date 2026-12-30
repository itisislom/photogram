import { renderSkeleton } from './motion';
import { escapeHtml, safeJsonForScript, MORE_DOTS_ICON, POST_SOUND_ON_ICON, POST_MUSIC_MINI_ICON } from './layout';
import { CLOSE_ICON } from './nav';
import { SEND_COMMENT_ICON, COMMENT_HEART_ICON, REPLY_CHEVRON_ICON, REPLY_ARROW_ICON, PIN_COMMENT_ICON, DELETE_COMMENT_ICON, AUTHOR_HEART_MINI_ICON } from './commentsModal';
import { GIF_BUTTON_ICON } from './gifPicker';
import { SHARE_ICON } from './share';
import { Translations } from '../languages/types';
import { ru } from '../languages/ru';
import { getClientDateFormat, getCompactCountUnits } from '../languages';

const HEART_ICON = `<svg class="heart-icon-svg" viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"/></svg>`;
const HEART_BURST_ICON = `<svg viewBox="0 0 24 24" width="80" height="80" fill="#FFFFFF" stroke="#FFFFFF" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" style="filter: drop-shadow(0 4px 14px rgba(0,0,0,0.35));"><path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"/></svg>`;
const CAROUSEL_PREV_ICON = `<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><polyline points="15 18 9 12 15 6"/></svg>`;
const CAROUSEL_NEXT_ICON = `<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><polyline points="9 18 15 12 9 6"/></svg>`;

export interface PostModalScriptOptions {
  currentUserId: number;
  isAdmin?: boolean;
  canAdminEdit?: boolean;
  defaultAuthorId?: number;
  defaultAuthorUsername?: string;
  defaultAuthorVerified?: boolean;
  profileMode?: boolean;
  interceptPostLinks?: boolean;
}

export function renderPostModalHtml(t: Translations = ru, hasCurrentUser: boolean = true): string {
  return `
  <div class="modal-backdrop" id="viewPostModal">
    <div class="modal-content post-view-modal-content">
      <div class="post-view-header">
        <button class="post-view-back-btn" id="closeViewPostBtn" type="button" aria-label="${escapeHtml(t.common.close)}">
          <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><line x1="19" y1="12" x2="5" y2="12"/><polyline points="12 19 5 12 12 5"/></svg>
        </button>
        <div class="post-view-author-link">
          <a id="viewPostAuthorAvatarLink" href="/explore" class="post-view-author-avatar-link">
            <div class="post-view-header-avatar" id="viewPostAuthorAvatar"></div>
          </a>
          <div class="post-view-author-col">
            <a id="viewPostAuthorLink" href="/explore" class="post-view-author-name-link">
              <span class="post-view-header-author" id="viewPostAuthorName"></span>
            </a>
            <a href="/explore" class="post-header-music post-header-music-link" id="viewPostMusicSubtitle" style="display:none;">
              <img class="post-header-music-cover" id="viewPostMusicCover" src="" alt="" style="display:none;">
              <span class="post-header-music-icon" id="viewPostMusicIcon">${POST_MUSIC_MINI_ICON}</span>
              <span class="post-header-music-marquee" id="viewPostMusicMarquee">
                <span class="post-header-music-track" id="viewPostMusicText"></span>
              </span>
              <span class="post-music-source">iTunes</span>
            </a>
          </div>
        </div>
        <div class="post-view-header-actions">
          <button class="post-more-btn" id="viewPostMoreBtn" type="button" data-post-more-img="" data-post-more-id="" data-post-more-user="" data-post-more-owner="0" data-post-more-delete="0" aria-label="${escapeHtml(t.post.moreOptions)}" title="${escapeHtml(t.post.moreOptions)}">${MORE_DOTS_ICON}</button>
        </div>
      </div>
      <div class="post-view-scroll-body">
        <div class="post-view-image-wrap" id="viewPostImageWrap">
          <img id="viewPostImg" class="post-view-image is-pending" decoding="sync" alt="${escapeHtml(t.profile.postsTab)}">
          <div class="pg-carousel-host" id="viewPostCarouselHost" style="display:none;"></div>
          <div class="post-like-burst" id="likeBurstIcon">
            ${HEART_BURST_ICON}
          </div>
          <button type="button" class="post-music-sound-btn post-music-sound-corner" id="viewPostMusicToggleBtn" data-music-toggle-post="" style="display:none;" aria-label="${escapeHtml(t.post.muteMusic)}">${POST_SOUND_ON_ICON}</button>
        </div>
        <div class="pg-carousel-dots post-view-carousel-dots" id="viewPostCarouselDots" style="display:none;"></div>
        <div class="post-view-actions">
          <button class="post-like-btn" id="viewPostLikeBtn" type="button" aria-label="${escapeHtml(t.common.likesCount(1))}">
            ${HEART_ICON}
          </button>
          ${hasCurrentUser ? `<button class="post-share-btn" id="viewPostShareBtn" type="button" aria-label="${escapeHtml(t.share.ariaShare)}" title="${escapeHtml(t.share.title)}">${SHARE_ICON}<span class="post-share-count" id="viewPostSharesCount"></span></button>` : ''}
        </div>
        <div class="post-likes-count" id="viewPostLikesCount">${t.common.likesCount(0)}</div>
        <div class="post-view-meta">
          <div class="post-view-caption" id="viewPostCaption"></div>
          <div class="post-view-date" id="viewPostDate"></div>
        </div>

        <div class="post-view-comments-section">
          <div class="post-comments-header">
            <span>${escapeHtml(t.comments.title)} (<span id="viewPostCommentsCount">0</span>)</span>
          </div>
          <div class="post-comments-list" id="viewPostCommentsList">
            ${renderSkeleton('comments', 3)}
          </div>
        </div>

        <div class="post-view-related-section" id="viewPostRelatedSection" style="display:none;">
          <div class="post-related-header">
            <span>${escapeHtml(t.recommendations.relatedPosts)}</span>
          </div>
          <div class="post-related-grid" id="viewPostRelatedGrid"></div>
        </div>
      </div>
      <div class="comments-reply-bar" id="viewPostReplyBar" style="display:none;">
        <span class="comments-reply-bar-icon">${REPLY_ARROW_ICON}</span>
        <span class="comments-reply-bar-text" id="viewPostReplyBarText"></span>
        <button type="button" class="comments-reply-bar-close" id="viewPostReplyCancelBtn" aria-label="${escapeHtml(t.common.cancel)}">
          <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><line x1="18" y1="6" x2="6" y2="18"></line><line x1="6" y1="6" x2="18" y2="18"></line></svg>
        </button>
      </div>
      <div class="comment-input-form" id="viewPostCommentForm">
        <div class="comment-input pg-ce-input" id="viewPostCommentInput" contenteditable="plaintext-only" role="textbox" aria-multiline="false" inputmode="text" enterkeyhint="send" data-placeholder="${escapeHtml(t.comments.inputPlaceholder)}" data-maxlength="500" aria-label="${escapeHtml(t.comments.inputPlaceholder)}"></div>
        <button type="button" class="comment-gif-btn" id="viewPostCommentGifBtn" aria-label="${escapeHtml(t.gif.buttonLabel)}" title="${escapeHtml(t.gif.buttonLabel)}">${GIF_BUTTON_ICON}</button>
        <button type="button" class="comment-submit-btn" id="viewPostCommentSubmitBtn" aria-label="${escapeHtml(t.comments.send)}" title="${escapeHtml(t.comments.send)}" disabled>${SEND_COMMENT_ICON}</button>
      </div>
    </div>
  </div>

  <div class="modal-backdrop" id="deletePostModal">
    <div class="modal-content">
      <div class="modal-header">
        <h3 class="modal-title">${escapeHtml(t.profile.deletePostConfirmTitle)}</h3>
        <button class="modal-close" id="closeDeletePostModalBtn" type="button" aria-label="${escapeHtml(t.common.close)}">${CLOSE_ICON}</button>
      </div>
      <p style="font-size: 14px; color: #757575;">${escapeHtml(t.profile.deletePostConfirmDesc)}</p>
      <div id="deletePostError" class="auth-error"></div>
      <div style="display: flex; gap: 8px; margin-top: 8px;">
        <button class="btn btn-secondary btn-sm" id="cancelDeletePostBtn" style="flex:1;">${escapeHtml(t.common.cancel)}</button>
        <button class="btn btn-danger btn-sm" id="confirmDeletePostBtn" style="flex:1;">${escapeHtml(t.common.delete)}</button>
      </div>
    </div>
  </div>`;
}

export function renderPostModalScript(opts: PostModalScriptOptions, t: Translations = ru): string {
  const currentUserId = Math.max(0, Number(opts.currentUserId || 0));
  const modalI18n = safeJsonForScript({
    lang: t.code,
    compactUnits: getCompactCountUnits(t.code),
    dateFmt: getClientDateFormat(t.code),
    heartIcon: COMMENT_HEART_ICON,
    chevronIcon: REPLY_CHEVRON_ICON,
    pinIcon: PIN_COMMENT_ICON,
    deleteIcon: DELETE_COMMENT_ICON,
    authorHeartIcon: AUTHOR_HEART_MINI_ICON,
    justNow: t.common.justNow,
    minShort: t.common.minutesShort,
    hoursShort: t.common.hoursShort,
    daysShort: t.common.daysShort,
    emptyComments: t.comments.firstCommentPrompt,
    deleteBtn: t.common.delete,
    replyBtn: t.comments.reply,
    replyingTo: t.comments.replyingTo,
    showReplies: t.comments.showReplies,
    hideReplies: t.comments.hideReplies,
    pinBtn: t.comments.pin,
    unpinBtn: t.comments.unpin,
    pinnedLabel: t.comments.pinned,
    likedByAuthor: t.comments.likedByAuthor,
    loading: t.comments.loading,
    networkError: t.common.networkError,
    sendBtn: t.comments.send,
    deleteCommentTitle: t.comments.deleteTitle,
    deleteCommentConfirm: t.comments.deleteConfirm,
    cancelBtn: t.common.cancel,
    noPostsText: t.profile.noPosts,
    notInterested: t.recommendations.notInterested,
    postHidden: t.recommendations.postHidden,
    attention: t.common.attention,
    editedLabel: t.messages.editedLabel
  });

  return `
${currentUserId > 0 ? `window.__pgStoriesCurrentUserId = ${currentUserId};` : ''}
(function() {
  if (typeof window.__pgPostModalCleanup === 'function') {
    try { window.__pgPostModalCleanup(); } catch (ce) {}
  }
  var cleanups = [];
  window.__pgPostModalCleanup = function() {
    for (var ci = 0; ci < cleanups.length; ci++) {
      try { cleanups[ci](); } catch (ce2) {}
    }
    cleanups = [];
  };

  var i18n = ${modalI18n};
  var isAdmin = ${opts.isAdmin ? 'true' : 'false'};
  var canAdminEdit = ${opts.canAdminEdit ? 'true' : 'false'};
  var currentUserId = ${currentUserId};
  var defaultAuthorId = ${Math.max(0, Number(opts.defaultAuthorId || 0))};
  var defaultAuthorUsername = ${safeJsonForScript(opts.defaultAuthorUsername || '')};
  var defaultAuthorVerified = '${opts.defaultAuthorVerified ? '1' : '0'}';
  var profileMode = ${opts.profileMode ? 'true' : 'false'};
  var interceptPostLinks = ${opts.interceptPostLinks ? 'true' : 'false'};
  var postModalFetchSeq = 0;

  function syncBodyOverflow() {
    if (document.querySelector('.modal-backdrop.visible, .comments-sheet-backdrop.visible')) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
    }
  }

  var viewModal = document.getElementById('viewPostModal');
  var closeViewBtn = document.getElementById('closeViewPostBtn');
  var viewImg = document.getElementById('viewPostImg');
  var viewImageWrap = document.getElementById('viewPostImageWrap');
  var viewLikeBtn = document.getElementById('viewPostLikeBtn');
  var viewLikesCount = document.getElementById('viewPostLikesCount');
  var likeBurst = document.getElementById('likeBurstIcon');
  var viewCaption = document.getElementById('viewPostCaption');
  var viewDate = document.getElementById('viewPostDate');
  var viewCommentsCount = document.getElementById('viewPostCommentsCount');
  var viewCommentsList = document.getElementById('viewPostCommentsList');
  var viewCommentForm = document.getElementById('viewPostCommentForm');
  var viewCommentInput = document.getElementById('viewPostCommentInput');
  var viewCommentSubmitBtn = document.getElementById('viewPostCommentSubmitBtn');
  var viewReplyBar = document.getElementById('viewPostReplyBar');
  var viewReplyBarText = document.getElementById('viewPostReplyBarText');
  var viewReplyCancelBtn = document.getElementById('viewPostReplyCancelBtn');
  var viewAuthorLink = document.getElementById('viewPostAuthorLink');
  var viewAuthorAvatarLink = document.getElementById('viewPostAuthorAvatarLink');
  var viewAuthorAvatar = document.getElementById('viewPostAuthorAvatar');
  var viewAuthorName = document.getElementById('viewPostAuthorName');
  var openDeleteBtn = document.getElementById('openDeletePostModalBtn');
  var viewPostMoreBtn = document.getElementById('viewPostMoreBtn');
  var activePostId = null;
  var currentPostAuthor = null;
  var pendingFocusCommentId = 0;
  var pendingFocusComments = false;
  var pendingRestoreScrollTop = 0;
  var pendingProfileScrollY = 0;
  var activePostDataset = null;
  var chatReturnUseHistoryBack = false;
  var isLiking = false;
  var isSubmittingComment = false;
  var likingCommentIds = {};
  var pinningCommentIds = {};
  var replyingTo = null;
  var activeCommentCtx = null;
  var commentHoldTimer = null;
  var commentHoldFired = false;
  var commentHoldStartX = 0;
  var commentHoldStartY = 0;
  var likeBurstTimer = null;

  function getEventCoords(e, container) {
    var touch = (e.changedTouches && e.changedTouches[0]) || (e.touches && e.touches[0]);
    var clientX = touch ? touch.clientX : e.clientX;
    var clientY = touch ? touch.clientY : e.clientY;
    var rect = container.getBoundingClientRect();
    var rawX = (clientX != null ? clientX : (rect.left + rect.width / 2)) - rect.left;
    var rawY = (clientY != null ? clientY : (rect.top + rect.height / 2)) - rect.top;
    var x = Math.max(20, Math.min(rect.width - 20, rawX));
    var y = Math.max(20, Math.min(rect.height - 20, rawY));
    return { x: x, y: y };
  }

  function updateAuthorHeader(username, avatarKey, isVerified) {
    var authorHref = '/u/' + encodeURIComponent(username);
    if (viewAuthorLink) viewAuthorLink.href = authorHref;
    if (viewAuthorAvatarLink) viewAuthorAvatarLink.href = authorHref;
    if (viewAuthorName) {
      var badge = (Number(isVerified) === 1 && window.renderVerifiedBadge) ? window.renderVerifiedBadge(13.5) : '';
      viewAuthorName.innerHTML = escapeHtmlClient(username) + badge;
    }
    if (viewAuthorAvatar) {
      viewAuthorAvatar.setAttribute('data-story-username', String(username || ''));
      var curAvatarImg = viewAuthorAvatar.querySelector('img');
      if (avatarKey) {
        var nextAvatarSrc = '/media/' + encodeURIComponent(avatarKey);
        if (!curAvatarImg || curAvatarImg.getAttribute('src') !== nextAvatarSrc) {
          viewAuthorAvatar.innerHTML = '<img src="' + nextAvatarSrc + '" alt="' + escapeHtmlClient(username) + '" decoding="sync">';
        }
      } else {
        var init = (username || '?').charAt(0).toUpperCase();
        viewAuthorAvatar.innerHTML = '<span>' + escapeHtmlClient(init) + '</span>';
      }
      if (window.pgStories && window.pgStories.hydrateRings && viewModal) {
        window.pgStories.hydrateRings(viewModal);
      }
    }
  }

  function escapeHtmlClient(str) {
    if (!str) return '';
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function renderMentions(text) {
    var safe = escapeHtmlClient(text);
    safe = safe.replace(/(^|[^a-zA-Zа-яА-ЯёЁәіңғүұқөһӘІҢҒҮҰҚӨҺ0-9_&\\/])#([a-zA-Zа-яА-ЯёЁәіңғүұқөһӘІҢҒҮҰҚӨҺ0-9_]{2,40})(?![a-zA-Zа-яА-ЯёЁәіңғүұқөһӘІҢҒҮҰҚӨҺ0-9_])/g, function(match, pre, tag) {
      if (!/[a-zA-Zа-яА-ЯёЁәіңғүұқөһӘІҢҒҮҰҚӨҺ]/.test(tag)) return match;
      return pre + '<a href="/exploretag?tag=' + encodeURIComponent(tag.toLowerCase()) + '" class="caption-hashtag">#' + tag + '</a>';
    });
    return safe.replace(/@([a-z0-9._]{3,24})/gi, '<a href="/u/$1" class="mention-link">@$1</a>');
  }

  function parseDateClient(dateStr) {
    if (!dateStr) return new Date();
    var s = String(dateStr).trim();
    if (s.indexOf('T') !== -1) {
      return new Date(s.indexOf('Z') !== -1 ? s : s + 'Z');
    }
    return new Date(s.replace(' ', 'T') + 'Z');
  }

  function formatShortDateClient(d) {
    var fmt = i18n.dateFmt;
    var day = d.getDate();
    var month = (fmt && fmt.monthsShort && fmt.monthsShort[d.getMonth()]) || '';
    if (fmt && fmt.fullPattern === 'mdy') return month + ' ' + day;
    return day + ' ' + month;
  }

  function formatFullDateClient(d) {
    var fmt = i18n.dateFmt;
    var day = d.getDate();
    var month = (fmt && fmt.monthsLong && fmt.monthsLong[d.getMonth()]) || '';
    var year = d.getFullYear();
    if (fmt && fmt.fullPattern === 'mdy') return month + ' ' + day + ', ' + year;
    return day + ' ' + month + ' ' + year + ((fmt && fmt.yearSuffix) || '');
  }

  function formatCommentTime(dateStr) {
    try {
      var d = parseDateClient(dateStr);
      if (isNaN(d.getTime())) return dateStr;
      var now = Date.now();
      var diff = Math.floor((now - d.getTime()) / 1000);
      if (diff < 60) return i18n.justNow;
      if (diff < 3600) return Math.floor(diff / 60) + ' ' + i18n.minShort;
      if (diff < 86400) return Math.floor(diff / 3600) + ' ' + i18n.hoursShort;
      if (diff < 7 * 86400) return Math.floor(diff / 86400) + ' ' + i18n.daysShort;
      return formatShortDateClient(d);
    } catch (e) {
      return dateStr;
    }
  }

  function updateCommentsCountUI(count) {
    if (viewCommentsCount) viewCommentsCount.textContent = count;
    if (activePostId) {
      var gridBtn = document.querySelector('.post-item-btn[data-post-id="' + activePostId + '"]');
      if (gridBtn) {
        gridBtn.dataset.commentsCount = count;
      }
    }
  }

  function formatCompactCountClient(count) {
    var raw = Number(count);
    if (!isFinite(raw) || raw <= 0) return '0';
    var n = Math.floor(raw);
    if (n < 1000) return String(n);
    var u = i18n.compactUnits || { k: 'K', m: 'M', b: 'B' };
    var sep = i18n.lang === 'en' ? '' : ' ';
    function fmt(val, unit) {
      var rounded = val >= 100 ? Math.floor(val) : Math.floor(val * 10) / 10;
      var s = (rounded % 1 === 0) ? String(rounded) : rounded.toFixed(1).replace(/\\.0$/, '');
      return s + sep + unit;
    }
    if (n >= 1000000000) return fmt(n / 1000000000, u.b);
    if (n >= 1000000) return fmt(n / 1000000, u.m);
    return fmt(n / 1000, u.k);
  }

  function renderAuthorLikedBadgeHtml(likedByAuthor) {
    if (!likedByAuthor || !currentPostAuthor) return '';
    var init = escapeHtmlClient((currentPostAuthor.display_name || currentPostAuthor.username || '?').charAt(0).toUpperCase());
    var av = currentPostAuthor.avatar_key
      ? '<img src="/media/' + encodeURIComponent(currentPostAuthor.avatar_key) + '" alt="' + escapeHtmlClient(currentPostAuthor.username || '') + '">'
      : '<span>' + init + '</span>';
    return '<span class="comment-author-liked-badge" title="' + escapeHtmlClient(i18n.likedByAuthor) + '" aria-label="' + escapeHtmlClient(i18n.likedByAuthor) + '">' +
      '<span class="comment-author-liked-avatar">' + av + '</span>' +
      '<span class="comment-author-liked-heart">' + i18n.authorHeartIcon + '</span>' +
    '</span>';
  }

  function renderCommentLikeBtn(commentId, isLiked, likesCount, likedByAuthor) {
    var cnt = Number(likesCount) || 0;
    var cntTxt = cnt > 0 ? escapeHtmlClient(formatCompactCountClient(cnt)) : '';
    return '<div class="comment-like-cluster">' +
      renderAuthorLikedBadgeHtml(Boolean(likedByAuthor)) +
      '<button type="button" class="comment-like-btn' + (isLiked ? ' liked' : '') + '" data-like-comment-id="' + commentId + '" aria-pressed="' + (isLiked ? 'true' : 'false') + '">' +
        i18n.heartIcon +
        '<span class="comment-like-count">' + cntTxt + '</span>' +
      '</button>' +
    '</div>';
  }

  function renderPinnedBadgeHtml() {
    return '<div class="comment-pinned-badge">' + i18n.pinIcon + '<span>' + escapeHtmlClient(i18n.pinnedLabel) + '</span></div>';
  }

  function closeCommentCtxMenu() {
    if (activeCommentCtx && activeCommentCtx.menu && window.pgMenuLock) {
      window.pgMenuLock.close(activeCommentCtx.menu);
    }
    if (activeCommentCtx && activeCommentCtx.backdrop && activeCommentCtx.backdrop.parentNode) {
      activeCommentCtx.backdrop.parentNode.removeChild(activeCommentCtx.backdrop);
    }
    if (activeCommentCtx && activeCommentCtx.menu && activeCommentCtx.menu.parentNode) {
      activeCommentCtx.menu.parentNode.removeChild(activeCommentCtx.menu);
    }
    activeCommentCtx = null;
  }

  function applyPinnedCommentUI(commentId, isPinned) {
    if (!viewCommentsList) return;
    viewCommentsList.querySelectorAll('.comment-item[data-is-pinned="1"]').forEach(function(el) {
      el.setAttribute('data-is-pinned', '0');
      var b = el.querySelector('.comment-pinned-badge');
      if (b) b.remove();
    });
    if (!isPinned || !commentId) return;
    var item = document.getElementById('commentItem_' + commentId);
    if (!item) return;
    item.setAttribute('data-is-pinned', '1');
    var wrap = item.querySelector('.comment-content-wrap');
    if (wrap && !wrap.querySelector('.comment-pinned-badge')) {
      var tmp = document.createElement('div');
      tmp.innerHTML = renderPinnedBadgeHtml();
      if (tmp.firstChild) wrap.insertBefore(tmp.firstChild, wrap.firstChild);
    }
    var thread = item.closest('.comment-thread');
    if (thread && thread.parentNode === viewCommentsList && viewCommentsList.firstChild !== thread) {
      viewCommentsList.insertBefore(thread, viewCommentsList.firstChild);
      viewCommentsList.scrollTop = 0;
    }
  }

  async function togglePinComment(commentId) {
    if (!commentId || pinningCommentIds[commentId]) return;
    pinningCommentIds[commentId] = true;
    try {
      var res = await fetch('/api/posts/comment/pin', {
        method: 'POST',
        credentials: 'same-origin',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ comment_id: commentId })
      });
      var data = await res.json();
      if (res.ok && data && data.success) {
        applyPinnedCommentUI(commentId, Boolean(data.is_pinned));
      } else if (res.status === 401 || (data && data.error && data.error.includes('авториз'))) {
        if (window.showAppAlert) window.showAppAlert({ isAuth: true, message: data ? data.error : '' });
      } else if (window.showAppAlert) {
        window.showAppAlert({ message: (data && data.error) || i18n.networkError });
      }
    } catch (e) {
      if (window.showAppAlert) window.showAppAlert({ message: i18n.networkError });
    } finally {
      delete pinningCommentIds[commentId];
    }
  }

  function confirmDeleteComment(commentId) {
    if (!commentId || isNaN(commentId)) return;
    async function doDeleteComment() {
      try {
        var res = await fetch('/api/posts/comment/delete', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ comment_id: commentId })
        });
        var data = await res.json();
        if (res.ok && data.success) {
          var item = document.getElementById('commentItem_' + commentId);
          if (item) {
            var parentIdAttr = parseInt(item.getAttribute('data-comment-parent-id') || '0', 10);
            var parentThread = item.closest('.comment-thread');
            if (parentIdAttr > 0) {
              item.remove();
              if (parentThread) updateThreadToggleLabel(parentThread);
            } else if (parentThread) {
              parentThread.remove();
            } else {
              item.remove();
            }
          }
          if (replyingTo && Number(replyingTo.rootId) === Number(commentId)) {
            cancelReplyMode();
          }
          updateCommentsCountUI(data.comments_count);
          if (viewCommentsList && !viewCommentsList.querySelector('.comment-thread')) {
            viewCommentsList.innerHTML = '<div class="comment-empty-text">' + escapeHtmlClient(i18n.emptyComments) + '</div>';
          }
        } else {
          if (res.status === 401 || (data && data.error && data.error.includes('авториз'))) {
            if (window.showAppAlert) window.showAppAlert({ isAuth: true, message: data ? data.error : '' });
          } else {
            if (window.showAppAlert) window.showAppAlert({ message: data ? data.error : escapeHtmlClient(i18n.networkError) });
          }
        }
      } catch (err) {
        if (window.showAppAlert) window.showAppAlert({ message: escapeHtmlClient(i18n.networkError) });
      }
    }

    if (window.showAppConfirm) {
      window.showAppConfirm({
        title: i18n.deleteCommentTitle,
        message: i18n.deleteCommentConfirm,
        okText: i18n.deleteBtn,
        cancelText: i18n.cancelBtn,
        onOk: doDeleteComment
      });
    } else {
      doDeleteComment();
    }
  }

  function openCommentCtxMenu(itemEl, clientX, clientY, fromTouch) {
    closeCommentCtxMenu();
    if (!itemEl) return;
    var canPin = itemEl.getAttribute('data-can-pin') === '1';
    var canDelete = itemEl.getAttribute('data-can-delete') === '1';
    if (!canPin && !canDelete) return;
    var cid = parseInt(itemEl.getAttribute('data-comment-id') || '0', 10);
    if (!cid) return;
    var isPinned = itemEl.getAttribute('data-is-pinned') === '1';
    var now = Date.now();
    var ctxState = {
      backdrop: null,
      menu: null,
      openedAt: now,
      ignoreClickUntil: fromTouch ? (now + 1400) : 0,
      ignoreContextUntil: fromTouch ? (now + 1400) : 0
    };

    var backdrop = document.createElement('div');
    backdrop.className = 'comment-ctx-backdrop';
    backdrop.addEventListener('click', function(ev) {
      if (Date.now() < ctxState.ignoreClickUntil) {
        ev.preventDefault();
        ev.stopPropagation();
        return;
      }
      closeCommentCtxMenu();
    });
    backdrop.addEventListener('touchstart', function(ev) {
      if (Date.now() - ctxState.openedAt < 140) return;
      if (ev.cancelable) ev.preventDefault();
      closeCommentCtxMenu();
    }, { passive: false });
    backdrop.addEventListener('contextmenu', function(ev) {
      ev.preventDefault();
      if (Date.now() < ctxState.ignoreContextUntil) return;
      closeCommentCtxMenu();
    });

    var menu = document.createElement('div');
    menu.className = 'comment-ctx-menu';
    menu.setAttribute('role', 'menu');
    menu.addEventListener('contextmenu', function(ev) {
      ev.preventDefault();
    });

    if (canPin) {
      var btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'comment-ctx-btn';
      btn.setAttribute('role', 'menuitem');
      btn.innerHTML = i18n.pinIcon + '<span>' + escapeHtmlClient(isPinned ? i18n.unpinBtn : i18n.pinBtn) + '</span>';
      btn.addEventListener('click', function() {
        closeCommentCtxMenu();
        togglePinComment(cid);
      });
      menu.appendChild(btn);
    }

    if (canDelete) {
      var delCtxBtn = document.createElement('button');
      delCtxBtn.type = 'button';
      delCtxBtn.className = 'comment-ctx-btn is-danger';
      delCtxBtn.setAttribute('role', 'menuitem');
      delCtxBtn.innerHTML = (i18n.deleteIcon || '') + '<span>' + escapeHtmlClient(i18n.deleteBtn) + '</span>';
      delCtxBtn.addEventListener('click', function() {
        closeCommentCtxMenu();
        confirmDeleteComment(cid);
      });
      menu.appendChild(delCtxBtn);
    }

    document.body.appendChild(backdrop);
    document.body.appendChild(menu);

    var mw = menu.offsetWidth || 180;
    var mh = menu.offsetHeight || 56;
    var left = Math.max(12, Math.min(window.innerWidth - mw - 12, (clientX || window.innerWidth / 2) - mw / 2));
    var top = Math.max(12, Math.min(window.innerHeight - mh - 12, (clientY || window.innerHeight / 2) - mh - 18));
    menu.style.left = left + 'px';
    menu.style.top = top + 'px';
    ctxState.backdrop = backdrop;
    ctxState.menu = menu;
    activeCommentCtx = ctxState;
    if (window.pgMenuLock) {
      window.pgMenuLock.open(menu, closeCommentCtxMenu, { guardMs: fromTouch ? 240 : 80 });
    }
  }

  function cancelReplyMode() {
    replyingTo = null;
    if (viewReplyBar) viewReplyBar.style.display = 'none';
    if (viewReplyBarText) viewReplyBarText.textContent = '';
  }

  function startReplyMode(rootId, targetUsername, isNestedReply) {
    if (!rootId || !targetUsername) return;
    replyingTo = { rootId: Number(rootId), username: String(targetUsername) };
    if (viewReplyBarText) {
      viewReplyBarText.textContent = String(i18n.replyingTo || '@{username}').replace('{username}', targetUsername);
    }
    if (viewReplyBar) viewReplyBar.style.display = 'flex';
    if (viewCommentInput) {
      if (isNestedReply) {
        var prefix = '@' + targetUsername + ' ';
        var curVal = viewCommentInput.value || '';
        if (curVal.toLowerCase().indexOf(prefix.toLowerCase()) !== 0) {
          viewCommentInput.value = prefix + curVal.replace(/^@[a-z0-9._]{3,24}\\s+/i, '');
        }
        if (viewCommentSubmitBtn) {
          var v = viewCommentInput.value.trim();
          viewCommentSubmitBtn.disabled = !(v.length > 0 && v.length <= 500);
          if (!viewCommentSubmitBtn.disabled) viewCommentSubmitBtn.classList.add('active');
        }
      }
      viewCommentInput.focus();
      try {
        viewCommentInput.setSelectionRange(viewCommentInput.value.length, viewCommentInput.value.length);
      } catch (e) {}
    }
  }

  function renderSingleCommentHtml(c, isReply, rootId) {
    var initial = escapeHtmlClient((c.display_name || c.username || '?').charAt(0).toUpperCase());
    var avatarHtml = c.avatar_key
      ? '<img src="/media/' + encodeURIComponent(c.avatar_key) + '" alt="' + escapeHtmlClient(c.username) + '">'
      : '<span>' + initial + '</span>';

    var replyBtn = '<button type="button" class="comment-reply-btn" data-reply-root-id="' + rootId + '" data-reply-username="' + escapeHtmlClient(c.username) + '" data-reply-nested="' + (isReply ? '1' : '0') + '">' + escapeHtmlClient(i18n.replyBtn) + '</button>';

    var badge = (Number(c.is_verified) === 1 && window.renderVerifiedBadge) ? window.renderVerifiedBadge(13) : '';
    var timeTxt = c._justNow ? escapeHtmlClient(i18n.justNow) : formatCommentTime(c.created_at);
    var isPinned = !isReply && Boolean(c.is_pinned);
    var canPin = !isReply && Boolean(c.can_pin);
    var canDelete = Boolean(c.can_delete);
    var gifUrl = window.pgParseGifComment ? window.pgParseGifComment(c.content) : null;
    var bodyHtml = gifUrl
      ? '<div><a href="/u/' + encodeURIComponent(c.username) + '" class="comment-author-name">' + escapeHtmlClient(c.username) + badge + '</a></div>' +
        '<div class="comment-gif-wrap">' + window.pgGifHtml(gifUrl, 'comment-gif-img', { lazyPoster: true }) + '</div>'
      : '<div>' +
          '<a href="/u/' + encodeURIComponent(c.username) + '" class="comment-author-name">' + escapeHtmlClient(c.username) + badge + '</a>' +
          '<span class="comment-text">' + renderMentions(c.content) + '</span>' +
        '</div>';
    return '<div class="comment-item' + (isReply ? ' is-reply' : '') + '" id="commentItem_' + c.id + '" data-comment-id="' + c.id + '" data-comment-parent-id="' + (isReply ? rootId : 0) + '" data-can-pin="' + (canPin ? '1' : '0') + '" data-can-delete="' + (canDelete ? '1' : '0') + '" data-is-pinned="' + (isPinned ? '1' : '0') + '">' +
      '<a href="/u/' + encodeURIComponent(c.username) + '" class="comment-avatar' + (isReply ? ' is-reply-avatar' : '') + '">' + avatarHtml + '</a>' +
      '<div class="comment-content-wrap">' +
        (isPinned ? renderPinnedBadgeHtml() : '') +
        bodyHtml +
        '<div class="comment-meta">' +
          '<span class="comment-time">' + timeTxt + '</span>' +
          replyBtn +
        '</div>' +
      '</div>' +
      renderCommentLikeBtn(c.id, Boolean(c.is_liked), c.likes_count || 0, Boolean(c.liked_by_author)) +
    '</div>';
  }

  function formatShowRepliesLabel(count) {
    return String(i18n.showReplies || '({n})').replace('{n}', formatCompactCountClient(count));
  }

  function renderRepliesBlockHtml(rootId, replies, expanded) {
    var cnt = replies.length;
    var label = expanded ? i18n.hideReplies : formatShowRepliesLabel(cnt);
    var repliesHtml = '';
    for (var j = 0; j < cnt; j++) {
      repliesHtml += renderSingleCommentHtml(replies[j], true, rootId);
    }
    return '<div class="comment-replies-block' + (expanded ? ' is-expanded' : '') + '" data-replies-for="' + rootId + '">' +
      '<button type="button" class="comment-replies-toggle" data-toggle-replies="' + rootId + '" aria-expanded="' + (expanded ? 'true' : 'false') + '">' +
        i18n.chevronIcon +
        '<span class="comment-replies-toggle-label">' + escapeHtmlClient(label) + '</span>' +
      '</button>' +
      '<div class="comment-replies-list" data-replies-list="' + rootId + '"' + (expanded ? '' : ' style="display:none;"') + '>' +
        repliesHtml +
      '</div>' +
    '</div>';
  }

  function updateThreadToggleLabel(threadEl) {
    if (!threadEl) return;
    var block = threadEl.querySelector('.comment-replies-block');
    if (!block) return;
    var listBox = block.querySelector('.comment-replies-list');
    var count = listBox ? listBox.querySelectorAll('.comment-item.is-reply').length : 0;
    if (count === 0) {
      block.remove();
      return;
    }
    var expanded = block.classList.contains('is-expanded');
    var btn = block.querySelector('.comment-replies-toggle');
    var lbl = block.querySelector('.comment-replies-toggle-label');
    if (btn) btn.setAttribute('aria-expanded', expanded ? 'true' : 'false');
    if (lbl) lbl.textContent = expanded ? i18n.hideReplies : formatShowRepliesLabel(count);
    if (listBox) listBox.style.display = expanded ? 'flex' : 'none';
  }

  function renderCommentsList(comments) {
    if (!viewCommentsList) return;
    if (!comments || comments.length === 0) {
      viewCommentsList.innerHTML = '<div class="comment-empty-text">' + escapeHtmlClient(i18n.emptyComments) + '</div>';
      return;
    }

    var roots = [];
    var repliesMap = {};
    var knownIds = {};
    for (var k = 0; k < comments.length; k++) {
      knownIds[String(comments[k].id)] = true;
    }
    for (var i = 0; i < comments.length; i++) {
      var c = comments[i];
      var pid = c.parent_id ? Number(c.parent_id) : 0;
      if (pid > 0 && knownIds[String(pid)]) {
        if (!repliesMap[String(pid)]) repliesMap[String(pid)] = [];
        repliesMap[String(pid)].push(c);
      } else {
        roots.push(c);
      }
    }

    var html = '';
    for (var r = 0; r < roots.length; r++) {
      var root = roots[r];
      var reps = repliesMap[String(root.id)] || [];
      html += '<div class="comment-thread" data-thread-id="' + root.id + '">' +
        renderSingleCommentHtml(root, false, root.id) +
        (reps.length > 0 ? renderRepliesBlockHtml(root.id, reps, false) : '') +
      '</div>';
    }

    viewCommentsList.innerHTML = html;
  }

  var commentsLoadSeq = 0;
  var prefetchedComments = null;
  var openSettledAt = 0;

  function requestComments(postId) {
    return fetch('/api/posts/comments?post_id=' + encodeURIComponent(postId));
  }

  function glideToComments(el, loadSeq, isTarget) {
    setTimeout(function() {
      var body = viewModal ? viewModal.querySelector('.post-view-scroll-body') : null;
      if (!body || loadSeq !== commentsLoadSeq || !el.isConnected || !viewModal.classList.contains('visible')) return;
      var box = body.getBoundingClientRect();
      var row = el.getBoundingClientRect();
      var lead = isTarget ? Math.max(12, (body.clientHeight - row.height) / 2) : 48;
      window.pgGlide(body, 'y', body.scrollTop + row.top - box.top - lead, {
        onEnd: function() {
          if (!isTarget) return;
          el.classList.add('is-highlighted');
          setTimeout(function() { el.classList.remove('is-highlighted'); }, 1900);
        }
      });
    }, Math.max(40, openSettledAt - performance.now()));
  }

  async function loadComments(postId, expectedCount) {
    if (!viewCommentsList) return;
    var loadSeq = ++commentsLoadSeq;
    var loadingTimer = null;
    if (expectedCount === 0) {
      renderCommentsList([]);
    } else {
      viewCommentsList.innerHTML = '';
      loadingTimer = setTimeout(function() {
        viewCommentsList.innerHTML = ${safeJsonForScript(renderSkeleton('comments', 3))};
      }, 120);
    }

    try {
      var ready = prefetchedComments && prefetchedComments.postId === String(postId) ? prefetchedComments.request : null;
      prefetchedComments = null;
      var res = await (ready || requestComments(postId));
      var data = await res.json();
      clearTimeout(loadingTimer);
      if (loadSeq !== commentsLoadSeq) return;
      if (res.ok && data.success) {
        currentPostAuthor = data.post_author || null;
        var hadSkeleton = Boolean(viewCommentsList.querySelector('.pg-skel'));
        renderCommentsList(data.comments || []);
        if (!hadSkeleton && data.comments && data.comments.length > 0) window.pgSoftIn(viewCommentsList, 320);
        updateCommentsCountUI(data.comments_count || 0);
        if (pendingFocusCommentId > 0 || pendingFocusComments) {
          var focusCid = pendingFocusCommentId;
          var focusAny = pendingFocusComments;
          pendingFocusCommentId = 0;
          pendingFocusComments = false;
          var targetCommentEl = focusCid > 0 ? document.getElementById('commentItem_' + focusCid) : null;
          if (targetCommentEl) {
            var repBlock = targetCommentEl.closest('.comment-replies-block');
            if (repBlock && !repBlock.classList.contains('is-expanded')) {
              repBlock.classList.add('is-expanded');
              updateThreadToggleLabel(repBlock.closest('.comment-thread'));
            }
            glideToComments(targetCommentEl, loadSeq, true);
          } else if (focusAny && viewCommentsList) {
            glideToComments(viewCommentsList, loadSeq, false);
          }
        } else if (pendingRestoreScrollTop > 0 && viewModal) {
          var rsTop = pendingRestoreScrollTop;
          pendingRestoreScrollTop = 0;
          var rsBody = viewModal.querySelector('.post-view-scroll-body');
          if (rsBody) {
            requestAnimationFrame(function() {
              rsBody.scrollTop = rsTop;
            });
          }
        }
      } else {
        viewCommentsList.innerHTML = '<div class="comment-empty-text">' + escapeHtmlClient(i18n.networkError) + '</div>';
      }
    } catch (err) {
      clearTimeout(loadingTimer);
      if (loadSeq !== commentsLoadSeq) return;
      viewCommentsList.innerHTML = '<div class="comment-empty-text">' + escapeHtmlClient(i18n.networkError) + '</div>';
    }
  }

  var deleteModal = document.getElementById('deletePostModal');
  var openDeleteBtn = document.getElementById('openDeletePostModalBtn');
  var closeDeleteModalBtn = document.getElementById('closeDeletePostModalBtn');
  var cancelDeleteBtn = document.getElementById('cancelDeletePostBtn');
  var confirmDeleteBtn = document.getElementById('confirmDeletePostBtn');
  var deleteError = document.getElementById('deletePostError');

  function formatLikes(count) {
    if (i18n.lang === 'en') {
      return count === 1 ? '1 like' : count + ' likes';
    }
    if (i18n.lang === 'uz') {
      return count + ' ta yoqdi';
    }
    if (i18n.lang === 'kz') {
      return count + ' ұнату';
    }
    if (count <= 0) return '0 отметок «Нравится»';
    var n = Math.abs(count) % 100;
    var n1 = n % 10;
    if (n > 10 && n < 20) return count + ' отметок «Нравится»';
    if (n1 > 1 && n1 < 5) return count + ' отметки «Нравится»';
    if (n1 === 1) return count + ' отметка «Нравится»';
    return count + ' отметок «Нравится»';
  }

  function updateLikeUI(isLiked, count) {
    if (viewLikeBtn) {
      if (isLiked) {
        viewLikeBtn.classList.add('liked');
      } else {
        viewLikeBtn.classList.remove('liked');
      }
    }
    if (viewLikesCount) {
      viewLikesCount.textContent = formatLikes(count);
    }
  }

  function showLikeBurst(x, y) {
    if (!likeBurst) return;
    if (typeof x === 'number' && typeof y === 'number') {
      likeBurst.style.left = x + 'px';
      likeBurst.style.top = y + 'px';
    } else {
      likeBurst.style.left = '50%';
      likeBurst.style.top = '50%';
    }
    likeBurst.classList.remove('active');
    void likeBurst.offsetWidth;
    likeBurst.classList.add('active');
    clearTimeout(likeBurstTimer);
    likeBurstTimer = setTimeout(function() {
      if (likeBurst) likeBurst.classList.remove('active');
    }, 600);
  }

  async function toggleLike(forceLikeOnly, x, y) {
    if (!activePostId || isLiking) return;

    var gridBtn = document.querySelector('.post-item-btn[data-post-id="' + activePostId + '"]');
    if (!gridBtn) return;

    var wasLiked = gridBtn.dataset.isLiked === '1';
    var prevCount = parseInt(gridBtn.dataset.likesCount, 10) || 0;

    if (forceLikeOnly && wasLiked) {
      showLikeBurst(x, y);
      return;
    }

    var newLiked = forceLikeOnly ? true : !wasLiked;
    var newCount = newLiked ? (prevCount + (wasLiked ? 0 : 1)) : Math.max(0, prevCount - 1);

    isLiking = true;
    gridBtn.dataset.isLiked = newLiked ? '1' : '0';
    gridBtn.dataset.likesCount = newCount;
    updateLikeUI(newLiked, newCount);
    if (newLiked) {
      showLikeBurst(x, y);
    }

    try {
      var res = await fetch('/api/posts/like', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ post_id: parseInt(activePostId, 10) })
      });
      var data = await res.json();
      if (res.ok && data.success) {
        var serverLiked = Boolean(data.liked);
        var serverCount = typeof data.likes_count === 'number' ? data.likes_count : newCount;
        gridBtn.dataset.isLiked = serverLiked ? '1' : '0';
        gridBtn.dataset.likesCount = serverCount;
        updateLikeUI(serverLiked, serverCount);
      } else {
        gridBtn.dataset.isLiked = wasLiked ? '1' : '0';
        gridBtn.dataset.likesCount = prevCount;
        updateLikeUI(wasLiked, prevCount);
        if (res.status === 401 || (data && data.error && data.error.includes('авториз'))) {
          if (window.showAppAlert) window.showAppAlert({ isAuth: true, message: data ? data.error : '' });
        }
      }
    } catch (err) {
      gridBtn.dataset.isLiked = wasLiked ? '1' : '0';
      gridBtn.dataset.likesCount = prevCount;
      updateLikeUI(wasLiked, prevCount);
    } finally {
      isLiking = false;
    }
  }

  function formatCaptionHtml(caption) {
    if (!caption) return '';
    var safe = escapeHtmlClient(caption);
    safe = safe.replace(/(^|[^a-zA-Zа-яА-ЯёЁәіңғүұқөһӘІҢҒҮҰҚӨҺ0-9_&\\/])#([a-zA-Zа-яА-ЯёЁәіңғүұқөһӘІҢҒҮҰҚӨҺ0-9_]{2,40})(?![a-zA-Zа-яА-ЯёЁәіңғүұқөһӘІҢҒҮҰҚӨҺ0-9_])/g, function(match, pre, tag) {
      if (!/[a-zA-Zа-яА-ЯёЁәіңғүұқөһӘІҢҒҮҰҚӨҺ]/.test(tag)) return match;
      return pre + '<a href="/exploretag?tag=' + encodeURIComponent(tag.toLowerCase()) + '" class="caption-hashtag">#' + tag + '</a>';
    });
    return safe.replace(/@([a-z0-9._]{3,24})/gi, '<a href="/u/$1" class="mention-link">@$1</a>');
  }

  async function loadRelatedPosts(postId) {
    var sec = document.getElementById('viewPostRelatedSection');
    var grid = document.getElementById('viewPostRelatedGrid');
    if (!sec || !grid) return;
    grid.innerHTML = '';
    sec.style.display = 'none';
    try {
      var res = await fetch('/api/posts/related?post_id=' + encodeURIComponent(postId));
      var data = await res.json();
      if (res.ok && data.posts && data.posts.length > 0) {
        var html = '';
        data.posts.forEach(function(p) {
          var avKey = p.author_avatar_key || p.avatar_key || '';
          var relMediaJson = Array.isArray(p.media) && p.media.length > 1
            ? JSON.stringify(p.media.map(function(m) {
                var mk = m.image_key || '';
                return '/media/' + encodeURIComponent(mk) + (mk.slice(-5) === '.webp' ? '?v=full' : '');
              }))
            : '';
          var relRatio = window.pgTileRatio(p.image_width, p.image_height);
          html += '<button type="button" class="post-related-item post-item-btn" ' +
            (relRatio ? 'style="aspect-ratio:' + relRatio.toFixed(4) + '" ' : '') +
            'data-post-id="' + p.id + '" ' +
            'data-author-id="' + p.user_id + '" ' +
            'data-author-username="' + escapeHtmlClient(p.username || '') + '" ' +
            'data-author-avatar="' + escapeHtmlClient(avKey) + '" ' +
            'data-author-verified="' + (Number(p.is_verified) === 1 ? '1' : '0') + '" ' +
            'data-image-key="' + escapeHtmlClient(p.image_key || '') + '" ' +
            'data-img="/media/' + encodeURIComponent(p.image_key) + '" ' +
            'data-media="' + escapeHtmlClient(relMediaJson) + '" ' +
            'data-img-w="' + (Number(p.image_width) || 0) + '" ' +
            'data-img-h="' + (Number(p.image_height) || 0) + '" ' +
            'data-caption="' + escapeHtmlClient(p.caption || '') + '" ' +
            'data-likes-count="' + (p.likes_count || 0) + '" ' +
            'data-comments-count="' + (p.comments_count || 0) + '" ' +
            'data-shares-count="' + (p.shares_count || 0) + '" ' +
            'data-is-liked="' + (p.is_liked ? '1' : '0') + '" ' +
            'data-date="' + escapeHtmlClient(p.created_at || '') + '" ' +
            'data-edited="' + (p.edited_at ? '1' : '0') + '" ' +
            'data-music-id="' + escapeHtmlClient(p.music_id || '') + '" ' +
            'data-music-title="' + escapeHtmlClient(p.music_title || '') + '" ' +
            'data-music-artist="' + escapeHtmlClient(p.music_artist || '') + '" ' +
            'data-music-cover="' + escapeHtmlClient(p.music_cover || '') + '" ' +
            'data-music-start="' + (p.music_start !== null && p.music_start !== undefined ? String(p.music_start) : '') + '" ' +
            'data-music-end="' + (p.music_end !== null && p.music_end !== undefined ? String(p.music_end) : '') + '">';
          html += '<img src="/media/' + encodeURIComponent(p.image_key) + '" loading="lazy" alt="Related">';
          html += '</button>';
        });
        grid.innerHTML = html;
        sec.style.display = 'block';
        window.pgSoftIn(sec, 320);
        if (window.initTelemetryObserver) window.initTelemetryObserver();
        grid.querySelectorAll('.post-related-item').forEach(function(item) {
          item.onclick = function() {
            openPost(this, { skipOverlayPush: Boolean(chatReturnTarget) });
            var scrollBody = viewModal.querySelector('.post-view-scroll-body');
            if (scrollBody) scrollBody.scrollTop = 0;
          };
        });
      }
    } catch (err) {}
  }

  var chatReturnTarget = '';

  function applyViewPostAspect(w, h) {
    if (!viewImageWrap) return;
    var nw = Number(w) || 0;
    var nh = Number(h) || 0;
    if (nw > 0 && nh > 0) {
      var ar = Math.max(9 / 16, Math.min(1.91, nw / nh));
      viewImageWrap.style.aspectRatio = ar.toFixed(4);
    } else {
      viewImageWrap.style.aspectRatio = '1 / 1';
    }
  }

  var viewPhotoSeq = 0;

  function readyPreviewSrc(btn) {
    var im = btn && typeof btn.querySelector === 'function' ? btn.querySelector('img') : null;
    return im && im.complete && im.naturalWidth > 0 ? { src: im.currentSrc || im.src, w: im.naturalWidth, h: im.naturalHeight } : null;
  }

  function showViewPhoto(img, fullSrc, preview, keepAspect) {
    var seq = viewPhotoSeq;
    img.decoding = 'sync';
    img.onload = function() {
      if (seq !== viewPhotoSeq) return;
      img.classList.remove('is-pending');
      if (!keepAspect && img.naturalWidth > 0) applyViewPostAspect(img.naturalWidth, img.naturalHeight);
    };
    img.onerror = function() {
      if (seq === viewPhotoSeq) img.classList.remove('is-pending');
    };
    img.classList.add('is-pending');
    if (preview && preview.src !== new URL(fullSrc, window.location.href).href) {
      img.src = preview.src;
      if (img.complete && img.naturalWidth > 0) img.classList.remove('is-pending');
      window.pgSwapImage(img, fullSrc, function() { return seq === viewPhotoSeq; });
    } else {
      img.src = fullSrc;
      if (img.complete && img.naturalWidth > 0) img.classList.remove('is-pending');
    }
  }

  function predecodePhoto(src, maxWaitMs) {
    if (!src) return Promise.resolve();
    var pre = new Image();
    pre.src = src;
    var ready = typeof pre.decode === 'function' ? pre.decode().catch(function() {}) : Promise.resolve();
    return Promise.race([ready, new Promise(function(resolve) { setTimeout(resolve, maxWaitMs); })]);
  }

  var viewCarouselHost = document.getElementById('viewPostCarouselHost');
  var viewCarouselDots = document.getElementById('viewPostCarouselDots');
  var viewMusicSubtitle = document.getElementById('viewPostMusicSubtitle');
  var viewMusicCover = document.getElementById('viewPostMusicCover');
  var viewMusicIcon = document.getElementById('viewPostMusicIcon');
  var viewMusicMarquee = document.getElementById('viewPostMusicMarquee');
  var viewMusicText = document.getElementById('viewPostMusicText');
  var viewMusicToggleBtn = document.getElementById('viewPostMusicToggleBtn');
  var viewMusicMarqueeRaf = null;

  function stopViewMusicMarquee() {
    if (viewMusicMarqueeRaf !== null) {
      cancelAnimationFrame(viewMusicMarqueeRaf);
      viewMusicMarqueeRaf = null;
    }
    if (viewMusicMarquee) {
      viewMusicMarquee.classList.remove('is-marquee');
      viewMusicMarquee.style.removeProperty('--pg-marquee-dist');
      viewMusicMarquee.style.removeProperty('--pg-marquee-dur');
    }
  }

  function syncViewMusicMarquee() {
    stopViewMusicMarquee();
    if (!viewMusicMarquee || !viewMusicText || !viewMusicSubtitle) return;
    if (viewMusicSubtitle.style.display === 'none') return;
    viewMusicMarqueeRaf = requestAnimationFrame(function() {
      viewMusicMarqueeRaf = requestAnimationFrame(function() {
        viewMusicMarqueeRaf = null;
        if (!viewModal || !viewModal.classList.contains('visible')) return;
        var boxW = viewMusicMarquee.clientWidth || 0;
        var txtW = viewMusicText.scrollWidth || 0;
        var overflow = txtW - boxW;
        if (boxW > 20 && overflow > 2) {
          var dist = Math.ceil(overflow + 8);
          var scrollSec = Math.max(3.6, Math.min(14, dist / 26));
          var totalSec = Math.round((scrollSec / 0.48) * 10) / 10;
          viewMusicMarquee.style.setProperty('--pg-marquee-dist', '-' + dist + 'px');
          viewMusicMarquee.style.setProperty('--pg-marquee-dur', totalSec + 's');
          viewMusicMarquee.classList.add('is-marquee');
        }
      });
    });
  }

  var onPostModalResize = function() {
    if (viewModal && viewModal.classList.contains('visible') && viewMusicSubtitle && viewMusicSubtitle.style.display !== 'none') {
      syncViewMusicMarquee();
    }
  };
  window.addEventListener('resize', onPostModalResize);
  cleanups.push(function() { window.removeEventListener('resize', onPostModalResize); });

  if (viewMusicToggleBtn) {
    viewMusicToggleBtn.addEventListener('click', function(e) {
      e.preventDefault();
      e.stopPropagation();
      if (window.pgPostMusic) window.pgPostMusic.toggleMute();
    });
  }

  function openPost(btn, opts) {
    if (!btn || !viewModal) return;
    if (window.__pgStopExploreMusicAudio) {
      try { window.__pgStopExploreMusicAudio(); } catch (ae) {}
    }
    clearTimeout(closedResetTimer);
    var scrollBody = viewModal.querySelector('.post-view-scroll-body');
    window.pgGlide.stop(scrollBody);
    var restoreScrollTop = (opts && typeof opts.restoreScrollTop === 'number' && opts.restoreScrollTop > 0) ? opts.restoreScrollTop : 0;
    pendingRestoreScrollTop = restoreScrollTop;
    if (scrollBody) scrollBody.scrollTop = restoreScrollTop;
    if (!(opts && opts.attachOverlay) && !(opts && opts.skipOverlayPush) && !viewModal.classList.contains('visible')) {
      pendingProfileScrollY = window.scrollY || document.documentElement.scrollTop || 0;
    }
    activePostId = btn.dataset.postId;
    activePostDataset = Object.assign({}, btn.dataset);
    viewPhotoSeq++;
    if (window.pgAmbient) window.pgAmbient.clear(viewImageWrap);
    var preview = readyPreviewSrc(btn);
    var hasDims = Number(btn.dataset.imgW) > 0 && Number(btn.dataset.imgH) > 0;
    applyViewPostAspect(hasDims ? btn.dataset.imgW : (preview ? preview.w : 0), hasDims ? btn.dataset.imgH : (preview ? preview.h : 0));

    var mediaUrls = [];
    if (btn.dataset.media) {
      try {
        var parsedM = JSON.parse(btn.dataset.media);
        if (Array.isArray(parsedM) && parsedM.length > 1) mediaUrls = parsedM;
      } catch (me) {}
    }

    if (mediaUrls.length > 1 && viewCarouselHost && viewCarouselDots) {
      viewImg.classList.add('is-hidden');
      viewImg.style.display = 'none';
      viewImg.removeAttribute('src');
      viewCarouselHost.style.display = 'block';
      viewCarouselDots.style.display = 'flex';
      var slidesHtml = '';
      var dotsHtml = '';
      for (var mi = 0; mi < mediaUrls.length; mi++) {
        var uSafe = escapeHtmlClient(mediaUrls[mi]);
        slidesHtml += '<div class="pg-carousel-slide" data-full-src="' + uSafe + '"><img class="post-view-image"' + (mi === 0 ? '' : ' src="' + uSafe + '" loading="lazy"') + ' alt=""></div>';
        dotsHtml += '<button type="button" class="pg-carousel-dot' + (mi === 0 ? ' active' : '') + '" aria-label="' + (mi + 1) + '"></button>';
      }
      viewCarouselHost.innerHTML =
        '<div class="pg-carousel-track">' + slidesHtml + '</div>' +
        '<div class="pg-carousel-counter">1/' + mediaUrls.length + '</div>' +
        '<button type="button" class="pg-carousel-prev" style="display:none;">' + ${safeJsonForScript(CAROUSEL_PREV_ICON)} + '</button>' +
        '<button type="button" class="pg-carousel-next">' + ${safeJsonForScript(CAROUSEL_NEXT_ICON)} + '</button>';
      viewCarouselDots.innerHTML = dotsHtml;
      var firstSlideImg = viewCarouselHost.querySelector('.post-view-image');
      if (firstSlideImg) showViewPhoto(firstSlideImg, mediaUrls[0], preview, hasDims);
      if (window.pgBindCarousel) {
        window.pgBindCarousel(viewImageWrap, {
          dotsEl: viewCarouselDots,
          onIndexChange: function(_idx, slideEl) {
            if (viewPostMoreBtn && slideEl && slideEl.dataset.fullSrc) {
              viewPostMoreBtn.setAttribute('data-post-more-img', slideEl.dataset.fullSrc);
            }
          }
        });
      }
    } else {
      if (viewCarouselHost) {
        viewCarouselHost.innerHTML = '';
        viewCarouselHost.style.display = 'none';
      }
      if (viewCarouselDots) {
        viewCarouselDots.innerHTML = '';
        viewCarouselDots.style.display = 'none';
      }
      if (viewImageWrap) viewImageWrap.removeAttribute('data-carousel-idx');
      viewImg.classList.remove('is-hidden');
      viewImg.style.display = '';
      showViewPhoto(viewImg, btn.dataset.img || '', preview, hasDims);
    }
    viewCaption.innerHTML = formatCaptionHtml(btn.dataset.caption || '');
    var likesCount = parseInt(btn.dataset.likesCount, 10) || 0;
    var isLiked = btn.dataset.isLiked === '1';
    updateLikeUI(isLiked, likesCount);

    var postAuthorId = Number(btn.dataset.authorId || defaultAuthorId || 0);
    var postAuthorUsername = btn.dataset.authorUsername || defaultAuthorUsername || '';
    var postAuthorAvatar = btn.dataset.authorAvatar || '';
    var postAuthorVerified = btn.dataset.authorVerified !== undefined ? btn.dataset.authorVerified : defaultAuthorVerified;

    updateAuthorHeader(postAuthorUsername, postAuthorAvatar, postAuthorVerified);

    var canOwnerAct = Number(postAuthorId) === Number(currentUserId) && Number(currentUserId) > 0;
    var canEditPost = btn.dataset.canEdit !== undefined ? (btn.dataset.canEdit === '1') : Boolean(canAdminEdit || canOwnerAct);
    var canDeletePost = btn.dataset.canDelete !== undefined ? (btn.dataset.canDelete === '1') : Boolean(isAdmin || canOwnerAct);
    if (viewPostMoreBtn) {
      viewPostMoreBtn.setAttribute('data-post-more-img', btn.dataset.img || '');
      viewPostMoreBtn.setAttribute('data-post-more-id', activePostId || '');
      viewPostMoreBtn.setAttribute('data-post-more-user', postAuthorUsername || '');
      viewPostMoreBtn.setAttribute('data-post-more-owner', canOwnerAct ? '1' : '0');
      viewPostMoreBtn.setAttribute('data-post-more-edit', canEditPost ? '1' : '0');
      viewPostMoreBtn.setAttribute('data-post-more-delete', canDeletePost ? '1' : '0');
    }
    var viewShareBtn = document.getElementById('viewPostShareBtn');
    if (viewShareBtn) {
      viewShareBtn.dataset.postId = activePostId || '';
      viewShareBtn.dataset.authorUsername = postAuthorUsername || '';
      viewShareBtn.dataset.authorAvatar = postAuthorAvatar || '';
      viewShareBtn.dataset.authorVerified = postAuthorVerified || '0';
      viewShareBtn.dataset.imageKey = btn.dataset.imageKey || '';
      viewShareBtn.dataset.caption = (btn.dataset.caption || '').slice(0, 200);
    }
    var viewShareCountEl = document.getElementById('viewPostSharesCount');
    if (viewShareCountEl) {
      var sharesCount = parseInt(btn.dataset.sharesCount, 10) || 0;
      viewShareCountEl.textContent = sharesCount > 0
        ? (typeof window.formatPhotogramCompactCount === 'function'
          ? window.formatPhotogramCompactCount(sharesCount)
          : String(sharesCount))
        : '';
    }

    var dateText = '';
    if (btn.dataset.date) {
      try {
        var d = parseDateClient(btn.dataset.date);
        dateText = isNaN(d.getTime()) ? btn.dataset.date : formatFullDateClient(d);
      } catch(e) {
        dateText = btn.dataset.date;
      }
    }
    if (btn.dataset.edited === '1' && i18n.editedLabel) {
      dateText = dateText ? (dateText + ' • ' + i18n.editedLabel) : i18n.editedLabel;
    }
    viewDate.textContent = dateText;

    var mId = btn.dataset.musicId || '';
    var mTitle = btn.dataset.musicTitle || '';
    var mArtist = btn.dataset.musicArtist || '';
    var mCover = btn.dataset.musicCover || '';
    var mStart = btn.dataset.musicStart !== undefined && btn.dataset.musicStart !== '' ? Number(btn.dataset.musicStart) : null;
    var mEnd = btn.dataset.musicEnd !== undefined && btn.dataset.musicEnd !== '' ? Number(btn.dataset.musicEnd) : null;
    if (mId && mTitle) {
      if (viewMusicSubtitle) {
        viewMusicSubtitle.style.display = 'flex';
        viewMusicSubtitle.setAttribute('href', '/exploremusic?trackId=' + encodeURIComponent(mId));
      }
      var viewCoverId = (mCover && /^[0-9]{1,18}$/.test(mCover))
        ? mCover
        : (/^[0-9]{1,18}$/.test(mId) ? mId : '');
      if (viewMusicCover) {
        viewMusicCover.onload = null;
        viewMusicCover.onerror = null;
        viewMusicCover.removeAttribute('data-itunes-fallback-id');
        viewMusicCover.style.display = 'none';
        viewMusicCover.removeAttribute('src');
        if (viewMusicIcon) viewMusicIcon.style.display = 'inline-flex';
        if (viewCoverId) {
          viewMusicCover.setAttribute('data-cover-track-id', viewCoverId);
          var setCoverSrcSafe = function(expectedId, targetUrl) {
            if (!viewMusicCover || viewMusicCover.getAttribute('data-cover-track-id') !== expectedId) return;
            viewMusicCover.onload = function() {
              if (!viewMusicCover || viewMusicCover.getAttribute('data-cover-track-id') !== expectedId) return;
              viewMusicCover.style.display = 'block';
              if (viewMusicIcon) viewMusicIcon.style.display = 'none';
            };
            viewMusicCover.onerror = function() {
              if (!viewMusicCover || viewMusicCover.getAttribute('data-cover-track-id') !== expectedId) return;
              viewMusicCover.style.display = 'none';
              if (viewMusicIcon) viewMusicIcon.style.display = 'inline-flex';
            };
            viewMusicCover.src = targetUrl;
            if (viewMusicCover.complete && viewMusicCover.naturalWidth > 0) {
              viewMusicCover.style.display = 'block';
              if (viewMusicIcon) viewMusicIcon.style.display = 'none';
            }
          };
          var cachedCover = window.pgItunes ? window.pgItunes.getCached(viewCoverId) : null;
          if (cachedCover && cachedCover.artworkUrl) {
            setCoverSrcSafe(viewCoverId, cachedCover.artworkUrl);
          } else {
            setCoverSrcSafe(viewCoverId, '/api/itunes/cover/' + encodeURIComponent(viewCoverId));
            if (window.pgItunes) {
              (function(expectedId) {
                window.pgItunes.resolve(expectedId).then(function(info) {
                  if (!viewMusicCover || viewMusicCover.getAttribute('data-cover-track-id') !== expectedId) return;
                  if (info && info.artworkUrl && viewMusicCover.src !== info.artworkUrl) {
                    setCoverSrcSafe(expectedId, info.artworkUrl);
                  }
                });
              })(viewCoverId);
            }
          }
        } else {
          viewMusicCover.removeAttribute('data-cover-track-id');
        }
      }
      if (viewMusicText) {
        viewMusicText.textContent = mArtist ? (mArtist + ' • ' + mTitle) : mTitle;
      }
      if (viewMusicToggleBtn) {
        viewMusicToggleBtn.style.display = 'inline-flex';
        viewMusicToggleBtn.setAttribute('data-music-toggle-post', activePostId || '');
      }
      if (window.pgPostMusic) {
        window.pgPostMusic.play(
          { id: mId, title: mTitle, artist: mArtist, cover_hash: mCover, start: mStart, end: mEnd },
          { postId: activePostId || '' }
        );
      }
    } else {
      if (viewMusicSubtitle) viewMusicSubtitle.style.display = 'none';
      if (viewMusicCover) {
        viewMusicCover.removeAttribute('src');
        viewMusicCover.style.display = 'none';
      }
      if (viewMusicIcon) viewMusicIcon.style.display = 'inline-flex';
      if (viewMusicText) viewMusicText.textContent = '';
      if (viewMusicToggleBtn) {
        viewMusicToggleBtn.style.display = 'none';
        viewMusicToggleBtn.setAttribute('data-music-toggle-post', '');
      }
      if (window.pgPostMusic) window.pgPostMusic.stop();
    }

    var commentsCount = parseInt(btn.dataset.commentsCount, 10) || 0;
    updateCommentsCountUI(commentsCount);
    cancelReplyMode();
    if (viewCommentInput) viewCommentInput.value = '';
    if (viewCommentSubmitBtn) {
      viewCommentSubmitBtn.disabled = true;
      viewCommentSubmitBtn.classList.remove('active');
    }
    loadComments(activePostId, commentsCount);
    loadRelatedPosts(activePostId);

    if (window.markPostEngaged) {
      window.markPostEngaged(activePostId);
    }
    if (window.trackTelemetryEvent) {
      window.trackTelemetryEvent({ type: 'post_open', post_id: parseInt(activePostId, 10), author_id: postAuthorId });
    }
    if (window.startModalDwell) {
      window.startModalDwell(activePostId, postAuthorId);
    }
    if (viewCommentInput) {
      viewCommentInput.dataset.commentOpenTracked = '';
      viewCommentInput.dataset.activeAuthorId = String(postAuthorId);
    }

    if (opts && opts.instant) {
      viewModal.classList.add('pg-no-transition');
      viewModal.classList.add('visible');
      void viewModal.offsetWidth;
      viewModal.classList.remove('pg-no-transition');
      openSettledAt = 0;
    } else {
      if (!viewModal.classList.contains('visible')) openSettledAt = performance.now() + 280;
      viewModal.classList.add('visible');
    }
    if (scrollBody && restoreScrollTop > 0) {
      scrollBody.scrollTop = restoreScrollTop;
    }
    syncBodyOverflow();
    if (mId && mTitle) {
      syncViewMusicMarquee();
    } else {
      stopViewMusicMarquee();
    }
    var skipOverlayPush = Boolean(opts && opts.skipOverlayPush);
    var attachOverlay = Boolean(opts && opts.attachOverlay);
    if (attachOverlay && window.__pgAttachOverlay) {
      window.__pgAttachOverlay('profile-post', function(fromPop) {
        closePostView(fromPop);
      });
    } else if (!skipOverlayPush && window.__pgPushOverlay) {
      window.__pgPushOverlay('profile-post', function(fromPop) {
        closePostView(fromPop);
      });
    }
  }

  var closedResetTimer = null;

  function resetClosedView() {
    if (!viewModal || viewModal.classList.contains('visible')) return;
    stopViewMusicMarquee();
    if (viewMusicCover) {
      viewMusicCover.onload = null;
      viewMusicCover.onerror = null;
      viewMusicCover.removeAttribute('data-cover-track-id');
      viewMusicCover.removeAttribute('src');
      viewMusicCover.style.display = 'none';
    }
    if (viewMusicIcon) viewMusicIcon.style.display = 'inline-flex';
    var scrollBody = viewModal.querySelector('.post-view-scroll-body');
    if (scrollBody) scrollBody.scrollTop = 0;
  }

  function closePostView(fromPop) {
    window.pgGlide.stop(viewModal ? viewModal.querySelector('.post-view-scroll-body') : null);
    if (viewMusicToggleBtn) viewMusicToggleBtn.setAttribute('data-music-toggle-post', '');
    if (window.pgPostMusic && window.pgPostMusic.stop) window.pgPostMusic.stop();
    if (window.endModalDwell) window.endModalDwell();
    cancelReplyMode();
    if (!fromPop && !window.__pgClosingByBack && chatReturnTarget) {
      var targetPath = chatReturnTarget;
      var useHistBack = chatReturnUseHistoryBack;
      chatReturnTarget = '';
      chatReturnUseHistoryBack = false;
      activePostId = null;
      activePostDataset = null;
      pendingRestoreScrollTop = 0;
      var pageRoot = document.getElementById('appPageRoot');
      if (pageRoot) {
        pageRoot.style.opacity = '0';
        setTimeout(function() {
          var curRoot = document.getElementById('appPageRoot');
          if (curRoot && curRoot.style.opacity === '0') curRoot.style.opacity = '1';
        }, 1800);
      }
      if ((useHistBack || targetPath === '__history_back__' || (window.__pgPrevSpaUrl && window.__pgPrevSpaUrl.toLowerCase() === targetPath.toLowerCase())) && window.history.length > 1) {
        try {
          history.back();
          return;
        } catch (be) {}
      }
      if (targetPath === '__history_back__') {
        targetPath = '/explore';
      }
      if (window.spaNavigate) {
        window.spaNavigate(targetPath);
      } else {
        window.location.href = targetPath;
      }
      return;
    }
    if (viewModal) {
      if (fromPop) {
        viewModal.classList.add('pg-no-transition');
        viewModal.classList.remove('visible');
        void viewModal.offsetWidth;
        viewModal.classList.remove('pg-no-transition');
      } else {
        viewModal.classList.remove('visible');
      }
    }
    clearTimeout(closedResetTimer);
    if (fromPop) resetClosedView();
    else closedResetTimer = setTimeout(resetClosedView, 320);
    commentsLoadSeq++;
    activePostId = null;
    activePostDataset = null;
    pendingRestoreScrollTop = 0;
    pendingFocusCommentId = 0;
    pendingFocusComments = false;
    syncBodyOverflow();
    if (pendingProfileScrollY > 0) {
      var restoreProfY = pendingProfileScrollY;
      pendingProfileScrollY = 0;
      window.scrollTo(0, restoreProfY);
      requestAnimationFrame(function() {
        window.scrollTo(0, restoreProfY);
      });
    }
    if (!fromPop && window.__pgPopOverlay) {
      window.__pgPopOverlay('profile-post');
    }
  }

  document.querySelectorAll('.post-item-btn').forEach(function(btn) {
    btn.addEventListener('click', function() {
      openPost(this);
    });
  });

  function bindViewAuthorClick(el) {
    if (!el) return;
    el.addEventListener('click', function(e) {
      chatReturnTarget = '';
      chatReturnUseHistoryBack = false;
      try { sessionStorage.removeItem('pg_dm_post_return'); } catch (se) {}
      try {
        var linkUrl = new URL(this.href, window.location.href);
        if (linkUrl.pathname === window.location.pathname && viewModal && viewModal.classList.contains('visible')) {
          e.preventDefault();
          closePostView(false);
        }
      } catch (ue) {}
    });
  }
  bindViewAuthorClick(document.getElementById('viewPostAuthorLink'));
  bindViewAuthorClick(document.getElementById('viewPostAuthorAvatarLink'));

  if (profileMode) {
  window.__pgCapturePageState = function() {
    var modalOpen = Boolean(viewModal && viewModal.classList.contains('visible') && activePostId);
    if (modalOpen) {
      var sBody = viewModal.querySelector('.post-view-scroll-body');
      var curPageY = pendingProfileScrollY > 0
        ? pendingProfileScrollY
        : (window.scrollY || document.documentElement.scrollTop || 0);
      return {
        kind: 'profile-post',
        postId: String(activePostId),
        postDataset: activePostDataset ? Object.assign({}, activePostDataset) : null,
        postScrollTop: sBody ? (sBody.scrollTop || 0) : 0,
        returnTarget: chatReturnTarget || '',
        returnViaBack: Boolean(chatReturnUseHistoryBack),
        hasOwnOverlay: !chatReturnTarget,
        pageScrollY: curPageY,
        scrollY: curPageY
      };
    }
    return {
      kind: 'profile-grid',
      scrollY: window.scrollY || document.documentElement.scrollTop || 0
    };
  };
  }

  if (viewCommentInput && window.pgBindPlainEditable) {
    window.pgBindPlainEditable(viewCommentInput, {
      onEnter: function() {
        submitProfileComment();
      }
    });
  }
  if (viewCommentInput && window.pgBindMentionAutocomplete) {
    window.pgBindMentionAutocomplete(viewCommentInput, { anchor: document.getElementById('viewPostCommentForm') || viewCommentInput });
  }

  if (profileMode) {
  try {
    var pendingProfSnap = window.__pgPendingRestore;
    if (pendingProfSnap && pendingProfSnap.kind === 'profile-post' && pendingProfSnap.postId) {
      window.__pgRestoreHandled = true;
      var restoreBtn = document.querySelector('#profileGrid .post-item-btn[data-post-id="' + pendingProfSnap.postId + '"]')
        || document.querySelector('.post-item-btn[data-post-id="' + pendingProfSnap.postId + '"]');
      if (!restoreBtn && pendingProfSnap.postDataset && typeof pendingProfSnap.postDataset === 'object') {
        restoreBtn = { dataset: pendingProfSnap.postDataset };
      }
      if (restoreBtn) {
        chatReturnTarget = pendingProfSnap.returnTarget || '';
        chatReturnUseHistoryBack = Boolean(pendingProfSnap.returnViaBack);
        var savedProfY = typeof pendingProfSnap.pageScrollY === 'number' ? pendingProfSnap.pageScrollY : 0;
        pendingProfileScrollY = savedProfY;
        window.scrollTo(0, savedProfY);
        openPost(restoreBtn, {
          skipOverlayPush: !pendingProfSnap.hasOwnOverlay,
          attachOverlay: Boolean(pendingProfSnap.hasOwnOverlay),
          instant: true,
          restoreScrollTop: Number(pendingProfSnap.postScrollTop) || 0
        });
      }
    } else if (pendingProfSnap && pendingProfSnap.kind === 'profile-grid') {
      window.__pgRestoreHandled = true;
      var savedGridY = typeof pendingProfSnap.scrollY === 'number' ? pendingProfSnap.scrollY : 0;
      window.scrollTo(0, savedGridY);
      requestAnimationFrame(function() {
        window.scrollTo(0, savedGridY);
      });
    } else {
      var spParams = new URLSearchParams(window.location.search);
      var deepPostId = spParams.get('post');
      var deepCommentId = spParams.get('comment');
      var deepCommentsFlag = spParams.get('comments');
      var fromParam = spParams.get('from');
      if (deepPostId && /^[0-9]+$/.test(deepPostId)) {
        if (deepCommentId && /^[0-9]+$/.test(deepCommentId)) {
          pendingFocusCommentId = parseInt(deepCommentId, 10) || 0;
          pendingFocusComments = true;
        } else if (deepCommentsFlag === '1') {
          pendingFocusCommentId = 0;
          pendingFocusComments = true;
        }
        if (fromParam === 'chat') {
          try {
            var rawRet = sessionStorage.getItem('pg_dm_post_return');
            if (rawRet) {
              var parsedRet = JSON.parse(rawRet);
              if (
                parsedRet &&
                typeof parsedRet.returnPath === 'string' &&
                parsedRet.returnPath.indexOf('..') === -1 &&
                /^\\/messages\\/[a-z0-9_.-]+$/i.test(parsedRet.returnPath) &&
                String(parsedRet.postId || '') === String(deepPostId) &&
                (Date.now() - Number(parsedRet.ts || 0)) < 1800000
              ) {
                chatReturnTarget = parsedRet.returnPath;
                chatReturnUseHistoryBack = Boolean(window.__pgPrevSpaUrl && window.__pgPrevSpaUrl.toLowerCase() === chatReturnTarget.toLowerCase());
              }
            }
          } catch (re) {}
        } else if (fromParam === 'notifications') {
          chatReturnTarget = '/notifications';
          chatReturnUseHistoryBack = Boolean(window.__pgPrevSpaUrl && window.__pgPrevSpaUrl.toLowerCase() === '/notifications');
        } else if (fromParam === 'back') {
          chatReturnTarget = window.__pgPrevSpaUrl || '__history_back__';
          chatReturnUseHistoryBack = true;
        }
        var targetPostBtn = document.querySelector('#profileGrid .post-item-btn[data-post-id="' + deepPostId + '"]')
          || document.querySelector('.post-item-btn[data-post-id="' + deepPostId + '"]');
        if (targetPostBtn) {
          try {
            var curSt = (history.state && typeof history.state === 'object') ? Object.assign({}, history.state) : {};
            curSt.spa = true;
            history.replaceState(curSt, '', window.location.pathname);
          } catch (he) {}
          openPost(targetPostBtn, { skipOverlayPush: Boolean(chatReturnTarget) });
        } else {
          chatReturnTarget = '';
          chatReturnUseHistoryBack = false;
        }
      }
    }
  } catch (e) {}
  }

  if (viewLikeBtn) {
    viewLikeBtn.addEventListener('click', function(e) {
      e.stopPropagation();
      toggleLike(false);
    });
  }

  if (viewLikesCount) {
    viewLikesCount.setAttribute('role', 'button');
    viewLikesCount.setAttribute('tabindex', '0');
    var openViewPostLikes = function(e) {
      e.stopPropagation();
      var pid = parseInt(activePostId || '0', 10);
      if (!pid || !window.openLikeList) return;
      window.openLikeList({ postId: pid, initialCount: parseInt(viewLikesCount.textContent || '0', 10) || 0 });
    };
    viewLikesCount.addEventListener('click', openViewPostLikes);
    viewLikesCount.addEventListener('keydown', function(e) {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        openViewPostLikes(e);
      }
    });
  }

  var viewShareBtnInit = document.getElementById('viewPostShareBtn');
  if (viewShareBtnInit) {
    viewShareBtnInit.addEventListener('click', function(e) {
      e.stopPropagation();
      if (window.openShareSheet) {
        window.openShareSheet({
          postId: parseInt(this.dataset.postId || '0', 10),
          authorUsername: this.dataset.authorUsername || '',
          authorAvatar: this.dataset.authorAvatar || '',
          authorVerified: this.dataset.authorVerified === '1',
          imageKey: this.dataset.imageKey || '',
          caption: this.dataset.caption || ''
        });
      }
    });
  }

  if (viewImageWrap && window.pgBindPostPhotoGestures) {
    window.pgBindPostPhotoGestures(viewImageWrap, {
      imgSelector: '.post-view-image',
      coordTarget: viewImageWrap,
      onDoubleTap: function(x, y) {
        toggleLike(true, x, y);
      }
    });
  }

  if (closeViewBtn && viewModal) {
    closeViewBtn.addEventListener('click', function() {
      closePostView(false);
    });
  }

  if (viewModal) {
    viewModal.addEventListener('click', function(e) {
      if (e.target === viewModal) {
        closePostView(false);
      }
    });
  }

  var onPostModalEsc = function(e) {
    if (e.key === 'Escape' && viewModal && viewModal.classList.contains('visible')) {
      var storyModal = document.getElementById('storyViewerModal');
      if (storyModal && storyModal.classList.contains('visible')) return;
      var postMenu = document.getElementById('appPostMenuModal');
      if (postMenu && postMenu.classList.contains('visible')) return;
      closePostView(false);
    }
  };
  document.addEventListener('keydown', onPostModalEsc);
  cleanups.push(function() { document.removeEventListener('keydown', onPostModalEsc); });

  if (viewReplyCancelBtn) {
    viewReplyCancelBtn.addEventListener('click', cancelReplyMode);
  }

  if (viewCommentInput) {
    viewCommentInput.addEventListener('focus', function() {
      if (activePostId && this.dataset.commentOpenTracked !== String(activePostId)) {
        this.dataset.commentOpenTracked = String(activePostId);
        var aid = parseInt(this.dataset.activeAuthorId, 10) || undefined;
        if (window.markPostEngaged) window.markPostEngaged(activePostId);
        if (window.trackTelemetryEvent) {
          window.trackTelemetryEvent({ type: 'comment_open', post_id: parseInt(activePostId, 10), author_id: aid });
        }
      }
    });
    viewCommentInput.addEventListener('input', function() {
      var val = (this.value || '').trim();
      if (viewCommentSubmitBtn) {
        if (val.length > 0 && val.length <= 500) {
          viewCommentSubmitBtn.disabled = false;
          viewCommentSubmitBtn.classList.add('active');
        } else {
          viewCommentSubmitBtn.disabled = true;
          viewCommentSubmitBtn.classList.remove('active');
        }
      }
    });
  }

  async function submitProfileComment(e, gifUrl) {
    if (e && e.preventDefault) e.preventDefault();
    if (!activePostId || isSubmittingComment) return;
    var isGif = Boolean(gifUrl && window.pgIsValidKlipyUrl && window.pgIsValidKlipyUrl(gifUrl));
    var text = viewCommentInput ? (viewCommentInput.value || '').trim() : '';
    if (!isGif && (!text || text.length > 500)) return;

    isSubmittingComment = true;
    if (viewCommentSubmitBtn) {
      viewCommentSubmitBtn.disabled = true;
      viewCommentSubmitBtn.classList.add('sending');
    }

    try {
      var reqPayload = isGif
        ? { post_id: parseInt(activePostId, 10), gif_url: gifUrl }
        : { post_id: parseInt(activePostId, 10), content: text };
      if (replyingTo && replyingTo.rootId) {
        reqPayload.parent_id = replyingTo.rootId;
      }
      var res = await fetch('/api/posts/comment', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(reqPayload)
      });
      var data = await res.json();
      if (res.ok && data.success) {
        if (!isGif && viewCommentInput) viewCommentInput.value = '';
        cancelReplyMode();
        if (!isGif && viewCommentSubmitBtn) viewCommentSubmitBtn.classList.remove('active');

        var emptyEl = viewCommentsList.querySelector('.comment-empty-text');
        if (emptyEl) emptyEl.remove();

        var c = data.comment;
        c._justNow = true;
        var pid = c.parent_id ? Number(c.parent_id) : 0;
        if (pid > 0) {
          var parentThread = viewCommentsList.querySelector('.comment-thread[data-thread-id="' + pid + '"]');
          if (parentThread) {
            var block = parentThread.querySelector('.comment-replies-block');
            if (!block) {
              var tmpBlock = document.createElement('div');
              tmpBlock.innerHTML = renderRepliesBlockHtml(pid, [c], true);
              if (tmpBlock.firstChild) parentThread.appendChild(tmpBlock.firstChild);
            } else {
              var listBox = block.querySelector('.comment-replies-list');
              if (listBox) {
                var tmpRep = document.createElement('div');
                tmpRep.innerHTML = renderSingleCommentHtml(c, true, pid);
                if (tmpRep.firstChild) listBox.appendChild(tmpRep.firstChild);
              }
              block.classList.add('is-expanded');
              updateThreadToggleLabel(parentThread);
            }
            var insertedEl = document.getElementById('commentItem_' + c.id);
            if (insertedEl && insertedEl.scrollIntoView) {
              try { insertedEl.scrollIntoView({ block: 'nearest' }); } catch (se) {}
            }
          } else {
            var tmpFallback = document.createElement('div');
            tmpFallback.innerHTML = '<div class="comment-thread" data-thread-id="' + c.id + '">' + renderSingleCommentHtml(c, false, c.id) + '</div>';
            if (tmpFallback.firstChild) viewCommentsList.appendChild(tmpFallback.firstChild);
          }
        } else {
          var tmpThread = document.createElement('div');
          tmpThread.innerHTML = '<div class="comment-thread" data-thread-id="' + c.id + '">' + renderSingleCommentHtml(c, false, c.id) + '</div>';
          if (tmpThread.firstChild) viewCommentsList.appendChild(tmpThread.firstChild);
          viewCommentsList.scrollTop = viewCommentsList.scrollHeight;
        }
        updateCommentsCountUI(data.comments_count);
      } else {
        if (res.status === 401 || (data && data.error && data.error.includes('авториз'))) {
          if (window.showAppAlert) window.showAppAlert({ isAuth: true, message: data ? data.error : '' });
        } else {
          if (window.showAppAlert) window.showAppAlert({ message: data ? data.error : escapeHtmlClient(i18n.networkError) });
        }
      }
    } catch (err) {
      if (window.showAppAlert) window.showAppAlert({ message: escapeHtmlClient(i18n.networkError) });
    } finally {
      isSubmittingComment = false;
      if (viewCommentSubmitBtn) {
        viewCommentSubmitBtn.classList.remove('sending');
        if ((viewCommentInput.value || '').trim()) {
          viewCommentSubmitBtn.disabled = false;
          viewCommentSubmitBtn.classList.add('active');
        } else {
          viewCommentSubmitBtn.disabled = true;
          viewCommentSubmitBtn.classList.remove('active');
        }
      }
    }
  }

  if (viewCommentSubmitBtn) {
    viewCommentSubmitBtn.addEventListener('click', function(ev) { submitProfileComment(ev, null); });
  }
  var viewCommentGifBtn = document.getElementById('viewPostCommentGifBtn');
  if (viewCommentGifBtn) {
    viewCommentGifBtn.addEventListener('click', function() {
      if (!activePostId || isSubmittingComment || !window.openGifPicker) return;
      window.openGifPicker({
        onSelect: function(gif) {
          if (gif && gif.url) submitProfileComment(null, gif.url);
        }
      });
    });
  }

  if (viewCommentsList) {
    viewCommentsList.addEventListener('click', async function(e) {
      var likeCntHit = e.target && e.target.closest ? e.target.closest('.comment-like-count') : null;
      if (likeCntHit && (likeCntHit.textContent || '').trim() && window.openLikeList) {
        var parentLikeBtn = likeCntHit.closest('.comment-like-btn');
        var cntCommentId = parentLikeBtn ? parseInt(parentLikeBtn.getAttribute('data-like-comment-id') || '0', 10) : 0;
        if (cntCommentId > 0) {
          e.stopPropagation();
          window.openLikeList({ commentId: cntCommentId, initialCount: parseInt(likeCntHit.textContent || '0', 10) || 0 });
          return;
        }
      }
      var likeBtn = e.target && e.target.closest ? e.target.closest('.comment-like-btn') : null;
      if (likeBtn) {
        var likeCommentId = parseInt(likeBtn.getAttribute('data-like-comment-id') || '0', 10);
        if (!likeCommentId || isNaN(likeCommentId) || likingCommentIds[likeCommentId]) return;
        likingCommentIds[likeCommentId] = true;
        likeBtn.disabled = true;
        try {
          var lRes = await fetch('/api/posts/comment/like', {
            method: 'POST',
            credentials: 'same-origin',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ comment_id: likeCommentId })
          });
          var lData = await lRes.json();
          if (lRes.ok && lData && lData.success) {
            var isLikedNow = Boolean(lData.liked);
            var cntNow = Number(lData.likes_count || 0);
            if (isLikedNow) likeBtn.classList.add('liked');
            else likeBtn.classList.remove('liked');
            likeBtn.setAttribute('aria-pressed', isLikedNow ? 'true' : 'false');
            var cntSpan = likeBtn.querySelector('.comment-like-count');
            if (cntSpan) {
              cntSpan.textContent = cntNow > 0 ? formatCompactCountClient(cntNow) : '';
            }
            var cluster = likeBtn.closest('.comment-like-cluster');
            if (cluster) {
              var oldBadge = cluster.querySelector('.comment-author-liked-badge');
              if (oldBadge) oldBadge.remove();
              if (lData.liked_by_author && currentPostAuthor) {
                var tmpB = document.createElement('div');
                tmpB.innerHTML = renderAuthorLikedBadgeHtml(true);
                if (tmpB.firstChild) cluster.insertBefore(tmpB.firstChild, likeBtn);
              }
            }
          } else if (lRes.status === 401 || (lData && lData.error && lData.error.includes('авториз'))) {
            if (window.showAppAlert) window.showAppAlert({ isAuth: true, message: lData ? lData.error : '' });
          } else if (window.showAppAlert) {
            window.showAppAlert({ message: (lData && lData.error) || i18n.networkError });
          }
        } catch (lErr) {
          if (window.showAppAlert) window.showAppAlert({ message: i18n.networkError });
        } finally {
          delete likingCommentIds[likeCommentId];
          likeBtn.disabled = false;
        }
        return;
      }

      var replyBtn = e.target && e.target.closest ? e.target.closest('.comment-reply-btn') : null;
      if (replyBtn) {
        var rRootId = parseInt(replyBtn.getAttribute('data-reply-root-id') || '0', 10);
        var rUname = replyBtn.getAttribute('data-reply-username') || '';
        var rNested = replyBtn.getAttribute('data-reply-nested') === '1';
        if (rRootId && rUname) {
          startReplyMode(rRootId, rUname, rNested);
        }
        return;
      }

      var toggleBtn = e.target && e.target.closest ? e.target.closest('.comment-replies-toggle') : null;
      if (toggleBtn) {
        var threadEl = toggleBtn.closest('.comment-thread');
        var blockEl = toggleBtn.closest('.comment-replies-block');
        if (threadEl && blockEl) {
          blockEl.classList.toggle('is-expanded');
          updateThreadToggleLabel(threadEl);
        }
        return;
      }

      var delBtn = e.target && e.target.closest ? e.target.closest('.comment-delete-btn') : null;
      if (!delBtn) return;
      var commentId = parseInt(delBtn.dataset.commentId, 10);
      if (commentId && !isNaN(commentId)) confirmDeleteComment(commentId);
    });

    viewCommentsList.addEventListener('contextmenu', function(e) {
      var item = e.target && e.target.closest ? e.target.closest('.comment-item[data-can-pin="1"], .comment-item[data-can-delete="1"]') : null;
      if (!item) return;
      e.preventDefault();
      if (activeCommentCtx && Date.now() < activeCommentCtx.ignoreContextUntil) return;
      openCommentCtxMenu(item, e.clientX, e.clientY, false);
    });

    viewCommentsList.addEventListener('touchstart', function(e) {
      if (!e.touches || e.touches.length !== 1) return;
      if (e.target && e.target.closest && e.target.closest('a, button')) return;
      var item = e.target && e.target.closest ? e.target.closest('.comment-item[data-can-pin="1"], .comment-item[data-can-delete="1"]') : null;
      if (!item) return;
      var touch = e.touches[0];
      commentHoldFired = false;
      commentHoldStartX = touch.clientX;
      commentHoldStartY = touch.clientY;
      if (commentHoldTimer) clearTimeout(commentHoldTimer);
      commentHoldTimer = setTimeout(function() {
        commentHoldTimer = null;
        commentHoldFired = true;
        if (navigator.vibrate) {
          try { navigator.vibrate(15); } catch (ve) {}
        }
        openCommentCtxMenu(item, commentHoldStartX, commentHoldStartY, true);
      }, 420);
    }, { passive: true });

    viewCommentsList.addEventListener('touchmove', function(e) {
      if (!commentHoldTimer || !e.touches || !e.touches[0]) return;
      var dx = Math.abs(e.touches[0].clientX - commentHoldStartX);
      var dy = Math.abs(e.touches[0].clientY - commentHoldStartY);
      if (dx > 10 || dy > 10) {
        clearTimeout(commentHoldTimer);
        commentHoldTimer = null;
      }
    }, { passive: true });

    var clearProfileHold = function(e) {
      if (commentHoldTimer) {
        clearTimeout(commentHoldTimer);
        commentHoldTimer = null;
      }
      if (commentHoldFired) {
        commentHoldFired = false;
        if (e && e.cancelable) e.preventDefault();
        if (activeCommentCtx) {
          var until = Date.now() + 500;
          if (activeCommentCtx.ignoreClickUntil < until) activeCommentCtx.ignoreClickUntil = until;
        }
      }
    };
    viewCommentsList.addEventListener('touchend', clearProfileHold, { passive: false });
    viewCommentsList.addEventListener('touchcancel', clearProfileHold, { passive: true });
  }

  var onCommentCtxEsc = function(e) {
    if (e.key === 'Escape' && activeCommentCtx) {
      closeCommentCtxMenu();
    }
  };
  document.addEventListener('keydown', onCommentCtxEsc);
  cleanups.push(function() { document.removeEventListener('keydown', onCommentCtxEsc); });

  function hideDeleteModal() {
    if (deleteModal) deleteModal.classList.remove('visible');
    syncBodyOverflow();
  }

  if (closeDeleteModalBtn) closeDeleteModalBtn.addEventListener('click', hideDeleteModal);
  if (cancelDeleteBtn) cancelDeleteBtn.addEventListener('click', hideDeleteModal);

  if (deleteModal) {
    deleteModal.addEventListener('click', function(e) {
      if (e.target === deleteModal) hideDeleteModal();
    });
  }

  function handleProfilePostDeleted(ev) {
    var deletedPostId = ev && ev.detail && ev.detail.postId ? String(ev.detail.postId) : '';
    if (!deletedPostId) return;
    var wasInProfileGrid = Boolean(document.querySelector('#profileGrid .post-item-btn[data-post-id="' + deletedPostId + '"]'));
    hideDeleteModal();
    if (String(activePostId || '') === deletedPostId) {
      closePostView();
    }
    document.querySelectorAll('.post-item-btn[data-post-id="' + deletedPostId + '"]').forEach(function(item) {
      item.remove();
    });
    if (wasInProfileGrid) {
      var countEl = document.querySelector('.profile-stats .stat-item:first-child .stat-number');
      if (countEl) {
        var cur = parseInt(countEl.textContent, 10) || 1;
        countEl.textContent = Math.max(0, cur - 1);
      }
    }
    var grid = document.getElementById('profileGrid');
    if (grid && grid.children.length === 0) {
      grid.outerHTML = '<div class="profile-empty" id="profileEmpty">' + escapeHtmlClient(i18n.noPostsText) + '</div>';
    }
  }
  if (window.__pgProfileDeleteHandler) {
    window.removeEventListener('pg:post-deleted', window.__pgProfileDeleteHandler);
  }
  window.__pgProfileDeleteHandler = handleProfilePostDeleted;
  window.addEventListener('pg:post-deleted', handleProfilePostDeleted);
  cleanups.push(function() { window.removeEventListener('pg:post-deleted', handleProfilePostDeleted); });

  if (confirmDeleteBtn) {
    confirmDeleteBtn.addEventListener('click', async function() {
      if (!activePostId) return;
      var deletedPostId = String(activePostId);

      confirmDeleteBtn.disabled = true;
      confirmDeleteBtn.textContent = '...';
      if (deleteError) deleteError.classList.remove('visible');

      try {
        var res = await fetch('/api/posts/delete', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ post_id: parseInt(deletedPostId, 10) })
        });
        var data = await res.json();
        if (res.ok) {
          var wasInProfileGrid = Boolean(document.querySelector('#profileGrid .post-item-btn[data-post-id="' + deletedPostId + '"]'));
          hideDeleteModal();
          closePostView();
          document.querySelectorAll('.post-item-btn[data-post-id="' + deletedPostId + '"]').forEach(function(item) {
            item.remove();
          });
          if (wasInProfileGrid) {
            var countEl = document.querySelector('.profile-stats .stat-item:first-child .stat-number');
            if (countEl) {
              var cur = parseInt(countEl.textContent, 10) || 1;
              countEl.textContent = Math.max(0, cur - 1);
            }
          }
          var grid = document.getElementById('profileGrid');
          if (grid && grid.children.length === 0) {
            grid.outerHTML = '<div class="profile-empty" id="profileEmpty">' + escapeHtmlClient(i18n.noPostsText) + '</div>';
          }
        } else {
          if (deleteError) {
            deleteError.textContent = data.error || i18n.networkError;
            deleteError.classList.add('visible');
          }
          confirmDeleteBtn.disabled = false;
          confirmDeleteBtn.textContent = i18n.deleteBtn;
        }
      } catch (err) {
        if (deleteError) {
          deleteError.textContent = i18n.networkError;
          deleteError.classList.add('visible');
        }
        confirmDeleteBtn.disabled = false;
        confirmDeleteBtn.textContent = i18n.deleteBtn;
      }
    });
  }

  function parsePostLinkUrl(rawHref) {
    if (!rawHref) return null;
    try {
      var u = new URL(rawHref, window.location.origin);
      if (u.origin !== window.location.origin) return null;
      if (!/^\\/u\\/[a-z0-9_.-]+$/i.test(u.pathname)) return null;
      var pid = u.searchParams.get('post');
      if (!pid || !/^[0-9]+$/.test(pid)) return null;
      var cid = u.searchParams.get('comment');
      var cflag = u.searchParams.get('comments');
      return {
        postId: pid,
        focusCommentId: (cid && /^[0-9]+$/.test(cid)) ? (parseInt(cid, 10) || 0) : 0,
        focusComments: cflag === '1' || Boolean(cid && /^[0-9]+$/.test(cid))
      };
    } catch (pe) {
      return null;
    }
  }

  window.openPostModalFromElement = function(btn, openOpts) {
    return openPost(btn, openOpts);
  };

  window.openPostModalById = async function(postId, openOpts) {
    var pid = parseInt(String(postId || '0'), 10);
    if (!pid || pid <= 0 || !viewModal) return false;
    if (window.pgPostMusic && window.pgPostMusic.prepareGesture) {
      try { window.pgPostMusic.prepareGesture(); } catch (ge) {}
    }
    var mySeq = ++postModalFetchSeq;
    var early = { postId: String(pid), request: requestComments(String(pid)) };
    early.request.catch(function() {});
    prefetchedComments = early;
    try {
      var res = await fetch('/api/posts/get?id=' + encodeURIComponent(String(pid)), {
        credentials: 'same-origin',
        cache: 'no-store'
      });
      if (mySeq !== postModalFetchSeq) return false;
      var data = await res.json().catch(function() { return null; });
      if (!res.ok || !data || !data.ok || !data.post) {
        if (window.showAppToast) {
          window.showAppToast((data && data.error) || i18n.networkError);
        }
        return false;
      }
      var p = data.post;
      var fakeBtn = {
        dataset: {
          postId: String(p.id),
          authorId: String(p.author_id || 0),
          authorUsername: String(p.author_username || ''),
          authorAvatar: String(p.author_avatar || ''),
          authorVerified: p.author_verified ? '1' : '0',
          imageKey: String(p.image_key || ''),
          img: String(p.img || ''),
          media: (Array.isArray(p.media) && p.media.length > 1) ? JSON.stringify(p.media) : '',
          imgW: String(Number(p.image_width) || 0),
          imgH: String(Number(p.image_height) || 0),
          caption: String(p.caption || ''),
          date: String(p.created_at || ''),
          edited: p.edited ? '1' : '0',
          musicId: String(p.music_id || ''),
          musicTitle: String(p.music_title || ''),
          musicArtist: String(p.music_artist || ''),
          musicCover: String(p.music_cover || ''),
          musicStart: (p.music_start !== null && p.music_start !== undefined) ? String(p.music_start) : '',
          musicEnd: (p.music_end !== null && p.music_end !== undefined) ? String(p.music_end) : '',
          likesCount: String(Number(p.likes_count) || 0),
          commentsCount: String(Number(p.comments_count) || 0),
          sharesCount: String(Number(p.shares_count) || 0),
          isLiked: p.is_liked ? '1' : '0',
          canEdit: p.can_edit ? '1' : '0',
          canDelete: p.can_delete ? '1' : '0'
        }
      };
      pendingFocusCommentId = (openOpts && openOpts.focusCommentId) ? (parseInt(String(openOpts.focusCommentId), 10) || 0) : 0;
      pendingFocusComments = Boolean((openOpts && openOpts.focusComments) || pendingFocusCommentId > 0);
      chatReturnTarget = '';
      chatReturnUseHistoryBack = false;
      await predecodePhoto(Array.isArray(p.media) && p.media.length > 1 ? p.media[0] : p.img, 350);
      if (mySeq !== postModalFetchSeq) return false;
      openPost(fakeBtn, openOpts || {});
      return true;
    } catch (fe) {
      if (mySeq === postModalFetchSeq && window.showAppToast) {
        window.showAppToast(i18n.networkError);
      }
      return false;
    }
  };

  window.openPostModalByUrl = function(rawHref) {
    var parsed = parsePostLinkUrl(rawHref);
    if (!parsed) return false;
    window.openPostModalById(parsed.postId, {
      focusCommentId: parsed.focusCommentId,
      focusComments: parsed.focusComments
    });
    return true;
  };

  if (interceptPostLinks) {
    var onPostLinkClick = function(e) {
      if (!document.getElementById('viewPostModal')) return;
      if (!e || e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      var a = e.target && e.target.closest ? e.target.closest('a[href]') : null;
      if (!a) return;
      if (a.getAttribute('target') === '_blank' || a.hasAttribute('download')) return;
      if (viewModal && viewModal.contains(a) && (a.id === 'viewPostAuthorLink' || a.id === 'viewPostAuthorAvatarLink')) return;
      var parsed = parsePostLinkUrl(a.getAttribute('href') || a.href);
      if (!parsed) return;
      e.preventDefault();
      e.stopPropagation();
      window.openPostModalById(parsed.postId, {
        focusCommentId: parsed.focusCommentId,
        focusComments: parsed.focusComments
      });
    };
    var linkHost = document.getElementById('appPageRoot') || document;
    linkHost.addEventListener('click', onPostLinkClick);
    cleanups.push(function() { linkHost.removeEventListener('click', onPostLinkClick); });
  }
})();
`;
}
