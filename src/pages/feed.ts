import { renderSkeleton } from './motion';
import { FeedPost, User } from '../types';
import { layout, escapeHtml, safeJsonForScript, renderVerifiedBadge, MORE_DOTS_ICON, TRASH_POST_ICON, POST_SOUND_OFF_ICON, POST_MUSIC_MINI_ICON, postMediaUrl } from './layout';
import { renderBottomNav, renderBrand } from './nav';
import { COMMENT_ICON, renderCommentsSheetHtml, renderCommentsSheetScript } from './commentsModal';
import { SHARE_ICON } from './share';
import { Translations } from '../languages/types';
import { ru } from '../languages/ru';
import { formatLocalizedFullDate, formatLocalizedShortDate, getClientDateFormat, formatCompactCount } from '../languages';
import { PersonalizedFeedResult } from '../recommendations';
import { FollowedStoryGroup, SerializedStoryItem } from '../stories';

const HEART_ICON = `<svg class="heart-icon-svg" viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"/></svg>`;
const HEART_BURST_ICON = `<svg viewBox="0 0 24 24" width="80" height="80" fill="#FFFFFF" stroke="#FFFFFF" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" style="filter: drop-shadow(0 4px 14px rgba(0,0,0,0.45));"><path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"/></svg>`;
const CAMERA_ICON = `<svg viewBox="0 0 24 24" width="48" height="48" fill="none" stroke="#B0B0B0" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2z"/><circle cx="12" cy="13" r="4"/></svg>`;
const CAROUSEL_PREV_ICON = `<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><polyline points="15 18 9 12 15 6"/></svg>`;
const CAROUSEL_NEXT_ICON = `<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><polyline points="9 18 15 12 9 6"/></svg>`;
const STORY_PLUS_ICON = `<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>`;

function parseDateSafe(dateStr: string): Date {
  if (!dateStr) return new Date();
  const s = String(dateStr).trim();
  if (s.includes('T')) {
    return new Date(s.endsWith('Z') ? s : s + 'Z');
  }
  return new Date(s.replace(' ', 'T') + 'Z');
}

function formatFeedTime(dateStr: string, t: Translations): string {
  try {
    const d = parseDateSafe(dateStr);
    if (isNaN(d.getTime())) return dateStr;
    const now = Date.now();
    const diff = Math.floor((now - d.getTime()) / 1000);
    if (diff < 60) return t.common.justNow;
    if (diff < 3600) return `${Math.floor(diff / 60)} ${t.common.minutesShort}`;
    if (diff < 86400) return `${Math.floor(diff / 3600)} ${t.common.hoursShort}`;
    if (diff < 7 * 86400) return `${Math.floor(diff / 86400)} ${t.common.daysShort}`;
    return formatLocalizedShortDate(d, t.code);
  } catch {
    return dateStr;
  }
}

function formatFullDate(dateStr: string, t: Translations): string {
  try {
    const d = parseDateSafe(dateStr);
    return isNaN(d.getTime()) ? dateStr : formatLocalizedFullDate(d, t.code);
  } catch {
    return dateStr;
  }
}

function formatCaptionWithHashtags(caption: string): string {
  if (!caption) return '';
  const escaped = escapeHtml(caption);
  return escaped.replace(
    /(^|[^a-zA-Zа-яА-ЯёЁәіңғүұқөһӘІҢҒҮҰҚӨҺ0-9_&/])#([a-zA-Zа-яА-ЯёЁәіңғүұқөһӘІҢҒҮҰҚӨҺ0-9_]{2,40})(?![a-zA-Zа-яА-ЯёЁәіңғүұқөһӘІҢҒҮҰҚӨҺ0-9_])/g,
    (match, pre, tag) => {
      if (!/[a-zA-Zа-яА-ЯёЁәіңғүұқөһӘІҢҒҮҰҚӨҺ]/.test(tag)) return match;
      return `${pre}<a href="/exploretag?tag=${encodeURIComponent(tag.toLowerCase())}" class="caption-hashtag">#${tag}</a>`;
    },
  );
}

function formatPostAspectStyle(w?: number, h?: number): string {
  const nw = Number(w) || 0;
  const nh = Number(h) || 0;
  if (nw > 0 && nh > 0) {
    const ratio = nw / nh;
    if (ratio >= 0.54 && ratio <= 1.95) {
      const clamped = Math.max(9 / 16, Math.min(1.91, ratio));
      return ` style="aspect-ratio:${clamped.toFixed(4)}"`;
    }
  }
  return '';
}

function renderFeedPostCard(p: FeedPost, t: Translations, isSuggested: boolean = false, canAdminDelete: boolean = false, currentUserId: number = 0, canAdminEdit: boolean = false, isPriority: boolean = false): string {
  const initial = (p.display_name || p.username || '?').charAt(0).toUpperCase();
  const avatarHtml = p.avatar_key
    ? `<img src="/media/${encodeURIComponent(p.avatar_key)}" alt="${escapeHtml(p.username)}" decoding="async">`
    : `<span>${escapeHtml(initial)}</span>`;
  const aspectStyle = formatPostAspectStyle(p.image_width, p.image_height);
  const mediaList = Array.isArray(p.media) && p.media.length > 1 ? p.media : null;
  const imgLoadAttrs = isPriority ? 'loading="eager" fetchpriority="high" decoding="async"' : 'loading="lazy" decoding="async"';
  const mediaInnerHtml = mediaList
    ? `
      <div class="pg-carousel-track">
        ${mediaList.map((m, mIdx) => `
          <div class="pg-carousel-slide" data-full-src="${postMediaUrl(m.image_key, 'full')}">
            <img src="/media/${encodeURIComponent(m.image_key)}" class="feed-card-img" alt="${escapeHtml(t.nav.feed)}" ${mIdx === 0 ? imgLoadAttrs : 'loading="lazy" decoding="async"'}>
          </div>
        `).join('')}
      </div>
      <div class="pg-carousel-counter">1/${mediaList.length}</div>
      <button type="button" class="pg-carousel-prev" aria-label="${escapeHtml(t.post.carouselPrev)}" style="display:none;">${CAROUSEL_PREV_ICON}</button>
      <button type="button" class="pg-carousel-next" aria-label="${escapeHtml(t.post.carouselNext)}">${CAROUSEL_NEXT_ICON}</button>`
    : `<img src="/media/${encodeURIComponent(p.image_key)}" class="feed-card-img" alt="${escapeHtml(t.nav.feed)}" ${imgLoadAttrs}>`;
  const dotsHtml = mediaList
    ? `<div class="pg-carousel-dots" data-post-id="${p.id}">${mediaList.map((_, dIdx) => `<button type="button" class="pg-carousel-dot${dIdx === 0 ? ' active' : ''}" aria-label="${dIdx + 1}"></button>`).join('')}</div>`
    : '';

  const hasMusic = Boolean(p.music_id && p.music_title);
  const musicCoverId = (p.music_cover && /^[0-9]{1,18}$/.test(p.music_cover))
    ? p.music_cover
    : (p.music_id && /^[0-9]{1,18}$/.test(p.music_id) ? p.music_id : '');
  const musicCoverHtml = musicCoverId
    ? `<img class="post-header-music-cover" src="/api/itunes/cover/${encodeURIComponent(musicCoverId)}" alt="" loading="lazy" decoding="async">`
    : `<span class="post-header-music-icon">${POST_MUSIC_MINI_ICON}</span>`;
  const musicSubtitleHtml = hasMusic
    ? `<a href="/exploremusic?trackId=${encodeURIComponent(String(p.music_id || ''))}" class="post-header-music post-header-music-link">${musicCoverHtml}<span class="post-header-music-marquee"><span class="post-header-music-track">${escapeHtml(p.music_artist ? `${p.music_artist} • ${p.music_title}` : String(p.music_title || ''))}</span></span><span class="post-music-source">iTunes</span></a>`
    : '';
  const musicSoundBtnHtml = hasMusic
    ? `<button type="button" class="post-music-sound-btn post-music-sound-corner is-muted" data-music-toggle-post="${p.id}" data-music-id="${escapeHtml(p.music_id || '')}" data-music-title="${escapeHtml(p.music_title || '')}" data-music-artist="${escapeHtml(p.music_artist || '')}" data-music-cover="${escapeHtml(p.music_cover || '')}" data-music-start="${p.music_start !== null && p.music_start !== undefined ? String(p.music_start) : ''}" data-music-end="${p.music_end !== null && p.music_end !== undefined ? String(p.music_end) : ''}" aria-label="${escapeHtml(t.post.muteMusic)}">${POST_SOUND_OFF_ICON}</button>`
    : '';

  return `
  <article class="feed-card" data-post-id="${p.id}" data-author-id="${p.user_id}"${hasMusic ? ` data-music-id="${escapeHtml(p.music_id || '')}" data-music-title="${escapeHtml(p.music_title || '')}" data-music-artist="${escapeHtml(p.music_artist || '')}" data-music-cover="${escapeHtml(p.music_cover || '')}" data-music-start="${p.music_start !== null && p.music_start !== undefined ? String(p.music_start) : ''}" data-music-end="${p.music_end !== null && p.music_end !== undefined ? String(p.music_end) : ''}"` : ''}>
    <header class="feed-card-header">
      <div class="feed-card-author">
        <a href="/u/${encodeURIComponent(p.username)}" class="feed-card-avatar-link">
          <div class="feed-card-avatar">${avatarHtml}</div>
        </a>
        <div class="feed-card-author-col">
          <a href="/u/${encodeURIComponent(p.username)}" class="feed-card-author-meta">
            <span class="feed-card-username">${escapeHtml(p.username)}${p.is_verified ? renderVerifiedBadge(13) : ''}</span>
            <span class="feed-card-dot">•</span>
            <span class="feed-card-time" data-ts="${escapeHtml(p.created_at || '')}">${formatFeedTime(p.created_at, t)}</span>${p.edited_at ? `<span class="feed-card-dot">•</span><span class="feed-card-time post-edited-marker">${escapeHtml(t.messages.editedLabel)}</span>` : ''}
          </a>
          ${musicSubtitleHtml}
        </div>
      </div>
      <div class="feed-card-header-right">
        ${isSuggested ? `
        <button type="button" class="feed-card-follow-btn" data-author-id="${p.user_id}" data-username="${escapeHtml(p.username)}" data-following="false">
          ${escapeHtml(t.recommendations.follow)}
        </button>` : ''}
        <button type="button" class="post-more-btn" data-post-more-img="${postMediaUrl(p.image_key, 'full')}" data-post-more-id="${p.id}" data-post-more-user="${escapeHtml(p.username)}" data-post-more-owner="${Number(p.user_id) === Number(currentUserId) && Number(currentUserId) > 0 ? '1' : '0'}" data-post-more-edit="${(canAdminEdit || (Number(p.user_id) === Number(currentUserId) && Number(currentUserId) > 0)) ? '1' : '0'}" data-post-more-delete="${(canAdminDelete || (Number(p.user_id) === Number(currentUserId) && Number(currentUserId) > 0)) ? '1' : '0'}" aria-label="${escapeHtml(t.post.moreOptions)}" title="${escapeHtml(t.post.moreOptions)}">${MORE_DOTS_ICON}</button>
      </div>
    </header>

    <div class="feed-card-image-wrap" data-post-id="${p.id}"${aspectStyle}>
      ${mediaInnerHtml}
      <div class="post-like-burst">
        ${HEART_BURST_ICON}
      </div>
      ${musicSoundBtnHtml}
    </div>
    ${dotsHtml}

    <div class="feed-card-actions">
      <button type="button" class="feed-like-btn ${p.is_liked ? 'liked' : ''}" data-post-id="${p.id}" aria-label="${escapeHtml(t.common.likesCount(1))}">
        ${HEART_ICON}
      </button>
      <button type="button" class="feed-comment-btn" data-post-id="${p.id}" data-comments-count="${p.comments_count ?? 0}" aria-label="${escapeHtml(t.feed.addComment)}">
        ${COMMENT_ICON}
      </button>
      <button type="button" class="feed-share-btn" data-post-id="${p.id}" data-author-username="${escapeHtml(p.username)}" data-author-avatar="${escapeHtml(p.avatar_key || '')}" data-author-verified="${p.is_verified ? '1' : '0'}" data-image-key="${escapeHtml(p.image_key)}" data-caption="${escapeHtml((p.caption || '').slice(0, 200))}" aria-label="${escapeHtml(t.share.ariaShare)}" title="${escapeHtml(t.share.title)}">
        ${SHARE_ICON}
        <span class="feed-share-count" data-post-id="${p.id}">${(p.shares_count ?? 0) > 0 ? escapeHtml(formatCompactCount(p.shares_count ?? 0, t.code)) : ''}</span>
      </button>
    </div>

    <div class="feed-card-likes-count" data-post-id="${p.id}">
      ${t.common.likesCount(p.likes_count ?? 0)}
    </div>

    ${p.caption ? `
    <div class="feed-card-caption">
      <a href="/u/${encodeURIComponent(p.username)}" class="feed-caption-user">${escapeHtml(p.username)}${p.is_verified ? renderVerifiedBadge(12) : ''}</a>
      ${formatCaptionWithHashtags(p.caption)}
    </div>` : ''}

    <div class="feed-card-comments-link" data-post-id="${p.id}" data-comments-count="${p.comments_count ?? 0}">
      ${p.comments_count && p.comments_count > 0 ? t.feed.viewAllComments(p.comments_count) : t.feed.addComment}
    </div>

    <div class="feed-card-date" data-ts="${escapeHtml(p.created_at || '')}">${formatFullDate(p.created_at, t)}</div>
  </article>`;
}

