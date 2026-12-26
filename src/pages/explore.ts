import { ExploreData, User } from '../types';
import { layout, escapeHtml, safeJsonForScript, renderVerifiedBadge, MORE_DOTS_ICON, TRASH_POST_ICON, POST_SOUND_ON_ICON, POST_SOUND_OFF_ICON, POST_MUSIC_MINI_ICON, postMediaUrl } from './layout';
import { renderBottomNav, CLOSE_ICON } from './nav';
import { COMMENT_ICON, MINI_COMMENT_ICON, renderCommentsSheetHtml, renderCommentsSheetScript } from './commentsModal';
import { SHARE_ICON } from './share';
import { renderSkeleton } from './motion';
import { Translations } from '../languages/types';
import { ru } from '../languages/ru';
import { formatLocalizedFullDate, formatLocalizedTime, getClientDateFormat, formatCompactCount } from '../languages';

const SEARCH_ICON = `<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>`;
const HEART_ICON = `<svg class="heart-icon-svg" viewBox="0 0 24 24" width="28" height="28" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"/></svg>`;
const MINI_HEART_ICON = `<svg viewBox="0 0 24 24" width="12" height="12" fill="#FFFFFF" stroke="#FFFFFF" stroke-width="1"><path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"/></svg>`;
const HEART_BURST_ICON = `<svg viewBox="0 0 24 24" width="88" height="88" fill="#FFFFFF" stroke="#FFFFFF" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" style="filter: drop-shadow(0 4px 16px rgba(0,0,0,0.5));"><path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"/></svg>`;
const CAROUSEL_BADGE_ICON = `<svg viewBox="0 0 24 24" width="18" height="18" fill="currentColor"><path d="M18 2H8a2 2 0 0 0-2 2v10a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V4a2 2 0 0 0-2-2z"/><path d="M4 8H2v12a2 2 0 0 0 2 2h12v-2H4V8z"/></svg>`;
const CAROUSEL_PREV_ICON = `<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><polyline points="15 18 9 12 15 6"/></svg>`;
const CAROUSEL_NEXT_ICON = `<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><polyline points="9 18 15 12 9 6"/></svg>`;

function parseDateSafe(dateStr: string): Date {
  if (!dateStr) return new Date();
  const s = String(dateStr).trim();
  if (s.includes('T')) {
    return new Date(s.endsWith('Z') ? s : s + 'Z');
  }
  return new Date(s.replace(' ', 'T') + 'Z');
}

function formatPostDateTime(dateStr: string, t: Translations): string {
  try {
    const d = parseDateSafe(dateStr);
    if (isNaN(d.getTime())) return dateStr;
    const dateFormatted = formatLocalizedFullDate(d, t.code);
    const timeFormatted = formatLocalizedTime(d);

    const now = Date.now();
    const diff = Math.floor((now - d.getTime()) / 1000);
    let relative = '';
    if (diff < 60) {
      relative = t.common.justNow;
    } else if (diff < 3600) {
      relative = `${Math.floor(diff / 60)} ${t.common.minutesShort}`;
    } else if (diff < 86400) {
      relative = `${Math.floor(diff / 3600)} ${t.common.hoursShort}`;
    } else if (diff < 7 * 86400) {
      relative = `${Math.floor(diff / 86400)} ${t.common.daysShort}`;
    }

    if (relative) {
      return `${dateFormatted}, ${timeFormatted} • ${relative}`;
    }
    return `${dateFormatted}, ${timeFormatted}`;
  } catch {
    return dateStr;
  }
}

function formatPicsCaptionHtml(caption: string): string {
  if (!caption) return '';
  let safe = escapeHtml(caption);
  safe = safe.replace(
    /(^|[^a-zA-Zа-яА-ЯёЁәіңғүұқөһӘІҢҒҮҰҚӨҺ0-9_&/])#([a-zA-Zа-яА-ЯёЁәіңғүұқөһӘІҢҒҮҰҚӨҺ0-9_]{2,40})(?![a-zA-Zа-яА-ЯёЁәіңғүұқөһӘІҢҒҮҰҚӨҺ0-9_])/g,
    (match, pre, tag) => {
      if (!/[a-zA-Zа-яА-ЯёЁәіңғүұқөһӘІҢҒҮҰҚӨҺ]/.test(tag)) return match;
      return `${pre}<a href="/exploretag?tag=${encodeURIComponent(tag.toLowerCase())}" class="caption-hashtag">#${tag}</a>`;
    },
  );
  return safe.replace(/@([a-z0-9._]{3,24})/gi, '<a href="/u/$1" class="mention-link">@$1</a>');
}

