import { escapeHtml, safeJsonForScript, renderVerifiedBadge, MORE_DOTS_ICON, POST_MUSIC_MINI_ICON, POST_SOUND_ON_ICON, POST_SOUND_OFF_ICON } from './layout';
import { CLOSE_ICON } from './nav';
import { SHARE_ICON } from './share';
import { EYE_ICON } from './storyViewerList';
import { Translations } from '../languages/types';
import { ru } from '../languages/ru';

const STORY_HEART_ICON = `<svg class="story-heart-svg" viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"/></svg>`;

const STORY_REPLY_SEND_ICON = `<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><line x1="12" y1="19" x2="12" y2="5"/><polyline points="5 12 12 5 19 12"/></svg>`;

export function renderStoryViewerHtml(t: Translations = ru): string {
  return `
  <div class="story-viewer-backdrop" id="storyViewerModal" role="dialog" aria-modal="true" aria-hidden="true">
    <div class="story-viewer-card" id="storyViewerCard">
      <div class="story-viewer-media-wrap" id="storyViewerMediaWrap">
        <img id="storyViewerImg" class="story-viewer-img" src="" alt="" draggable="false">
      </div>

      <div class="story-viewer-top">
        <div class="story-progress-bar" id="storyProgressBar"></div>
        <div class="story-viewer-header">
          <div class="story-viewer-author-wrap">
            <a href="/profile" class="story-viewer-author-avatar-link" id="storyViewerAvatarLink">
              <div class="story-viewer-avatar" id="storyViewerAvatar"></div>
            </a>
            <div class="story-viewer-author-col">
              <div class="story-viewer-author-row">
                <a href="/profile" class="story-viewer-author" id="storyViewerAuthorLink">
                  <span class="story-viewer-username" id="storyViewerUsername"></span>
                  <span class="story-viewer-verified" id="storyViewerVerified" style="display:none;">${renderVerifiedBadge(14)}</span>
                </a>
                <span class="story-viewer-time" id="storyViewerTime"></span>
              </div>
              <a href="/explore" class="story-viewer-music-link" id="storyViewerMusicLink" style="display:none;">
                ${POST_MUSIC_MINI_ICON}
                <span class="post-header-music-marquee story-viewer-music-text" id="storyViewerMusicMarquee" data-marquee-max="15"><span class="post-header-music-track" id="storyViewerMusicText"></span></span>
                <span class="story-viewer-music-source">iTunes</span>
              </a>
            </div>
          </div>
          <div class="story-viewer-header-actions">
            <button type="button" class="story-viewer-icon-btn" id="storyViewerMuteBtn" style="display:none;" aria-label="${escapeHtml(t.post.muteMusic)}" title="${escapeHtml(t.post.muteMusic)}">${POST_SOUND_ON_ICON}</button>
            <div class="story-viewer-more-wrap">
              <button type="button" class="story-viewer-icon-btn" id="storyViewerMoreBtn" aria-label="${escapeHtml(t.stories.moreAria)}" title="${escapeHtml(t.stories.moreAria)}">${MORE_DOTS_ICON}</button>
              <div class="story-viewer-menu" id="storyViewerMenu" role="menu" aria-hidden="true">
                <button type="button" class="story-viewer-menu-item is-danger" id="storyViewerDeleteBtn" role="menuitem">${escapeHtml(t.stories.deleteStory)}</button>
              </div>
            </div>
            <button type="button" class="story-viewer-icon-btn" id="storyViewerCloseBtn" aria-label="${escapeHtml(t.common.close)}">${CLOSE_ICON}</button>
          </div>
        </div>
      </div>

      <div class="story-viewer-tap-zones" id="storyViewerTapZones">
        <div class="story-tap-zone story-tap-prev" id="storyTapPrev"></div>
        <div class="story-tap-zone story-tap-next" id="storyTapNext"></div>
      </div>

      <div class="story-viewer-bottom">
        <button type="button" class="story-views-btn" id="storyViewerViewsBtn" style="display:none;" aria-label="${escapeHtml(t.stories.viewersAria)}" title="${escapeHtml(t.stories.viewersTitle)}">${EYE_ICON}<span class="story-views-count" id="storyViewerViewsCount" aria-hidden="true"></span></button>
        <div class="story-reply-pill" id="storyReplyPill">
          <input type="text" class="story-reply-input" id="storyReplyInput" maxlength="400" autocomplete="off" enterkeyhint="send" placeholder="${escapeHtml(t.stories.sendMessagePlaceholder)}" aria-label="${escapeHtml(t.stories.sendMessagePlaceholder)}">
          <button type="button" class="story-reply-send-btn" id="storyReplySendBtn" aria-label="${escapeHtml(t.share.send)}" title="${escapeHtml(t.share.send)}">${STORY_REPLY_SEND_ICON}</button>
        </div>
        <button type="button" class="story-bottom-icon-btn story-like-btn" id="storyViewerLikeBtn" aria-label="${escapeHtml(t.stories.likeAria)}" aria-pressed="false">${STORY_HEART_ICON}</button>
        <button type="button" class="story-bottom-icon-btn story-share-btn" id="storyViewerShareBtn" aria-label="${escapeHtml(t.stories.shareAria)}">${SHARE_ICON}</button>
      </div>
    </div>
  </div>`;
}