export interface FeedStoriesSeed {
  ownStories: SerializedStoryItem[];
  followedGroups: FollowedStoryGroup[];
}

export function feedPage(
  feedInput: PersonalizedFeedResult | FeedPost[],
  currentUser: User,
  t: Translations = ru,
  theme?: string,
  isAdmin: boolean = false,
  canAdminEdit: boolean = false,
  storiesFeed: FeedStoriesSeed = { ownStories: [], followedGroups: [] },
): string {
  let followedPosts: FeedPost[] = [];
  let suggestedPosts: FeedPost[] = [];
  let allCaughtUp = false;
  let recommendedUsers: any[] = [];
  let initialNextCursor: string | null = null;
  let initialHasMore = false;

  if (Array.isArray(feedInput)) {
    followedPosts = feedInput;
  } else if (feedInput) {
    followedPosts = feedInput.followedPosts || [];
    suggestedPosts = feedInput.suggestedPosts || [];
    allCaughtUp = Boolean(feedInput.allCaughtUp);
    recommendedUsers = feedInput.recommendedUsers || [];
    initialNextCursor = feedInput.nextCursor || null;
    initialHasMore = Boolean(feedInput.hasMore && initialNextCursor);
  }

  const hasAnyPosts = followedPosts.length > 0 || suggestedPosts.length > 0;

  const caughtUpBannerHtml = (allCaughtUp && hasAnyPosts)
    ? `
    <div class="feed-caught-up-banner">
      <div class="feed-caught-up-icon">
        <svg viewBox="0 0 24 24" width="28" height="28" fill="none" stroke="#4CAF50" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
          <circle cx="12" cy="12" r="10" stroke="#4CAF50" stroke-width="2"/>
          <polyline points="8 12 11 15 16 9"/>
        </svg>
      </div>
      <div class="feed-caught-up-title">${escapeHtml(t.recommendations.allCaughtUp)}</div>
      <div class="feed-caught-up-sub">${escapeHtml(t.recommendations.suggestedForYou)}</div>
    </div>`
    : '';

  const whoToFollowHtml = recommendedUsers.length > 0
    ? `
    <div class="feed-recommended-section">
      <div class="feed-section-header">
        <span>${escapeHtml(t.recommendations.whoToFollow)}</span>
      </div>
      <div class="feed-recommended-carousel">
        ${recommendedUsers.map(u => {
          const init = (u.display_name || u.username || '?').charAt(0).toUpperCase();
          const av = u.avatar_key
            ? `<img src="/media/${encodeURIComponent(u.avatar_key)}" alt="${escapeHtml(u.username)}">`
            : `<span>${escapeHtml(init)}</span>`;
          return `
          <div class="feed-rec-user-card" data-user-id="${u.id}">
            <a href="/u/${encodeURIComponent(u.username)}" class="feed-rec-avatar-link">
              <div class="feed-rec-avatar">${av}</div>
              <div class="feed-rec-name">${escapeHtml(u.display_name || u.username)}${u.is_verified ? renderVerifiedBadge(13) : ''}</div>
              <div class="feed-rec-username">@${escapeHtml(u.username)}</div>
            </a>
            <button type="button" class="feed-follow-btn" data-user-id="${u.id}" data-username="${escapeHtml(u.username)}" data-following="false">${escapeHtml(t.recommendations.follow)}</button>
          </div>`;
        }).join('')}
      </div>
    </div>`
    : '';

  const ownInitial = (currentUser.display_name || currentUser.username || '?').charAt(0).toUpperCase();
  const ownAvatarHtml = currentUser.avatar_key
    ? `<img src="/media/${encodeURIComponent(currentUser.avatar_key)}" alt="${escapeHtml(currentUser.username)}">`
    : `<span>${escapeHtml(ownInitial)}</span>`;
  const storiesTrayHtml = `
    <section class="stories-tray" id="storiesTray" aria-label="${escapeHtml(t.stories.publishTitle)}">
      <div class="story-tray-item story-tray-own" id="ownStoryTrayItem">
        <div class="story-ring-wrap" id="ownStoryRingWrap">
          <button type="button" class="story-avatar-btn" id="ownStoryAvatarBtn" aria-label="${escapeHtml(t.stories.addStoryAria)}">
            <span class="story-avatar-inner">${ownAvatarHtml}</span>
          </button>
          <a href="/publishmenu?mode=story" class="story-add-badge" id="ownStoryAddBtn" aria-label="${escapeHtml(t.stories.addStoryAria)}" title="${escapeHtml(t.stories.addStoryAria)}">${STORY_PLUS_ICON}</a>
        </div>
        <span class="story-tray-label">${escapeHtml(t.stories.yourStory)}</span>
      </div>
      <div class="stories-tray-followed" id="followedStoriesTray"></div>
    </section>`;

  const feedContentHtml = hasAnyPosts
    ? `
    <div class="feed-container" id="feedContainer">
      ${storiesTrayHtml}
      ${followedPosts.map((p, idx) => renderFeedPostCard(p, t, false, isAdmin, currentUser.id, canAdminEdit, idx < 2)).join('')}
      ${caughtUpBannerHtml}
      ${whoToFollowHtml}
      ${suggestedPosts.map((p, idx) => renderFeedPostCard(p, t, true, isAdmin, currentUser.id, canAdminEdit, followedPosts.length === 0 && idx < 2)).join('')}
      <div id="feedLoadSentinel" style="height: 1px;"></div>
      <div id="feedLoadSkeleton" hidden>${renderSkeleton('post', 1)}</div>
    </div>`
    : `
    <div class="feed-container" id="feedContainer">
      ${storiesTrayHtml}
      <div class="feed-empty-card">
        ${CAMERA_ICON}
        <h3>${escapeHtml(t.feed.noPosts)}</h3>
        <p>${escapeHtml(t.feed.noPostsDesc)}</p>
        <a href="/explore" class="btn btn-primary" style="margin-top: 8px;">${escapeHtml(t.explore.title)}</a>
      </div>
      ${whoToFollowHtml}
    </div>`;

  const body = `
<div class="app-layout">
  <header class="top-bar">
    ${renderBrand()}
    <a href="/notifications" class="top-bar-notif-btn" id="topNotificationsBtn" aria-label="${escapeHtml(t.notifications.title)}" title="${escapeHtml(t.notifications.title)}">
      ${HEART_ICON}
      <span class="top-notif-badge" id="topNotificationsBadge" style="display:none;"></span>
    </a>
  </header>

  <main class="feed-main">
    ${feedContentHtml}
  </main>

  ${renderBottomNav('feed', t)}
  ${renderCommentsSheetHtml(t)}
</div>`;

  const clientI18n = safeJsonForScript({
    lang: t.code,
    addComment: t.feed.addComment,
    shareAria: t.share.ariaShare,
    shareTitle: t.share.title,
    networkError: t.common.networkError,
    follow: t.recommendations.follow,
    following: t.recommendations.following,
    unfollowTitle: t.profile.unfollowTitle,
    unfollowConfirmTpl: t.profile.unfollowConfirm('{username}'),
    unfollowBtn: t.profile.unfollowBtn,
    deletePostTitle: t.profile.deletePostConfirmTitle,
    deletePostDesc: t.profile.deletePostConfirmDesc,
    deleteBtn: t.common.delete,
    cancelBtn: t.common.cancel,
    feedAlt: t.nav.feed,
    moreOptions: t.post.moreOptions,
    deletePostLabel: t.post.deletePost,
    editedLabel: t.messages.editedLabel,
    likeAria: t.common.likesCount(1),
    justNow: t.common.justNow,
    minShort: t.common.minutesShort,
    hoursShort: t.common.hoursShort,
    daysShort: t.common.daysShort,
    dateFmt: getClientDateFormat(t.code),
    currentUserId: Number(currentUser.id) || 0,
    initialStoriesFeed: storiesFeed || { ownStories: [], followedGroups: [] },
    viewStoryAria: t.stories.viewStoryAria,
    addStoryAria: t.stories.addStoryAria,
    isAdmin: Boolean(isAdmin),
    nextCursor: initialNextCursor,
    hasMore: initialHasMore
  });

  const script = `
${renderCommentsSheetScript(t)}

(function() {
  var i18n = ${clientI18n};
  var HEART_ICON_HTML = ${safeJsonForScript(HEART_ICON)};
  var HEART_BURST_HTML = ${safeJsonForScript(HEART_BURST_ICON)};
  var COMMENT_ICON_HTML = ${safeJsonForScript(COMMENT_ICON)};
  var SHARE_ICON_HTML = ${safeJsonForScript(SHARE_ICON)};
  var MORE_DOTS_HTML = ${safeJsonForScript(MORE_DOTS_ICON)};
  ${isAdmin ? `var TRASH_POST_HTML = ${safeJsonForScript(TRASH_POST_ICON)};` : ''}

  function escapeHtmlClient(str) {
    if (!str) return '';
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function parseDateClient(dateStr) {
    if (!dateStr) return new Date();
    var s = String(dateStr).trim();
    if (s.indexOf('T') !== -1) {
      return new Date(s.indexOf('Z') !== -1 ? s : s + 'Z');
    }
    return new Date(s.replace(' ', 'T') + 'Z');
  }

  function formatFeedTimeClient(dateStr) {
    try {
      var d = parseDateClient(dateStr);
      if (isNaN(d.getTime())) return dateStr || '';
      var diff = Math.floor((Date.now() - d.getTime()) / 1000);
      if (diff < 60) return i18n.justNow;
      if (diff < 3600) return Math.floor(diff / 60) + ' ' + i18n.minShort;
      if (diff < 86400) return Math.floor(diff / 3600) + ' ' + i18n.hoursShort;
      if (diff < 7 * 86400) return Math.floor(diff / 86400) + ' ' + i18n.daysShort;
      var fmt = i18n.dateFmt;
      var month = (fmt && fmt.monthsShort && fmt.monthsShort[d.getMonth()]) || '';
      return (fmt && fmt.fullPattern === 'mdy') ? (month + ' ' + d.getDate()) : (d.getDate() + ' ' + month);
    } catch (e) {
      return dateStr || '';
    }
  }

  function formatFullDateClient(dateStr) {
    try {
      var d = parseDateClient(dateStr);
      if (isNaN(d.getTime())) return dateStr || '';
      var fmt = i18n.dateFmt;
      var day = d.getDate();
      var month = (fmt && fmt.monthsLong && fmt.monthsLong[d.getMonth()]) || '';
      var year = d.getFullYear();
      return (fmt && fmt.fullPattern === 'mdy')
        ? (month + ' ' + day + ', ' + year)
        : (day + ' ' + month + ' ' + year + ((fmt && fmt.yearSuffix) || ''));
    } catch (e) {
      return dateStr || '';
    }
  }

  function formatCaptionClient(caption) {
    if (!caption) return '';
    var escaped = escapeHtmlClient(caption);
    return escaped.replace(/(^|[^a-zA-Zа-яА-ЯёЁәіңғүұқөһӘІҢҒҮҰҚӨҺ0-9_&\\/])#([a-zA-Zа-яА-ЯёЁәіңғүұқөһӘІҢҒҮҰҚӨҺ0-9_]{2,40})(?![a-zA-Zа-яА-ЯёЁәіңғүұқөһӘІҢҒҮҰҚӨҺ0-9_])/g, function(match, pre, tag) {
      if (!/[a-zA-Zа-яА-ЯёЁәіңғүұқөһӘІҢҒҮҰҚӨҺ]/.test(tag)) return match;
      return pre + '<a href="/exploretag?tag=' + encodeURIComponent(tag.toLowerCase()) + '" class="caption-hashtag">#' + tag + '</a>';
    });
  }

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

  function formatCommentsLink(count) {
    if (!count || count <= 0) return i18n.addComment;
    if (i18n.lang === 'en') return 'View all ' + count + ' comments';
    if (i18n.lang === 'uz') return 'Barcha ' + count + ' ta sharhni ko‘rish';
    if (i18n.lang === 'kz') return 'Барлық ' + count + ' пікірді көру';
    return 'Посмотреть все комментарии (' + count + ')';
  }

  function buildFeedCardHtml(p) {
    var username = p.username || '';
    var initial = (p.display_name || username || '?').charAt(0).toUpperCase();
    var avatarKey = p.avatar_key || p.author_avatar_key || '';
    var avatarHtml = avatarKey
      ? '<img src="/media/' + encodeURIComponent(avatarKey) + '" alt="' + escapeHtmlClient(username) + '">'
      : '<span>' + escapeHtmlClient(initial) + '</span>';
    var verified13 = (Number(p.is_verified) === 1 && window.renderVerifiedBadge) ? window.renderVerifiedBadge(13) : '';
    var verified12 = (Number(p.is_verified) === 1 && window.renderVerifiedBadge) ? window.renderVerifiedBadge(12) : '';
    var isSuggested = !p.is_followed_author && Number(p.user_id) !== i18n.currentUserId;
    var likesCount = Number(p.likes_count) || 0;
    var commentsCount = Number(p.comments_count) || 0;
    var sharesCount = Number(p.shares_count) || 0;
    var sharesLabel = sharesCount > 0 ? (window.formatPhotogramCompactCount ? window.formatPhotogramCompactCount(sharesCount) : String(sharesCount)) : '';

    var iw = Number(p.image_width) || 0;
    var ih = Number(p.image_height) || 0;
    var arAttr = '';
    if (iw > 0 && ih > 0) {
      var arVal = iw / ih;
      if (arVal >= 0.54 && arVal <= 1.95) {
        arAttr = ' style="aspect-ratio:' + Math.max(9 / 16, Math.min(1.91, arVal)).toFixed(4) + '"';
      }
    }
    var mediaArr = Array.isArray(p.media) && p.media.length > 1 ? p.media : null;
    var mediaBodyHtml = '';
    var dotsBodyHtml = '';
    if (mediaArr) {
      var slidesStr = '';
      var dotsStr = '';
      for (var mi = 0; mi < mediaArr.length; mi++) {
        var mk = mediaArr[mi].image_key || '';
        var fullSrc = '/media/' + encodeURIComponent(mk) + (mk.slice(-5) === '.webp' ? '?v=full' : '');
        slidesStr += '<div class="pg-carousel-slide" data-full-src="' + fullSrc + '"><img src="/media/' + encodeURIComponent(mk) + '" class="feed-card-img" alt="' + escapeHtmlClient(i18n.feedAlt) + '" loading="lazy"></div>';
        dotsStr += '<button type="button" class="pg-carousel-dot' + (mi === 0 ? ' active' : '') + '" aria-label="' + (mi + 1) + '"></button>';
      }
      mediaBodyHtml = '<div class="pg-carousel-track">' + slidesStr + '</div>' +
        '<div class="pg-carousel-counter">1/' + mediaArr.length + '</div>' +
        '<button type="button" class="pg-carousel-prev" style="display:none;">' + ${safeJsonForScript(CAROUSEL_PREV_ICON)} + '</button>' +
        '<button type="button" class="pg-carousel-next">' + ${safeJsonForScript(CAROUSEL_NEXT_ICON)} + '</button>';
      dotsBodyHtml = '<div class="pg-carousel-dots" data-post-id="' + Number(p.id) + '">' + dotsStr + '</div>';
    } else {
      mediaBodyHtml = '<img src="/media/' + encodeURIComponent(p.image_key || '') + '" class="feed-card-img" alt="' + escapeHtmlClient(i18n.feedAlt) + '" loading="lazy">';
    }
    var hasMusic = Boolean(p.music_id && p.music_title);
    var musicLabel = hasMusic ? (p.music_artist ? (p.music_artist + ' • ' + p.music_title) : String(p.music_title || '')) : '';
    var mCoverId = (p.music_cover && /^[0-9]{1,18}$/.test(String(p.music_cover)))
      ? String(p.music_cover)
      : (p.music_id && /^[0-9]{1,18}$/.test(String(p.music_id)) ? String(p.music_id) : '');
    var mCoverHtml = mCoverId
      ? '<img class="post-header-music-cover" src="/api/itunes/cover/' + encodeURIComponent(mCoverId) + '" alt="" loading="lazy">'
      : '<span class="post-header-music-icon">' + ${safeJsonForScript(POST_MUSIC_MINI_ICON)} + '</span>';
    var musicSubtitleStr = hasMusic
      ? '<a href="/exploremusic?trackId=' + encodeURIComponent(String(p.music_id || '')) + '" class="post-header-music post-header-music-link">' + mCoverHtml + '<span class="post-header-music-marquee"><span class="post-header-music-track">' + escapeHtmlClient(musicLabel) + '</span></span><span class="post-music-source">iTunes</span></a>'
      : '';
    var mStartAttr = (p.music_start !== null && p.music_start !== undefined) ? String(p.music_start) : '';
    var mEndAttr = (p.music_end !== null && p.music_end !== undefined) ? String(p.music_end) : '';
    var musicSoundBtnStr = hasMusic
      ? '<button type="button" class="post-music-sound-btn post-music-sound-corner is-muted" data-music-toggle-post="' + Number(p.id) + '" data-music-id="' + escapeHtmlClient(p.music_id || '') + '" data-music-title="' + escapeHtmlClient(p.music_title || '') + '" data-music-artist="' + escapeHtmlClient(p.music_artist || '') + '" data-music-cover="' + escapeHtmlClient(p.music_cover || '') + '" data-music-start="' + escapeHtmlClient(mStartAttr) + '" data-music-end="' + escapeHtmlClient(mEndAttr) + '">' + ${safeJsonForScript(POST_SOUND_OFF_ICON)} + '</button>'
      : '';
    var musicCardAttrs = hasMusic
      ? ' data-music-id="' + escapeHtmlClient(p.music_id || '') + '" data-music-title="' + escapeHtmlClient(p.music_title || '') + '" data-music-artist="' + escapeHtmlClient(p.music_artist || '') + '" data-music-cover="' + escapeHtmlClient(p.music_cover || '') + '" data-music-start="' + escapeHtmlClient(mStartAttr) + '" data-music-end="' + escapeHtmlClient(mEndAttr) + '"'
      : '';
    return '<article class="feed-card" data-post-id="' + Number(p.id) + '" data-author-id="' + Number(p.user_id) + '"' + musicCardAttrs + '>' +
      '<header class="feed-card-header">' +
        '<div class="feed-card-author">' +
          '<a href="/u/' + encodeURIComponent(username) + '" class="feed-card-avatar-link">' +
            '<div class="feed-card-avatar">' + avatarHtml + '</div>' +
          '</a>' +
          '<div class="feed-card-author-col">' +
            '<a href="/u/' + encodeURIComponent(username) + '" class="feed-card-author-meta">' +
              '<span class="feed-card-username">' + escapeHtmlClient(username) + verified13 + '</span>' +
              '<span class="feed-card-dot">•</span>' +
              '<span class="feed-card-time">' + escapeHtmlClient(formatFeedTimeClient(p.created_at)) + '</span>' +
              (p.edited_at ? '<span class="feed-card-dot">•</span><span class="feed-card-time post-edited-marker">' + escapeHtmlClient(i18n.editedLabel) + '</span>' : '') +
            '</a>' +
            musicSubtitleStr +
          '</div>' +
        '</div>' +
        '<div class="feed-card-header-right">' +
          (isSuggested ? '<button type="button" class="feed-card-follow-btn" data-author-id="' + Number(p.user_id) + '" data-username="' + escapeHtmlClient(username) + '" data-following="false">' + escapeHtmlClient(i18n.follow) + '</button>' : '') +
          '<button type="button" class="post-more-btn" data-post-more-img="/media/' + encodeURIComponent(p.image_key || '') + (typeof p.image_key === 'string' && p.image_key.slice(-5) === '.webp' ? '?v=full' : '') + '" data-post-more-id="' + Number(p.id) + '" data-post-more-user="' + escapeHtmlClient(username) + '" data-post-more-owner="' + (Number(p.user_id) === ${Number(currentUser.id)} ? '1' : '0') + '" data-post-more-edit="' + ((${canAdminEdit ? 'true' : 'false'} || Number(p.user_id) === ${Number(currentUser.id)}) ? '1' : '0') + '" data-post-more-delete="' + ((${isAdmin ? 'true' : 'false'} || Number(p.user_id) === ${Number(currentUser.id)}) ? '1' : '0') + '" aria-label="' + escapeHtmlClient(i18n.moreOptions) + '" title="' + escapeHtmlClient(i18n.moreOptions) + '">' + MORE_DOTS_HTML + '</button>' +
        '</div>' +
      '</header>' +
      '<div class="feed-card-image-wrap" data-post-id="' + Number(p.id) + '"' + arAttr + '>' +
        mediaBodyHtml +
        '<div class="post-like-burst">' + HEART_BURST_HTML + '</div>' +
        musicSoundBtnStr +
      '</div>' +
      dotsBodyHtml +
      '<div class="feed-card-actions">' +
        '<button type="button" class="feed-like-btn ' + (p.is_liked ? 'liked' : '') + '" data-post-id="' + Number(p.id) + '" aria-label="' + escapeHtmlClient(i18n.likeAria) + '">' + HEART_ICON_HTML + '</button>' +
        '<button type="button" class="feed-comment-btn" data-post-id="' + Number(p.id) + '" data-comments-count="' + commentsCount + '" aria-label="' + escapeHtmlClient(i18n.addComment) + '">' + COMMENT_ICON_HTML + '</button>' +
        '<button type="button" class="feed-share-btn" data-post-id="' + Number(p.id) + '" data-author-username="' + escapeHtmlClient(username) + '" data-author-avatar="' + escapeHtmlClient(avatarKey) + '" data-author-verified="' + (Number(p.is_verified) === 1 ? '1' : '0') + '" data-image-key="' + escapeHtmlClient(p.image_key || '') + '" data-caption="' + escapeHtmlClient((p.caption || '').slice(0, 200)) + '" aria-label="' + escapeHtmlClient(i18n.shareAria) + '" title="' + escapeHtmlClient(i18n.shareTitle) + '">' + SHARE_ICON_HTML + '<span class="feed-share-count" data-post-id="' + Number(p.id) + '">' + escapeHtmlClient(sharesLabel) + '</span></button>' +
      '</div>' +
      '<div class="feed-card-likes-count" data-post-id="' + Number(p.id) + '">' + escapeHtmlClient(formatLikes(likesCount)) + '</div>' +
      (p.caption ? '<div class="feed-card-caption"><a href="/u/' + encodeURIComponent(username) + '" class="feed-caption-user">' + escapeHtmlClient(username) + verified12 + '</a> ' + formatCaptionClient(p.caption) + '</div>' : '') +
      '<div class="feed-card-comments-link" data-post-id="' + Number(p.id) + '" data-comments-count="' + commentsCount + '">' + escapeHtmlClient(formatCommentsLink(commentsCount)) + '</div>' +
      '<div class="feed-card-date">' + escapeHtmlClient(formatFullDateClient(p.created_at)) + '</div>' +
    '</article>';
  }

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

  function showBurst(wrap, x, y) {
    if (!wrap) return;
    var burst = wrap.querySelector('.post-like-burst');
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

  var isLiking = false;

  async function toggleLike(postId, forceLikeOnly, x, y) {
    if (!postId || isLiking) return;

    var card = document.querySelector('.feed-card[data-post-id="' + postId + '"]');
    if (!card) return;

    var likeBtn = card.querySelector('.feed-like-btn');
    var likesCountEl = card.querySelector('.feed-card-likes-count');
    var imageWrap = card.querySelector('.feed-card-image-wrap');

    var wasLiked = likeBtn ? likeBtn.classList.contains('liked') : false;

    if (forceLikeOnly && wasLiked) {
      showBurst(imageWrap, x, y);
      return;
    }

    var newLiked = forceLikeOnly ? true : !wasLiked;

    var currentText = likesCountEl ? likesCountEl.textContent : '0';
    var prevCount = parseInt(currentText, 10) || 0;
    var newCount = newLiked ? (prevCount + (wasLiked ? 0 : 1)) : Math.max(0, prevCount - 1);

    isLiking = true;
    if (likeBtn) {
      if (newLiked) likeBtn.classList.add('liked');
      else likeBtn.classList.remove('liked');
    }
    if (likesCountEl) {
      likesCountEl.textContent = formatLikes(newCount);
    }
    if (newLiked) {
      if (window.markPostEngaged) window.markPostEngaged(postId);
      showBurst(imageWrap, x, y);
    }

    try {
      var res = await fetch('/api/posts/like', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ post_id: parseInt(postId, 10) })
      });
      var data = await res.json();
      if (res.ok && data.success) {
        var serverLiked = Boolean(data.liked);
        var serverCount = typeof data.likes_count === 'number' ? data.likes_count : newCount;
        if (likeBtn) {
          if (serverLiked) likeBtn.classList.add('liked');
          else likeBtn.classList.remove('liked');
        }
        if (likesCountEl) {
          likesCountEl.textContent = formatLikes(serverCount);
        }
      } else {
        if (likeBtn) {
          if (wasLiked) likeBtn.classList.add('liked');
          else likeBtn.classList.remove('liked');
        }
        if (likesCountEl) likesCountEl.textContent = formatLikes(prevCount);
        if (res.status === 401 || (data && data.error && (data.error.includes('авториз') || data.error.includes('войти')))) {
          if (window.showAppAlert) window.showAppAlert({ isAuth: true, message: data ? data.error : '' });
        }
      }
    } catch (err) {
      if (likeBtn) {
        if (wasLiked) likeBtn.classList.add('liked');
        else likeBtn.classList.remove('liked');
      }
      if (likesCountEl) likesCountEl.textContent = formatLikes(prevCount);
      if (window.showAppAlert) window.showAppAlert({ message: i18n.networkError });
    } finally {
      isLiking = false;
    }
  }

  function bindFeedEvents(root) {
    var scope = root || document;
    scope.querySelectorAll('.feed-like-btn').forEach(function(btn) {
      if (btn.dataset.feedBound) return;
      btn.dataset.feedBound = '1';
      btn.addEventListener('click', function(e) {
        e.stopPropagation();
        var pid = this.dataset.postId;
        toggleLike(pid, false);
      });
    });

    scope.querySelectorAll('.feed-card-likes-count').forEach(function(el) {
      if (el.dataset.likeListBound) return;
      el.dataset.likeListBound = '1';
      el.setAttribute('role', 'button');
      el.setAttribute('tabindex', '0');
      var openLikes = function(e) {
        e.stopPropagation();
        var pid = parseInt(el.dataset.postId || '0', 10);
        if (!pid || !window.openLikeList) return;
        window.openLikeList({ postId: pid, initialCount: parseInt(el.textContent || '0', 10) || 0 });
      };
      el.addEventListener('click', openLikes);
      el.addEventListener('keydown', function(e) {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          openLikes(e);
        }
      });
    });

    scope.querySelectorAll('.feed-share-btn').forEach(function(btn) {
      if (btn.dataset.feedBound) return;
      btn.dataset.feedBound = '1';
      btn.addEventListener('click', function(e) {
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
    });

    scope.querySelectorAll('.feed-comment-btn, .feed-card-comments-link').forEach(function(el) {
      if (el.dataset.feedBound) return;
      el.dataset.feedBound = '1';
      el.addEventListener('click', function(e) {
        e.stopPropagation();
        var pid = this.dataset.postId;
        var card = document.querySelector('.feed-card[data-post-id="' + pid + '"]');
        var aid = card ? (parseInt(card.dataset.authorId, 10) || undefined) : undefined;
        if (window.markPostEngaged) window.markPostEngaged(pid);
        if (window.trackTelemetryEvent && pid) {
          window.trackTelemetryEvent({ type: 'comment_open', post_id: parseInt(pid, 10), author_id: aid });
        }
        var linkEl = card ? card.querySelector('.feed-card-comments-link') : null;
        var btnEl = card ? card.querySelector('.feed-comment-btn') : null;

        var currentCount = parseInt(this.dataset.commentsCount, 10) || 0;

        if (window.openCommentsSheet) {
          window.openCommentsSheet(pid, {
            initialCount: currentCount,
            onCountUpdate: function(newCount) {
              if (linkEl) {
                linkEl.dataset.commentsCount = newCount;
                linkEl.textContent = formatCommentsLink(newCount);
              }
              if (btnEl) {
                btnEl.dataset.commentsCount = newCount;
              }
            }
          });
        }
      });
    });

    scope.querySelectorAll('.feed-card-image-wrap').forEach(function(wrap) {
      if (wrap.dataset.feedBound) return;
      wrap.dataset.feedBound = '1';
      if (wrap.querySelector('.pg-carousel-track') && window.pgBindCarousel) {
        var card = wrap.closest('.feed-card');
        var dotsEl = card ? card.querySelector('.pg-carousel-dots') : null;
        var moreBtn = card ? card.querySelector('.post-more-btn') : null;
        window.pgBindCarousel(wrap, {
          dotsEl: dotsEl,
          onIndexChange: function(_idx, slideEl) {
            if (moreBtn && slideEl && slideEl.dataset.fullSrc) {
              moreBtn.setAttribute('data-post-more-img', slideEl.dataset.fullSrc);
            }
          }
        });
      }
      if (window.pgBindPostPhotoGestures) {
        window.pgBindPostPhotoGestures(wrap, {
          imgSelector: '.feed-card-img',
          coordTarget: wrap,
          onDoubleTap: function(x, y) {
            toggleLike(wrap.dataset.postId, true, x, y);
          }
        });
      }
    });

    scope.querySelectorAll('.feed-card-author, .feed-caption-user').forEach(function(link) {
      if (link.dataset.feedBound) return;
      link.dataset.feedBound = '1';
      link.addEventListener('click', function() {
        var card = this.closest('.feed-card[data-post-id]');
        if (!card) return;
        var pid = parseInt(card.dataset.postId, 10);
        var aid = parseInt(card.dataset.authorId, 10) || undefined;
        if (window.markPostEngaged) window.markPostEngaged(pid);
        if (window.trackTelemetryEvent && pid) {
          window.trackTelemetryEvent({ type: 'profile_visit', post_id: pid, author_id: aid });
        }
      });
    });

    scope.querySelectorAll('.feed-follow-btn, .feed-card-follow-btn').forEach(function(btn) {
      if (btn.dataset.feedBound) return;
      btn.dataset.feedBound = '1';
      btn.addEventListener('click', function(e) {
        e.stopPropagation();
        var btnRef = this;
        var targetId = parseInt(btnRef.dataset.userId || btnRef.dataset.authorId, 10);
        if (!targetId || btnRef.disabled) return;
        var isFollowing = btnRef.dataset.following === 'true';
        var targetUsername = btnRef.dataset.username || '';

        function executeFeedFollow() {
          btnRef.disabled = true;
          fetch('/api/users/follow', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ following_id: targetId })
          }).then(function(res) {
            return res.json().then(function(data) {
              if (data && data.success) {
                var nowFollowing = Boolean(data.is_following);
                document.querySelectorAll('[data-user-id="' + targetId + '"].feed-follow-btn, [data-author-id="' + targetId + '"].feed-card-follow-btn').forEach(function(b) {
                  b.dataset.following = nowFollowing ? 'true' : 'false';
                  b.textContent = nowFollowing ? i18n.following : i18n.follow;
                  if (nowFollowing) b.classList.add('following');
                  else b.classList.remove('following');
                });
                if (typeof window.__pgOnFeedFollowChanged === 'function') {
                  window.__pgOnFeedFollowChanged(targetId, targetUsername, nowFollowing);
                }
              }
            });
          }).catch(function() {}).finally(function() {
            btnRef.disabled = false;
          });
        }

        if (isFollowing) {
          if (window.showAppConfirm) {
            var confirmMsg = (i18n.unfollowConfirmTpl || 'Вы действительно хотите отписаться от @{username}?').replace('{username}', targetUsername);
            window.showAppConfirm({
              type: 'unfollow',
              title: i18n.unfollowTitle || 'Отписаться?',
              message: confirmMsg,
              okText: i18n.unfollowBtn || 'Отписаться',
              onOk: executeFeedFollow
            });
          } else {
            executeFeedFollow();
          }
        } else {
          executeFeedFollow();
        }
      });
    });

    scope.querySelectorAll('.feed-delete-post-btn').forEach(function(btn) {
      if (btn.dataset.feedBound) return;
      btn.dataset.feedBound = '1';
      btn.addEventListener('click', function(e) {
        e.stopPropagation();
        var delBtn = this;
        var pid = parseInt(delBtn.dataset.deletePostId, 10);
        if (!pid || delBtn.disabled) return;

        function doDeleteFeedPost() {
          delBtn.disabled = true;
          fetch('/api/posts/delete', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ post_id: pid })
          }).then(function(r) {
            return r.json().then(function(d) { return { ok: r.ok, d: d }; });
          }).then(function(res) {
            if (res.ok && res.d && res.d.success) {
              var card = document.querySelector('.feed-card[data-post-id="' + pid + '"]');
              if (card) card.remove();
            } else {
              delBtn.disabled = false;
              if (window.showAppAlert) {
                window.showAppAlert({ message: (res.d && res.d.error) || i18n.networkError });
              }
            }
          }).catch(function() {
            delBtn.disabled = false;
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
            onOk: doDeleteFeedPost
          });
        } else if (window.confirm(i18n.deletePostDesc)) {
          doDeleteFeedPost();
        }
      });
    });
  }

  var feedContainer = document.getElementById('feedContainer');
  var feedSentinel = document.getElementById('feedLoadSentinel');
  var feedNextCursor = i18n.nextCursor || null;
  var feedHasMore = Boolean(i18n.hasMore && feedNextCursor);
  var feedLoading = false;
  var prefetchedFeed = null;
  var prefetchFeedPromise = null;

  var pendingFeedSnap = window.__pgPendingRestore;
  if (pendingFeedSnap && pendingFeedSnap.kind === 'feed' && feedContainer && typeof pendingFeedSnap.feedHtml === 'string' && pendingFeedSnap.feedHtml) {
    window.__pgRestoreHandled = true;
    feedContainer.innerHTML = pendingFeedSnap.feedHtml;
    feedContainer.querySelectorAll('[data-feed-bound],[data-like-list-bound],[data-music-observed]').forEach(function(el) {
      el.removeAttribute('data-feed-bound');
      el.removeAttribute('data-like-list-bound');
      el.removeAttribute('data-music-observed');
    });
    feedSentinel = document.getElementById('feedLoadSentinel');
    setFeedSkeleton(false);
    feedNextCursor = pendingFeedSnap.nextCursor || null;
    feedHasMore = Boolean(pendingFeedSnap.hasMore && feedNextCursor);
  }

  bindFeedEvents(document);

  window.__pgCapturePageState = function() {
    var commentsSt = (typeof window.__pgGetCommentsSheetState === 'function') ? window.__pgGetCommentsSheetState() : null;
    return {
      kind: 'feed',
      scrollY: window.scrollY || document.documentElement.scrollTop || 0,
      feedHtml: feedContainer ? feedContainer.innerHTML : '',
      nextCursor: feedNextCursor || null,
      hasMore: Boolean(feedHasMore),
      commentsState: commentsSt
    };
  };

  function fetchFeedPage(cursor) {
    return fetch('/api/recommendations/feed?limit=20&cursor=' + encodeURIComponent(cursor))
      .then(function(res) {
        if (!res.ok) return null;
        return res.json();
      })
      .catch(function() { return null; });
  }

  function prefetchNextFeedPage() {
    if (!feedHasMore || !feedNextCursor || prefetchedFeed || prefetchFeedPromise) return;
    var cursorAtStart = feedNextCursor;
    prefetchFeedPromise = fetchFeedPage(cursorAtStart).then(function(data) {
      if (data && Array.isArray(data.posts) && cursorAtStart === feedNextCursor) {
        prefetchedFeed = data;
      }
      return data;
    }).finally(function() {
      prefetchFeedPromise = null;
    });
  }

  function appendFeedPosts(posts) {
    if (!feedContainer || !Array.isArray(posts) || posts.length === 0) return;
    var temp = document.createElement('div');
    var html = '';
    for (var i = 0; i < posts.length; i++) {
      var p = posts[i];
      if (!p || !p.id) continue;
      if (feedContainer.querySelector('.feed-card[data-post-id="' + Number(p.id) + '"]')) continue;
      html += buildFeedCardHtml(p);
    }
    if (!html) return;
    temp.innerHTML = html;
    var frag = document.createDocumentFragment();
    var added = [];
    while (temp.firstChild) {
      var node = temp.firstChild;
      added.push(node);
      frag.appendChild(node);
    }
    if (feedSentinel && feedSentinel.parentNode === feedContainer) {
      feedContainer.insertBefore(frag, feedSentinel);
    } else {
      feedContainer.appendChild(frag);
    }
    for (var j = 0; j < added.length; j++) {
      if (added[j].nodeType === 1) bindFeedEvents(added[j]);
    }
    if (window.initTelemetryObserver) window.initTelemetryObserver();
  }

  function setFeedSkeleton(on) {
    var el = document.getElementById('feedLoadSkeleton');
    if (el) el.hidden = !on;
  }

  async function loadNextFeedPage() {
    if (feedLoading || !feedHasMore || !feedNextCursor) return;
    feedLoading = true;
    try {
      var data = prefetchedFeed;
      prefetchedFeed = null;
      if (!data && prefetchFeedPromise) {
        setFeedSkeleton(true);
        data = await prefetchFeedPromise;
        prefetchedFeed = null;
      }
      if (!data) {
        setFeedSkeleton(true);
        data = await fetchFeedPage(feedNextCursor);
      }
      if (!data || !Array.isArray(data.posts)) {
        feedHasMore = false;
        feedNextCursor = null;
        return;
      }
      appendFeedPosts(data.posts);
      feedNextCursor = data.next_cursor || null;
      feedHasMore = Boolean(data.has_more && feedNextCursor);
      if (feedHasMore) {
        prefetchNextFeedPage();
      }
    } finally {
      setFeedSkeleton(false);
      feedLoading = false;
    }
  }

  function checkFeedScroll() {
    if (!feedHasMore || !feedContainer) return;
    var scrollBottom = (window.scrollY || document.documentElement.scrollTop || 0) + window.innerHeight;
    var docHeight = document.documentElement.scrollHeight || 0;
    var remaining = docHeight - scrollBottom;
    if (remaining < 1600) {
      prefetchNextFeedPage();
    }
    if (remaining < 700) {
      loadNextFeedPage();
    }
  }

  function syncRenderedFeedDates() {
    document.querySelectorAll('.feed-card-time[data-ts]').forEach(function(el) {
      var ts = el.getAttribute('data-ts');
      if (ts) el.textContent = formatFeedTimeClient(ts);
    });
    document.querySelectorAll('.feed-card-date[data-ts]').forEach(function(el) {
      var ts = el.getAttribute('data-ts');
      if (ts) el.textContent = formatFullDateClient(ts);
    });
  }

  syncRenderedFeedDates();

  if (feedContainer) {
    feedContainer.addEventListener('click', function(e) {
      var mBtn = e.target && e.target.closest ? e.target.closest('.post-music-sound-btn') : null;
      if (!mBtn) return;
      e.preventDefault();
      e.stopPropagation();
      if (!window.pgPostMusic) return;
      var pid = mBtn.getAttribute('data-music-toggle-post') || '';
      var st = window.pgPostMusic.getState ? window.pgPostMusic.getState() : null;
      if (st && st.active && st.postId === pid) {
        window.pgPostMusic.toggleMute();
      } else {
        window.pgPostMusic.setSoundOff(false);
        window.pgPostMusic.play(
          {
            id: mBtn.getAttribute('data-music-id') || '',
            title: mBtn.getAttribute('data-music-title') || '',
            artist: mBtn.getAttribute('data-music-artist') || '',
            cover_hash: mBtn.getAttribute('data-music-cover') || '',
            start: mBtn.getAttribute('data-music-start') || '',
            end: mBtn.getAttribute('data-music-end') || ''
          },
          { postId: pid }
        );
      }
    });
  }

  var feedMusicObs = null;
  var feedMusicScrollTimer = null;
  var feedMusicBound = false;

  function isOverlayModalOpenOnFeed() {
    return Boolean(document.querySelector('#viewPostModal.visible, #storyViewerModal.visible, #picsModal.visible'));
  }

  function warmNearbyFeedMusic(activeCard) {
    if (!activeCard || !window.pgItunes || typeof window.pgItunes.resolve !== 'function') return;
    var cards = Array.prototype.slice.call(feedContainer ? feedContainer.querySelectorAll('.feed-card[data-music-id]') : []);
    var idx = cards.indexOf(activeCard);
    if (idx === -1) return;
    [-1, 1, 2].forEach(function(delta) {
      var c = cards[idx + delta];
      if (!c) return;
      var mid = c.getAttribute('data-music-id') || '';
      if (mid && /^[0-9]{1,18}$/.test(mid)) {
        window.pgItunes.resolve(mid);
      }
    });
  }

  function syncVisibleFeedMusic() {
    if (!feedContainer || !document.body.contains(feedContainer) || !window.pgPostMusic) return;
    if (isOverlayModalOpenOnFeed()) return;
    var cards = feedContainer.querySelectorAll('.feed-card[data-music-id]');
    var vh = window.innerHeight || document.documentElement.clientHeight || 800;
    var vCenter = vh / 2;
    var bestCard = null;
    var bestScore = -1;
    var bestDist = Infinity;

    for (var i = 0; i < cards.length; i++) {
      var card = cards[i];
      var mId = card.getAttribute('data-music-id') || '';
      if (!mId) continue;
      var r = card.getBoundingClientRect();
      if (r.height <= 0 || r.bottom <= 0 || r.top >= vh) continue;
      var visibleTop = Math.max(0, r.top);
      var visibleBottom = Math.min(vh, r.bottom);
      var visibleH = Math.max(0, visibleBottom - visibleTop);
      var ratio = visibleH / Math.max(1, Math.min(r.height, vh));
      if (ratio < 0.35) continue;
      var cCenter = r.top + r.height / 2;
      var dist = Math.abs(cCenter - vCenter);
      if (ratio > bestScore + 0.08 || (Math.abs(ratio - bestScore) <= 0.08 && dist < bestDist)) {
        bestScore = ratio;
        bestDist = dist;
        bestCard = card;
      }
    }

    if (bestCard) {
      var pid = bestCard.getAttribute('data-post-id') || '';
      var trackId = bestCard.getAttribute('data-music-id') || '';
      warmNearbyFeedMusic(bestCard);
      window.pgPostMusic.play(
        {
          id: trackId,
          title: bestCard.getAttribute('data-music-title') || '',
          artist: bestCard.getAttribute('data-music-artist') || '',
          cover_hash: bestCard.getAttribute('data-music-cover') || '',
          start: bestCard.getAttribute('data-music-start') || '',
          end: bestCard.getAttribute('data-music-end') || ''
        },
        { postId: pid, fadeOutSec: 0.4, fadeInSec: 0.85 }
      );
    } else {
      var curSt = window.pgPostMusic.getState ? window.pgPostMusic.getState() : null;
      if (curSt && curSt.active) {
        window.pgPostMusic.stop({ fadeOutSec: 0.35 });
      }
    }
  }

  function scheduleFeedMusicSync() {
    if (feedMusicScrollTimer) clearTimeout(feedMusicScrollTimer);
    feedMusicScrollTimer = setTimeout(function() {
      feedMusicScrollTimer = null;
      syncVisibleFeedMusic();
    }, 90);
  }

  function observeFeedMusicCards() {
    if (!feedContainer || !window.pgPostMusic) return;
    if (!feedMusicBound) {
      feedMusicBound = true;
      var onFeedMusicScroll = function() {
        if (!document.body.contains(feedContainer)) {
          window.removeEventListener('scroll', onFeedMusicScroll);
          return;
        }
        scheduleFeedMusicSync();
      };
      window.addEventListener('scroll', onFeedMusicScroll, { passive: true });
    }
    if (typeof IntersectionObserver !== 'undefined' && !feedMusicObs) {
      feedMusicObs = new IntersectionObserver(function() {
        if (!document.body.contains(feedContainer)) {
          feedMusicObs.disconnect();
          return;
        }
        syncVisibleFeedMusic();
      }, { threshold: [0, 0.25, 0.5, 0.75] });
    }
    if (feedMusicObs) {
      feedContainer.querySelectorAll('.feed-card[data-music-id]').forEach(function(card) {
        if (card.dataset.musicObserved) return;
        card.dataset.musicObserved = '1';
        feedMusicObs.observe(card);
      });
    }
    syncVisibleFeedMusic();
  }
  observeFeedMusicCards();

  if (feedHasMore && feedContainer) {
    setTimeout(prefetchNextFeedPage, 150);
    window.addEventListener('scroll', checkFeedScroll, { passive: true });
    if (feedSentinel && typeof IntersectionObserver !== 'undefined') {
      var feedObs = new IntersectionObserver(function(entries) {
        if (!document.body.contains(feedSentinel)) {
          feedObs.disconnect();
          return;
        }
        for (var k = 0; k < entries.length; k++) {
          if (entries[k].isIntersecting) {
            loadNextFeedPage();
            break;
          }
        }
      }, { rootMargin: '600px 0px' });
      feedObs.observe(feedSentinel);
    }
  }

  if (pendingFeedSnap && pendingFeedSnap.kind === 'feed') {
    var restoreFeedY = typeof pendingFeedSnap.scrollY === 'number' ? pendingFeedSnap.scrollY : 0;
    window.scrollTo(0, restoreFeedY);
    requestAnimationFrame(function() {
      window.scrollTo(0, restoreFeedY);
      if (window.pgSyncMusicMarquee && feedContainer) {
        window.pgSyncMusicMarquee(feedContainer);
      }
    });
    if (pendingFeedSnap.commentsState && pendingFeedSnap.commentsState.visible && pendingFeedSnap.commentsState.postId && window.openCommentsSheet) {
      window.openCommentsSheet(pendingFeedSnap.commentsState.postId, {
        attachOverlay: true,
        instant: true,
        initialCount: pendingFeedSnap.commentsState.initialCount || 0
      });
    }
  }

  (function initFeedStories() {
    var ringWrap = document.getElementById('ownStoryRingWrap');
    var avatarBtn = document.getElementById('ownStoryAvatarBtn');
    var addBtn = document.getElementById('ownStoryAddBtn');
    var followedTray = document.getElementById('followedStoriesTray');
    window.__pgStoriesCurrentUserId = Number(i18n.currentUserId || 0);
    window.__pgCurrentUserProfile = ${safeJsonForScript({
      id: Number(currentUser.id) || 0,
      username: currentUser.username || '',
      displayName: currentUser.display_name || currentUser.username || '',
      avatarKey: currentUser.avatar_key || '',
      isVerified: Boolean(currentUser.is_verified),
    })};
    if (!ringWrap || !avatarBtn) return;

    var initialFeed = i18n.initialStoriesFeed || { ownStories: [], followedGroups: [] };
    var ownStories = Array.isArray(initialFeed.ownStories) ? initialFeed.ownStories.slice() : [];
    var currentGroups = Array.isArray(initialFeed.followedGroups) ? initialFeed.followedGroups.slice() : [];

    if (window.pgStories && typeof window.pgStories.seedServerFeed === 'function') {
      var seeded = window.pgStories.seedServerFeed(ownStories, currentGroups);
      ownStories = seeded.ownStories.slice();
      currentGroups = seeded.followedGroups.slice();
    }

    function paintFollowedGroups(groups) {
      if (!followedTray) return;
      var entries = [];
      var arr = Array.isArray(groups) ? groups : [];
      for (var gi = 0; gi < arr.length; gi++) {
        var g = arr[gi];
        if (!g || !g.user || !Array.isArray(g.stories) || g.stories.length === 0) continue;
        if (Number(g.user.id) === Number(i18n.currentUserId || 0)) continue;
        var latestTs = Number(g.latestCreatedAt || 0);
        for (var i = 0; i < g.stories.length; i++) {
          var cr = Number(g.stories[i] && g.stories[i].createdAt || 0);
          if (cr > latestTs) latestTs = cr;
        }
        var allSeen = (window.pgStories && typeof window.pgStories.isAllSeen === 'function')
          ? window.pgStories.isAllSeen(g.stories)
          : Boolean(g.allSeen);
        entries.push({
          user: g.user,
          stories: g.stories,
          allSeen: allSeen,
          latestTs: latestTs,
          rank: Number(g.rankScore || 0)
        });
      }

      entries.sort(function(a, b) {
        if (a.allSeen !== b.allSeen) return a.allSeen ? 1 : -1;
        if (a.rank !== b.rank) return b.rank - a.rank;
        return b.latestTs - a.latestTs;
      });

      function queueFor(allSeen) {
        return entries.filter(function(en) { return en.allSeen === allSeen; }).map(function(en) {
          return { uid: String(en.user.id), uname: String(en.user.username || '') };
        });
      }

      followedTray.textContent = '';
      for (var ei = 0; ei < entries.length; ei++) {
        var ent = entries[ei];
        var fuItem = ent.user;
        var st0 = ent.stories[0] || {};
        var uname = String(fuItem.username || st0.authorUsername || '');
        var dname = String(fuItem.displayName || st0.authorDisplayName || uname);
        var avKey = String(fuItem.avatarKey || st0.authorAvatar || '');

        var itemEl = document.createElement('div');
        itemEl.className = 'story-tray-item';
        itemEl.setAttribute('data-story-tray-uid', String(fuItem.id));

        var ringEl = document.createElement('div');
        ringEl.className = 'story-ring-wrap has-story' + (ent.allSeen ? ' is-seen' : '');

        var btnEl = document.createElement('button');
        btnEl.type = 'button';
        btnEl.className = 'story-avatar-btn';
        btnEl.setAttribute('aria-label', uname);

        var innerEl = document.createElement('span');
        innerEl.className = 'story-avatar-inner';
        if (avKey && avKey.indexOf('avatars/') === 0 && avKey.indexOf('..') === -1 && avKey.indexOf('\\\\') === -1) {
          var avImg = document.createElement('img');
          avImg.src = '/media/' + encodeURIComponent(avKey);
          avImg.alt = uname;
          avImg.loading = 'lazy';
          innerEl.appendChild(avImg);
        } else {
          var avSp = document.createElement('span');
          avSp.textContent = (dname || uname || '?').charAt(0).toUpperCase();
          innerEl.appendChild(avSp);
        }

        btnEl.appendChild(innerEl);
        ringEl.appendChild(btnEl);

        var lblEl = document.createElement('span');
        lblEl.className = 'story-tray-label';
        lblEl.textContent = uname;

        itemEl.appendChild(ringEl);
        itemEl.appendChild(lblEl);

        (function(targetUid, targetUname, targetSeen) {
          btnEl.addEventListener('click', function() {
            if (window.pgStories && typeof window.pgStories.openForUser === 'function') {
              window.pgStories.openForUser(String(targetUid), targetUname, null, queueFor(targetSeen));
            }
          });
        })(fuItem.id, uname, ent.allSeen);

        followedTray.appendChild(itemEl);
      }
    }

    async function refreshFollowedStoriesTray() {
      if (!followedTray || !window.pgStories || typeof window.pgStories.loadAll !== 'function') return;
      try {
        var map = await window.pgStories.loadAll(true);
        if (map && Array.isArray(map.ownStories)) {
          ownStories = map.ownStories.slice();
          syncOwnStoryRing(true);
        }
        if (map && Array.isArray(map.followedGroups)) {
          currentGroups = map.followedGroups.slice();
          paintFollowedGroups(currentGroups);
        }
      } catch (e) {}
    }

    window.__pgOnFeedFollowChanged = function(targetId) {
      var sid = String(targetId || '');
      if (!sid || Number(sid) === Number(i18n.currentUserId || 0)) return;
      refreshFollowedStoriesTray();
    };

    window.__pgOnOwnStoriesChanged = function(uid, remaining) {
      if (Number(uid) === Number(i18n.currentUserId || 0)) {
        ownStories = Array.isArray(remaining) ? remaining : [];
        syncOwnStoryRing(true);
        return;
      }
      currentGroups = currentGroups.filter(function(g) {
        if (Number(g.user.id) !== Number(uid)) return true;
        g.stories = Array.isArray(remaining) ? remaining : [];
        return g.stories.length > 0;
      });
      paintFollowedGroups(currentGroups);
    };

    function syncOwnStoryRing(showRing) {
      var now = Date.now();
      var ttlMs = 24 * 60 * 60 * 1000;
      ownStories = ownStories.filter(function(it) {
        if (!it || (!it.imageUrl && !it.imageKey && !it.dataUrl)) return false;
        var cr = Number(it.createdAt || 0);
        var exp = Number(it.expiresAt || (cr + ttlMs));
        return cr > 0 && now < exp && (now - cr) < ttlMs;
      });
      var hasAny = showRing && ownStories.length > 0;
      var allSeen = hasAny && window.pgStories && typeof window.pgStories.isAllSeen === 'function'
        ? window.pgStories.isAllSeen(ownStories)
        : false;
      ringWrap.classList.toggle('has-story', hasAny);
      ringWrap.classList.toggle('is-seen', allSeen);
      avatarBtn.setAttribute('aria-label', hasAny ? (i18n.viewStoryAria || '') : (i18n.addStoryAria || ''));
    }

    var onStorySeenUpdated = function() {
      if (!ringWrap || !document.body.contains(ringWrap)) {
        window.removeEventListener('pg:story-seen-updated', onStorySeenUpdated);
        return;
      }
      syncOwnStoryRing(true);
      paintFollowedGroups(currentGroups);
    };
    window.addEventListener('pg:story-seen-updated', onStorySeenUpdated);

    function consumePendingPublishAnim() {
      var payload = null;
      if (window.__pgPendingStoryAnim) {
        payload = window.__pgPendingStoryAnim;
        window.__pgPendingStoryAnim = null;
      }
      try {
        var raw = sessionStorage.getItem('pg_story_publish_anim');
        sessionStorage.removeItem('pg_story_publish_anim');
        if (!payload && raw) payload = JSON.parse(raw);
      } catch (e) {}
      if (!payload || !payload.ts || (Date.now() - Number(payload.ts)) > 10000) return null;
      return payload;
    }

    function runPublishFlyAnimation(anim, onDone) {
      var targetRect = avatarBtn.getBoundingClientRect();
      if (!targetRect || targetRect.width < 10) {
        if (onDone) onDone();
        return;
      }
      var vw = window.innerWidth || 360;
      var vh = window.innerHeight || 640;
      var startRect = anim.rect && anim.rect.width > 40 && anim.rect.height > 40
        ? anim.rect
        : { left: Math.round((vw - Math.min(vw, vh * 9 / 16)) / 2), top: 0, width: Math.round(Math.min(vw, vh * 9 / 16)), height: vh };

      var ghost = document.createElement('div');
      ghost.className = 'story-fly-ghost';
      ghost.style.left = startRect.left + 'px';
      ghost.style.top = startRect.top + 'px';
      ghost.style.width = startRect.width + 'px';
      ghost.style.height = startRect.height + 'px';
      ghost.style.borderRadius = '16px';
      ghost.style.opacity = '1';
      if (anim.dataUrl) {
        var gImg = document.createElement('img');
        gImg.src = anim.dataUrl;
        gImg.alt = '';
        ghost.appendChild(gImg);
      }
      document.body.appendChild(ghost);
      void ghost.offsetWidth;

      requestAnimationFrame(function() {
        requestAnimationFrame(function() {
          var size = Math.round(Math.min(targetRect.width, targetRect.height));
          var endLeft = Math.round(targetRect.left + (targetRect.width - size) / 2);
          var endTop = Math.round(targetRect.top + (targetRect.height - size) / 2);
          ghost.classList.add('is-flying');
          ghost.style.left = endLeft + 'px';
          ghost.style.top = endTop + 'px';
          ghost.style.width = size + 'px';
          ghost.style.height = size + 'px';
          ghost.style.borderRadius = '50%';
          ghost.style.opacity = '0';
        });
      });

      setTimeout(function() {
        if (ghost && ghost.parentNode) ghost.parentNode.removeChild(ghost);
        if (onDone) onDone();
      }, 600);
    }

    function openStoryCamera() {
      if (window.spaNavigate) window.spaNavigate('/publishmenu?mode=story');
      else window.location.href = '/publishmenu?mode=story';
    }

    avatarBtn.addEventListener('click', function() {
      syncOwnStoryRing(true);
      if (ownStories.length > 0 && window.pgStories && typeof window.pgStories.openForUser === 'function') {
        var myUname = (window.__pgCurrentUserProfile && window.__pgCurrentUserProfile.username) || '';
        window.pgStories.openForUser(String(i18n.currentUserId || 0), myUname);
      } else {
        openStoryCamera();
      }
    });

    if (addBtn) {
      addBtn.addEventListener('click', function(e) {
        e.stopPropagation();
      });
    }

    var anim = consumePendingPublishAnim();
    if (anim && anim.story && !ownStories.some(function(it) { return String(it.id) === String(anim.story.id); })) {
      ownStories.push(anim.story);
      if (window.pgStories && typeof window.pgStories.seedServerFeed === 'function') {
        window.pgStories.seedServerFeed(ownStories, currentGroups);
      }
    }
    paintFollowedGroups(currentGroups);
    if (anim && ownStories.length > 0) {
      var lastOwn = ownStories[ownStories.length - 1];
      if (!anim.dataUrl) {
        anim.dataUrl = (lastOwn && (lastOwn.imageUrl || lastOwn.dataUrl)) || '';
      }
      syncOwnStoryRing(false);
      runPublishFlyAnimation(anim, function() {
        ringWrap.classList.add('story-ring-pop');
        syncOwnStoryRing(true);
        if (window.pgStories && window.pgStories.hydrateRings) {
          window.pgStories.hydrateRings(document);
        }
        setTimeout(function() { ringWrap.classList.remove('story-ring-pop'); }, 350);
      });
    } else {
      syncOwnStoryRing(true);
    }
  })();
})();
`;

  return layout(`${t.common.appName} - ${t.nav.feed}`, body, script, t, theme);
}
