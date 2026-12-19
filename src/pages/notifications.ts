import { NotificationItem, User } from '../types';
import { layout, escapeHtml, safeJsonForScript, renderVerifiedBadge, postMediaUrl } from './layout';
import { renderBottomNav } from './nav';
import { renderPostModalHtml, renderPostModalScript } from './postModal';
import { Translations, ru, formatLocalizedShortDate } from '../languages';

const BACK_ICON = `<svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><line x1="19" y1="12" x2="5" y2="12"/><polyline points="12 19 5 12 12 5"/></svg>`;
const BELL_BIG_ICON = `<svg viewBox="0 0 24 24" width="42" height="42" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9"/><path d="M13.73 21a2 2 0 0 1-3.46 0"/></svg>`;

function parseDateSafe(dateStr: string): Date {
  if (!dateStr) return new Date();
  const s = String(dateStr).trim();
  if (s.includes('T')) return new Date(s.endsWith('Z') ? s : s + 'Z');
  return new Date(s.replace(' ', 'T') + 'Z');
}

function formatNotifTime(dateStr: string, t: Translations): string {
  try {
    const d = parseDateSafe(dateStr);
    if (isNaN(d.getTime())) return '';
    const diff = Math.floor((Date.now() - d.getTime()) / 1000);
    if (diff < 60) return t.common.justNow;
    if (diff < 3600) return `${Math.floor(diff / 60)} ${t.common.minutesShort}`;
    if (diff < 86400) return `${Math.floor(diff / 3600)} ${t.common.hoursShort}`;
    if (diff < 7 * 86400) return `${Math.floor(diff / 86400)} ${t.common.daysShort}`;
    return formatLocalizedShortDate(d, t.code);
  } catch {
    return '';
  }
}

interface StoryLikeActorEntry {
  actor_id: number;
  actor_username: string;
  actor_display_name: string;
  actor_avatar_key: string;
  actor_is_verified?: number | boolean;
}

type RenderedNotificationRow =
  | { kind: 'single'; item: NotificationItem }
  | {
      kind: 'story_like_group';
      storyKey: string;
      storyImageKey: string;
      actors: StoryLikeActorEntry[];
      is_read: boolean;
      created_at: string;
    };

export function groupStoryLikeNotifications(items: NotificationItem[]): RenderedNotificationRow[] {
  const rows: RenderedNotificationRow[] = [];
  const groupByStory = new Map<string, Extract<RenderedNotificationRow, { kind: 'story_like_group' }>>();
  const seenActorsByStory = new Map<string, Set<string>>();

  for (const n of items) {
    if (n.type !== 'story_like') {
      rows.push({ kind: 'single', item: n });
      continue;
    }
    const rawKey = String(n.story_id || n.comment_preview || n.post_id || n.id || '').trim() || String(n.id);
    const actorKey = n.actor_id > 0 ? String(n.actor_id) : String(n.actor_username || '').toLowerCase();
    let grp = groupByStory.get(rawKey);
    if (!grp) {
      grp = {
        kind: 'story_like_group',
        storyKey: rawKey,
        storyImageKey: String(n.story_image_key || n.post_image_key || ''),
        actors: [],
        is_read: Boolean(n.is_read),
        created_at: n.created_at,
      };
      groupByStory.set(rawKey, grp);
      seenActorsByStory.set(rawKey, new Set<string>());
      rows.push(grp);
    } else {
      if (!n.is_read) grp.is_read = false;
      if (!grp.storyImageKey && (n.story_image_key || n.post_image_key)) {
        grp.storyImageKey = String(n.story_image_key || n.post_image_key || '');
      }
    }
    const seen = seenActorsByStory.get(rawKey)!;
    if (!seen.has(actorKey)) {
      seen.add(actorKey);
      grp.actors.push({
        actor_id: n.actor_id,
        actor_username: n.actor_username,
        actor_display_name: n.actor_display_name,
        actor_avatar_key: n.actor_avatar_key,
        actor_is_verified: n.actor_is_verified,
      });
    }
  }
  return rows;
}

