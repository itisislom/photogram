export function formatBioHtml(bio?: string | null): string {
  if (!bio) return '';
  const safe = escapeHtml(bio);
  return safe.replace(/@([a-zA-Z0-9._]{1,30})/g, '<a href="/u/$1" class="mention-link bio-mention">@$1</a>');
}

import { ProfileData, SavedAccountItem } from '../types';
import { layout, escapeHtml, safeJsonForScript, renderVerifiedBadge, MORE_DOTS_ICON, POST_SOUND_ON_ICON, POST_MUSIC_MINI_ICON, postMediaUrl } from './layout';
import { renderBottomNav, CLOSE_ICON } from './nav';
import { SEND_COMMENT_ICON, COMMENT_HEART_ICON, REPLY_CHEVRON_ICON, REPLY_ARROW_ICON, PIN_COMMENT_ICON, DELETE_COMMENT_ICON, AUTHOR_HEART_MINI_ICON } from './commentsModal';
import { GIF_BUTTON_ICON } from './gifPicker';
import { SHARE_ICON, renderShareSheetHtml, renderShareSheetScript } from './share';
import { renderAccountSwitcherSheetHtml, renderAccountSwitcherSheetScript } from './accountlist';
import { Translations } from '../languages/types';
import { ru } from '../languages/ru';
import { getClientDateFormat, getCompactCountUnits, formatCompactCount } from '../languages';

const CAMERA_ICON = `<svg viewBox="0 0 24 24" width="14" height="14" fill="currentColor"><path d="M12 15.2a3.2 3.2 0 1 0 0-6.4 3.2 3.2 0 0 0 0 6.4z"/><path d="M9 2L7.17 4H4c-1.1 0-2 .9-2 2v12c0 1.1.9 2 2 2h16c1.1 0 2-.9 2-2V6c0-1.1-.9-2-2-2h-3.17L15 2H9zm3 15c-2.76 0-5-2.24-5-5s2.24-5 5-5 5 2.24 5 5-2.24 5-5 5z"/></svg>`;
const MENU_ICON = `<svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><line x1="3" y1="6" x2="21" y2="6"/><line x1="3" y1="12" x2="21" y2="12"/><line x1="3" y1="18" x2="21" y2="18"/></svg>`;
const TRASH_ICON = `<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="3 6 5 6 21 6"/><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/><line x1="10" y1="11" x2="10" y2="17"/><line x1="14" y1="11" x2="14" y2="17"/></svg>`;
const HEART_ICON = `<svg class="heart-icon-svg" viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"/></svg>`;
const HEART_BURST_ICON = `<svg viewBox="0 0 24 24" width="80" height="80" fill="#FFFFFF" stroke="#FFFFFF" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" style="filter: drop-shadow(0 4px 14px rgba(0,0,0,0.35));"><path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"/></svg>`;
const COMMENT_ICON = `<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5z"/></svg>`;
const SETTINGS_ICON = `<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1 0 2.83 2 2 0 0 1-2.83 0l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-2 2 2 2 0 0 1-2-2v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83 0 2 2 0 0 1 0-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1-2-2 2 2 0 0 1 2-2h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 0-2.83 2 2 0 0 1 2.83 0l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 2-2 2 2 0 0 1 2 2v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 0 2 2 0 0 1 0 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 2 2 2 2 0 0 1-2 2h-.09a1.65 1.65 0 0 0-1.51 1z"/></svg>`;
const CAROUSEL_BADGE_ICON = `<svg viewBox="0 0 24 24" width="18" height="18" fill="currentColor"><path d="M18 2H8a2 2 0 0 0-2 2v10a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V4a2 2 0 0 0-2-2z"/><path d="M4 8H2v12a2 2 0 0 0 2 2h12v-2H4V8z"/></svg>`;
const CAROUSEL_PREV_ICON = `<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><polyline points="15 18 9 12 15 6"/></svg>`;
const CAROUSEL_NEXT_ICON = `<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><polyline points="9 18 15 12 9 6"/></svg>`;
const ACCOUNT_CHEVRON_ICON = `<svg class="profile-username-chevron" viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="6 9 12 15 18 9"/></svg>`;