export function explorePage(
  data: { posts: any[]; tags?: string[]; activeTag?: string; next_cursor?: string | null; has_more?: boolean } | ExploreData,
  currentUser: User,
  t: Translations = ru,
  theme?: string,
  isAdmin: boolean = false,
  canAdminEdit: boolean = false
): string {
  const postList = data.posts || [];
  const tagsList = (data as any).tags || [];
  const activeTag = ((data as any).activeTag || 'all').toLowerCase().trim();
  const initialCursor = (data as any).next_cursor || null;
  const initialHasMore = Boolean((data as any).has_more && initialCursor);

  const tagsPillsHtml = `
  <div class="explore-tags-wrap" id="exploreTagsBar">
    <div class="explore-tags-bar">
      <button type="button" class="explore-tag-pill ${activeTag === 'all' ? 'active' : ''}" data-tag="all">
        ${escapeHtml(t.recommendations.tagForYou)}
      </button>
      <button type="button" class="explore-tag-pill ${activeTag === 'popular' ? 'active' : ''}" data-tag="popular">
        ${escapeHtml(t.recommendations.tagPopular)}
      </button>
      <button type="button" class="explore-tag-pill ${activeTag === 'recent' ? 'active' : ''}" data-tag="recent">
        ${escapeHtml(t.recommendations.tagRecent)}
      </button>
      ${tagsList.map((tag: string) => `
        <button type="button" class="explore-tag-pill ${activeTag === tag.toLowerCase() ? 'active' : ''}" data-tag="${escapeHtml(tag.toLowerCase())}">
          #${escapeHtml(tag)}
        </button>
      `).join('')}
    </div>
  </div>`;

  const postsGridHtml = postList.length > 0
    ? `
    <div class="explore-section">
      <div class="explore-mosaic-grid" id="exploreGrid">
        ${postList.map((p, idx) => `
          <button class="explore-grid-item post-item-btn" type="button"
            data-post-id="${p.id}"
            data-author-id="${p.user_id}"
            data-author-verified="${p.is_verified ? '1' : '0'}"
            data-index="${idx}"
            data-likes-count="${p.likes_count ?? 0}"
            data-comments-count="${p.comments_count ?? 0}"
            data-is-liked="${p.is_liked ? '1' : '0'}">
            <img src="${postMediaUrl(p.image_key, 'thumb')}" alt="${escapeHtml(t.nav.explore)}" loading="eager" decoding="async"${idx < 9 ? ' fetchpriority="high"' : ''}>
            ${Array.isArray(p.media) && p.media.length > 1 ? `<span class="grid-carousel-badge" aria-hidden="true">${CAROUSEL_BADGE_ICON}</span>` : ''}
            <div class="explore-item-likes-badge">
              <span class="explore-badge-part">${MINI_HEART_ICON} <span class="badge-count">${p.likes_count ?? 0}</span></span>
              <span class="explore-badge-part">${MINI_COMMENT_ICON} <span class="badge-comments-count">${p.comments_count ?? 0}</span></span>
            </div>
          </button>
        `).join('')}
      </div>
    </div>`
    : `
    <div class="explore-section">
      <div class="profile-empty" style="padding: 40px 16px;">
        ${escapeHtml(t.profile.noPosts)}
      </div>
    </div>`;

  const picsSlidesHtml = postList.map((p, idx) => {
    const authorInit = (p.display_name || p.username || '?').charAt(0).toUpperCase();
    const avatarHtml = p.author_avatar_key
      ? `<img data-pics-src="/media/${encodeURIComponent(p.author_avatar_key)}" alt="${escapeHtml(p.username)}" decoding="async">`
      : `<span>${escapeHtml(authorInit)}</span>`;
    const pw = Number(p.image_width) || 0;
    const ph = Number(p.image_height) || 0;
    const picsAr = pw > 0 && ph > 0 ? Math.max(9 / 16, Math.min(1.91, pw / ph)) : 1;
    const mediaList: Array<{ image_key: string }> | null = Array.isArray(p.media) && p.media.length > 1 ? p.media : null;
    const picsMediaHtml = mediaList
      ? `
        <div class="pg-carousel-track">
          ${mediaList.map((m: { image_key: string }, mIdx: number) => `
            <div class="pg-carousel-slide pics-carousel-slide" data-full-src="${postMediaUrl(m.image_key, 'full')}">
              <img class="pics-image"${mIdx === 0 ? ` src="${postMediaUrl(m.image_key, 'thumb')}"` : ''} data-pics-src="${postMediaUrl(m.image_key, 'full')}" style="--pics-ar:${picsAr.toFixed(4)}" alt="${escapeHtml(t.nav.explore)}" decoding="async">
            </div>
          `).join('')}
        </div>
        <div class="pg-carousel-counter pics-carousel-counter">1/${mediaList.length}</div>
        <button type="button" class="pg-carousel-prev" aria-label="${escapeHtml(t.post.carouselPrev)}" style="display:none;">${CAROUSEL_PREV_ICON}</button>
        <button type="button" class="pg-carousel-next" aria-label="${escapeHtml(t.post.carouselNext)}">${CAROUSEL_NEXT_ICON}</button>`
      : `<img class="pics-image" src="${postMediaUrl(p.image_key, 'thumb')}" data-pics-src="${postMediaUrl(p.image_key, 'full')}" style="--pics-ar:${picsAr.toFixed(4)}" alt="${escapeHtml(t.nav.explore)}" decoding="async">`;
    const picsDotsHtml = mediaList
      ? `<div class="pg-carousel-dots pics-carousel-dots">${mediaList.map((_: unknown, dIdx: number) => `<button type="button" class="pg-carousel-dot${dIdx === 0 ? ' active' : ''}" aria-label="${dIdx + 1}"></button>`).join('')}</div>`
      : '';

    return `
    <div class="pics-slide" data-post-id="${p.id}" data-author-id="${p.user_id}" data-post-img="${postMediaUrl(p.image_key, 'full')}" data-post-username="${escapeHtml(p.username)}" data-author-avatar="${escapeHtml(p.author_avatar_key || '')}" data-author-verified="${p.is_verified ? '1' : '0'}" data-image-key="${escapeHtml(p.image_key)}" data-img-w="${pw}" data-img-h="${ph}" data-caption="${escapeHtml((p.caption || '').slice(0, 200))}" data-music-id="${escapeHtml(p.music_id || '')}" data-music-title="${escapeHtml(p.music_title || '')}" data-music-artist="${escapeHtml(p.music_artist || '')}" data-music-cover="${escapeHtml(p.music_cover || '')}" data-music-start="${p.music_start !== null && p.music_start !== undefined ? String(p.music_start) : ''}" data-music-end="${p.music_end !== null && p.music_end !== undefined ? String(p.music_end) : ''}" data-index="${idx}">
      <div class="pics-image-wrap">
        ${picsMediaHtml}
        <div class="post-like-burst">
          ${HEART_BURST_ICON}
        </div>
      </div>
      <div class="pics-gradient-overlay"></div>
      ${picsDotsHtml}
      <div class="pics-bottom-info">
        <a href="/u/${encodeURIComponent(p.username)}" class="pics-author-row">
          <div class="pics-author-avatar">${avatarHtml}</div>
          <span class="pics-author-name">${escapeHtml(p.username)}${p.is_verified ? renderVerifiedBadge(13) : ''}</span>
        </a>
        ${p.caption ? `<div class="pics-caption">${formatPicsCaptionHtml(p.caption)}</div>` : ''}
        ${p.music_id && p.music_title ? `<div class="pics-music-pill"><a href="/exploremusic?trackId=${encodeURIComponent(String(p.music_id))}" class="pics-music-link">${(/^[0-9]{1,18}$/.test(String(p.music_cover || '')) || /^[0-9]{1,18}$/.test(String(p.music_id || ''))) ? `<img class="pics-music-cover" data-pics-src="/api/itunes/cover/${encodeURIComponent(/^[0-9]{1,18}$/.test(String(p.music_cover || '')) ? String(p.music_cover) : String(p.music_id))}" alt="" decoding="async">` : `<span class="post-music-bar-icon">${POST_MUSIC_MINI_ICON}</span>`}<span class="post-header-music-marquee"><span class="post-header-music-track">${escapeHtml(p.music_artist ? `${p.music_artist} • ${p.music_title}` : String(p.music_title || ''))}</span></span><span class="pics-music-source">iTunes</span></a><button type="button" class="post-music-sound-btn is-muted" data-music-toggle-post="${p.id}" aria-label="${escapeHtml(t.post.muteMusic)}">${POST_SOUND_OFF_ICON}</button></div>` : ''}
        <div class="pics-date" data-ts="${escapeHtml(p.created_at || '')}">${escapeHtml(p.created_at ? formatPostDateTime(p.created_at, t) : '')}${p.edited_at ? ` • ${escapeHtml(t.messages.editedLabel)}` : ''}</div>
      </div>
      <div class="pics-side-bar">
        <div class="pics-like-group">
          <button class="pics-action-btn pics-like-btn ${p.is_liked ? 'liked' : ''}" type="button" aria-label="${escapeHtml(t.common.likesCount(1))}">
            ${HEART_ICON}
          </button>
          <button class="pics-like-count-btn" type="button" aria-label="${escapeHtml(t.common.likesCount(p.likes_count ?? 0))}">
            <span class="pics-action-count pics-like-count">${p.likes_count ?? 0}</span>
          </button>
        </div>
        <button class="pics-action-btn pics-comment-btn" type="button" data-post-id="${p.id}" data-comments-count="${p.comments_count ?? 0}" aria-label="${escapeHtml(t.comments.title)}">
          ${COMMENT_ICON}
          <span class="pics-action-count pics-comment-count">${p.comments_count ?? 0}</span>
        </button>
        <button class="pics-action-btn pics-share-btn" type="button" aria-label="${escapeHtml(t.share.ariaShare)}" title="${escapeHtml(t.share.title)}">
          ${SHARE_ICON}
          <span class="pics-action-count pics-share-count" data-post-id="${p.id}">${escapeHtml(formatCompactCount(p.shares_count ?? 0, t.code))}</span>
        </button>
      </div>
    </div>`;
  }).join('');

  const body = `
<div class="app-layout">
  <div class="explore-search-wrap">
    <div class="search-input-box">
      <span class="search-icon">${SEARCH_ICON}</span>
      <div id="searchInput" class="search-input pg-ce-input" contenteditable="plaintext-only" role="searchbox" inputmode="search" enterkeyhint="search" spellcheck="false" data-placeholder="${escapeHtml(t.explore.searchPlaceholder)}" data-maxlength="50" aria-label="${escapeHtml(t.explore.searchPlaceholder)}"></div>
      <button type="button" id="clearSearchBtn" class="search-clear-btn" style="display:none;" aria-label="${escapeHtml(t.common.close)}">${CLOSE_ICON}</button>
    </div>
  </div>

  ${tagsPillsHtml}

  <div id="searchResults" class="search-results" style="display:none;"></div>

  <main id="exploreDefaultContent" class="explore-content">
    ${postsGridHtml}
    <div id="exploreLoadSentinel" class="explore-load-sentinel" aria-live="polite">
      <div id="exploreLoadSkeleton" class="explore-load-skeleton" aria-hidden="true">${renderSkeleton('grid', 6)}</div>
    </div>
  </main>

  ${renderBottomNav('explore', t)}
  ${renderCommentsSheetHtml(t)}

  <div class="pics-modal" id="picsModal">
    <div class="pics-top-bar">
      <button type="button" class="pics-close-btn" id="closePicsBtn" aria-label="${escapeHtml(t.common.close)}">${CLOSE_ICON}</button>
      <div class="pics-title">Pics</div>
      <div class="pics-top-actions">
        <button type="button" class="pics-more-btn" id="picsMoreBtn" aria-label="${escapeHtml(t.post.moreOptions)}" title="${escapeHtml(t.post.moreOptions)}">${MORE_DOTS_ICON}</button>
      </div>
    </div>
    <div class="pics-feed" id="picsFeed">
      ${picsSlidesHtml}
    </div>
    <div class="pics-sound-center-indicator" id="picsSoundCenterIndicator" aria-hidden="true"></div>
  </div>
</div>`;

  const clientI18n = safeJsonForScript({
    noResults: t.explore.noResults,
    networkError: t.common.networkError,
    noPosts: t.profile.noPosts,
    justNow: t.common.justNow,
    minShort: t.common.minutesShort,
    hoursShort: t.common.hoursShort,
    daysShort: t.common.daysShort,
    dateFmt: getClientDateFormat(t.code),
    deletePostTitle: t.profile.deletePostConfirmTitle,
    deletePostDesc: t.profile.deletePostConfirmDesc,
    deleteBtn: t.common.delete,
    cancelBtn: t.common.cancel,
    editedLabel: t.messages.editedLabel,
    initialTag: activeTag,
    nextCursor: initialCursor,
    hasMore: initialHasMore
  });

  const script = `
${renderCommentsSheetScript(t)}
window.__pgStoriesCurrentUserId = ${Number(currentUser.id) || 0};
window.__pgCurrentUserProfile = ${safeJsonForScript({
  id: Number(currentUser.id) || 0,
  username: currentUser.username || '',
  displayName: currentUser.display_name || currentUser.username || '',
  avatarKey: currentUser.avatar_key || '',
  isVerified: Boolean(currentUser.is_verified),
})};

(function() {
  var i18n = ${clientI18n};
  var searchInput = document.getElementById('searchInput');
  var clearBtn = document.getElementById('clearSearchBtn');
  var searchResults = document.getElementById('searchResults');
  var defaultContent = document.getElementById('exploreDefaultContent');
  var tagsBar = document.getElementById('exploreTagsBar');

  var debounceTimer = null;
  var currentAbort = null;

  function escapeHtmlClient(str) {
    if (!str) return '';
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function renderUsers(users) {
    searchResults.innerHTML = '';
    if (!users || users.length === 0) {
      var emptyEl = document.createElement('div');
      emptyEl.className = 'search-empty';
      emptyEl.textContent = i18n.noResults;
      searchResults.appendChild(emptyEl);
      return;
    }

    users.forEach(function(u) {
      var a = document.createElement('a');
      a.className = 'search-user-item';
      a.href = '/u/' + encodeURIComponent(u.username);

      var avatarDiv = document.createElement('div');
      avatarDiv.className = 'search-user-avatar';
      if (u.avatar_key) {
        var img = document.createElement('img');
        img.src = '/media/' + encodeURIComponent(u.avatar_key);
        img.alt = u.username;
        avatarDiv.appendChild(img);
      } else {
        var span = document.createElement('span');
        var initial = (u.display_name || u.username || '?').charAt(0).toUpperCase();
        span.textContent = initial;
        avatarDiv.appendChild(span);
      }

      var infoDiv = document.createElement('div');
      infoDiv.className = 'search-user-info';

      var nameDiv = document.createElement('div');
      nameDiv.className = 'search-user-name';
      nameDiv.textContent = u.display_name || u.username;
      if (Number(u.is_verified) === 1 && window.renderVerifiedBadge) {
        nameDiv.insertAdjacentHTML('beforeend', window.renderVerifiedBadge(14));
      }

      var userDiv = document.createElement('div');
      userDiv.className = 'search-user-username';
      userDiv.textContent = u.username;

      infoDiv.appendChild(nameDiv);
      infoDiv.appendChild(userDiv);

      a.appendChild(avatarDiv);
      a.appendChild(infoDiv);

      searchResults.appendChild(a);
    });
  }

  async function performSearch(query) {
    if (currentAbort) {
      currentAbort.abort();
    }
    currentAbort = new AbortController();

    try {
      var res = await fetch('/api/users/search?q=' + encodeURIComponent(query), {
        signal: currentAbort.signal
      });
      if (!res.ok) throw new Error('search');
      var data = await res.json();
      renderUsers(data.users || []);
    } catch (err) {
      if (err.name === 'AbortError') return;
      searchResults.innerHTML = '<div class="search-empty">' + i18n.networkError + '</div>';
    }
  }

  function onSearchInput() {
    var q = searchInput.value.trim();
    if (q.length > 0) {
      clearBtn.style.display = 'flex';
      defaultContent.style.display = 'none';
      if (tagsBar) tagsBar.style.display = 'none';
      searchResults.style.display = 'flex';

      clearTimeout(debounceTimer);
      if (!searchResults.firstChild) searchResults.innerHTML = ${safeJsonForScript(renderSkeleton('users', 6))};
      debounceTimer = setTimeout(function() {
        performSearch(q);
      }, 250);
    } else {
      clearSearch();
    }
  }

  function clearSearch() {
    searchInput.value = '';
    clearBtn.style.display = 'none';
    searchResults.style.display = 'none';
    searchResults.innerHTML = '';
    defaultContent.style.display = 'block';
    if (tagsBar) tagsBar.style.display = 'flex';
    if (currentAbort) currentAbort.abort();
    clearTimeout(debounceTimer);
  }

  if (searchInput && window.pgBindPlainEditable) {
    window.pgBindPlainEditable(searchInput, {});
  }
  if (searchInput) {
    searchInput.addEventListener('input', onSearchInput);
  }

  if (clearBtn) {
    clearBtn.addEventListener('click', function() {
      clearSearch();
      searchInput.focus();
    });
  }

  var picsModal = document.getElementById('picsModal');
  var closePicsBtn = document.getElementById('closePicsBtn');
  var picsFeed = document.getElementById('picsFeed');

  var picsMarqueeRaf = null;
  var picsFeedMuted = false;
  var pendingGridScrollY = 0;
  var lastSyncedPicsPostId = '';
  var picsScrollRaf = null;
  var picsMusicScrollTimer = null;
  var picsSoundCenterEl = document.getElementById('picsSoundCenterIndicator');
  var picsSoundCenterTimer = null;
  var PICS_SOUND_ON_SVG = ${safeJsonForScript(POST_SOUND_ON_ICON)};
  var PICS_SOUND_OFF_SVG = ${safeJsonForScript(POST_SOUND_OFF_ICON)};

  function showPicsSoundCenterIndicator(muted) {
    if (!picsSoundCenterEl) return;
    if (picsSoundCenterTimer) {
      clearTimeout(picsSoundCenterTimer);
      picsSoundCenterTimer = null;
    }
    picsSoundCenterEl.innerHTML = muted ? PICS_SOUND_OFF_SVG : PICS_SOUND_ON_SVG;
    picsSoundCenterEl.classList.remove('is-pop');
    void picsSoundCenterEl.offsetWidth;
    picsSoundCenterEl.classList.add('is-pop');
    picsSoundCenterTimer = setTimeout(function() {
      picsSoundCenterTimer = null;
      if (picsSoundCenterEl) picsSoundCenterEl.classList.remove('is-pop');
    }, 820);
  }

  function togglePicsFeedMute(slideEl, showCenterAnim) {
    if (!window.pgPostMusic) return;
    var sl = slideEl || getActivePicsSlide();
    if (!sl || !sl.dataset.musicId || !sl.dataset.musicTitle) return;
    var pid = sl.dataset.postId || '';
    var st = window.pgPostMusic.getState ? window.pgPostMusic.getState() : null;
    var isThisActive = Boolean(st && st.active && String(st.postId) === String(pid));

    if (isThisActive && (st.muted || !st.playing) && !picsFeedMuted) {
      picsFeedMuted = false;
      window.pgPostMusic.unmuteInstant();
    } else {
      picsFeedMuted = !picsFeedMuted;
      if (picsFeedMuted) {
        if (isThisActive) {
          window.pgPostMusic.muteInstant();
        } else {
          window.pgPostMusic.play(
            {
              id: sl.dataset.musicId || '',
              title: sl.dataset.musicTitle || '',
              artist: sl.dataset.musicArtist || '',
              cover_hash: sl.dataset.musicCover || '',
              start: sl.dataset.musicStart || '',
              end: sl.dataset.musicEnd || ''
            },
            { postId: pid, startMuted: true }
          );
        }
      } else {
        if (isThisActive) {
          window.pgPostMusic.unmuteInstant();
        } else {
          window.pgPostMusic.play(
            {
              id: sl.dataset.musicId || '',
              title: sl.dataset.musicTitle || '',
              artist: sl.dataset.musicArtist || '',
              cover_hash: sl.dataset.musicCover || '',
              start: sl.dataset.musicStart || '',
              end: sl.dataset.musicEnd || ''
            },
            { postId: pid, startMuted: false }
          );
        }
      }
    }
    if (showCenterAnim) {
      showPicsSoundCenterIndicator(picsFeedMuted);
    }
  }

  function stopPicsMarquees() {
    if (picsMarqueeRaf !== null) {
      cancelAnimationFrame(picsMarqueeRaf);
      picsMarqueeRaf = null;
    }
    if (!picsFeed) return;
    picsFeed.querySelectorAll('.post-header-music-marquee.is-marquee').forEach(function(el) {
      el.classList.remove('is-marquee');
      el.style.removeProperty('--pg-marquee-dist');
      el.style.removeProperty('--pg-marquee-dur');
    });
  }

  function syncPicsMarqueeForSlide(sl) {
    stopPicsMarquees();
    if (!sl || !picsModal || !picsModal.classList.contains('visible')) return;
    if (!window.pgSyncMusicMarquee) return;
    picsMarqueeRaf = requestAnimationFrame(function() {
      picsMarqueeRaf = requestAnimationFrame(function() {
        picsMarqueeRaf = null;
        if (!picsModal || !picsModal.classList.contains('visible')) return;
        window.pgSyncMusicMarquee(sl);
      });
    });
  }

  function warmNearbyPicsMusic(sl) {
    if (!sl || !window.pgItunes || typeof window.pgItunes.resolve !== 'function') return;
    var candidates = [];
    if (sl.previousElementSibling) candidates.push(sl.previousElementSibling);
    if (sl.nextElementSibling) {
      candidates.push(sl.nextElementSibling);
      if (sl.nextElementSibling.nextElementSibling) candidates.push(sl.nextElementSibling.nextElementSibling);
    }
    for (var i = 0; i < candidates.length; i++) {
      var c = candidates[i];
      if (c && c.dataset && c.dataset.musicId && /^[0-9]{1,18}$/.test(c.dataset.musicId)) {
        window.pgItunes.resolve(c.dataset.musicId);
      }
    }
  }

  function syncActivePicsMusic(slideEl) {
    if (!window.pgPostMusic) return;
    if (document.querySelector('#storyViewerModal.visible')) return;
    var sl = slideEl || getActivePicsSlide();
    if (!sl || !picsModal || !picsModal.classList.contains('visible')) {
      lastSyncedPicsPostId = '';
      stopPicsMarquees();
      window.pgPostMusic.stop({ fadeOutSec: 0.35 });
      return;
    }
    var pid = String(sl.dataset.postId || '');
    var mId = sl.dataset.musicId || '';
    var mTitle = sl.dataset.musicTitle || '';
    var st = window.pgPostMusic.getState ? window.pgPostMusic.getState() : null;
    if (pid && pid === lastSyncedPicsPostId) {
      if (!mId || !mTitle) return;
      if (st && st.active && st.playing && String(st.postId) === pid) return;
    }
    lastSyncedPicsPostId = pid;
    warmNearbyPicsMusic(sl);
    if (mId && mTitle) {
      syncPicsMarqueeForSlide(sl);
      window.pgPostMusic.play(
        {
          id: mId,
          title: mTitle,
          artist: sl.dataset.musicArtist || '',
          cover_hash: sl.dataset.musicCover || '',
          start: sl.dataset.musicStart || '',
          end: sl.dataset.musicEnd || ''
        },
        { postId: pid, startMuted: picsFeedMuted, fadeOutSec: 0.45, fadeInSec: 0.9 }
      );
    } else {
      stopPicsMarquees();
      window.pgPostMusic.stop({ fadeOutSec: 0.42 });
    }
  }

  function openPics(postId, opts) {
    if (!picsModal || !picsFeed) return;
    if (window.pgPostMusic && window.pgPostMusic.prepareGesture) {
      try { window.pgPostMusic.prepareGesture(); } catch (ge) {}
    }
    var instantOpen = Boolean(opts && opts.instant);
    var attachOnly = Boolean(opts && opts.attachOverlay);
    picsFeedMuted = Boolean(opts && opts.startMuted);
    if (!attachOnly) {
      pendingGridScrollY = window.scrollY || document.documentElement.scrollTop || 0;
    }
    var targetSlide = picsFeed.querySelector('.pics-slide[data-post-id="' + postId + '"]');
    if (instantOpen) {
      picsModal.classList.add('pg-no-transition');
      picsModal.classList.add('visible');
      void picsModal.offsetWidth;
      picsModal.classList.remove('pg-no-transition');
    } else {
      picsModal.classList.add('visible');
    }
    document.body.style.overflow = 'hidden';

    if (targetSlide) {
      hydrateNearbyPicsMedia(targetSlide);
      targetSlide.scrollIntoView({ behavior: 'instant', block: 'start' });
      syncActivePicsMusic(targetSlide);
      if (!attachOnly) {
        var authorId = parseInt(targetSlide.dataset.authorId, 10) || undefined;
        var pidNum = parseInt(postId, 10);
        if (window.markPostEngaged) window.markPostEngaged(pidNum);
        if (window.trackTelemetryEvent) {
          window.trackTelemetryEvent({ type: 'post_open', post_id: pidNum, author_id: authorId });
        }
      }
    }
    if (window.initTelemetryObserver) {
      window.initTelemetryObserver();
    }
    if (attachOnly && window.__pgAttachOverlay) {
      window.__pgAttachOverlay('explore-pics', function(fromPop) {
        closePics(fromPop);
      });
    } else if (window.__pgPushOverlay) {
      window.__pgPushOverlay('explore-pics', function(fromPop) {
        closePics(fromPop);
      });
    }
  }

  function closePics(fromPop) {
    if (!picsModal) return;
    picsFeedMuted = false;
    lastSyncedPicsPostId = '';
    if (picsScrollRaf !== null) {
      cancelAnimationFrame(picsScrollRaf);
      picsScrollRaf = null;
    }
    if (picsMusicScrollTimer) {
      clearTimeout(picsMusicScrollTimer);
      picsMusicScrollTimer = null;
    }
    if (picsSoundCenterEl) picsSoundCenterEl.classList.remove('is-pop');
    stopPicsMarquees();
    if (window.pgPostMusic && window.pgPostMusic.stop) window.pgPostMusic.stop({ fadeOutSec: 0.25 });
    if (window.flushActivePostDwell) window.flushActivePostDwell();
    if (fromPop) {
      picsModal.classList.add('pg-no-transition');
      picsModal.classList.remove('visible');
      void picsModal.offsetWidth;
      picsModal.classList.remove('pg-no-transition');
    } else {
      picsModal.classList.remove('visible');
    }
    document.body.style.overflow = '';
    if (pendingGridScrollY > 0) {
      var restoreY = pendingGridScrollY;
      pendingGridScrollY = 0;
      window.scrollTo(0, restoreY);
      requestAnimationFrame(function() {
        window.scrollTo(0, restoreY);
      });
    }
    if (!fromPop && window.__pgPopOverlay) {
      window.__pgPopOverlay('explore-pics');
    }
  }

  if (closePicsBtn) {
    closePicsBtn.addEventListener('click', function() {
      closePics(false);
    });
  }

  function upgradePicsImg(im, highPriority) {
    var nextSrc = im.getAttribute('data-pics-src');
    if (!nextSrc) return;
    im.removeAttribute('data-pics-src');
    if (highPriority) im.setAttribute('fetchpriority', 'high');
    var curSrc = im.getAttribute('src') || '';
    if (!curSrc || curSrc === nextSrc) {
      im.setAttribute('src', nextSrc);
      return;
    }
    window.pgSwapImage(im, nextSrc);
  }

  function hydrateNearbyPicsMedia(centerSlide) {
    if (!picsFeed || !centerSlide) return;
    var slides = Array.prototype.slice.call(picsFeed.querySelectorAll('.pics-slide'));
    var idx = slides.indexOf(centerSlide);
    if (idx < 0) return;
    var fromIdx = Math.max(0, idx - 1);
    var toIdx = Math.min(slides.length - 1, idx + 4);
    for (var si = fromIdx; si <= toIdx; si++) {
      var imgs = slides[si].querySelectorAll('img[data-pics-src]');
      for (var ii = 0; ii < imgs.length; ii++) {
        upgradePicsImg(imgs[ii], si === idx || si === idx + 1);
      }
    }
  }

  function getActivePicsSlide() {
    if (!picsFeed) return null;
    var slides = picsFeed.querySelectorAll('.pics-slide');
    if (!slides.length) return null;
    var feedRect = picsFeed.getBoundingClientRect();
    var activeSlide = slides[0];
    var bestDist = Infinity;
    slides.forEach(function(s) {
      var r = s.getBoundingClientRect();
      var dist = Math.abs(r.top - feedRect.top);
      if (dist < bestDist) {
        bestDist = dist;
        activeSlide = s;
      }
    });
    return activeSlide;
  }

  var picsMoreBtn = document.getElementById('picsMoreBtn');
  if (picsFeed) {
    picsFeed.addEventListener('scroll', function() {
      if (!picsModal || !picsModal.classList.contains('visible')) return;
      if (picsScrollRaf === null) {
        picsScrollRaf = requestAnimationFrame(function() {
          picsScrollRaf = null;
          if (!picsModal || !picsModal.classList.contains('visible')) return;
          var curSl = getActivePicsSlide();
          var curPid = curSl && curSl.dataset ? String(curSl.dataset.postId || '') : '';
          if (curPid && curPid !== lastSyncedPicsPostId) {
            syncActivePicsMusic(curSl);
          }
        });
      }
      if (picsMusicScrollTimer) clearTimeout(picsMusicScrollTimer);
      picsMusicScrollTimer = setTimeout(function() {
        picsMusicScrollTimer = null;
        syncActivePicsMusic();
      }, 120);
    }, { passive: true });
    picsFeed.addEventListener('click', function(e) {
      var mBtn = e.target && e.target.closest ? e.target.closest('.post-music-sound-btn') : null;
      if (!mBtn) return;
      e.preventDefault();
      e.stopPropagation();
      var sl = mBtn.closest('.pics-slide') || getActivePicsSlide();
      togglePicsFeedMute(sl, false);
    });
  }
  window.addEventListener('resize', function() {
    if (picsModal && picsModal.classList.contains('visible')) {
      var sl = getActivePicsSlide();
      if (sl && sl.dataset.musicId && sl.dataset.musicTitle) {
        syncPicsMarqueeForSlide(sl);
      }
    }
  });
  if (picsMoreBtn && picsFeed) {
    picsMoreBtn.addEventListener('click', function(e) {
      e.stopPropagation();
      var activeSlide = getActivePicsSlide();
      if (!activeSlide) return;
      var imgEl = activeSlide.querySelector('.pics-image');
      var imgUrl = activeSlide.dataset.postImg || (imgEl ? imgEl.getAttribute('src') : '');
      if (window.openPostOptionsMenu && imgUrl) {
        var isSlideOwner = Number(activeSlide.dataset.authorId) === ${Number(currentUser.id)} && ${Number(currentUser.id)} > 0;
        window.openPostOptionsMenu({
          img: imgUrl,
          postId: activeSlide.dataset.postId || '',
          username: activeSlide.dataset.postUsername || '',
          canEdit: ${canAdminEdit ? 'true' : 'false'} || isSlideOwner,
          canDelete: ${isAdmin ? 'true' : 'false'} || isSlideOwner
        });
      }
    });
  }

  function handleExplorePostDeleted(ev) {
    var pid = ev && ev.detail && ev.detail.postId ? String(ev.detail.postId) : '';
    if (!pid) return;
    if (picsFeed) {
      var slide = picsFeed.querySelector('.pics-slide[data-post-id="' + pid + '"]');
      if (slide) slide.remove();
      if (!picsFeed.querySelector('.pics-slide')) {
        closePics();
      }
    }
    var gridBtn = document.querySelector('#exploreGrid .post-item-btn[data-post-id="' + pid + '"]');
    if (gridBtn) gridBtn.remove();
  }
  if (window.__pgExploreDeleteHandler) {
    window.removeEventListener('pg:post-deleted', window.__pgExploreDeleteHandler);
  }
  window.__pgExploreDeleteHandler = handleExplorePostDeleted;
  window.addEventListener('pg:post-deleted', handleExplorePostDeleted);

  var picsDeleteBtn = document.getElementById('picsDeletePostBtn');
  if (picsDeleteBtn && picsFeed) {
    picsDeleteBtn.addEventListener('click', function(e) {
      e.stopPropagation();
      if (picsDeleteBtn.disabled) return;
      var activeSlide = getActivePicsSlide();
      if (!activeSlide) return;
      var pid = parseInt(activeSlide.dataset.postId, 10);
      if (!pid) return;

      function doDeletePicsPost() {
        picsDeleteBtn.disabled = true;
        fetch('/api/posts/delete', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ post_id: pid })
        }).then(function(r) {
          return r.json().then(function(d) { return { ok: r.ok, d: d }; });
        }).then(function(res) {
          picsDeleteBtn.disabled = false;
          if (res.ok && res.d && res.d.success) {
            activeSlide.remove();
            var gridBtn = document.querySelector('#exploreGrid .post-item-btn[data-post-id="' + pid + '"]');
            if (gridBtn) gridBtn.remove();
            if (!picsFeed.querySelector('.pics-slide')) {
              closePics();
            }
          } else if (window.showAppAlert) {
            window.showAppAlert({ message: (res.d && res.d.error) || i18n.networkError });
          }
        }).catch(function() {
          picsDeleteBtn.disabled = false;
          if (window.showAppAlert) {
            window.showAppAlert({ message: i18n.networkError });
          }
        });
      }

      if (window.showAppConfirm) {
        window.showAppConfirm({
          title: i18n.deletePostTitle,
          message: i18n.deletePostDesc,
          okText: i18n.deleteBtn,
          cancelText: i18n.cancelBtn,
          danger: true,
          onOk: doDeletePicsPost
        });
      } else if (window.confirm(i18n.deletePostDesc)) {
        doDeletePicsPost();
      }
    });
  }

  function currentPicsIndex() {
    var slideH = picsFeed.clientHeight || window.innerHeight || 1;
    var heading = window.pgGlide.target(picsFeed);
    return Math.round((heading === null ? picsFeed.scrollTop : heading) / slideH);
  }

  function glideToPicsSlide(index, velocity) {
    var slideH = picsFeed.clientHeight || window.innerHeight || 1;
    var last = picsFeed.querySelectorAll('.pics-slide').length - 1;
    window.pgGlide(picsFeed, 'y', Math.max(0, Math.min(last, index)) * slideH, { velocity: velocity, snap: '', keepOnWheel: true });
  }

  document.addEventListener('keydown', function(e) {
    if (picsModal && picsModal.classList.contains('visible')) {
      var postMenu = document.getElementById('appPostMenuModal');
      if (postMenu && postMenu.classList.contains('visible')) return;
      if (e.key === 'Escape') {
        closePics();
      } else if (e.key === 'ArrowDown') {
        e.preventDefault();
        if (!e.repeat || !picsFeed.__pgGlide) glideToPicsSlide(currentPicsIndex() + 1, 0);
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        if (!e.repeat || !picsFeed.__pgGlide) glideToPicsSlide(currentPicsIndex() - 1, 0);
      }
    }
  });

  if (picsFeed) {
    var isFeedDown = false;
    var isFeedDragging = false;
    var feedStartY = 0;
    var feedLastY = 0;
    var feedStartTime = 0;
    var feedStartScrollTop = 0;
    var feedBaseIndex = 0;
    var hasFeedDragged = false;
    var wheelCooldown = false;

    var feedStartX = 0;
    var feedStartInCarousel = false;

    picsFeed.addEventListener('mousedown', function(e) {
      if (e.button !== 0) return;
      if (e.target && e.target.closest && e.target.closest('.pics-side-bar, .pics-bottom-info, .pics-top-bar, .comments-sheet-panel, .pg-carousel-prev, .pg-carousel-next, .pg-carousel-dots')) return;

      isFeedDown = true;
      isFeedDragging = false;
      hasFeedDragged = false;
      feedStartX = e.clientX;
      feedStartY = e.clientY;
      feedLastY = e.clientY;
      feedStartInCarousel = Boolean(e.target && e.target.closest && e.target.closest('.pg-carousel-track'));
      feedStartTime = performance.now();
      feedBaseIndex = currentPicsIndex();
      if (picsFeed.__pgGlide) {
        window.pgGlide.stop(picsFeed);
        picsFeed.style.scrollSnapType = 'none';
      }
      feedStartScrollTop = picsFeed.scrollTop;
    });

    window.addEventListener('mousemove', function(e) {
      if (!isFeedDown) return;

      var dx = e.clientX - feedStartX;
      var dy = e.clientY - feedStartY;
      if (!isFeedDragging) {
        if (feedStartInCarousel && Math.abs(dx) > Math.abs(dy) && Math.abs(dx) > 6) {
          isFeedDown = false;
          glideToPicsSlide(feedBaseIndex, 0);
          return;
        }
        if (Math.abs(dy) > 6) {
          isFeedDragging = true;
          hasFeedDragged = true;
          picsFeed.style.scrollSnapType = 'none';
          document.body.classList.add('is-mouse-dragging');
        } else {
          return;
        }
      }

      if (e.cancelable) e.preventDefault();
      feedLastY = e.clientY;
      picsFeed.scrollTop = feedStartScrollTop - dy;
    }, { passive: false });

    function endFeedDrag() {
      if (!isFeedDown) return;
      isFeedDown = false;
      if (!isFeedDragging) glideToPicsSlide(feedBaseIndex, 0);

      if (isFeedDragging) {
        document.body.classList.remove('is-mouse-dragging');

        var dy = feedLastY - feedStartY;
        var dt = performance.now() - feedStartTime;
        var v = dt > 10 ? dy / dt : 0;
        var targetIndex = feedBaseIndex;

        if (dy < -60 || (dy < -20 && v < -0.35)) {
          targetIndex = feedBaseIndex + 1;
        } else if (dy > 60 || (dy > 20 && v > 0.35)) {
          targetIndex = feedBaseIndex - 1;
        }

        glideToPicsSlide(targetIndex, -v);

        setTimeout(function() {
          hasFeedDragged = false;
        }, 50);
      }
    }

    window.addEventListener('mouseup', endFeedDrag);

    picsFeed.addEventListener('click', function(e) {
      if (hasFeedDragged) {
        e.preventDefault();
        e.stopPropagation();
        hasFeedDragged = false;
      }
    }, true);

    picsFeed.addEventListener('wheel', function(e) {
      if (wheelCooldown) {
        e.preventDefault();
        return;
      }

      var delta = e.deltaY;
      if (Math.abs(delta) < 15) return;

      e.preventDefault();
      wheelCooldown = true;

      glideToPicsSlide(currentPicsIndex() + (delta > 0 ? 1 : -1), 0);

      setTimeout(function() {
        wheelCooldown = false;
      }, 400);
    }, { passive: false });
  }

  var isLiking = false;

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

  function showBurst(slide, x, y) {
    if (!slide) return;
    var burst = slide.querySelector('.post-like-burst');
    if (!burst) return;
    if (typeof x === 'number' && typeof y === 'number') {
      burst.style.left = x + 'px';
      burst.style.top = y + 'px';
    } else {
      burst.style.left = '50%';
      burst.style.top = '50%';
    }
    burst.classList.remove('active');
    void burst.offsetWidth;
    burst.classList.add('active');
    setTimeout(function() {
      burst.classList.remove('active');
    }, 600);
  }

  function animateBtn(btn) {
    if (!btn) return;
    btn.classList.remove('animating');
    void btn.offsetWidth;
    btn.classList.add('animating');
    setTimeout(function() {
      btn.classList.remove('animating');
    }, 200);
  }

  async function toggleSlideLike(slide, forceLikeOnly, x, y) {
    if (!slide || isLiking) return;
    var pid = slide.dataset.postId;
    var likeBtn = slide.querySelector('.pics-like-btn');
    var countEl = slide.querySelector('.pics-like-count') || (likeBtn ? likeBtn.querySelector('.pics-action-count') : null);
    var gridBtn = document.querySelector('#exploreGrid .post-item-btn[data-post-id="' + pid + '"]');

    var wasLiked = likeBtn ? likeBtn.classList.contains('liked') : false;
    var prevCount = parseInt(countEl ? countEl.textContent : '0', 10) || 0;

    if (forceLikeOnly && wasLiked) {
      showBurst(slide, x, y);
      return;
    }

    var newLiked = forceLikeOnly ? true : !wasLiked;
    var newCount = newLiked ? (prevCount + (wasLiked ? 0 : 1)) : Math.max(0, prevCount - 1);

    isLiking = true;
    if (likeBtn) {
      if (newLiked) likeBtn.classList.add('liked');
      else likeBtn.classList.remove('liked');
      animateBtn(likeBtn);
    }
    if (countEl) countEl.textContent = newCount;
    if (newLiked) showBurst(slide, x, y);

    if (gridBtn) {
      gridBtn.dataset.isLiked = newLiked ? '1' : '0';
      gridBtn.dataset.likesCount = newCount;
      var badgeEl = gridBtn.querySelector('.badge-count');
      if (badgeEl) badgeEl.textContent = newCount;
    }

    try {
      var res = await fetch('/api/posts/like', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ post_id: parseInt(pid, 10) })
      });
      var data = await res.json();
      if (res.ok && data.success) {
        var serverLiked = Boolean(data.liked);
        var serverCount = typeof data.likes_count === 'number' ? data.likes_count : newCount;
        if (likeBtn) {
          if (serverLiked) likeBtn.classList.add('liked');
          else likeBtn.classList.remove('liked');
        }
        if (countEl) countEl.textContent = serverCount;
        if (gridBtn) {
          gridBtn.dataset.isLiked = serverLiked ? '1' : '0';
          gridBtn.dataset.likesCount = serverCount;
          var bEl = gridBtn.querySelector('.badge-count');
          if (bEl) bEl.textContent = serverCount;
        }
      } else {
        if (likeBtn) {
          if (wasLiked) likeBtn.classList.add('liked');
          else likeBtn.classList.remove('liked');
        }
        if (countEl) countEl.textContent = prevCount;
        if (gridBtn) {
          gridBtn.dataset.isLiked = wasLiked ? '1' : '0';
          gridBtn.dataset.likesCount = prevCount;
          var bEl2 = gridBtn.querySelector('.badge-count');
          if (bEl2) bEl2.textContent = prevCount;
        }
        if (res.status === 401 || (data && data.error && (data.error.includes('авториз') || data.error.includes('войти')))) {
          if (window.showAppAlert) window.showAppAlert({ isAuth: true, message: data ? data.error : '' });
        }
      }
    } catch (err) {
      if (likeBtn) {
        if (wasLiked) likeBtn.classList.add('liked');
        else likeBtn.classList.remove('liked');
      }
      if (countEl) countEl.textContent = prevCount;
      if (gridBtn) {
        gridBtn.dataset.isLiked = wasLiked ? '1' : '0';
        gridBtn.dataset.likesCount = prevCount;
        var bEl3 = gridBtn.querySelector('.badge-count');
        if (bEl3) bEl3.textContent = prevCount;
      }
      if (window.showAppAlert) window.showAppAlert({ message: i18n.networkError });
    } finally {
      isLiking = false;
    }
  }

  function bindExploreInteractions() {
    document.querySelectorAll('#exploreGrid .post-item-btn').forEach(function(btn) {
      btn.onpointerdown = function() {
        var pid = this.dataset.postId;
        if (picsFeed && pid) {
          var targetSl = picsFeed.querySelector('.pics-slide[data-post-id="' + pid + '"]');
          if (targetSl) hydrateNearbyPicsMedia(targetSl);
        }
      };
      btn.onclick = function() {
        var pid = this.dataset.postId;
        openPics(pid);
      };
    });

    document.querySelectorAll('.pics-slide').forEach(function(slide) {
      var likeBtn = slide.querySelector('.pics-like-btn');
      var imageWrap = slide.querySelector('.pics-image-wrap');

      slide.querySelectorAll('.pics-image').forEach(function(picsImg) {
        if (picsImg.dataset.arBound) return;
        picsImg.dataset.arBound = '1';
        var syncPicsAr = function() {
          if (picsImg.naturalWidth > 0 && picsImg.naturalHeight > 0) {
            var ar = Math.max(9 / 16, Math.min(1.91, picsImg.naturalWidth / picsImg.naturalHeight));
            picsImg.style.setProperty('--pics-ar', ar.toFixed(4));
          }
        };
        if (picsImg.complete && picsImg.naturalWidth > 0) syncPicsAr();
        else picsImg.addEventListener('load', syncPicsAr, { once: true });
      });

      if (imageWrap && imageWrap.querySelector('.pg-carousel-track') && !imageWrap.dataset.picsCarouselBound && window.pgBindCarousel) {
        imageWrap.dataset.picsCarouselBound = '1';
        window.pgBindCarousel(imageWrap, {
          dotsEl: slide.querySelector('.pics-carousel-dots'),
          onIndexChange: function(_idx, slideEl) {
            if (slideEl && slideEl.dataset.fullSrc) {
              slide.dataset.postImg = slideEl.dataset.fullSrc;
            }
          }
        });
      }

      if (likeBtn) {
        likeBtn.onclick = function(e) {
          e.stopPropagation();
          if (window.markPostEngaged) window.markPostEngaged(slide.dataset.postId);
          toggleSlideLike(slide, false);
        };
      }

      var likeCountBtn = slide.querySelector('.pics-like-count-btn');
      if (likeCountBtn) {
        likeCountBtn.onclick = function(e) {
          e.stopPropagation();
          if (window.openLikeList) {
            var pidNum = parseInt(slide.dataset.postId || '0', 10);
            var cntSpan = likeCountBtn.querySelector('.pics-like-count');
            if (pidNum > 0) {
              window.openLikeList({ postId: pidNum, initialCount: parseInt((cntSpan ? cntSpan.textContent : likeCountBtn.textContent) || '0', 10) || 0 });
            }
          }
        };
      }

      var authorLink = slide.querySelector('.pics-author-row');
      if (authorLink) {
        authorLink.onclick = function() {
          var pid = parseInt(slide.dataset.postId, 10);
          var aid = parseInt(slide.dataset.authorId, 10) || undefined;
          if (window.markPostEngaged) window.markPostEngaged(pid);
          if (window.trackTelemetryEvent && pid) {
            window.trackTelemetryEvent({ type: 'profile_visit', post_id: pid, author_id: aid });
          }
        };
      }

      var commentBtn = slide.querySelector('.pics-comment-btn');
      if (commentBtn) {
        commentBtn.onclick = function(e) {
          e.stopPropagation();
          var pid = slide.dataset.postId;
          var aid = parseInt(slide.dataset.authorId, 10) || undefined;
          if (window.markPostEngaged) window.markPostEngaged(pid);
          if (window.trackTelemetryEvent && pid) {
            window.trackTelemetryEvent({ type: 'comment_open', post_id: parseInt(pid, 10), author_id: aid });
          }
          var countEl = commentBtn.querySelector('.pics-comment-count');
          var currentCount = parseInt(commentBtn.dataset.commentsCount, 10) || 0;
          var gridBtn = document.querySelector('#exploreGrid .post-item-btn[data-post-id="' + pid + '"]');

          if (window.openCommentsSheet) {
            window.openCommentsSheet(pid, {
              initialCount: currentCount,
              onCountUpdate: function(newCount) {
                commentBtn.dataset.commentsCount = newCount;
                if (countEl) countEl.textContent = newCount;
                if (gridBtn) {
                  gridBtn.dataset.commentsCount = newCount;
                  var bCount = gridBtn.querySelector('.badge-comments-count');
                  if (bCount) bCount.textContent = newCount;
                }
              }
            });
          }
        };
      }

      var shareBtn = slide.querySelector('.pics-share-btn');
      if (shareBtn) {
        shareBtn.onclick = function(e) {
          e.stopPropagation();
          if (window.openShareSheet) {
            window.openShareSheet({
              postId: parseInt(slide.dataset.postId || '0', 10),
              authorUsername: slide.dataset.postUsername || '',
              authorAvatar: slide.dataset.authorAvatar || '',
              authorVerified: slide.dataset.authorVerified === '1',
              imageKey: slide.dataset.imageKey || '',
              caption: slide.dataset.caption || ''
            });
          }
        };
      }

      if (window.pgBindPostPhotoGestures) {
        window.pgBindPostPhotoGestures(slide, {
          imgSelector: '.pics-image',
          coordTarget: imageWrap || slide,
          ignoreSelector: '.pics-side-bar, .pics-bottom-info, .pics-top-bar',
          onSingleTap: function() {
            togglePicsFeedMute(slide, true);
          },
          onDoubleTap: function(x, y) {
            if (window.markPostEngaged) window.markPostEngaged(slide.dataset.postId);
            toggleSlideLike(slide, true, x, y);
          }
        });
      }
    });

    if (window.initTelemetryObserver) {
      window.initTelemetryObserver();
    }
  }

  window.initExploreGridInteractions = bindExploreInteractions;

  function formatExploreDateClient(dateStr) {
    if (!dateStr) return '';
    try {
      var s = String(dateStr).trim();
      var d = s.indexOf('T') !== -1 ? new Date(s.indexOf('Z') !== -1 ? s : s + 'Z') : new Date(s.replace(' ', 'T') + 'Z');
      if (isNaN(d.getTime())) return dateStr;
      var fmt = i18n.dateFmt;
      var day = d.getDate();
      var month = (fmt && fmt.monthsLong && fmt.monthsLong[d.getMonth()]) || '';
      var year = d.getFullYear();
      var dateFormatted = (fmt && fmt.fullPattern === 'mdy') ? (month + ' ' + day + ', ' + year) : (day + ' ' + month + ' ' + year + ((fmt && fmt.yearSuffix) || ''));
      var hh = String(d.getHours()).padStart(2, '0');
      var mm = String(d.getMinutes()).padStart(2, '0');
      var timeFormatted = hh + ':' + mm;
      var diff = Math.floor((Date.now() - d.getTime()) / 1000);
      var relative = '';
      if (diff < 60) relative = i18n.justNow;
      else if (diff < 3600) relative = Math.floor(diff / 60) + ' ' + i18n.minShort;
      else if (diff < 86400) relative = Math.floor(diff / 3600) + ' ' + i18n.hoursShort;
      else if (diff < 7 * 86400) relative = Math.floor(diff / 86400) + ' ' + i18n.daysShort;
      return relative ? (dateFormatted + ', ' + timeFormatted + ' • ' + relative) : (dateFormatted + ', ' + timeFormatted);
    } catch (e) {
      return dateStr;
    }
  }

  function formatPicsCaptionClient(caption) {
    if (!caption) return '';
    var safe = escapeHtmlClient(caption);
    safe = safe.replace(/(^|[^a-zA-Zа-яА-ЯёЁәіңғүұқөһӘІҢҒҮҰҚӨҺ0-9_&\\/])#([a-zA-Zа-яА-ЯёЁәіңғүұқөһӘІҢҒҮҰҚӨҺ0-9_]{2,40})(?![a-zA-Zа-яА-ЯёЁәіңғүұқөһӘІҢҒҮҰҚӨҺ0-9_])/g, function(match, pre, tag) {
      if (!/[a-zA-Zа-яА-ЯёЁәіңғүұқөһӘІҢҒҮҰҚӨҺ]/.test(tag)) return match;
      return pre + '<a href="/exploretag?tag=' + encodeURIComponent(tag.toLowerCase()) + '" class="caption-hashtag">#' + tag + '</a>';
    });
    return safe.replace(/@([a-z0-9._]{3,24})/gi, '<a href="/u/$1" class="mention-link">@$1</a>');
  }

  function ensureExploreGrid() {
    var gridEl = document.getElementById('exploreGrid');
    if (gridEl) return gridEl;
    if (!defaultContent) return null;
    defaultContent.innerHTML = '<div class="explore-section"><div class="explore-mosaic-grid" id="exploreGrid"></div></div>';
    return document.getElementById('exploreGrid');
  }

  function renderExplorePosts(posts, append) {
    var gridEl = ensureExploreGrid();
    var feedEl = document.getElementById('picsFeed');
    if (!gridEl || !feedEl) return;

    if (!append && (!posts || posts.length === 0)) {
      gridEl.innerHTML = '<div class="profile-empty" style="padding: 40px 16px; grid-column: 1 / -1;">' + escapeHtmlClient(i18n.noPosts) + '</div>';
      feedEl.innerHTML = '';
      return;
    }
    if (append && (!posts || posts.length === 0)) return;

    var baseIdx = append ? gridEl.querySelectorAll('.post-item-btn').length : 0;
    var gridHtml = '';
    var slidesHtml = '';
    var addedOffset = 0;
    for (var i = 0; i < posts.length; i++) {
      var p = posts[i];
      if (!p || !p.id) continue;
      if (append && gridEl.querySelector('.post-item-btn[data-post-id="' + Number(p.id) + '"]')) continue;
      var idx = baseIdx + addedOffset;
      addedOffset++;
      var likes = p.likes_count || 0;
      var comments = p.comments_count || 0;
      var liked = p.is_liked ? '1' : '0';
      var authorInit = (p.display_name || p.username || '?').charAt(0).toUpperCase();
      var avKey = p.author_avatar_key || p.avatar_key || '';
      var avHtml = avKey
        ? '<img data-pics-src="/media/' + encodeURIComponent(avKey) + '" alt="' + escapeHtmlClient(p.username) + '" decoding="async">'
        : '<span>' + escapeHtmlClient(authorInit) + '</span>';
      var verifiedHtml = (Number(p.is_verified) === 1 && window.renderVerifiedBadge) ? window.renderVerifiedBadge(13) : '';

      var mediaBase = '/media/' + encodeURIComponent(p.image_key || '');
      var isWebpPost = typeof p.image_key === 'string' && p.image_key.slice(-5) === '.webp';
      var thumbUrl = isWebpPost ? (mediaBase + '?v=thumb') : mediaBase;
      var fullUrl = isWebpPost ? (mediaBase + '?v=full') : mediaBase;

      var isCarousel = Array.isArray(p.media) && p.media.length > 1;
      gridHtml += '<button class="explore-grid-item post-item-btn" type="button" data-post-id="' + Number(p.id) + '" data-author-id="' + Number(p.user_id) + '" data-author-verified="' + (Number(p.is_verified) === 1 ? '1' : '0') + '" data-index="' + idx + '" data-likes-count="' + likes + '" data-comments-count="' + comments + '" data-is-liked="' + liked + '">' +
        '<img src="' + thumbUrl + '" alt="Explore" loading="eager" decoding="async">' +
        (isCarousel ? '<span class="grid-carousel-badge" aria-hidden="true">' + ${safeJsonForScript(CAROUSEL_BADGE_ICON)} + '</span>' : '') +
        '<div class="explore-item-likes-badge">' +
          '<span class="explore-badge-part">' + ${safeJsonForScript(MINI_HEART_ICON)} + ' <span class="badge-count">' + likes + '</span></span>' +
          '<span class="explore-badge-part">' + ${safeJsonForScript(MINI_COMMENT_ICON)} + ' <span class="badge-comments-count">' + comments + '</span></span>' +
        '</div>' +
      '</button>';

      var pw = Number(p.image_width) || 0;
      var ph = Number(p.image_height) || 0;
      var picsAr = (pw > 0 && ph > 0) ? Math.max(9 / 16, Math.min(1.91, pw / ph)) : 1;
      var picsMediaInner = '';
      var picsDotsStr = '';
      if (isCarousel) {
        var cSlides = '';
        var cDots = '';
        for (var ci = 0; ci < p.media.length; ci++) {
          var cmk = p.media[ci].image_key || '';
          var cThumb = '/media/' + encodeURIComponent(cmk) + (cmk.slice(-5) === '.webp' ? '?v=thumb' : '');
          var cFull = '/media/' + encodeURIComponent(cmk) + (cmk.slice(-5) === '.webp' ? '?v=full' : '');
          cSlides += '<div class="pg-carousel-slide pics-carousel-slide" data-full-src="' + cFull + '"><img class="pics-image"' + (ci === 0 ? ' src="' + cThumb + '"' : '') + ' data-pics-src="' + cFull + '" style="--pics-ar:' + picsAr.toFixed(4) + '" alt="Explore" decoding="async"></div>';
          cDots += '<button type="button" class="pg-carousel-dot' + (ci === 0 ? ' active' : '') + '" aria-label="' + (ci + 1) + '"></button>';
        }
        picsMediaInner = '<div class="pg-carousel-track">' + cSlides + '</div>' +
          '<div class="pg-carousel-counter pics-carousel-counter">1/' + p.media.length + '</div>' +
          '<button type="button" class="pg-carousel-prev" style="display:none;">' + ${safeJsonForScript(CAROUSEL_PREV_ICON)} + '</button>' +
          '<button type="button" class="pg-carousel-next">' + ${safeJsonForScript(CAROUSEL_NEXT_ICON)} + '</button>';
        picsDotsStr = '<div class="pg-carousel-dots pics-carousel-dots">' + cDots + '</div>';
      } else {
        picsMediaInner = '<img class="pics-image" src="' + thumbUrl + '" data-pics-src="' + fullUrl + '" style="--pics-ar:' + picsAr.toFixed(4) + '" alt="Explore" decoding="async">';
      }

      slidesHtml += '<div class="pics-slide" data-post-id="' + Number(p.id) + '" data-author-id="' + Number(p.user_id) + '" data-post-img="' + fullUrl + '" data-post-username="' + escapeHtmlClient(p.username) + '" data-author-avatar="' + escapeHtmlClient(avKey) + '" data-author-verified="' + (Number(p.is_verified) === 1 ? '1' : '0') + '" data-image-key="' + escapeHtmlClient(p.image_key || '') + '" data-img-w="' + pw + '" data-img-h="' + ph + '" data-caption="' + escapeHtmlClient((p.caption || '').slice(0, 200)) + '" data-music-id="' + escapeHtmlClient(p.music_id || '') + '" data-music-title="' + escapeHtmlClient(p.music_title || '') + '" data-music-artist="' + escapeHtmlClient(p.music_artist || '') + '" data-music-cover="' + escapeHtmlClient(p.music_cover || '') + '" data-music-start="' + (p.music_start !== null && p.music_start !== undefined ? String(p.music_start) : '') + '" data-music-end="' + (p.music_end !== null && p.music_end !== undefined ? String(p.music_end) : '') + '" data-index="' + idx + '">' +
        '<div class="pics-image-wrap">' +
          picsMediaInner +
          '<div class="post-like-burst">' + ${safeJsonForScript(HEART_BURST_ICON)} + '</div>' +
        '</div>' +
        '<div class="pics-gradient-overlay"></div>' +
        picsDotsStr +
        '<div class="pics-bottom-info">' +
          '<a href="/u/' + encodeURIComponent(p.username) + '" class="pics-author-row">' +
            '<div class="pics-author-avatar">' + avHtml + '</div>' +
            '<span class="pics-author-name">' + escapeHtmlClient(p.username) + verifiedHtml + '</span>' +
          '</a>' +
          (p.caption ? '<div class="pics-caption">' + formatPicsCaptionClient(p.caption) + '</div>' : '') +
          (p.music_id && p.music_title ? '<div class="pics-music-pill"><a href="/exploremusic?trackId=' + encodeURIComponent(String(p.music_id)) + '" class="pics-music-link">' + ((/^[0-9]{1,18}$/.test(String(p.music_cover || '')) || /^[0-9]{1,18}$/.test(String(p.music_id || ''))) ? '<img class="pics-music-cover" data-pics-src="/api/itunes/cover/' + encodeURIComponent(/^[0-9]{1,18}$/.test(String(p.music_cover || '')) ? String(p.music_cover) : String(p.music_id)) + '" alt="" decoding="async">' : '<span class="post-music-bar-icon">' + ${safeJsonForScript(POST_MUSIC_MINI_ICON)} + '</span>') + '<span class="post-header-music-marquee"><span class="post-header-music-track">' + escapeHtmlClient(p.music_artist ? (p.music_artist + ' • ' + p.music_title) : String(p.music_title || '')) + '</span></span><span class="pics-music-source">iTunes</span></a><button type="button" class="post-music-sound-btn is-muted" data-music-toggle-post="' + Number(p.id) + '">' + ${safeJsonForScript(POST_SOUND_OFF_ICON)} + '</button></div>' : '') +
          '<div class="pics-date">' + escapeHtmlClient(formatExploreDateClient(p.created_at || '')) + (p.edited_at ? ' • ' + escapeHtmlClient(i18n.editedLabel) : '') + '</div>' +
        '</div>' +
        '<div class="pics-side-bar">' +
          '<div class="pics-like-group">' +
            '<button class="pics-action-btn pics-like-btn ' + (p.is_liked ? 'liked' : '') + '" type="button">' +
              ${safeJsonForScript(HEART_ICON)} +
            '</button>' +
            '<button class="pics-like-count-btn" type="button">' +
              '<span class="pics-action-count pics-like-count">' + likes + '</span>' +
            '</button>' +
          '</div>' +
          '<button class="pics-action-btn pics-comment-btn" type="button" data-post-id="' + Number(p.id) + '" data-comments-count="' + comments + '">' +
            ${safeJsonForScript(COMMENT_ICON)} +
            '<span class="pics-action-count pics-comment-count">' + comments + '</span>' +
          '</button>' +
          '<button class="pics-action-btn pics-share-btn" type="button" aria-label="' + escapeHtmlClient(${safeJsonForScript(t.share.ariaShare)}) + '" title="' + escapeHtmlClient(${safeJsonForScript(t.share.title)}) + '">' +
            ${safeJsonForScript(SHARE_ICON)} +
            '<span class="pics-action-count pics-share-count" data-post-id="' + Number(p.id) + '">' + escapeHtmlClient(window.formatPhotogramCompactCount ? window.formatPhotogramCompactCount(Number(p.shares_count) || 0) : String(Number(p.shares_count) || 0)) + '</span>' +
          '</button>' +
        '</div>' +
      '</div>';
    }

    if (append) {
      if (gridHtml) gridEl.insertAdjacentHTML('beforeend', gridHtml);
      if (slidesHtml) feedEl.insertAdjacentHTML('beforeend', slidesHtml);
      if (picsModal && picsModal.classList.contains('visible')) {
        var curActiveSlide = getActivePicsSlide();
        hydrateNearbyPicsMedia(curActiveSlide);
        warmNearbyPicsMusic(curActiveSlide);
      }
    } else {
      gridEl.innerHTML = gridHtml;
      feedEl.innerHTML = slidesHtml;
    }

    bindExploreInteractions();
  }

  var currentExploreTag = i18n.initialTag || 'all';
  var exploreNextCursor = i18n.nextCursor || null;
  var exploreHasMore = Boolean(i18n.hasMore && exploreNextCursor);
  var exploreLoadingMore = false;
  var prefetchedExplore = null;
  var prefetchExplorePromise = null;
  var exploreEpoch = 0;

  function fetchExplorePage(tag, cursor) {
    var url = '/api/recommendations/explore?tag=' + encodeURIComponent(tag) + '&limit=18';
    if (cursor) url += '&cursor=' + encodeURIComponent(cursor);
    return fetch(url)
      .then(function(res) {
        if (!res.ok) return null;
        return res.json();
      })
      .catch(function() { return null; });
  }

  function prefetchNextExplorePage() {
    if (!exploreHasMore || !exploreNextCursor || prefetchedExplore || prefetchExplorePromise) return;
    var epochAtStart = exploreEpoch;
    var cursorAtStart = exploreNextCursor;
    var tagAtStart = currentExploreTag;
    prefetchExplorePromise = fetchExplorePage(tagAtStart, cursorAtStart).then(function(data) {
      if (data && Array.isArray(data.posts) && epochAtStart === exploreEpoch && cursorAtStart === exploreNextCursor) {
        prefetchedExplore = data;
      }
      return data;
    }).finally(function() {
      prefetchExplorePromise = null;
    });
  }

  function setExploreLoaderVisible(show) {
    var sentinel = document.getElementById('exploreLoadSentinel');
    if (!sentinel) return;
    sentinel.classList.toggle('is-loading', Boolean(show));
  }

  async function loadNextExplorePage() {
    if (exploreLoadingMore || !exploreHasMore || !exploreNextCursor) return;
    exploreLoadingMore = true;
    setExploreLoaderVisible(true);
    var epochAtStart = exploreEpoch;
    try {
      var data = prefetchedExplore;
      prefetchedExplore = null;
      if (!data && prefetchExplorePromise) {
        data = await prefetchExplorePromise;
        prefetchedExplore = null;
      }
      if (!data) {
        data = await fetchExplorePage(currentExploreTag, exploreNextCursor);
      }
      if (epochAtStart !== exploreEpoch) return;
      if (!data || !Array.isArray(data.posts)) {
        exploreHasMore = false;
        exploreNextCursor = null;
        return;
      }
      renderExplorePosts(data.posts, true);
      exploreNextCursor = data.next_cursor || null;
      exploreHasMore = Boolean(data.has_more && exploreNextCursor);
      if (exploreHasMore) {
        setTimeout(checkExploreScroll, 60);
      }
    } finally {
      exploreLoadingMore = false;
      setExploreLoaderVisible(false);
    }
  }

  function checkExploreScroll() {
    if (!exploreHasMore) return;
    if (defaultContent && defaultContent.style.display === 'none') return;
    if (picsModal && picsModal.classList.contains('visible')) return;
    var scrollYNow = window.scrollY || document.documentElement.scrollTop || 0;
    var scrollBottom = scrollYNow + window.innerHeight;
    var docHeight = document.documentElement.scrollHeight || 0;
    var remaining = docHeight - scrollBottom;
    if (remaining < 520) {
      loadNextExplorePage();
    } else if (scrollYNow > 120 && remaining < 1100) {
      prefetchNextExplorePage();
    }
  }

  function checkPicsScroll() {
    if (!picsFeed) return;
    var activeSl = getActivePicsSlide();
    if (activeSl) hydrateNearbyPicsMedia(activeSl);
    if (!exploreHasMore) return;
    var slideH = picsFeed.clientHeight || window.innerHeight || 1;
    var currentSlide = Math.round(picsFeed.scrollTop / slideH);
    var totalSlides = picsFeed.querySelectorAll('.pics-slide').length;
    if (totalSlides > 0 && currentSlide >= totalSlides - 5) {
      loadNextExplorePage();
    }
  }

  var exploreSentinelEl = document.getElementById('exploreLoadSentinel');
  var exploreSentinelIo = null;
  if (exploreSentinelEl && typeof IntersectionObserver !== 'undefined') {
    exploreSentinelIo = new IntersectionObserver(function(entries) {
      for (var i = 0; i < entries.length; i++) {
        if (entries[i].isIntersecting) {
          if (defaultContent && defaultContent.style.display !== 'none' && !(picsModal && picsModal.classList.contains('visible'))) {
            loadNextExplorePage();
          }
          break;
        }
      }
    }, { rootMargin: '360px 0px' });
    exploreSentinelIo.observe(exploreSentinelEl);
    if (window.__pgRegisterCleanup) {
      window.__pgRegisterCleanup(function() {
        if (exploreSentinelIo) {
          exploreSentinelIo.disconnect();
          exploreSentinelIo = null;
        }
      });
    }
  }

  window.addEventListener('scroll', checkExploreScroll, { passive: true });
  if (picsFeed) {
    picsFeed.addEventListener('scroll', checkPicsScroll, { passive: true });
  }
  if (exploreHasMore) {
    setTimeout(checkExploreScroll, 220);
  }

  async function selectExploreTag(tag) {
    exploreEpoch++;
    currentExploreTag = tag || 'all';
    exploreNextCursor = null;
    exploreHasMore = false;
    prefetchedExplore = null;
    prefetchExplorePromise = null;
    var epochAtStart = exploreEpoch;

    var pills = document.querySelectorAll('.explore-tag-pill');
    pills.forEach(function(p) {
      if (p.dataset.tag === currentExploreTag) p.classList.add('active');
      else p.classList.remove('active');
    });

    var newUrl = '/explore' + (currentExploreTag === 'all' ? '' : '?tag=' + encodeURIComponent(currentExploreTag));
    history.pushState(null, '', newUrl);

    if (defaultContent) defaultContent.classList.add('pg-refreshing');
    try {
      var data = await fetchExplorePage(currentExploreTag, null);
      if (epochAtStart !== exploreEpoch) return;
      if (data && data.posts) {
        renderExplorePosts(data.posts, false);
        exploreNextCursor = data.next_cursor || null;
        exploreHasMore = Boolean(data.has_more && exploreNextCursor);
        if (exploreHasMore) {
          setTimeout(checkExploreScroll, 120);
        }
      }
    } catch(err) {}
    finally {
      if (epochAtStart === exploreEpoch) {
        setExploreLoaderVisible(false);
        if (defaultContent) defaultContent.classList.remove('pg-refreshing');
      }
    }
  }

  document.querySelectorAll('.explore-tag-pill').forEach(function(pill) {
    pill.addEventListener('click', function() {
      var tag = this.dataset.tag || 'all';
      selectExploreTag(tag);
    });
  });

  var urlParams = new URLSearchParams(window.location.search);
  var qTag = (urlParams.get('tag') || '').toLowerCase().trim();
  if (qTag && qTag !== 'all') {
    var pill = null;
    document.querySelectorAll('.explore-tag-pill').forEach(function(p) {
      if (!pill && p.dataset && p.dataset.tag === qTag) pill = p;
    });
    if (pill) {
      document.querySelectorAll('.explore-tag-pill').forEach(function(p) { p.classList.remove('active'); });
      pill.classList.add('active');
      pill.scrollIntoView({ behavior: 'smooth', block: 'nearest', inline: 'center' });
    }
  }

  function syncRenderedExploreDates() {
    document.querySelectorAll('.pics-date[data-ts]').forEach(function(el) {
      var ts = el.getAttribute('data-ts');
      if (ts) el.textContent = formatExploreDateClient(ts);
    });
  }

  window.__pgCapturePageState = function() {
    var picsVisible = Boolean(picsModal && picsModal.classList.contains('visible'));
    var activeSl = picsVisible ? getActivePicsSlide() : null;
    var gridEl = document.getElementById('exploreGrid');
    var pageScrollY = picsVisible
      ? (pendingGridScrollY > 0 ? pendingGridScrollY : (window.scrollY || document.documentElement.scrollTop || 0))
      : (window.scrollY || document.documentElement.scrollTop || 0);
    var searchQ = searchInput ? searchInput.value.trim() : '';
    var commentsSt = (typeof window.__pgGetCommentsSheetState === 'function') ? window.__pgGetCommentsSheetState() : null;
    return {
      kind: picsVisible ? 'explore-pics' : 'explore-grid',
      postId: activeSl ? String(activeSl.dataset.postId || '') : '',
      picsMuted: Boolean(picsFeedMuted),
      gridHtml: gridEl ? gridEl.innerHTML : '',
      slidesHtml: picsFeed ? picsFeed.innerHTML : '',
      nextCursor: exploreNextCursor || null,
      hasMore: Boolean(exploreHasMore),
      activeTag: currentExploreTag || 'all',
      pageScrollY: pageScrollY,
      scrollY: pageScrollY,
      searchQuery: searchQ,
      searchResultsHtml: (searchQ && searchResults) ? searchResults.innerHTML : '',
      commentsState: commentsSt
    };
  };

  var pendingExploreSnap = window.__pgPendingRestore;
  if (pendingExploreSnap && (pendingExploreSnap.kind === 'explore-pics' || pendingExploreSnap.kind === 'explore-grid')) {
    window.__pgRestoreHandled = true;
    if (pendingExploreSnap.activeTag) {
      currentExploreTag = pendingExploreSnap.activeTag;
      document.querySelectorAll('.explore-tag-pill').forEach(function(p) {
        if (p.dataset && p.dataset.tag === currentExploreTag) p.classList.add('active');
        else p.classList.remove('active');
      });
    }
    if (typeof pendingExploreSnap.gridHtml === 'string' && pendingExploreSnap.gridHtml) {
      var rGrid = ensureExploreGrid();
      if (rGrid) rGrid.innerHTML = pendingExploreSnap.gridHtml;
    }
    if (picsFeed && typeof pendingExploreSnap.slidesHtml === 'string' && pendingExploreSnap.slidesHtml) {
      picsFeed.innerHTML = pendingExploreSnap.slidesHtml;
      picsFeed.querySelectorAll('[data-ar-bound],[data-pics-carousel-bound]').forEach(function(el) {
        el.removeAttribute('data-ar-bound');
        el.removeAttribute('data-pics-carousel-bound');
      });
    }
    exploreNextCursor = pendingExploreSnap.nextCursor || null;
    exploreHasMore = Boolean(pendingExploreSnap.hasMore && exploreNextCursor);
    syncRenderedExploreDates();
    bindExploreInteractions();

    var restorePageY = typeof pendingExploreSnap.pageScrollY === 'number' ? pendingExploreSnap.pageScrollY : 0;
    if (pendingExploreSnap.searchQuery && searchInput && searchResults && defaultContent) {
      searchInput.value = pendingExploreSnap.searchQuery;
      if (clearBtn) clearBtn.style.display = 'flex';
      defaultContent.style.display = 'none';
      if (tagsBar) tagsBar.style.display = 'none';
      searchResults.style.display = 'flex';
      if (typeof pendingExploreSnap.searchResultsHtml === 'string') {
        searchResults.innerHTML = pendingExploreSnap.searchResultsHtml;
      }
      window.scrollTo(0, restorePageY);
      requestAnimationFrame(function() {
        window.scrollTo(0, restorePageY);
      });
    } else if (pendingExploreSnap.kind === 'explore-pics' && pendingExploreSnap.postId) {
      pendingGridScrollY = restorePageY;
      window.scrollTo(0, restorePageY);
      openPics(pendingExploreSnap.postId, {
        attachOverlay: true,
        instant: true,
        startMuted: Boolean(pendingExploreSnap.picsMuted)
      });
      if (pendingExploreSnap.commentsState && pendingExploreSnap.commentsState.visible && pendingExploreSnap.commentsState.postId && window.openCommentsSheet) {
        window.openCommentsSheet(pendingExploreSnap.commentsState.postId, {
          attachOverlay: true,
          instant: true,
          initialCount: pendingExploreSnap.commentsState.initialCount || 0
        });
      }
    } else {
      window.scrollTo(0, restorePageY);
      requestAnimationFrame(function() {
        window.scrollTo(0, restorePageY);
      });
    }
  } else {
    syncRenderedExploreDates();
    bindExploreInteractions();
  }
})();
`;

  return layout(`${t.common.appName} — ${t.nav.explore}`, body, script, t, theme);
}