function renderAvatarInner(avatarKey: string, displayName: string, username: string): string {
  const unameSafe = escapeHtml(username);
  const init = (displayName || username || '?').charAt(0).toUpperCase();
  return avatarKey
    ? `<img src="/media/${encodeURIComponent(avatarKey)}" alt="${unameSafe}">`
    : `<span>${escapeHtml(init)}</span>`;
}

export function notificationsPage(
  items: NotificationItem[],
  currentUser: User,
  t: Translations = ru,
  theme?: string,
): string {
  const notificationsEnabled = currentUser.notifications_enabled !== 0 && currentUser.notifications_enabled !== false;

  const disabledBannerHtml = !notificationsEnabled
    ? `<div class="notif-disabled-banner">
         <span>${escapeHtml(t.notifications.disabledBanner)}</span>
         <a href="/settings" class="notif-settings-link">${escapeHtml(t.nav.settings)}</a>
       </div>`
    : '';

  const groupedRows = groupStoryLikeNotifications(items);

  const listHtml = groupedRows.length > 0
    ? groupedRows
        .map((entry) => {
          if (entry.kind === 'story_like_group') {
            const actors = entry.actors;
            if (!actors.length) return '';
            const first = actors[0];
            const second = actors.length > 1 ? actors[1] : null;
            const avatarColHtml = second
              ? `<div class="notif-avatar-stack">
                   <a href="/u/${encodeURIComponent(second.actor_username)}" class="notif-avatar-stack-item is-back">${renderAvatarInner(second.actor_avatar_key, second.actor_display_name, second.actor_username)}</a>
                   <a href="/u/${encodeURIComponent(first.actor_username)}" class="notif-avatar-stack-item is-front">${renderAvatarInner(first.actor_avatar_key, first.actor_display_name, first.actor_username)}</a>
                 </div>`
              : `<a href="/u/${encodeURIComponent(first.actor_username)}" class="notif-avatar">${renderAvatarInner(first.actor_avatar_key, first.actor_display_name, first.actor_username)}</a>`;

            const firstLink = `<a href="/u/${encodeURIComponent(first.actor_username)}" class="notif-username">${escapeHtml(first.actor_username)}${first.actor_is_verified ? renderVerifiedBadge(13) : ''}</a>`;
            let actorsTextHtml = '';
            let actionLabel = '';
            if (actors.length === 1) {
              actorsTextHtml = firstLink;
              actionLabel = escapeHtml(t.notifications.likedYourStorySingle);
            } else if (actors.length === 2 && second) {
              const secondLink = `<a href="/u/${encodeURIComponent(second.actor_username)}" class="notif-username">${escapeHtml(second.actor_username)}${second.actor_is_verified ? renderVerifiedBadge(13) : ''}</a>`;
              actorsTextHtml = `${firstLink} ${escapeHtml(t.notifications.andWord)} ${secondLink}`;
              actionLabel = escapeHtml(t.notifications.likedYourStoryPlural);
            } else if (second) {
              const secondLink = `<a href="/u/${encodeURIComponent(second.actor_username)}" class="notif-username">${escapeHtml(second.actor_username)}${second.actor_is_verified ? renderVerifiedBadge(13) : ''}</a>`;
              actorsTextHtml = `${firstLink}, ${secondLink} ${escapeHtml(t.notifications.andOthersWord)}`;
              actionLabel = escapeHtml(t.notifications.likedYourStoryPlural);
            }

            const storyThumbHtml = entry.storyImageKey
              ? `<button type="button" class="notif-thumb is-story" data-open-story-key="${escapeHtml(entry.storyKey)}">
                   <img src="/media/${encodeURIComponent(entry.storyImageKey)}" alt="${escapeHtml(t.stories.yourStory)}" loading="lazy">
                 </button>`
              : '';

            return `
            <div class="notif-row ${entry.is_read ? '' : 'is-unread'}" data-open-story-key="${escapeHtml(entry.storyKey)}">
              ${avatarColHtml}
              <div class="notif-text">
                ${actorsTextHtml}
                <span class="notif-action">${actionLabel}</span>
                <span class="notif-time">${escapeHtml(formatNotifTime(entry.created_at, t))}</span>
              </div>
              <div class="notif-right">${storyThumbHtml}</div>
            </div>`;
          }

          const n = entry.item;
          const unameSafe = escapeHtml(n.actor_username);
          const avatarHtml = renderAvatarInner(n.actor_avatar_key, n.actor_display_name, n.actor_username);

          const rawPreview = String(n.comment_preview || '').trim();
          const isGifPreview = rawPreview === 'GIF' || rawPreview.startsWith('[gif:');
          const safePreview = isGifPreview ? 'GIF' : rawPreview;

          let actionText = '';
          if (n.type === 'like') {
            actionText = escapeHtml(t.notifications.likedYourPost);
          } else if (n.type === 'comment_like') {
            if (isGifPreview) {
              actionText = escapeHtml(t.notifications.likedYourGif);
            } else {
              const preview = safePreview ? ` «${escapeHtml(safePreview)}»` : '';
              actionText = `${escapeHtml(t.notifications.likedYourComment)}${preview}`;
            }
          } else if (n.type === 'comment_reply') {
            const preview = safePreview ? ` «${escapeHtml(safePreview)}»` : '';
            actionText = `${escapeHtml(t.notifications.repliedYourComment)}${preview}`;
          } else if (n.type === 'follow') {
            actionText = escapeHtml(t.notifications.startedFollowingYou);
          } else if (n.type === 'mention') {
            const preview = safePreview ? ` «${escapeHtml(safePreview)}»` : '';
            actionText = `${escapeHtml(t.notifications.mentionedYou)}${preview}`;
          } else {
            const preview = safePreview ? ` «${escapeHtml(safePreview)}»` : '';
            actionText = `${escapeHtml(t.notifications.commentedYourPost)}${preview}`;
          }

          const targetUser = n.post_author_username || currentUser.username;
          const isCommentNotif =
            n.type === 'comment' || n.type === 'comment_like' || n.type === 'comment_reply' || n.type === 'mention';
          let targetHref = `/u/${encodeURIComponent(n.actor_username)}`;
          if (n.type !== 'follow' && n.post_id && n.post_id > 0) {
            targetHref = `/u/${encodeURIComponent(targetUser)}?post=${n.post_id}`;
            if (isCommentNotif) {
              targetHref += n.comment_id && n.comment_id > 0 ? `&comment=${n.comment_id}` : '&comments=1';
            }
            targetHref += '&from=notifications';
          }

          const targetHrefSafe = escapeHtml(targetHref);
          let rightHtml = '';
          if (n.type === 'follow') {
            const btnClass = n.is_following_actor ? 'btn-secondary' : 'btn-primary';
            const btnLabel = n.is_following_actor ? t.profile.following : t.profile.followBack;
            rightHtml = `
              <button type="button" class="btn ${btnClass} btn-sm notif-follow-btn" data-actor-id="${n.actor_id}" data-actor-username="${unameSafe}" data-following="${n.is_following_actor ? '1' : '0'}">
                ${escapeHtml(btnLabel)}
              </button>`;
          } else if (n.post_image_key) {
            rightHtml = `
              <a href="${targetHrefSafe}" class="notif-thumb">
                <img src="${postMediaUrl(n.post_image_key, 'thumb')}" alt="${escapeHtml(t.profile.postsTab)}" loading="lazy">
              </a>`;
          }

          return `
          <div class="notif-row ${n.is_read ? '' : 'is-unread'}" data-href="${targetHrefSafe}">
            <a href="/u/${encodeURIComponent(n.actor_username)}" class="notif-avatar">${avatarHtml}</a>
            <div class="notif-text">
              <a href="/u/${encodeURIComponent(n.actor_username)}" class="notif-username">${unameSafe}${n.actor_is_verified ? renderVerifiedBadge(13) : ''}</a>
              <span class="notif-action">${actionText}</span>
              <span class="notif-time">${escapeHtml(formatNotifTime(n.created_at, t))}</span>
            </div>
            <div class="notif-right">${rightHtml}</div>
          </div>`;
        })
        .join('')
    : `
      <div class="notif-empty">
        <div class="dm-empty-icon">${BELL_BIG_ICON}</div>
        <div class="dm-empty-title">${escapeHtml(t.notifications.emptyTitle)}</div>
        <div class="dm-empty-desc">${escapeHtml(t.notifications.emptyDesc)}</div>
      </div>`;

  const body = `
<div class="app-layout">
  <header class="settings-top-bar">
    <a href="/feed" class="settings-back-btn" aria-label="${escapeHtml(t.post.back)}">
      ${BACK_ICON}
    </a>
    <h1 class="settings-title">${escapeHtml(t.notifications.title)}</h1>
    <div class="settings-top-spacer"></div>
  </header>

  <main class="settings-container">
    <div class="settings-content">
      ${disabledBannerHtml}
      <div class="notif-list">
        ${listHtml}
      </div>
    </div>
  </main>

  ${renderBottomNav('feed', t)}
  ${renderPostModalHtml(t, true)}
</div>`;

  const clientI18n = safeJsonForScript({
    currentUserId: Number(currentUser.id) || 0,
    currentUserProfile: {
      id: Number(currentUser.id) || 0,
      username: currentUser.username || '',
      displayName: currentUser.display_name || currentUser.username || '',
      avatarKey: currentUser.avatar_key || '',
      isVerified: Boolean(currentUser.is_verified),
    },
    following: t.profile.following,
    followBack: t.profile.followBack,
    unfollowTitle: t.profile.unfollowTitle,
    unfollowConfirmTpl: t.profile.unfollowConfirm('{username}'),
    unfollowBtn: t.profile.unfollowBtn,
    likedYourStorySingle: t.notifications.likedYourStorySingle,
    likedYourStoryPlural: t.notifications.likedYourStoryPlural,
    andWord: t.notifications.andWord,
    andOthersWord: t.notifications.andOthersWord,
    justNow: t.common.justNow,
    minShort: t.common.minutesShort,
    hoursShort: t.common.hoursShort,
    daysShort: t.common.daysShort,
    yourStory: t.stories.yourStory,
    verifiedBadgeHtml: renderVerifiedBadge(13),
  });

  const script = `
${renderPostModalScript({ currentUserId: Number(currentUser.id), interceptPostLinks: true }, t)}
(function() {
  var i18n = ${clientI18n};
  window.__pgStoriesCurrentUserId = Number(i18n.currentUserId || 0);
  if (i18n.currentUserProfile && i18n.currentUserProfile.id) {
    window.__pgCurrentUserProfile = i18n.currentUserProfile;
  }
  if (window.updateNotificationsBadge) window.updateNotificationsBadge(0);

  function formatRelTs(ts) {
    var num = Number(ts || 0);
    if (!Number.isFinite(num) || num <= 0) return '';
    var diff = Math.max(0, Math.floor((Date.now() - num) / 1000));
    if (diff < 60) return i18n.justNow;
    if (diff < 3600) return Math.floor(diff / 60) + ' ' + i18n.minShort;
    if (diff < 86400) return Math.floor(diff / 3600) + ' ' + i18n.hoursShort;
    return Math.floor(diff / 86400) + ' ' + i18n.daysShort;
  }

  function makeNotifAvatarNode(actor, clsName) {
    var a = document.createElement('a');
    a.href = '/u/' + encodeURIComponent(actor.username);
    a.className = clsName;
    var avKey = actor.avatarKey && String(actor.avatarKey).indexOf('avatars/') === 0 ? String(actor.avatarKey) : '';
    if (avKey && avKey.indexOf('..') === -1 && avKey.indexOf('\\\\') === -1) {
      var img = document.createElement('img');
      img.src = '/media/' + encodeURIComponent(avKey);
      img.alt = actor.username;
      a.appendChild(img);
    } else {
      var sp = document.createElement('span');
      sp.textContent = String(actor.displayName || actor.username || '?').charAt(0).toUpperCase();
      a.appendChild(sp);
    }
    return a;
  }

  function makeNotifUserLink(actor) {
    var a = document.createElement('a');
    a.href = '/u/' + encodeURIComponent(actor.username);
    a.className = 'notif-username';
    a.textContent = actor.username;
    if (actor.isVerified && i18n.verifiedBadgeHtml) {
      var vb = document.createElement('span');
      vb.innerHTML = i18n.verifiedBadgeHtml;
      a.appendChild(vb);
    }
    return a;
  }

  async function hydrateLocalStoryLikeNotifications() {
    var listWrap = document.querySelector('.notif-list');
    if (!listWrap || !window.pgStories || typeof window.pgStories.loadAll !== 'function') return;
    var uid = String(i18n.currentUserId || 0);
    if (!uid || uid === '0') return;
    try {
      var map = await window.pgStories.loadAll();
      var ownStories = (map && map.byUserId && map.byUserId[uid]) ? map.byUserId[uid] : [];
      if (!ownStories.length) return;
      var frag = document.createDocumentFragment();
      var addedCount = 0;
      for (var si = ownStories.length - 1; si >= 0; si--) {
        var st = ownStories[si];
        if (!st || !st.id) continue;
        var rawLikers = Array.isArray(st.likers) ? st.likers : [];
        var otherLikers = rawLikers.filter(function(lk) {
          return lk && lk.username && Number(lk.userId || 0) !== Number(uid);
        });
        if (!otherLikers.length) continue;
        var seenU = {};
        var likers = [];
        for (var li = 0; li < otherLikers.length; li++) {
          var keyU = String(otherLikers[li].userId || otherLikers[li].username).toLowerCase();
          if (seenU[keyU]) continue;
          seenU[keyU] = true;
          likers.push(otherLikers[li]);
        }
        if (!likers.length) continue;
        var row = document.createElement('div');
        row.className = 'notif-row notif-story-like-local';
        if (likers.length >= 2) {
          var stack = document.createElement('div');
          stack.className = 'notif-avatar-stack';
          stack.appendChild(makeNotifAvatarNode(likers[1], 'notif-avatar-stack-item is-back'));
          stack.appendChild(makeNotifAvatarNode(likers[0], 'notif-avatar-stack-item is-front'));
          row.appendChild(stack);
        } else {
          row.appendChild(makeNotifAvatarNode(likers[0], 'notif-avatar'));
        }
        var textWrap = document.createElement('div');
        textWrap.className = 'notif-text';
        textWrap.appendChild(makeNotifUserLink(likers[0]));
        if (likers.length === 1) {
          textWrap.appendChild(document.createTextNode(' '));
          var act1 = document.createElement('span');
          act1.className = 'notif-action';
          act1.textContent = i18n.likedYourStorySingle;
          textWrap.appendChild(act1);
        } else if (likers.length === 2) {
          textWrap.appendChild(document.createTextNode(' ' + i18n.andWord + ' '));
          textWrap.appendChild(makeNotifUserLink(likers[1]));
          textWrap.appendChild(document.createTextNode(' '));
          var act2 = document.createElement('span');
          act2.className = 'notif-action';
          act2.textContent = i18n.likedYourStoryPlural;
          textWrap.appendChild(act2);
        } else {
          textWrap.appendChild(document.createTextNode(', '));
          textWrap.appendChild(makeNotifUserLink(likers[1]));
          textWrap.appendChild(document.createTextNode(' ' + i18n.andOthersWord + ' '));
          var act3 = document.createElement('span');
          act3.className = 'notif-action';
          act3.textContent = i18n.likedYourStoryPlural;
          textWrap.appendChild(act3);
        }
        var latestTs = Number(likers[0].likedAt || st.createdAt || 0);
        if (latestTs > 0) {
          var tm = document.createElement('span');
          tm.className = 'notif-time';
          tm.textContent = ' ' + formatRelTs(latestTs);
          textWrap.appendChild(tm);
        }
        row.appendChild(textWrap);

        var rightCol = document.createElement('div');
        rightCol.className = 'notif-right';
        if (st.dataUrl) {
          var thBtn = document.createElement('button');
          thBtn.type = 'button';
          thBtn.className = 'notif-thumb is-story';
          var thImg = document.createElement('img');
          thImg.src = st.dataUrl;
          thImg.alt = i18n.yourStory;
          thBtn.appendChild(thImg);
          rightCol.appendChild(thBtn);
        }
        row.appendChild(rightCol);

        (function(targetIdx, targetStories) {
          row.addEventListener('click', function(e) {
            if (e.target && e.target.closest && e.target.closest('a')) return;
            if (window.openStoryViewer) {
              window.openStoryViewer(targetStories, targetIdx);
            }
          });
        })(si, ownStories);

        frag.appendChild(row);
        addedCount++;
      }
      if (addedCount > 0) {
        var emptyNode = listWrap.querySelector('.notif-empty');
        if (emptyNode) emptyNode.remove();
        listWrap.insertBefore(frag, listWrap.firstChild);
      }
    } catch (e) {}
  }

  hydrateLocalStoryLikeNotifications();

  document.querySelectorAll('.notif-row[data-open-story-key]').forEach(function(row) {
    row.addEventListener('click', function(e) {
      if (e.target && e.target.closest && e.target.closest('a')) return;
      if (window.pgStories && typeof window.pgStories.openForUser === 'function') {
        window.pgStories.openForUser(String(i18n.currentUserId || 0), '');
      }
    });
  });

  document.querySelectorAll('.notif-row[data-href]').forEach(function(row) {
    row.addEventListener('click', function(e) {
      if (e.target && e.target.closest && e.target.closest('a, button')) return;
      var href = row.getAttribute('data-href') || '';
      if (!href || href.charAt(0) !== '/' || href.indexOf('//') === 0) return;
      if (window.openPostModalByUrl && window.openPostModalByUrl(href)) return;
      if (window.spaNavigate) window.spaNavigate(href);
      else window.location.href = href;
    });
  });

  document.querySelectorAll('.notif-follow-btn').forEach(function(btn) {
    btn.addEventListener('click', function() {
      var ref = this;
      var targetId = parseInt(ref.getAttribute('data-actor-id'), 10);
      var uname = ref.getAttribute('data-actor-username') || '';
      if (!targetId || ref.disabled) return;
      var isFollowing = ref.getAttribute('data-following') === '1';

      function runFollow() {
        ref.disabled = true;
        fetch('/api/users/follow', {
          method: 'POST',
          credentials: 'same-origin',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ following_id: targetId })
        }).then(function(r) { return r.json(); }).then(function(d) {
          if (d && d.success) {
            var nowF = Boolean(d.is_following);
            ref.setAttribute('data-following', nowF ? '1' : '0');
            ref.textContent = nowF ? i18n.following : i18n.followBack;
            ref.classList.remove('btn-primary', 'btn-secondary');
            ref.classList.add(nowF ? 'btn-secondary' : 'btn-primary');
          }
        }).catch(function() {}).finally(function() {
          ref.disabled = false;
        });
      }

      if (isFollowing) {
        var msg = i18n.unfollowConfirmTpl.replace('{username}', uname);
        if (window.showAppConfirm) {
          window.showAppConfirm({
            type: 'unfollow',
            title: i18n.unfollowTitle,
            message: msg,
            okText: i18n.unfollowBtn,
            onOk: runFollow
          });
        } else if (window.confirm(msg)) {
          runFollow();
        }
      } else {
        runFollow();
      }
    });
  });
})();
`;

  return layout(`${t.common.appName} — ${t.notifications.title}`, body, script, t, theme);
}
