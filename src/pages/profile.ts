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
import { renderPostModalHtml, renderPostModalScript } from './postModal';
import { renderAccountSwitcherSheetHtml, renderAccountSwitcherSheetScript } from './accountlist';
import { Translations } from '../languages/types';
import { ru } from '../languages/ru';
import { getClientDateFormat, getCompactCountUnits, formatCompactCount } from '../languages';
import { getProfilePageSeo } from '../seo';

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
        <div class="profile-avatar" id="avatarBox" data-story-user-id="${user.id}" data-story-username="${usernameSafe}">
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

  ${renderPostModalHtml(t, Boolean(data.current_user_id))}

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
</div>`;

  const clientI18n = safeJsonForScript({
    networkError: t.common.networkError,
    cancelBtn: t.common.cancel,
    followText: t.profile.follow,
    followingText: t.profile.following,
    followBackText: t.profile.followBack,
    follow: t.recommendations.follow,
    following: t.recommendations.following,
    unfollowTitle: t.profile.unfollowTitle,
    unfollowConfirmTpl: t.profile.unfollowConfirm('{username}'),
    unfollowBtn: t.profile.unfollowBtn
  });

  const script = `
${renderPostModalScript({
  currentUserId: Number(data.current_user_id || (is_owner ? user.id : 0)),
  isAdmin: Boolean(data.is_admin),
  canAdminEdit: Boolean(data.can_admin_edit),
  defaultAuthorId: Number(user.id),
  defaultAuthorUsername: user.username,
  defaultAuthorVerified: Boolean(user.is_verified),
  profileMode: true,
  interceptPostLinks: false
}, t)}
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
  window.__pgStoriesCurrentUserId = ${Number(data.current_user_id || (is_owner ? user.id : 0))};

  function syncBodyOverflow() {
    if (document.querySelector('.modal-backdrop.visible, .comments-sheet-backdrop.visible')) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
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

  const profileSeo = getProfilePageSeo(user, posts_count, followers_count, following_count, t.code);
  return layout(profileSeo.title, body, script, t, theme, profileSeo.seo);
}

export function userNotFoundPage(t: Translations = ru, theme?: string): string {
  const body = `
<div class="not-found-page">
  <div class="not-found-text">${escapeHtml(t.explore.noResults)}</div>
</div>`;

  return layout(t.explore.noResults, body, '', t, theme);
}