export function renderStoryViewerScript(t: Translations = ru): string {
  const cfg = safeJsonForScript({
    deleteStoryConfirm: t.stories.deleteStoryConfirm,
    viewersAria: t.stories.viewersAria,
    deleteBtn: t.common.delete,
    cancelBtn: t.common.cancel,
    storyTitle: t.stories.publishTitle,
    muteMusic: t.post.muteMusic,
    unmuteMusic: t.post.unmuteMusic,
    soundOnIcon: POST_SOUND_ON_ICON,
    soundOffIcon: POST_SOUND_OFF_ICON,
    replySent: t.stories.replySent,
    replyRequestSent: t.stories.replyRequestSent,
    storyUnavailable: t.share.storyUnavailable,
    networkError: t.common.networkError,
    timeSec: t.stories.timeSec,
    timeMin: t.stories.timeMin,
    timeHour: t.stories.timeHour,
    timeSep: (t.code === 'ru' || t.code === 'en') ? '' : ' ',
  });

  return `
(function() {
  var cfg = ${cfg};
  var modal = document.getElementById('storyViewerModal');
  var card = document.getElementById('storyViewerCard');
  var imgEl = document.getElementById('storyViewerImg');
  var progressBar = document.getElementById('storyProgressBar');
  var avatarLink = document.getElementById('storyViewerAvatarLink');
  var authorLink = document.getElementById('storyViewerAuthorLink');
  var avatarEl = document.getElementById('storyViewerAvatar');
  var usernameEl = document.getElementById('storyViewerUsername');
  var verifiedEl = document.getElementById('storyViewerVerified');
  var timeEl = document.getElementById('storyViewerTime');
  var musicLink = document.getElementById('storyViewerMusicLink');
  var musicText = document.getElementById('storyViewerMusicText');
  var musicMarquee = document.getElementById('storyViewerMusicMarquee');
  var muteBtn = document.getElementById('storyViewerMuteBtn');
  var moreBtn = document.getElementById('storyViewerMoreBtn');
  var menuEl = document.getElementById('storyViewerMenu');
  var deleteBtn = document.getElementById('storyViewerDeleteBtn');
  var closeBtn = document.getElementById('storyViewerCloseBtn');
  var tapZones = document.getElementById('storyViewerTapZones');
  var viewsBtn = document.getElementById('storyViewerViewsBtn');
  var viewsCountEl = document.getElementById('storyViewerViewsCount');
  var replyPill = document.getElementById('storyReplyPill');
  var replyInput = document.getElementById('storyReplyInput');
  var replySendBtn = document.getElementById('storyReplySendBtn');
  var likeBtn = document.getElementById('storyViewerLikeBtn');
  var shareBtn = document.getElementById('storyViewerShareBtn');

  var stories = [];
  var activeIdx = 0;
  var optsRef = {};
  var STORY_DURATION = 15000;
  var STORY_TTL_MS = 24 * 60 * 60 * 1000;
  var rafId = 0;
  var startedAt = 0;
  var elapsedMs = 0;
  var paused = false;
  var isOpen = false;
  var storyUserMuted = false;
  var holdTimer = null;
  var holdActive = false;
  var suppressNextTap = false;
  var pointerDownStartedOnTapZones = false;
  var menuClosedAt = 0;
  var replyFocused = false;
  var replyBlurredAt = 0;
  var replySendingKey = '';
  var replyDrafts = Object.create(null);
  var touchStartY = 0;
  var touchStartX = 0;
  var swipingDown = false;
  var swipeDy = 0;
  var swipingSide = false;
  var swipeDx = 0;
  var authorQueue = [];
  var queuePos = -1;
  var QUEUE_REFRESH_MS = 60000;

  var storyCache = { byUserId: {}, byUsername: {}, ownStories: [], followedGroups: [], fetchedAt: 0 };
  var ringCache = { byUserId: {}, byUsername: {} };
  var checkedRingAt = { uid: {}, uname: {} };
  var localSeenIds = {};
  var localLikes = {};
  var removedIds = {};
  var activeFeedPromise = null;
  var activeRingsPromise = null;
  var hydrateTimer = null;

  function isStoryActive(it, now) {
    if (!it || (!it.dataUrl && !it.imageUrl && !it.imageKey)) return false;
    if (removedIds[String(it.id || '')]) return false;
    var created = Number(it.createdAt || 0);
    if (!Number.isFinite(created) || created <= 0) return false;
    var exp = Number(it.expiresAt || (created + STORY_TTL_MS));
    return now < exp && (now - created) < STORY_TTL_MS;
  }

  function isStorySeenItem(it) {
    if (!it) return false;
    var sid = it.id ? String(it.id) : '';
    return Boolean(it.viewedByMe || (sid && localSeenIds[sid]));
  }

  function syncRingSeenForList(uid, uname, list) {
    var allSeen = areAllStoriesSeen(list);
    var latestCreatedAt = 0;
    for (var i = 0; i < list.length; i++) {
      var cr = Number(list[i] && list[i].createdAt || 0);
      if (cr > latestCreatedAt) latestCreatedAt = cr;
    }
    var rObj = {
      userId: Number(uid || 0),
      username: String(uname || '').toLowerCase(),
      allSeen: allSeen,
      count: list.length,
      latestCreatedAt: latestCreatedAt
    };
    if (uid) ringCache.byUserId[String(uid)] = rObj;
    if (rObj.username) ringCache.byUsername[rObj.username] = rObj;
  }

  function isStoryLiked(it) {
    var own = it ? localLikes[String(it.id || '')] : null;
    return own ? own.liked : Boolean(it && it.liked);
  }

  function mergeLocalLikes(list, askedAt) {
    for (var i = 0; i < list.length; i++) {
      var own = localLikes[String(list[i].id || '')];
      if (!own) continue;
      if (askedAt && !own.busy && askedAt >= own.settledAt) {
        own.liked = Boolean(list[i].liked);
        own.confirmed = own.liked;
      } else {
        list[i].liked = own.liked;
      }
    }
  }

  function storeUserStoriesInCache(uid, uname, list, askedAt) {
    var now = Date.now();
    var fresh = Array.isArray(list) ? list.filter(function(it) { return isStoryActive(it, now); }) : [];
    mergeLocalLikes(fresh, askedAt || 0);
    var uidStr = uid ? String(uid) : '';
    var unameLow = uname ? String(uname).trim().toLowerCase() : '';
    if (fresh.length > 0) {
      if (!uidStr && fresh[0].authorId) uidStr = String(fresh[0].authorId);
      if (!unameLow && fresh[0].authorUsername) unameLow = String(fresh[0].authorUsername).trim().toLowerCase();
      if (uidStr) storyCache.byUserId[uidStr] = fresh;
      if (unameLow) storyCache.byUsername[unameLow] = fresh;
      syncRingSeenForList(uidStr, unameLow, fresh);
    } else {
      if (uidStr) {
        delete storyCache.byUserId[uidStr];
        delete ringCache.byUserId[uidStr];
      }
      if (unameLow) {
        delete storyCache.byUsername[unameLow];
        delete ringCache.byUsername[unameLow];
      }
    }
    var tNow = Date.now();
    if (uidStr) checkedRingAt.uid[uidStr] = tNow;
    if (unameLow) checkedRingAt.uname[unameLow] = tNow;
  }

  function markStorySeen(storyId, itemRef) {
    var sid = String(storyId || '').trim();
    if (!sid) return;
    localSeenIds[sid] = true;
    if (itemRef) itemRef.viewedByMe = true;
    Object.keys(storyCache.byUserId).forEach(function(uidKey) {
      var list = storyCache.byUserId[uidKey];
      if (!Array.isArray(list)) return;
      var touched = false;
      for (var i = 0; i < list.length; i++) {
        if (list[i] && String(list[i].id) === sid) {
          list[i].viewedByMe = true;
          touched = true;
        }
      }
      if (touched && list.length > 0) {
        syncRingSeenForList(uidKey, list[0].authorUsername || '', list);
      }
    });
    applyRingsToRoot(document, true);
    try { window.dispatchEvent(new CustomEvent('pg:story-seen-updated', { detail: { storyId: sid } })); } catch (evErr) {}
    var curUid = Number(window.__pgStoriesCurrentUserId || window.__pgE2eeUserId || 0);
    if (curUid > 0 && /^[0-9]+$/.test(sid)) {
      fetch('/api/stories/view', {
        method: 'POST',
        credentials: 'same-origin',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ story_id: Number(sid) })
      }).catch(function() {});
    }
  }

  function areAllStoriesSeen(list) {
    if (!Array.isArray(list) || !list.length) return false;
    for (var i = 0; i < list.length; i++) {
      if (!isStorySeenItem(list[i])) return false;
    }
    return true;
  }

  function findFirstUnseenIndex(list) {
    if (!Array.isArray(list) || !list.length) return 0;
    for (var i = 0; i < list.length; i++) {
      if (!isStorySeenItem(list[i])) return i;
    }
    return 0;
  }

  function isOwnStoryItem(item) {
    if (!item) return false;
    var curUid = Number(window.__pgStoriesCurrentUserId || window.__pgE2eeUserId || 0);
    return curUid > 0 ? (Number(item.authorId || 0) === curUid) : Boolean(item.id && String(item.id).indexOf('local_') === 0);
  }

  function seedServerFeed(ownList, groups, askedAt) {
    var isKept = function(it) { return Boolean(it && !removedIds[String(it.id || '')]); };
    var own = Array.isArray(ownList) ? ownList.filter(isKept) : [];
    var grps = (Array.isArray(groups) ? groups : []).filter(function(g) {
      if (!g || !Array.isArray(g.stories)) return false;
      g.stories = g.stories.filter(isKept);
      return g.stories.length > 0;
    });
    storyCache.ownStories = own;
    storyCache.followedGroups = grps;
    var prevByUserId = storyCache.byUserId;
    var prevByUsername = storyCache.byUsername;
    storyCache.byUserId = {};
    storyCache.byUsername = {};
    storyCache.fetchedAt = Date.now();
    var curUid = Number(window.__pgStoriesCurrentUserId || window.__pgE2eeUserId || 0);
    if (own.length > 0) {
      storeUserStoriesInCache(own[0].authorId || curUid, own[0].authorUsername || '', own, askedAt);
    } else if (curUid > 0) {
      var ownRing = ringCache.byUserId[String(curUid)];
      if (ownRing) delete ringCache.byUsername[String(ownRing.username || '').toLowerCase()];
      delete ringCache.byUserId[String(curUid)];
    }
    for (var i = 0; i < grps.length; i++) {
      var g = grps[i];
      if (!g || !Array.isArray(g.stories) || !g.stories.length) continue;
      var u = g.user || {};
      storeUserStoriesInCache(u.id || g.stories[0].authorId, u.username || g.stories[0].authorUsername, g.stories, askedAt);
    }
    var hasLeft = false;
    Object.keys(prevByUserId).forEach(function(k) {
      if (!storyCache.byUserId[k]) { delete checkedRingAt.uid[k]; hasLeft = true; }
    });
    Object.keys(prevByUsername).forEach(function(k) {
      if (!storyCache.byUsername[k]) { delete checkedRingAt.uname[k]; hasLeft = true; }
    });
    if (curUid > 0 && !own.length) checkedRingAt.uid[String(curUid)] = Date.now();
    applyRingsToRoot(document, true);
    if (hasLeft) scheduleHydrateRings();
    return storyCache;
  }

  async function loadAllActiveStoriesMap(forceRefresh) {
    if (activeFeedPromise && !forceRefresh) return activeFeedPromise;
    if (!forceRefresh && storyCache.fetchedAt && (Date.now() - storyCache.fetchedAt) < 15000) {
      return storyCache;
    }
    var curUid = Number(window.__pgStoriesCurrentUserId || window.__pgE2eeUserId || 0);
    if (curUid <= 0 && !forceRefresh) {
      return storyCache;
    }
    activeFeedPromise = (async function() {
      var askedAt = Date.now();
      try {
        var res = await fetch('/api/stories/feed', {
          method: 'GET',
          credentials: 'same-origin'
        });
        if (res.ok) {
          var d = await res.json().catch(function() { return null; });
          if (d && d.success) {
            if (d.currentUserId) window.__pgStoriesCurrentUserId = Number(d.currentUserId);
            seedServerFeed(d.ownStories || [], d.followedGroups || [], askedAt);
          }
        }
      } catch (e) {}
      activeFeedPromise = null;
      return storyCache;
    })();
    return activeFeedPromise;
  }

  async function saveStoriesForUser(userId, list) {
    var uidNum = Number(userId || 0);
    var curUid = Number(window.__pgStoriesCurrentUserId || window.__pgE2eeUserId || 0);
    var prevList = storyCache.byUserId[String(uidNum)] || [];
    var uname = (Array.isArray(list) && list.length && list[0].authorUsername)
      ? list[0].authorUsername
      : (prevList.length && prevList[0].authorUsername ? prevList[0].authorUsername : '');
    storeUserStoriesInCache(uidNum, uname, Array.isArray(list) ? list : []);
    if (uidNum > 0 && uidNum === curUid) {
      storyCache.ownStories = storyCache.byUserId[String(uidNum)] || [];
    } else if (uidNum > 0 && Array.isArray(storyCache.followedGroups)) {
      var nextGroups = [];
      for (var i = 0; i < storyCache.followedGroups.length; i++) {
        var g = storyCache.followedGroups[i];
        if (!g || !g.user) continue;
        if (Number(g.user.id) === uidNum) {
          var rem = storyCache.byUserId[String(uidNum)] || [];
          if (rem.length > 0) {
            g.stories = rem;
            g.allSeen = areAllStoriesSeen(rem);
            nextGroups.push(g);
          }
        } else {
          nextGroups.push(g);
        }
      }
      storyCache.followedGroups = nextGroups;
    }
    applyRingsToRoot(document, true);
    return storyCache;
  }

  async function fetchMissingRings(missingUids, missingUnames) {
    if (activeRingsPromise) {
      activeRingsPromise.then(scheduleHydrateRings);
      return activeRingsPromise;
    }
    var uids = missingUids.slice(0, 50);
    var unames = missingUnames.slice(0, 50);
    if (!uids.length && !unames.length) return;
    var tNow = Date.now();
    for (var i = 0; i < uids.length; i++) checkedRingAt.uid[uids[i]] = tNow;
    for (var j = 0; j < unames.length; j++) checkedRingAt.uname[unames[j]] = tNow;
    var qs = [];
    if (uids.length) qs.push('user_ids=' + encodeURIComponent(uids.join(',')));
    if (unames.length) qs.push('usernames=' + encodeURIComponent(unames.join(',')));
    activeRingsPromise = (async function() {
      var answered = false;
      try {
        var res = await fetch('/api/stories/rings?' + qs.join('&'), {
          method: 'GET',
          credentials: 'same-origin'
        });
        if (res.ok) {
          var d = await res.json().catch(function() { return null; });
          if (d && d.success && Array.isArray(d.rings)) {
            answered = true;
            uids.forEach(function(k) {
              var old = ringCache.byUserId[k];
              if (old) delete ringCache.byUsername[String(old.username || '').toLowerCase()];
              delete ringCache.byUserId[k];
            });
            unames.forEach(function(k) {
              var old = ringCache.byUsername[k];
              if (old) delete ringCache.byUserId[String(old.userId || '')];
              delete ringCache.byUsername[k];
            });
            for (var r = 0; r < d.rings.length; r++) {
              var info = d.rings[r];
              if (!info || !info.userId) continue;
              var uKey = String(info.userId);
              var nKey = String(info.username || '').trim().toLowerCase();
              ringCache.byUserId[uKey] = info;
              if (nKey) ringCache.byUsername[nKey] = info;
            }
            applyRingsToRoot(document, true);
          }
        }
      } catch (e) {}
      if (!answered) {
        var retryAt = Date.now() - 25000;
        uids.forEach(function(k) { checkedRingAt.uid[k] = retryAt; });
        unames.forEach(function(k) { checkedRingAt.uname[k] = retryAt; });
      }
      activeRingsPromise = null;
    })();
    return activeRingsPromise;
  }

  function extractUsernameFromHref(href) {
    if (!href) return '';
    try {
      var u = new URL(href, window.location.origin);
      if (u.origin !== window.location.origin) return '';
      if (u.pathname.indexOf('/u/') !== 0) return '';
      var seg = u.pathname.slice(3).split('/')[0] || '';
      return decodeURIComponent(seg).trim().toLowerCase();
    } catch (e) {
      return '';
    }
  }

  function applyRingsToRoot(rootEl, skipFetch) {
    var scope = rootEl || document;
    var candidates = [];
    var seen = typeof Set !== 'undefined' ? new Set() : null;
    function addCand(el) {
      if (!el || el.id === 'ownStoryAvatarBtn') return;
      if (el.closest && el.closest('#storyViewerModal, .editprofile-avatar-wrap')) return;
      if (seen) {
        if (seen.has(el)) return;
        seen.add(el);
      }
      candidates.push(el);
    }
    scope.querySelectorAll('[data-story-user-id], [data-story-username]').forEach(addCand);
    scope.querySelectorAll('.feed-card-avatar, .feed-rec-avatar, .pics-author-avatar, .search-user-avatar, .post-view-header-avatar, .comment-avatar, .notif-avatar, .sublist-user-avatar').forEach(addCand);

    var missingUidSet = {};
    var missingUnameSet = {};
    var nowMs = Date.now();
    for (var i = 0; i < candidates.length; i++) {
      var el = candidates[i];
      var uid = String(el.getAttribute('data-story-user-id') || '').trim();
      var uname = String(el.getAttribute('data-story-username') || '').trim().toLowerCase();
      if (!uname) {
        var linkEl = (el.tagName === 'A' ? el : (el.closest ? el.closest('a[href]') : null));
        if (linkEl) uname = extractUsernameFromHref(linkEl.getAttribute('href') || linkEl.href);
      }
      var list = (uid && storyCache.byUserId[uid]) || (uname && storyCache.byUsername[uname]) || null;
      var ring = !list ? ((uid && ringCache.byUserId[uid]) || (uname && ringCache.byUsername[uname]) || null) : null;
      if (list && list.length > 0) {
        var resolvedUid = String(list[0].authorId || uid || '');
        el.classList.add('pg-story-avatar-ring');
        el.classList.toggle('is-seen', areAllStoriesSeen(list));
        el.setAttribute('data-pg-story-active', '1');
        if (resolvedUid) el.setAttribute('data-pg-story-uid', resolvedUid);
        if (uname || list[0].authorUsername) {
          el.setAttribute('data-pg-story-uname', String(list[0].authorUsername || uname).toLowerCase());
        }
      } else if (ring && Number(ring.count || 0) > 0) {
        var ringUid = String(ring.userId || uid || '');
        el.classList.add('pg-story-avatar-ring');
        el.classList.toggle('is-seen', Boolean(ring.allSeen));
        el.setAttribute('data-pg-story-active', '1');
        if (ringUid) el.setAttribute('data-pg-story-uid', ringUid);
        if (uname || ring.username) {
          el.setAttribute('data-pg-story-uname', String(ring.username || uname).toLowerCase());
        }
      } else {
        el.classList.remove('pg-story-avatar-ring');
        el.classList.remove('is-seen');
        el.removeAttribute('data-pg-story-active');
        el.removeAttribute('data-pg-story-uid');
        el.removeAttribute('data-pg-story-uname');
      }
      if (!list || !list.length) {
        if (!skipFetch) {
          if (uid && /^[0-9]+$/.test(uid) && (!checkedRingAt.uid[uid] || (nowMs - checkedRingAt.uid[uid]) > 30000)) {
            missingUidSet[uid] = true;
          } else if (uname && /^[a-z0-9._]{1,30}$/.test(uname) && (!checkedRingAt.uname[uname] || (nowMs - checkedRingAt.uname[uname]) > 30000)) {
            missingUnameSet[uname] = true;
          }
        }
      }
    }
    if (!skipFetch) {
      var mUids = Object.keys(missingUidSet);
      var mUnames = Object.keys(missingUnameSet);
      if (mUids.length > 0 || mUnames.length > 0) {
        fetchMissingRings(mUids, mUnames);
      }
    }
  }

  async function hydrateAllRings(rootEl) {
    await loadAllActiveStoriesMap(false);
    applyRingsToRoot(rootEl || document, false);
  }

  function scheduleHydrateRings() {
    if (hydrateTimer) clearTimeout(hydrateTimer);
    hydrateTimer = setTimeout(function() {
      hydrateTimer = null;
      applyRingsToRoot(document, false);
    }, 80);
  }

  function syncBodyLock() {
    if (document.querySelector('.modal-backdrop.visible, .comments-sheet-backdrop.visible, .story-viewer-backdrop.visible')) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
    }
  }

  function closeMoreMenu() {
    if (!menuEl) return;
    if (menuEl.classList.contains('visible')) {
      menuClosedAt = Date.now();
    }
    menuEl.classList.remove('visible');
    menuEl.setAttribute('aria-hidden', 'true');
    if (window.pgMenuLock) window.pgMenuLock.close(menuEl);
  }

  function stopTicker() {
    if (rafId) {
      cancelAnimationFrame(rafId);
      rafId = 0;
    }
  }

  function renderProgressSegments() {
    if (!progressBar) return;
    progressBar.innerHTML = '';
    for (var i = 0; i < stories.length; i++) {
      var seg = document.createElement('div');
      seg.className = 'story-progress-seg';
      var fill = document.createElement('div');
      fill.className = 'story-progress-fill';
      fill.style.width = i < activeIdx ? '100%' : '0%';
      seg.appendChild(fill);
      progressBar.appendChild(seg);
    }
  }

  function setActiveFill(pct) {
    if (!progressBar) return;
    var segs = progressBar.querySelectorAll('.story-progress-fill');
    for (var i = 0; i < segs.length; i++) {
      if (i < activeIdx) segs[i].style.width = '100%';
      else if (i > activeIdx) segs[i].style.width = '0%';
      else segs[i].style.width = Math.max(0, Math.min(100, pct)).toFixed(2) + '%';
    }
  }

  var lastRenderedAge = '';

  function formatStoryAge(createdAt) {
    var ts = Number(createdAt || 0);
    if (!Number.isFinite(ts) || ts <= 0) {
      if (typeof createdAt === 'string' && createdAt) {
        var parsed = Date.parse(createdAt);
        if (Number.isFinite(parsed) && parsed > 0) ts = parsed;
      }
    }
    if (!Number.isFinite(ts) || ts <= 0) return '';
    var diffSec = Math.max(0, Math.floor((Date.now() - ts) / 1000));
    if (diffSec < 60) {
      return Math.max(1, diffSec) + cfg.timeSep + cfg.timeSec;
    }
    var diffMin = Math.floor(diffSec / 60);
    if (diffMin < 60) {
      return diffMin + cfg.timeSep + cfg.timeMin;
    }
    var diffHr = Math.min(23, Math.floor(diffMin / 60));
    return diffHr + cfg.timeSep + cfg.timeHour;
  }

  function syncStoryTimeLabel(item) {
    if (!timeEl) return;
    var nextLabel = item ? formatStoryAge(item.createdAt) : '';
    if (nextLabel !== lastRenderedAge) {
      lastRenderedAge = nextLabel;
      timeEl.textContent = nextLabel;
      timeEl.style.display = nextLabel ? 'inline' : 'none';
    }
  }

  function tick() {
    if (!isOpen || paused) return;
    var cur = elapsedMs + (performance.now() - startedAt);
    var pct = (cur / STORY_DURATION) * 100;
    setActiveFill(pct);
    if (stories[activeIdx]) syncStoryTimeLabel(stories[activeIdx]);
    if (cur >= STORY_DURATION) {
      stopTicker();
      goNext();
      return;
    }
    rafId = requestAnimationFrame(tick);
  }

  function syncStoryMuteIcon() {
    if (!muteBtn) return;
    muteBtn.innerHTML = storyUserMuted ? cfg.soundOffIcon : cfg.soundOnIcon;
    var lbl = storyUserMuted ? cfg.unmuteMusic : cfg.muteMusic;
    muteBtn.setAttribute('aria-label', lbl);
    muteBtn.setAttribute('title', lbl);
  }

  function stopStoryMusic(immediate) {
    if (window.pgPostMusic && window.pgPostMusic.stop) {
      try {
        window.pgPostMusic.stop(immediate ? { immediate: true } : undefined);
      } catch (e) {}
    }
    if (immediate && window.__pgStopExploreMusicAudio) {
      try { window.__pgStopExploreMusicAudio(); } catch (e) {}
    }
  }

  function pausePlayback() {
    if (paused || !isOpen) return;
    paused = true;
    elapsedMs += Math.max(0, performance.now() - startedAt);
    stopTicker();
    var item = stories[activeIdx];
    if (item && item.music && item.music.id && window.pgPostMusic && window.pgPostMusic.hold) {
      try { window.pgPostMusic.hold(); } catch (e) {}
    }
  }

  function resumePlayback() {
    if (!paused || !isOpen || (replySendingKey && replySendingKey === replyAuthorKey(stories[activeIdx]))) return;
    paused = false;
    startedAt = performance.now();
    rafId = requestAnimationFrame(tick);
    var item = stories[activeIdx];
    if (item && item.music && item.music.id && window.pgPostMusic && window.pgPostMusic.release) {
      try { window.pgPostMusic.release(); } catch (e) {}
    }
  }

  function replyAuthorKey(item) {
    return String(item && item.authorUsername || '').trim().toLowerCase();
  }

  function stashReplyDraft() {
    if (!replyInput) return;
    var key = replyAuthorKey(stories[activeIdx] || stories[0]);
    if (replyInput.value.trim()) replyDrafts[key] = replyInput.value;
    else delete replyDrafts[key];
    replyInput.value = '';
  }

  function restoreReplyDraft() {
    if (replyInput) replyInput.value = replyDrafts[replyAuthorKey(stories[0])] || '';
  }

  var pausedByHiddenTab = false;
  document.addEventListener('visibilitychange', function() {
    if (document.hidden) {
      if (isOpen && !paused) {
        pausedByHiddenTab = true;
        pausePlayback();
      }
      return;
    }
    if (!pausedByHiddenTab) return;
    pausedByHiddenTab = false;
    resumePlayback();
  });

  function syncLikeBtn(liked) {
    if (!likeBtn) return;
    likeBtn.classList.toggle('is-liked', Boolean(liked));
    likeBtn.setAttribute('aria-pressed', liked ? 'true' : 'false');
  }

  async function loadChatStoryLike(item) {
    item.fromChat = false;
    var serverItem = await findServerStory(item);
    if (!serverItem) return;
    item.liked = Boolean(serverItem.liked);
    if (stories[activeIdx] === item) syncLikeBtn(isStoryLiked(item));
  }

  function warmStoryMusic(list, idx) {
    if (!Array.isArray(list) || !window.pgItunes || typeof window.pgItunes.resolve !== 'function') return;
    var indices = [idx - 1, idx + 1, idx + 2];
    for (var i = 0; i < indices.length; i++) {
      var k = indices[i];
      if (k < 0 || k >= list.length) continue;
      var stItem = list[k];
      var mObj = stItem && stItem.music ? stItem.music : null;
      if (mObj && mObj.id && /^[0-9]{1,18}$/.test(String(mObj.id))) {
        window.pgItunes.resolve(String(mObj.id));
      }
    }
  }

  function cachedOwnerStories(entry) {
    var list = entry ? (storyCache.byUserId[String(entry.uid)] || []) : [];
    var now = Date.now();
    return list.filter(function(it) { return isStoryActive(it, now); });
  }

  function findQueueStep(dir) {
    if (queuePos < 0) return null;
    for (var i = queuePos + dir; i >= 0 && i < authorQueue.length; i += dir) {
      var list = cachedOwnerStories(authorQueue[i]);
      if (list.length) return { pos: i, list: list };
    }
    return null;
  }

  function moveAuthor(dir) {
    var step = findQueueStep(dir);
    if (!step) return false;
    stashReplyDraft();
    queuePos = step.pos;
    stories = step.list;
    optsRef = ownerViewerOpts(Number(stories[0].authorId || 0));
    restoreReplyDraft();
    if (card) {
      card.style.transform = '';
      card.style.opacity = '';
      card.classList.remove('is-author-next', 'is-author-prev');
      void card.offsetWidth;
      card.classList.add(dir > 0 ? 'is-author-next' : 'is-author-prev');
    }
    showStoryAt(findFirstUnseenIndex(stories));
    return true;
  }

  function goNext() {
    if (activeIdx + 1 < stories.length) showStoryAt(activeIdx + 1, false);
    else if (!moveAuthor(1)) closeViewer(false);
  }

  function goPrev() {
    if (activeIdx > 0) showStoryAt(activeIdx - 1, false);
    else if (!moveAuthor(-1)) showStoryAt(0, true);
  }

  function preloadStoryImage(item) {
    var src = item && (item.dataUrl || item.imageUrl || (item.imageKey ? ('/media/' + encodeURIComponent(item.imageKey)) : ''));
    if (src) { new Image().src = src; }
  }

  function warmUpcoming() {
    if (activeIdx + 1 < stories.length) {
      preloadStoryImage(stories[activeIdx + 1]);
      return;
    }
    var step = findQueueStep(1);
    if (!step) return;
    var entry = authorQueue[step.pos];
    var preloadFirst = function() {
      var list = cachedOwnerStories(entry);
      if (list.length) preloadStoryImage(list[findFirstUnseenIndex(list)]);
    };
    if (Date.now() - Number(checkedRingAt.uid[String(entry.uid)] || 0) > QUEUE_REFRESH_MS) {
      fetchOwnerStories(String(entry.uid), String(entry.uname || '').toLowerCase()).then(preloadFirst);
    } else {
      preloadFirst();
    }
  }

  function showStoryAt(idx, isRestart) {
    if (!stories.length) {
      closeViewer(false);
      return;
    }
    activeIdx = Math.max(0, Math.min(stories.length - 1, idx));
    var item = stories[activeIdx];
    closeMoreMenu();
    if (imgEl) {
      imgEl.src = item.dataUrl || item.imageUrl || (item.imageKey ? ('/media/' + encodeURIComponent(item.imageKey)) : '');
    }
    var uname = String(item.authorUsername || '');
    var authorHref = uname ? ('/u/' + encodeURIComponent(uname)) : '/profile';
    if (usernameEl) usernameEl.textContent = uname;
    if (authorLink) authorLink.setAttribute('href', authorHref);
    if (avatarLink) avatarLink.setAttribute('href', authorHref);
    if (verifiedEl) verifiedEl.style.display = item.authorVerified ? 'inline-flex' : 'none';
    lastRenderedAge = '';
    syncStoryTimeLabel(item);
    if (avatarEl) {
      avatarEl.innerHTML = '';
      if (item.authorAvatar) {
        var avImg = document.createElement('img');
        avImg.src = '/media/' + encodeURIComponent(item.authorAvatar);
        avImg.alt = uname;
        avatarEl.appendChild(avImg);
      } else {
        var sp = document.createElement('span');
        sp.textContent = (item.authorDisplayName || uname || '?').charAt(0).toUpperCase();
        avatarEl.appendChild(sp);
      }
    }
    var m = item.music && item.music.id ? item.music : null;
    if (m && /^[0-9]{1,18}$/.test(String(m.id))) {
      if (musicLink) {
        musicLink.setAttribute('href', '/exploremusic?trackId=' + encodeURIComponent(String(m.id)));
        musicLink.style.display = 'inline-flex';
      }
      if (musicText) {
        musicText.textContent = m.artist ? (m.artist + ' • ' + m.title) : String(m.title || '');
        if (musicMarquee) {
          musicMarquee.classList.remove('is-marquee');
          if (window.pgSyncMusicMarquee) window.pgSyncMusicMarquee(musicMarquee);
        }
      }
      if (muteBtn) {
        muteBtn.style.display = 'flex';
        syncStoryMuteIcon();
      }
      if (window.pgPostMusic && window.pgPostMusic.play) {
        window.pgPostMusic.play(
          {
            id: String(m.id),
            title: String(m.title || ''),
            artist: String(m.artist || ''),
            cover_hash: String(m.cover_hash || ''),
            start: m.start,
            end: m.end
          },
          {
            postId: 'story-' + String(item.id || activeIdx),
            startMuted: storyUserMuted,
            forceRestart: true,
            immediate: Boolean(isRestart),
            fadeOutSec: isRestart ? 0 : 0.3,
            fadeInSec: isRestart ? 0.16 : 0.65
          }
        );
      }
      warmStoryMusic(stories, activeIdx);
    } else {
      if (musicLink) musicLink.style.display = 'none';
      if (muteBtn) muteBtn.style.display = 'none';
      stopStoryMusic(true);
      warmStoryMusic(stories, activeIdx);
    }
    var isOwn = isOwnStoryItem(item);
    var canDelete = isOwn || Boolean(item.canDelete);
    if (deleteBtn) deleteBtn.style.display = canDelete ? 'flex' : 'none';
    if (moreBtn) moreBtn.style.display = canDelete ? '' : 'none';
    if (likeBtn) likeBtn.style.display = isOwn ? 'none' : 'flex';
    if (item.id) markStorySeen(item.id, item);
    if (!Array.isArray(item.viewers)) item.viewers = [];
    if (!Array.isArray(item.likers)) item.likers = [];
    if (typeof item.viewersCount !== 'number') item.viewersCount = item.viewers.length;
    if (viewsBtn) viewsBtn.style.display = isOwn ? 'inline-flex' : 'none';
    if (isOwn) {
      showViewsCount(item.viewersCount, false);
      if (Date.now() - (item.viewersAskedAt || 0) > 15000) refreshViewers(item);
    }
    if (replyPill) replyPill.style.display = isOwn ? 'none' : 'flex';
    syncLikeBtn(isStoryLiked(item));
    if (item.fromChat && !isOwn) loadChatStoryLike(item);
    renderProgressSegments();
    warmUpcoming();
    stopTicker();
    elapsedMs = 0;
    paused = false;
    startedAt = performance.now();
    rafId = requestAnimationFrame(tick);
  }

  function makeDigit() {
    var col = document.createElement('span');
    col.className = 'pg-roll-digit';
    var strip = document.createElement('span');
    strip.className = 'pg-roll-strip';
    for (var d = 0; d < 10; d++) {
      var cell = document.createElement('span');
      cell.textContent = String(d);
      strip.appendChild(cell);
    }
    col.appendChild(strip);
    return col;
  }

  function showViewsCount(count, animate) {
    if (!viewsCountEl) return;
    var n = Math.max(0, Number(count) || 0);
    if (viewsBtn) viewsBtn.setAttribute('aria-label', cfg.viewersAria + (n > 0 ? ': ' + n : ''));
    if (!animate) viewsCountEl.classList.add('is-instant');
    if (n > 0) {
      var text = window.formatPhotogramCompactCount ? window.formatPhotogramCompactCount(n) : String(n);
      var cols = viewsCountEl.children;
      while (cols.length > text.length) viewsCountEl.removeChild(cols[0]);
      while (cols.length < text.length) viewsCountEl.insertBefore(document.createElement('span'), cols[0] || null);
      for (var i = 0; i < text.length; i++) {
        var ch = text.charAt(i);
        var isDigit = ch >= '0' && ch <= '9';
        if (!isDigit) {
          if (cols[i].className || cols[i].textContent !== ch) {
            var plain = document.createElement('span');
            plain.textContent = ch;
            viewsCountEl.replaceChild(plain, cols[i]);
          }
          continue;
        }
        if (cols[i].className !== 'pg-roll-digit') {
          viewsCountEl.replaceChild(makeDigit(), cols[i]);
          if (animate) void viewsCountEl.offsetWidth;
        }
        cols[i].firstElementChild.style.transform = 'translateY(-' + (Number(ch) * 10) + '%)';
      }
    }
    viewsCountEl.classList.toggle('is-shown', n > 0);
    if (!animate) {
      void viewsCountEl.offsetWidth;
      viewsCountEl.classList.remove('is-instant');
    }
  }

  function syncViewsCount(item) {
    if (isOpen && item && stories[activeIdx] === item && isOwnStoryItem(item)) showViewsCount(item.viewersCount, true);
  }

  function refreshViewers(item) {
    var sid = String(item.id || '');
    if (!/^[0-9]+$/.test(sid)) return;
    item.viewersAskedAt = Date.now();
    fetch('/api/stories/viewers?story_id=' + encodeURIComponent(sid), {
      method: 'GET',
      credentials: 'same-origin'
    }).then(function(res) {
      return res.ok ? res.json().catch(function() { return null; }) : null;
    }).then(function(d) {
      if (!d || !d.success || !Array.isArray(d.viewers)) return;
      item.viewers = d.viewers;
      item.viewersCount = d.viewers.length < 300 ? d.viewers.length : Math.max(300, Number(item.viewersCount) || 0);
      syncViewsCount(item);
      if (stories[activeIdx] === item && typeof window.updateStoryViewerList === 'function') {
        window.updateStoryViewerList(d.viewers);
      }
    }).catch(function() {});
  }

  window.pgOnStoryViewed = function(ev) {
    var sid = String(ev.story_id || '');
    var vid = Number(ev.viewer_id || 0);
    if (!sid || !vid) return;
    var found = [];
    var lists = [stories, storyCache.ownStories].concat(Object.keys(storyCache.byUserId).map(function(k) { return storyCache.byUserId[k]; }));
    lists.forEach(function(list) {
      (list || []).forEach(function(it) {
        if (it && String(it.id) === sid && found.indexOf(it) === -1) found.push(it);
      });
    });
    found.forEach(function(it) {
      if (!Array.isArray(it.viewers)) it.viewers = [];
      if (!it.liveViewers) it.liveViewers = {};
      if (it.liveViewers[vid] || it.viewers.some(function(v) { return Number(v.userId) === vid; })) return;
      it.liveViewers[vid] = true;
      it.viewersCount = (Number(it.viewersCount) || 0) + 1;
      syncViewsCount(it);
      var sheet = document.getElementById('storyViewerListSheet');
      if (isOpen && stories[activeIdx] === it && sheet && sheet.classList.contains('visible') && Date.now() - (it.viewersAskedAt || 0) > 2500) refreshViewers(it);
    });
  };

  function closeViewer(fromPop) {
    if (!isOpen) return;
    isOpen = false;
    stopTicker();
    stopStoryMusic();
    closeMoreMenu();
    if (holdTimer) {
      clearTimeout(holdTimer);
      holdTimer = null;
    }
    holdActive = false;
    suppressNextTap = false;
    pointerDownStartedOnTapZones = false;
    replyFocused = false;
    swipingSide = false;
    authorQueue = [];
    queuePos = -1;
    if (card) {
      if (!fromPop) window.pgFlingAway(card);
      card.style.transform = '';
      card.style.opacity = '';
      card.classList.remove('is-author-next', 'is-author-prev');
    }
    if (modal) {
      if (fromPop) {
        modal.classList.add('pg-no-transition');
        modal.classList.remove('visible');
        void modal.offsetWidth;
        modal.classList.remove('pg-no-transition');
      } else {
        modal.classList.remove('visible');
      }
      modal.setAttribute('aria-hidden', 'true');
    }
    if (replyInput) {
      try { replyInput.blur(); } catch (be) {}
      stashReplyDraft();
    }
    syncBodyLock();
    if (!fromPop && window.__pgPopOverlay) {
      window.__pgPopOverlay('story-viewer');
    }
  }

  window.openStoryViewer = function(list, startIndex, opts) {
    if (!modal || !Array.isArray(list) || list.length === 0) return false;
    stopStoryMusic(true);
    if (isOpen) stashReplyDraft();
    stories = list.slice();
    restoreReplyDraft();
    optsRef = opts || {};
    authorQueue = Array.isArray(optsRef.queue) ? optsRef.queue.slice() : [];
    queuePos = -1;
    for (var qi = 0; qi < authorQueue.length; qi++) {
      if (String(authorQueue[qi].uid) === String(stories[0].authorId || '')) { queuePos = qi; break; }
    }
    isOpen = true;
    storyUserMuted = Boolean(window.pgPostMusic && window.pgPostMusic.isSoundOff());
    suppressNextTap = false;
    pointerDownStartedOnTapZones = false;
    modal.classList.add('visible');
    modal.setAttribute('aria-hidden', 'false');
    syncBodyLock();
    showStoryAt(typeof startIndex === 'number' ? startIndex : 0);
    if (window.__pgPushOverlay) {
      window.__pgPushOverlay('story-viewer', function(fromPop) {
        closeViewer(fromPop);
      });
    }
    return true;
  };

  window.closeStoryViewer = function() {
    closeViewer(false);
  };

  async function fetchOwnerStories(uidStr, unameStr) {
    var qs = [];
    if (uidStr && /^[0-9]+$/.test(uidStr)) qs.push('user_id=' + encodeURIComponent(uidStr));
    if (unameStr) qs.push('username=' + encodeURIComponent(unameStr));
    if (!qs.length) return null;
    var askedAt = Date.now();
    try {
      var res = await fetch('/api/stories/user?' + qs.join('&'), {
        method: 'GET',
        credentials: 'same-origin'
      });
      if (!res.ok) return null;
      var d = await res.json().catch(function() { return null; });
      if (!d || !d.success || !Array.isArray(d.stories)) return null;
      storeUserStoriesInCache(Number(d.userId || uidStr || 0), unameStr, d.stories, askedAt);
      return d.stories.filter(function(it) { return !removedIds[String(it.id || '')]; });
    } catch (fe) {
      return null;
    }
  }

  function ownerViewerOpts(ownerId) {
    return {
      onDelete: function(_deletedId, remaining) {
        saveStoriesForUser(ownerId, remaining).then(function() {
          applyRingsToRoot(document, true);
          if (typeof window.__pgOnOwnStoriesChanged === 'function') {
            try { window.__pgOnOwnStoriesChanged(ownerId, remaining); } catch (ce) {}
          }
        });
      }
    };
  }

  async function openStoriesForOwner(uid, uname, targetStoryId, queue) {
    if (window.pgPostMusic && window.pgPostMusic.prepareGesture) {
      try { window.pgPostMusic.prepareGesture(); } catch (ge) {}
    }
    var uidStr = uid ? String(uid) : '';
    var unameStr = uname ? String(uname).trim().toLowerCase() : '';
    var list = (uidStr && storyCache.byUserId[uidStr]) || (unameStr && storyCache.byUsername[unameStr]) || null;
    var stale = !storyCache.fetchedAt || (Date.now() - storyCache.fetchedAt) > 5000;
    var missingTarget = Boolean(targetStoryId && (!list || !list.some(function(it) { return String(it.id) === String(targetStoryId); })));
    if (!list || !list.length || stale || missingTarget) {
      list = (await fetchOwnerStories(uidStr, unameStr)) || list;
      if (!list || !list.length) {
        await loadAllActiveStoriesMap(false);
        list = (uidStr && storyCache.byUserId[uidStr]) || (unameStr && storyCache.byUsername[unameStr]) || null;
      }
    }
    if (!list || !list.length) return false;
    var ownerId = Number(list[0].authorId || uidStr || 0);
    var startAt = findFirstUnseenIndex(list);
    if (targetStoryId) {
      for (var ti = 0; ti < list.length; ti++) {
        if (String(list[ti].id) === String(targetStoryId)) {
          startAt = ti;
          break;
        }
      }
    }
    var viewerOpts = ownerViewerOpts(ownerId);
    viewerOpts.queue = queue;
    var viewersSheet = document.getElementById('storyViewerListSheet');
    if (viewersSheet && viewersSheet.classList.contains('visible')) window.closeStoryViewerList();
    return window.openStoryViewer(list, startAt, viewerOpts);
  }

  window.pgStories = {
    seedServerFeed: seedServerFeed,
    loadAll: loadAllActiveStoriesMap,
    saveForUser: saveStoriesForUser,
    hydrateRings: hydrateAllRings,
    syncRings: function(rootEl) { applyRingsToRoot(rootEl || document, false); },
    isAllSeen: areAllStoriesSeen,
    firstUnseenIndex: findFirstUnseenIndex,
    markSeen: markStorySeen,
    openForUser: function(uid, uname, targetStoryId, queue) {
      return openStoriesForOwner(uid, uname, targetStoryId, queue);
    }
  };

  if (muteBtn) {
    muteBtn.addEventListener('click', function(e) {
      e.stopPropagation();
      storyUserMuted = !storyUserMuted;
      syncStoryMuteIcon();
      if (window.pgPostMusic) {
        try {
          if (storyUserMuted && window.pgPostMusic.muteInstant) window.pgPostMusic.muteInstant();
          else if (!storyUserMuted && window.pgPostMusic.unmuteInstant) window.pgPostMusic.unmuteInstant();
        } catch (me) {}
      }
    });
  }

  [authorLink, avatarLink, musicLink].forEach(function(linkEl) {
    if (!linkEl) return;
    linkEl.addEventListener('click', function() {
      if (isOpen) closeViewer(true);
    });
  });

  if (closeBtn) {
    closeBtn.addEventListener('click', function(e) {
      e.stopPropagation();
      closeViewer(false);
    });
  }

  if (modal) {
    modal.addEventListener('click', function(e) {
      if (e.target === modal) closeViewer(false);
    });
  }

  if (moreBtn && menuEl) {
    moreBtn.addEventListener('click', function(e) {
      e.stopPropagation();
      var nextOpen = !menuEl.classList.contains('visible');
      if (nextOpen) {
        pausePlayback();
        menuEl.classList.add('visible');
        menuEl.setAttribute('aria-hidden', 'false');
        if (window.pgMenuLock) {
          window.pgMenuLock.open(menuEl, function() {
            suppressNextTap = true;
            pointerDownStartedOnTapZones = false;
            closeMoreMenu();
            if (isOpen) resumePlayback();
          }, { guardMs: 80 });
        }
      } else {
        closeMoreMenu();
        resumePlayback();
      }
    });
  }

  if (deleteBtn) {
    deleteBtn.addEventListener('click', function(e) {
      e.stopPropagation();
      var item = stories[activeIdx];
      if (!item) return;
      closeMoreMenu();
      var doDelete = async function() {
        var delId = String(item.id || '');
        if (/^[0-9]+$/.test(delId)) {
          try {
            var res = await fetch('/api/stories/delete', {
              method: 'POST',
              credentials: 'same-origin',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({ story_id: Number(delId) })
            });
            var d = await res.json().catch(function() { return {}; });
            if (!res.ok || !d.success) {
              if (window.showAppToast) window.showAppToast((d && d.error) ? String(d.error) : 'Error');
              resumePlayback();
              return;
            }
          } catch (delErr) {
            resumePlayback();
            return;
          }
        }
        if (delId) removedIds[delId] = true;
        stories.splice(activeIdx, 1);
        if (typeof optsRef.onDelete === 'function') {
          try { optsRef.onDelete(delId, stories.slice()); } catch (de) {}
        }
        if (stories.length === 0) {
          closeViewer(false);
        } else {
          showStoryAt(Math.min(activeIdx, stories.length - 1));
        }
      };
      if (window.showAppConfirm) {
        window.showAppConfirm({
          title: cfg.storyTitle,
          message: cfg.deleteStoryConfirm,
          okText: cfg.deleteBtn,
          cancelText: cfg.cancelBtn,
          onOk: doDelete,
          onCancel: resumePlayback
        });
      } else {
        doDelete();
      }
    });
  }

  if (viewsBtn) {
    viewsBtn.addEventListener('click', function(e) {
      e.stopPropagation();
      var item = stories[activeIdx];
      if (!item) return;
      closeMoreMenu();
      pausePlayback();
      if (typeof window.openStoryViewerList === 'function') {
        var sid = String(item.id || '');
        window.openStoryViewerList({
          storyId: sid,
          viewers: Array.isArray(item.viewers) ? item.viewers : [],
          onClose: function() {
            if (isOpen) resumePlayback();
          }
        });
        refreshViewers(item);
      } else {
        resumePlayback();
      }
    });
  }

  async function sendStoryLike(sid, own) {
    if (own.busy) return;
    own.busy = true;
    while (own.liked !== own.confirmed) {
      var saved = false;
      try {
        var res = await fetch('/api/stories/like', {
          method: 'POST',
          credentials: 'same-origin',
          keepalive: true,
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ story_id: Number(sid), liked: own.liked })
        });
        var d = await res.json().catch(function() { return null; });
        if (res.ok && d && d.success) {
          own.confirmed = Boolean(d.liked);
          saved = true;
        }
      } catch (le) {}
      if (!saved) {
        own.liked = own.confirmed;
        if (window.showAppToast) window.showAppToast(cfg.networkError);
      }
    }
    own.busy = false;
    own.settledAt = Date.now();
    var shown = stories[activeIdx];
    if (shown && String(shown.id) === sid) {
      shown.liked = own.liked;
      syncLikeBtn(own.liked);
    }
  }

  if (likeBtn) {
    likeBtn.addEventListener('click', function(e) {
      e.stopPropagation();
      var item = stories[activeIdx];
      if (!item || isOwnStoryItem(item)) return;
      var sid = String(item.id || '');
      if (!/^[0-9]+$/.test(sid)) return;
      var before = isStoryLiked(item);
      var own = localLikes[sid] || (localLikes[sid] = { liked: before, confirmed: before, busy: false, settledAt: 0 });
      own.liked = !before;
      item.liked = own.liked;
      syncLikeBtn(own.liked);
      sendStoryLike(sid, own);
    });
  }

  function storyShareMeta(item) {
    return {
      kind: 'story',
      storyId: String(item.id || ('st_' + Date.now())),
      authorId: Number(item.authorId || 0),
      authorUsername: String(item.authorUsername || ''),
      authorDisplayName: String(item.authorDisplayName || ''),
      authorAvatar: String(item.authorAvatar || ''),
      authorVerified: Boolean(item.authorVerified),
      dataUrl: String(item.dataUrl || ''),
      imageKey: String(item.imageKey || ''),
      createdAt: Number(item.createdAt || Date.now()),
      expiresAt: Number(item.expiresAt || (Number(item.createdAt || Date.now()) + 24 * 3600 * 1000)),
      music: item.music || null
    };
  }

  if (shareBtn) {
    shareBtn.addEventListener('click', function(e) {
      e.stopPropagation();
      var item = stories[activeIdx];
      if (!item) return;
      closeMoreMenu();
      pausePlayback();
      if (typeof optsRef.onShare === 'function') {
        try { optsRef.onShare(item); } catch (se) {}
        return;
      }
      if (typeof window.openShareSheet === 'function') {
        window.openShareSheet(Object.assign(storyShareMeta(item), {
          onClose: function() {
            if (isOpen) resumePlayback();
          }
        }));
      } else {
        resumePlayback();
      }
    });
  }

  async function findServerStory(item) {
    var key = replyAuthorKey(item);
    var pick = function(list) {
      return (Array.isArray(list) ? list : []).filter(function(it) { return it && String(it.id) === String(item.id); })[0] || null;
    };
    return pick(storyCache.byUsername[key]) || pick(await fetchOwnerStories('', key));
  }

  async function sendReply() {
    var item = stories[activeIdx];
    var txt = replyInput ? replyInput.value.trim() : '';
    if (!isOpen || !item || !txt || replySendingKey || isOwnStoryItem(item)) return;
    var key = replyAuthorKey(item);
    var result = null;
    replySendingKey = key;
    pausePlayback();
    if (replyPill) replyPill.classList.add('is-sending');
    if (replySendBtn) replySendBtn.disabled = true;
    try {
      var serverItem = await findServerStory(item);
      result = (serverItem && !isOwnStoryItem(serverItem))
        ? await window.sendStoryReply(storyShareMeta(serverItem), txt)
        : { ok: false, error: cfg.storyUnavailable };
    } catch (se) {}
    replySendingKey = '';
    if (replyPill) replyPill.classList.remove('is-sending');
    if (replySendBtn) replySendBtn.disabled = false;
    var sameAuthor = isOpen && replyAuthorKey(stories[activeIdx]) === key;
    if (result && result.ok) {
      if (String(replyDrafts[key] || '').trim() === txt) delete replyDrafts[key];
      if (sameAuthor && replyInput.value.trim() === txt) {
        replyInput.value = '';
        replyInput.blur();
      }
    }
    if (window.showAppToast) {
      window.showAppToast(result && result.ok
        ? (result.pending ? cfg.replyRequestSent : cfg.replySent)
        : ((result && result.error) || cfg.networkError));
    }
    var shareSheet = document.getElementById('appShareSheet');
    var busy = replyFocused || holdActive || swipingDown || swipingSide
      || (menuEl && menuEl.classList.contains('visible'))
      || (shareSheet && shareSheet.classList.contains('visible'));
    if (sameAuthor && !busy) resumePlayback();
  }

  if (replySendBtn) {
    replySendBtn.addEventListener('mousedown', function(e) {
      e.preventDefault();
    });
    replySendBtn.addEventListener('click', function(e) {
      e.stopPropagation();
      sendReply();
    });
  }

  if (replyInput) {
    replyInput.addEventListener('focus', function() {
      replyFocused = true;
      closeMoreMenu();
      pausePlayback();
    });
    replyInput.addEventListener('blur', function() {
      replyFocused = false;
      replyBlurredAt = Date.now();
      if (isOpen && (!menuEl || !menuEl.classList.contains('visible'))) {
        resumePlayback();
      }
    });
    replyInput.addEventListener('keydown', function(e) {
      if (e.key === 'Enter' && !e.isComposing && e.keyCode !== 229) {
        e.preventDefault();
        sendReply();
      }
    });
  }

  if (tapZones) {
    tapZones.addEventListener('pointerdown', function(e) {
      if (e.button && e.button !== 0) return;
      var menuWasOpen = Boolean(menuEl && menuEl.classList.contains('visible'));
      var inputWasFocused = Boolean(
        replyFocused
        || (replyInput && document.activeElement === replyInput)
        || (Date.now() - replyBlurredAt < 280)
      );
      if (menuWasOpen || inputWasFocused) {
        pointerDownStartedOnTapZones = false;
        suppressNextTap = true;
        if (menuWasOpen) closeMoreMenu();
        if (replyInput && document.activeElement === replyInput) {
          try { replyInput.blur(); } catch (be) {}
        }
        resumePlayback();
        return;
      }
      pointerDownStartedOnTapZones = true;
      suppressNextTap = false;
      holdActive = false;
      holdTimer = setTimeout(function() {
        holdActive = true;
        pausePlayback();
      }, 180);
    });

    tapZones.addEventListener('pointerup', function(e) {
      if (holdTimer) {
        clearTimeout(holdTimer);
        holdTimer = null;
      }
      var startedHere = pointerDownStartedOnTapZones;
      pointerDownStartedOnTapZones = false;
      if (!startedHere || suppressNextTap || (Date.now() - menuClosedAt < 320)) {
        suppressNextTap = false;
        return;
      }
      if (holdActive) {
        holdActive = false;
        resumePlayback();
        return;
      }
      if (swipingDown || swipingSide) return;
      var rect = tapZones.getBoundingClientRect();
      var relX = (e.clientX - rect.left) / Math.max(1, rect.width);
      if (relX < 0.32) goPrev();
      else goNext();
    });

    tapZones.addEventListener('pointercancel', function() {
      if (holdTimer) {
        clearTimeout(holdTimer);
        holdTimer = null;
      }
      pointerDownStartedOnTapZones = false;
      suppressNextTap = false;
      if (holdActive) {
        holdActive = false;
        resumePlayback();
      }
    });
  }

  if (card) {
    card.addEventListener('touchstart', function(e) {
      if (!e.touches || e.touches.length !== 1) return;
      if (e.target && e.target.closest && e.target.closest('input, button, a')) return;
      touchStartX = e.touches[0].clientX;
      touchStartY = e.touches[0].clientY;
      swipingDown = false;
      swipeDy = 0;
      swipingSide = false;
      swipeDx = 0;
    }, { passive: true });

    card.addEventListener('touchmove', function(e) {
      if (!e.touches || e.touches.length !== 1) return;
      var dy = e.touches[0].clientY - touchStartY;
      var rawDx = e.touches[0].clientX - touchStartX;
      var dx = Math.abs(rawDx);
      if (!swipingDown && !swipingSide && queuePos >= 0 && authorQueue.length > 1 && dx > 16 && dx > Math.abs(dy) * 1.4) {
        swipingSide = true;
        if (holdTimer) { clearTimeout(holdTimer); holdTimer = null; }
        card.classList.remove('is-author-next', 'is-author-prev');
        pausePlayback();
      }
      if (swipingSide) {
        swipeDx = rawDx;
        var canMove = rawDx < 0 || Boolean(findQueueStep(-1));
        card.style.transform = 'translate3d(' + Math.round(rawDx * (canMove ? 1 : 0.25)) + 'px, 0, 0)';
        return;
      }
      if (!swipingDown && dy > 16 && dy > dx * 1.4) {
        swipingDown = true;
        if (holdTimer) { clearTimeout(holdTimer); holdTimer = null; }
        pausePlayback();
      }
      if (swipingDown && dy > 0) {
        swipeDy = dy;
        card.style.transform = 'translate3d(0, ' + Math.round(dy) + 'px, 0)';
        card.style.opacity = String(Math.max(0.35, 1 - dy / 360));
      }
    }, { passive: true });

    var endSideSwipe = function(commit) {
      swipingSide = false;
      var dir = swipeDx < 0 ? 1 : -1;
      var far = Math.abs(swipeDx) > 60;
      swipeDx = 0;
      if (commit && far) {
        card.style.transform = '';
        if (moveAuthor(dir)) return;
        if (dir > 0) {
          closeViewer(false);
          return;
        }
      }
      window.pgSpringBack(card);
      resumePlayback();
    };

    card.addEventListener('touchcancel', function() {
      if (swipingSide) endSideSwipe(false);
    }, { passive: true });

    card.addEventListener('touchend', function() {
      if (swipingSide) {
        endSideSwipe(true);
        return;
      }
      if (!swipingDown) return;
      swipingDown = false;
      if (swipeDy > 95) {
        closeViewer(false);
      } else {
        window.pgSpringBack(card, true);
        resumePlayback();
      }
      swipeDy = 0;
    }, { passive: true });
  }

  document.addEventListener('keydown', function(e) {
    if (!isOpen) return;
    if (document.activeElement === replyInput) {
      if (e.key === 'Escape') {
        try { replyInput.blur(); } catch (be) {}
      }
      return;
    }
    if (e.key === 'Escape') {
      if (menuEl && menuEl.classList.contains('visible')) {
        closeMoreMenu();
        resumePlayback();
      } else {
        closeViewer(false);
      }
    } else if (e.key === 'ArrowRight') {
      goNext();
    } else if (e.key === 'ArrowLeft') {
      goPrev();
    }
  });

  document.addEventListener('click', function(e) {
    if (!e || e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    if (e.target && e.target.closest && e.target.closest('.story-add-badge, .profile-avatar-edit-badge')) return;
    var ring = e.target && e.target.closest ? e.target.closest('[data-pg-story-active="1"]') : null;
    if (!ring) return;
    if (window.__pgAvatarZoomOpenedAt && (Date.now() - window.__pgAvatarZoomOpenedAt) < 500) return;
    var uid = ring.getAttribute('data-pg-story-uid') || '';
    var uname = ring.getAttribute('data-pg-story-uname') || '';
    if (!uid && !uname) return;
    e.preventDefault();
    e.stopPropagation();
    if (window.pgPostMusic && window.pgPostMusic.prepareGesture) {
      try { window.pgPostMusic.prepareGesture(); } catch (ge) {}
    }
    openStoriesForOwner(uid, uname);
  }, true);

  if (typeof MutationObserver !== 'undefined') {
    var appRootEl = document.getElementById('appPageRoot');
    if (appRootEl) {
      var mo = new MutationObserver(scheduleHydrateRings);
      mo.observe(appRootEl, { childList: true, subtree: true });
    }
  }

  hydrateAllRings(document);
})();
`;
}