export function profilePage(data: ProfileData, t: Translations = ru, theme?: string, savedAccounts: SavedAccountItem[] = []): string {
  const { user, posts_count, followers_count, following_count, is_owner, is_following, follows_you, posts } = data;
  const usernameSafe = escapeHtml(user.username);
  const displayNameSafe = escapeHtml(user.display_name || user.username);
  const bioSafe = escapeHtml(user.bio || '');
  const initial = (user.display_name || user.username).charAt(0).toUpperCase();

  const avatarHtml = user.avatar_key
    ? `<img id="avatarImg" src="/media/${encodeURIComponent(user.avatar_key)}" alt="${usernameSafe}">`
    : `<span id="avatarPlaceholder">${escapeHtml(initial)}</span>`;

  const editBadgeHtml = is_owner
    ? `<label class="profile-avatar-edit-badge" for="avatarFileInput" title="${escapeHtml(t.profile.changePhoto)}">${CAMERA_ICON}</label>
       <input type="file" id="avatarFileInput" style="display:none">`
    : '';

  let hintText = '';
  let hintIsWarning = false;
  if (is_owner) {
    const left = typeof data.username_changes_left === 'number' ? data.username_changes_left : 3;
    const unlockDays = data.username_unlock_days || 0;
    if (left <= 0) {
      hintText = t.profile.usernameLimitWarning(3, unlockDays);
      hintIsWarning = true;
    } else if (left < 3) {
      hintText = t.profile.usernameLimitLeft(left);
    } else {
      hintText = t.profile.usernameLimitNormal;
    }
  }

  const followText = is_following
    ? t.profile.following
    : (follows_you ? t.profile.followBack : t.profile.follow);

  const actionsHtml = is_owner
    ? `<a href="/u/${encodeURIComponent(user.username)}/editprofile" class="btn btn-secondary btn-sm" id="editProfileBtn">${escapeHtml(t.profile.editProfile)}</a>`
    : `<button class="btn ${is_following ? 'btn-secondary' : 'btn-primary'} btn-sm" id="followBtn" data-target-id="${user.id}" data-username="${usernameSafe}" data-is-following="${is_following ? '1' : '0'}" data-follows-you="${follows_you ? '1' : '0'}">
         ${escapeHtml(followText)}
       </button>
       <a href="/messages/${encodeURIComponent(user.username)}" class="btn btn-secondary btn-sm profile-message-btn" id="messageUserBtn">${escapeHtml(t.messages.messageBtn)}</a>${
         data.can_admin_edit_profile
           ? `<a href="/u/${encodeURIComponent(user.username)}/editprofile" class="btn btn-secondary btn-sm" id="editProfileBtn">${escapeHtml(t.profile.editProfile)}</a>`
           : ''
       }`;

  const statLabels = {
    ru: { posts: 'Публикации', followers: 'Подписчики', following: 'Подписки' },
    en: { posts: 'Posts', followers: 'Followers', following: 'Following' },
    uz: { posts: 'Postlar', followers: 'Obunachilar', following: 'Obunalar' },
    kz: { posts: 'Жазбалар', followers: 'Жазылушылар', following: 'Жазылымдар' },
  }[t.code] || { posts: 'Публикации', followers: 'Подписчики', following: 'Подписки' };

  const postList = posts || [];
  const gridHtml = postList.length > 0
    ? `
    <div class="profile-grid" id="profileGrid">
      ${postList.map(p => {
        const mediaJson = Array.isArray(p.media) && p.media.length > 1
          ? JSON.stringify(p.media.map(m => postMediaUrl(m.image_key, 'full')))
          : '';
        return `
        <button class="profile-grid-item post-item-btn" type="button" data-post-id="${p.id}" data-author-id="${user.id}" data-author-username="${usernameSafe}" data-author-avatar="${escapeHtml(user.avatar_key || '')}" data-author-verified="${(p.is_verified ?? user.is_verified) ? '1' : '0'}" data-image-key="${escapeHtml(p.image_key)}" data-img="${postMediaUrl(p.image_key, 'full')}" data-media="${escapeHtml(mediaJson)}" data-img-w="${Number(p.image_width) || 0}" data-img-h="${Number(p.image_height) || 0}" data-caption="${escapeHtml(p.caption)}" data-date="${escapeHtml(p.created_at)}" data-edited="${p.edited_at ? '1' : '0'}" data-music-id="${escapeHtml(p.music_id || '')}" data-music-title="${escapeHtml(p.music_title || '')}" data-music-artist="${escapeHtml(p.music_artist || '')}" data-music-cover="${escapeHtml(p.music_cover || '')}" data-music-start="${p.music_start !== null && p.music_start !== undefined ? String(p.music_start) : ''}" data-music-end="${p.music_end !== null && p.music_end !== undefined ? String(p.music_end) : ''}" data-likes-count="${p.likes_count ?? 0}" data-comments-count="${p.comments_count ?? 0}" data-shares-count="${p.shares_count ?? 0}" data-is-liked="${p.is_liked ? '1' : '0'}">
          <img src="${postMediaUrl(p.image_key, 'thumb')}" alt="${escapeHtml(t.profile.postsTab)}" loading="lazy">
          ${mediaJson ? `<span class="grid-carousel-badge" aria-hidden="true">${CAROUSEL_BADGE_ICON}</span>` : ''}
          <div class="profile-grid-overlay">
            <div class="profile-grid-stat">${HEART_ICON} <span class="grid-likes-val">${p.likes_count ?? 0}</span></div>
            <div class="profile-grid-stat">${COMMENT_ICON} <span class="grid-comments-val">${p.comments_count ?? 0}</span></div>
          </div>
        </button>`;
      }).join('')}
    </div>`
    : `
    <div class="profile-empty" id="profileEmpty">
      ${escapeHtml(t.profile.noPosts)}
    </div>`;

  const body = `
<div class="app-layout">
  <header class="top-bar">
    <div class="top-bar-title">Photogram</div>
    ${is_owner ? `<button class="top-bar-action" id="openMenuBtn" type="button" aria-label="${escapeHtml(t.profile.menuTitle)}">${MENU_ICON}</button>` : ''}
  </header>

  <main class="profile-container">
    <section class="profile-header">
      <div class="profile-avatar-wrap">
        <div class="profile-avatar" id="avatarBox">
          ${avatarHtml}
        </div>
        ${editBadgeHtml}
      </div>

      <div class="profile-header-main">
        <div class="profile-header-username">
          ${is_owner
            ? `<button type="button" class="profile-username-switch-btn" id="openAccountSwitcherBtn" aria-haspopup="dialog" aria-controls="accountSwitcherSheet" aria-label="${escapeHtml(t.auth.accountsTitle)}"><span>${usernameSafe}</span>${user.is_verified ? renderVerifiedBadge(15) : ''}${ACCOUNT_CHEVRON_ICON}</button>`
            : `${usernameSafe}${user.is_verified ? renderVerifiedBadge(15) : ''}${follows_you ? `<span class="follows-you-tag">${escapeHtml(t.profile.followsYou)}</span>` : ''}`}
        </div>
        <div class="profile-stats">
          <div class="stat-item">
            <span class="stat-number">${posts_count}</span>
            <span class="stat-label">${escapeHtml(statLabels.posts)}</span>
          </div>
          <a href="/u/${encodeURIComponent(user.username)}/sublist" class="stat-item stat-item-link" id="followersStatLink" aria-label="${escapeHtml(statLabels.followers)}">
            <span class="stat-number" id="followersCount">${followers_count}</span>
            <span class="stat-label">${escapeHtml(statLabels.followers)}</span>
          </a>
          <a href="/u/${encodeURIComponent(user.username)}/subslist" class="stat-item stat-item-link" id="followingStatLink" aria-label="${escapeHtml(statLabels.following)}">
            <span class="stat-number">${following_count}</span>
            <span class="stat-label">${escapeHtml(statLabels.following)}</span>
          </a>
        </div>
      </div>
    </section>

    <section class="profile-info">
      <div class="profile-display-name" id="viewDisplayName">${displayNameSafe}</div>
      <div class="profile-bio" id="viewBio">${formatBioHtml(user.bio)}</div>
    </section>

    <div class="profile-actions">
      ${actionsHtml}
    </div>

    ${!is_owner ? `
    <div class="profile-similar-section" id="profileSimilarSection" style="display:none;">
      <div class="profile-similar-header">
        <span>${escapeHtml(t.recommendations.similarAccounts)}</span>
      </div>
      <div class="profile-similar-carousel" id="profileSimilarCarousel"></div>
    </div>` : ''}

    ${gridHtml}

  </main>

  ${renderBottomNav(is_owner ? 'profile' : 'feed', t)}

  <div class="modal-backdrop" id="viewPostModal">
    <div class="modal-content post-view-modal-content">
      <div class="post-view-header">
        <button class="post-view-back-btn" id="closeViewPostBtn" type="button" aria-label="${escapeHtml(t.common.close)}">
          <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><line x1="19" y1="12" x2="5" y2="12"/><polyline points="12 19 5 12 12 5"/></svg>
        </button>
        <div class="post-view-author-link">
          <a id="viewPostAuthorAvatarLink" href="/u/${usernameSafe}" class="post-view-author-avatar-link">
            <div class="post-view-header-avatar" id="viewPostAuthorAvatar">${avatarHtml}</div>
          </a>
          <div class="post-view-author-col">
            <a id="viewPostAuthorLink" href="/u/${usernameSafe}" class="post-view-author-name-link">
              <span class="post-view-header-author" id="viewPostAuthorName">${usernameSafe}</span>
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
          <img id="viewPostImg" class="post-view-image" src="" alt="${escapeHtml(t.profile.postsTab)}">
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
          ${data.current_user_id ? `<button class="post-share-btn" id="viewPostShareBtn" type="button" aria-label="${escapeHtml(t.share.ariaShare)}" title="${escapeHtml(t.share.title)}">${SHARE_ICON}<span class="post-share-count" id="viewPostSharesCount"></span></button>` : ''}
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
            <div class="comment-loading" id="viewPostCommentsLoading">${escapeHtml(t.comments.loading)}</div>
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
  </div>

  ${
    is_owner
      ? `
  <div class="modal-backdrop" id="menuModal">
    <div class="modal-content" style="gap: 12px;">
      <div class="modal-header">
        <h3 class="modal-title">${escapeHtml(t.profile.menuTitle)}</h3>
        <button class="modal-close" id="closeMenuBtn" type="button" aria-label="${escapeHtml(t.common.close)}">${CLOSE_ICON}</button>
      </div>
      <a href="/settings" class="menu-action-btn" id="openSettingsBtn">
        ${SETTINGS_ICON}
        <span>${escapeHtml(t.nav.settings)}</span>
      </a>
    </div>
  </div>`
      : ''
  }
  ${is_owner ? renderAccountSwitcherSheetHtml(savedAccounts, t) : ''}
  ${data.current_user_id ? renderShareSheetHtml(t) : ''}
</div>`;

  const clientI18n = safeJsonForScript({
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
    followText: t.profile.follow,
    followingText: t.profile.following,
    followBackText: t.profile.followBack,
    limitWarningTpl: t.profile.usernameLimitWarning(3, 14),
    limitNormal: t.profile.usernameLimitNormal,
    notInterested: t.recommendations.notInterested,
    postHidden: t.recommendations.postHidden,
    attention: t.common.attention,
    follow: t.recommendations.follow,
    following: t.recommendations.following,
    unfollowTitle: t.profile.unfollowTitle,
    unfollowConfirmTpl: t.profile.unfollowConfirm('{username}'),
    unfollowBtn: t.profile.unfollowBtn,
    editedLabel: t.messages.editedLabel
  });

  const script = `
${data.current_user_id ? renderShareSheetScript(data.current_user_id, t) : ''}
${is_owner ? renderAccountSwitcherSheetScript(t) : ''}
(function() {
  var openAccountSwitcherBtn = document.getElementById('openAccountSwitcherBtn');
  if (openAccountSwitcherBtn) {
    openAccountSwitcherBtn.addEventListener('click', function() {
      if (window.openAccountSwitcherSheet) window.openAccountSwitcherSheet();
    });
  }
  var i18n = ${clientI18n};
  var isOwner = ${is_owner ? 'true' : 'false'};
  var isAdmin = ${data.is_admin ? 'true' : 'false'};
  var canAdminEdit = ${data.can_admin_edit ? 'true' : 'false'};
  var currentUserId = ${Number(data.current_user_id || (is_owner ? user.id : 0))};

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
      if (avatarKey) {
        viewAuthorAvatar.innerHTML = '<img src="/media/' + encodeURIComponent(avatarKey) + '" alt="' + escapeHtmlClient(username) + '">';
      } else {
        var init = (username || '?').charAt(0).toUpperCase();
        viewAuthorAvatar.innerHTML = '<span>' + escapeHtmlClient(init) + '</span>';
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
        var gridCountSpan = gridBtn.querySelector('.grid-comments-val');
        if (gridCountSpan) gridCountSpan.textContent = count;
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
        '<div class="comment-gif-wrap"><img class="comment-gif-img" src="' + escapeHtmlClient(gifUrl) + '" alt="GIF" loading="lazy" decoding="async"></div>'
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

  async function loadComments(postId) {
    if (!viewCommentsList) return;
    viewCommentsList.innerHTML = '<div class="comment-loading">' + escapeHtmlClient(i18n.loading) + '</div>';

    try {
      var res = await fetch('/api/posts/comments?post_id=' + encodeURIComponent(postId));
      var data = await res.json();
      if (res.ok && data.success) {
        currentPostAuthor = data.post_author || null;
        renderCommentsList(data.comments || []);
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
            setTimeout(function() {
              try { targetCommentEl.scrollIntoView({ behavior: 'smooth', block: 'center' }); } catch (se) {}
              targetCommentEl.classList.add('is-highlighted');
              setTimeout(function() {
                targetCommentEl.classList.remove('is-highlighted');
              }, 2200);
            }, 80);
          } else if (focusAny && viewCommentsList) {
            setTimeout(function() {
              try { viewCommentsList.scrollIntoView({ behavior: 'smooth', block: 'start' }); } catch (se) {}
            }, 80);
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

  function animateLikeButton() {
    if (!viewLikeBtn) return;
    viewLikeBtn.classList.remove('animating');
    void viewLikeBtn.offsetWidth;
    viewLikeBtn.classList.add('animating');
    setTimeout(function() {
      if (viewLikeBtn) viewLikeBtn.classList.remove('animating');
    }, 200);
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
    animateLikeButton();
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
          html += '<button type="button" class="post-related-item post-item-btn" ' +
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

  if (!isOwner) {
    if (window.trackTelemetryEvent) {
      window.trackTelemetryEvent({ type: 'profile_visit', author_id: ${user.id} });
    }
    (async function loadSimilarAccounts() {
      var sec = document.getElementById('profileSimilarSection');
      var car = document.getElementById('profileSimilarCarousel');
      if (!sec || !car) return;
      try {
        var res = await fetch('/api/authors/similar?author_id=${user.id}');
        var data = await res.json();
        if (res.ok && data.users && data.users.length > 0) {
          var html = '';
          data.users.forEach(function(u) {
            var init = (u.display_name || u.username || '?').charAt(0).toUpperCase();
            var av = u.avatar_key
              ? '<img src="/media/' + encodeURIComponent(u.avatar_key) + '" alt="' + escapeHtmlClient(u.username) + '">'
              : '<span>' + escapeHtmlClient(init) + '</span>';
            var badge = (Number(u.is_verified) === 1 && window.renderVerifiedBadge) ? window.renderVerifiedBadge(13) : '';
            html += '<div class="feed-rec-user-card" data-user-id="' + u.id + '">' +
              '<a href="/u/' + encodeURIComponent(u.username) + '" class="feed-rec-avatar-link">' +
                '<div class="feed-rec-avatar">' + av + '</div>' +
                '<div class="feed-rec-name">' + escapeHtmlClient(u.display_name || u.username) + badge + '</div>' +
                '<div class="feed-rec-username">@' + escapeHtmlClient(u.username) + '</div>' +
              '</a>' +
              '<button type="button" class="feed-follow-btn" data-user-id="' + u.id + '" data-username="' + escapeHtmlClient(u.username) + '" data-following="false">' + escapeHtmlClient(i18n.follow) + '</button>' +
            '</div>';
          });
          car.innerHTML = html;
          sec.style.display = 'block';

          car.querySelectorAll('.feed-follow-btn').forEach(function(b) {
            b.onclick = function(e) {
              e.stopPropagation();
              var btnRef = this;
              var uid = parseInt(btnRef.dataset.userId, 10);
              if (!uid || btnRef.disabled) return;
              var isF = btnRef.dataset.following === 'true';
              var targetUname = btnRef.dataset.username || '';

              function doFollowCall() {
                btnRef.disabled = true;
                fetch('/api/users/follow', {
                  method: 'POST',
                  headers: { 'Content-Type': 'application/json' },
                  body: JSON.stringify({ following_id: uid })
                }).then(function(r) { return r.json(); }).then(function(d) {
                  if (d && d.success) {
                    var nowF = Boolean(d.is_following);
                    btnRef.dataset.following = nowF ? 'true' : 'false';
                    btnRef.textContent = nowF ? i18n.following : i18n.follow;
                    if (nowF) btnRef.classList.add('following');
                    else btnRef.classList.remove('following');
                  }
                }).catch(function() {}).finally(function() {
                  btnRef.disabled = false;
                });
              }

              if (isF) {
                if (window.showAppConfirm) {
                  var confirmMsg = (i18n.unfollowConfirmTpl || 'Вы действительно хотите отписаться от @{username}?').replace('{username}', targetUname);
                  window.showAppConfirm({
                    type: 'unfollow',
                    title: i18n.unfollowTitle || 'Отписаться?',
                    message: confirmMsg,
                    okText: i18n.unfollowBtn || 'Отписаться',
                    onOk: doFollowCall
                  });
                } else {
                  doFollowCall();
                }
              } else {
                doFollowCall();
              }
            };
          });
        }
      } catch (err) {}
    })();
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

  if (viewImg) {
    viewImg.addEventListener('load', function() {
      if (viewImg.naturalWidth > 0 && viewImg.naturalHeight > 0) {
        applyViewPostAspect(viewImg.naturalWidth, viewImg.naturalHeight);
      }
    });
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

  window.addEventListener('resize', function() {
    if (viewModal && viewModal.classList.contains('visible') && viewMusicSubtitle && viewMusicSubtitle.style.display !== 'none') {
      syncViewMusicMarquee();
    }
  });

  if (viewMusicToggleBtn) {
    viewMusicToggleBtn.addEventListener('click', function(e) {
      e.preventDefault();
      e.stopPropagation();
      if (window.pgPostMusic) window.pgPostMusic.toggleMute();
    });
  }

  function openPost(btn, opts) {
    if (!btn || !viewModal) return;
    var scrollBody = viewModal.querySelector('.post-view-scroll-body');
    var restoreScrollTop = (opts && typeof opts.restoreScrollTop === 'number' && opts.restoreScrollTop > 0) ? opts.restoreScrollTop : 0;
    pendingRestoreScrollTop = restoreScrollTop;
    if (scrollBody) scrollBody.scrollTop = restoreScrollTop;
    if (!(opts && opts.attachOverlay) && !(opts && opts.skipOverlayPush) && !viewModal.classList.contains('visible')) {
      pendingProfileScrollY = window.scrollY || document.documentElement.scrollTop || 0;
    }
    activePostId = btn.dataset.postId;
    activePostDataset = Object.assign({}, btn.dataset);
    applyViewPostAspect(btn.dataset.imgW, btn.dataset.imgH);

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
        slidesHtml += '<div class="pg-carousel-slide" data-full-src="' + uSafe + '"><img class="post-view-image" src="' + uSafe + '" alt="" loading="' + (mi === 0 ? 'eager' : 'lazy') + '"></div>';
        dotsHtml += '<button type="button" class="pg-carousel-dot' + (mi === 0 ? ' active' : '') + '" aria-label="' + (mi + 1) + '"></button>';
      }
      viewCarouselHost.innerHTML =
        '<div class="pg-carousel-track">' + slidesHtml + '</div>' +
        '<div class="pg-carousel-counter">1/' + mediaUrls.length + '</div>' +
        '<button type="button" class="pg-carousel-prev" style="display:none;">' + ${safeJsonForScript(CAROUSEL_PREV_ICON)} + '</button>' +
        '<button type="button" class="pg-carousel-next">' + ${safeJsonForScript(CAROUSEL_NEXT_ICON)} + '</button>';
      viewCarouselDots.innerHTML = dotsHtml;
      var firstSlideImg = viewCarouselHost.querySelector('.post-view-image');
      if (firstSlideImg) {
        firstSlideImg.addEventListener('load', function() {
          if (firstSlideImg.naturalWidth > 0 && firstSlideImg.naturalHeight > 0) {
            applyViewPostAspect(firstSlideImg.naturalWidth, firstSlideImg.naturalHeight);
          }
        }, { once: true });
      }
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
      viewImg.src = btn.dataset.img || '';
    }
    viewCaption.innerHTML = formatCaptionHtml(btn.dataset.caption || '');
    var likesCount = parseInt(btn.dataset.likesCount, 10) || 0;
    var isLiked = btn.dataset.isLiked === '1';
    updateLikeUI(isLiked, likesCount);

    var postAuthorId = Number(btn.dataset.authorId || '${user.id}');
    var postAuthorUsername = btn.dataset.authorUsername || ${safeJsonForScript(user.username)};
    var postAuthorAvatar = btn.dataset.authorAvatar || '';
    var postAuthorVerified = btn.dataset.authorVerified !== undefined ? btn.dataset.authorVerified : '${user.is_verified ? '1' : '0'}';

    updateAuthorHeader(postAuthorUsername, postAuthorAvatar, postAuthorVerified);

    var canOwnerAct = Number(postAuthorId) === Number(currentUserId) && Number(currentUserId) > 0;
    var canEditPost = Boolean(canAdminEdit || canOwnerAct);
    var canDeletePost = Boolean(isAdmin || canOwnerAct);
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
        viewMusicCover.removeAttribute('data-itunes-fallback-id');
        if (viewCoverId) {
          viewMusicCover.setAttribute('data-cover-track-id', viewCoverId);
          var cachedCover = window.pgItunes ? window.pgItunes.getCached(viewCoverId) : null;
          if (cachedCover && cachedCover.artworkUrl) {
            viewMusicCover.src = cachedCover.artworkUrl;
            viewMusicCover.style.display = 'block';
            if (viewMusicIcon) viewMusicIcon.style.display = 'none';
          } else {
            viewMusicCover.src = '/api/itunes/cover/' + encodeURIComponent(viewCoverId);
            viewMusicCover.style.display = 'block';
            if (viewMusicIcon) viewMusicIcon.style.display = 'none';
            if (window.pgItunes) {
              (function(expectedId) {
                window.pgItunes.resolve(expectedId).then(function(info) {
                  if (!viewMusicCover || viewMusicCover.getAttribute('data-cover-track-id') !== expectedId) return;
                  if (info && info.artworkUrl && viewMusicCover.src !== info.artworkUrl) {
                    viewMusicCover.src = info.artworkUrl;
                  }
                });
              })(viewCoverId);
            }
          }
        } else {
          viewMusicCover.removeAttribute('data-cover-track-id');
          viewMusicCover.removeAttribute('src');
          viewMusicCover.style.display = 'none';
          if (viewMusicIcon) viewMusicIcon.style.display = 'inline-flex';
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
    loadComments(activePostId);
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
    } else {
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

  function closePostView(fromPop) {
    stopViewMusicMarquee();
    if (window.pgPostMusic && window.pgPostMusic.stop) window.pgPostMusic.stop();
    if (window.endModalDwell) window.endModalDwell();
    cancelReplyMode();
    if (!fromPop && chatReturnTarget) {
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
    var scrollBody = viewModal ? viewModal.querySelector('.post-view-scroll-body') : null;
    if (scrollBody) scrollBody.scrollTop = 0;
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

  document.addEventListener('keydown', function(e) {
    if (e.key === 'Escape' && viewModal && viewModal.classList.contains('visible')) {
      var postMenu = document.getElementById('appPostMenuModal');
      if (postMenu && postMenu.classList.contains('visible')) return;
      closePostView(false);
    }
  });

  if (viewReplyCancelBtn) {
    viewReplyCancelBtn.addEventListener('click', cancelReplyMode);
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

  document.addEventListener('keydown', function(e) {
    if (e.key === 'Escape' && activeCommentCtx) {
      closeCommentCtxMenu();
    }
  });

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

  if (isOwner) {
    var avatarInput = document.getElementById('avatarFileInput');

    var menuModal = document.getElementById('menuModal');
    var openMenuBtn = document.getElementById('openMenuBtn');
    var closeMenuBtn = document.getElementById('closeMenuBtn');

    if (openMenuBtn && menuModal) {
      openMenuBtn.addEventListener('click', function() {
        menuModal.classList.add('visible');
        syncBodyOverflow();
      });
    }

    if (closeMenuBtn && menuModal) {
      closeMenuBtn.addEventListener('click', function() {
        menuModal.classList.remove('visible');
        syncBodyOverflow();
      });
    }

    if (menuModal) {
      menuModal.addEventListener('click', function(e) {
        if (e.target === menuModal) {
          menuModal.classList.remove('visible');
          syncBodyOverflow();
        }
      });
      document.addEventListener('keydown', function(e) {
        if (e.key === 'Escape' && menuModal.classList.contains('visible')) {
          menuModal.classList.remove('visible');
          syncBodyOverflow();
        }
      });
    }





    if (avatarInput) {
      avatarInput.addEventListener('change', function(e) {
        var file = e.target.files && e.target.files[0];
        avatarInput.value = '';
        if (!file) return;
        if (window.openAvatarCropModal) {
          window.openAvatarCropModal(file, {
            onUploaded: function(avatarUrl) {
              var avatarBox = document.getElementById('avatarBox');
              if (avatarBox) avatarBox.innerHTML = '<img id="avatarImg" src="' + avatarUrl + '" alt="Avatar">';
            }
          });
        }
      });
    }
  }

  if (window.pgBindAvatarZoomPreview) {
    window.pgBindAvatarZoomPreview(document.getElementById('avatarBox'));
  }

  var followBtn = document.getElementById('followBtn');
  var followersCountEl = document.getElementById('followersCount');
  var isFollowingRequest = false;

  if (followBtn) {
    followBtn.addEventListener('click', function() {
      if (isFollowingRequest) return;
      var wasFollowing = followBtn.dataset.isFollowing === '1';
      var targetUsername = followBtn.dataset.username || ${safeJsonForScript(user.username)};

      function executeFollowChange() {
        if (isFollowingRequest) return;
        var targetId = parseInt(followBtn.dataset.targetId, 10);
        var curWasFollowing = followBtn.dataset.isFollowing === '1';
        var followsYou = followBtn.dataset.followsYou === '1';
        var notFollowingText = followsYou ? i18n.followBackText : i18n.followText;
        var newFollowing = !curWasFollowing;

        isFollowingRequest = true;
        followBtn.dataset.isFollowing = newFollowing ? '1' : '0';
        followBtn.className = 'btn ' + (newFollowing ? 'btn-secondary' : 'btn-primary') + ' btn-sm';
        followBtn.textContent = newFollowing ? i18n.followingText : notFollowingText;

        if (followersCountEl) {
          var curCount = parseInt(followersCountEl.textContent, 10) || 0;
          var nextCount = newFollowing ? (curCount + 1) : Math.max(0, curCount - 1);
          followersCountEl.textContent = nextCount;
        }

        fetch('/api/profile/follow', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ following_id: targetId })
        }).then(function(res) {
          return res.json().then(function(data) {
            if (res.ok && data.success) {
              var serverFollowing = Boolean(data.is_following);
              followBtn.dataset.isFollowing = serverFollowing ? '1' : '0';
              followBtn.className = 'btn ' + (serverFollowing ? 'btn-secondary' : 'btn-primary') + ' btn-sm';
              followBtn.textContent = serverFollowing ? i18n.followingText : notFollowingText;
              if (followersCountEl && typeof data.followers_count === 'number') {
                followersCountEl.textContent = data.followers_count;
              }
            } else {
              followBtn.dataset.isFollowing = curWasFollowing ? '1' : '0';
              followBtn.className = 'btn ' + (curWasFollowing ? 'btn-secondary' : 'btn-primary') + ' btn-sm';
              followBtn.textContent = curWasFollowing ? i18n.followingText : notFollowingText;
              if (followersCountEl) {
                var rollCount = parseInt(followersCountEl.textContent, 10) || 0;
                followersCountEl.textContent = curWasFollowing ? (rollCount + 1) : Math.max(0, rollCount - 1);
              }
              if (res.status === 401 || (data && data.error && data.error.includes('авториз'))) {
                if (window.showAppAlert) window.showAppAlert({ isAuth: true, message: data ? data.error : '' });
              } else if (data && data.error) {
                if (window.showAppAlert) window.showAppAlert({ message: data.error });
              }
            }
          });
        }).catch(function() {
          followBtn.dataset.isFollowing = curWasFollowing ? '1' : '0';
          followBtn.className = 'btn ' + (curWasFollowing ? 'btn-secondary' : 'btn-primary') + ' btn-sm';
          followBtn.textContent = curWasFollowing ? i18n.followingText : notFollowingText;
          if (window.showAppAlert) window.showAppAlert({ message: i18n.networkError });
        }).finally(function() {
          isFollowingRequest = false;
        });
      }

      if (wasFollowing) {
        if (window.showAppConfirm) {
          var confirmMsg = (i18n.unfollowConfirmTpl || 'Вы действительно хотите отписаться от @{username}?').replace('{username}', targetUsername);
          window.showAppConfirm({
            type: 'unfollow',
            title: i18n.unfollowTitle || 'Отписаться?',
            message: confirmMsg,
            okText: i18n.unfollowBtn || 'Отписаться',
            onOk: executeFollowChange
          });
        } else {
          executeFollowChange();
        }
      } else {
        executeFollowChange();
      }
    });
  }

})();
`;

  return layout(`${t.common.appName} — ${usernameSafe}`, body, script, t, theme);
}

export function userNotFoundPage(t: Translations = ru, theme?: string): string {
  const body = `
<div class="not-found-page">
  <div class="not-found-text">${escapeHtml(t.explore.noResults)}</div>
</div>`;

  return layout(t.explore.noResults, body, '', t, theme);
}

