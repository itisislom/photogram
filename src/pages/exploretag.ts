import { renderSkeleton } from './motion';
import { User } from '../types';
import { ExploreMusicPostItem } from '../posts';
import { Translations } from '../languages/types';
import { ru } from '../languages/ru';
import { layout, escapeHtml, safeJsonForScript, postMediaUrl } from './layout';
import { renderBottomNav } from './nav';
import { renderPostModalHtml, renderPostModalScript } from './postModal';

export interface ExploreTagPageData {
  tag: string;
  coverImageKey: string;
  totalCount: number;
  posts: ExploreMusicPostItem[];
  hasMore: boolean;
  nextCursor: number | null;
  notFound?: boolean;
}

const BACK_ICON = `<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><line x1="19" y1="12" x2="5" y2="12"/><polyline points="12 19 5 12 12 5"/></svg>`;
const HASH_ICON = `<svg viewBox="0 0 24 24" width="32" height="32" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><line x1="4" y1="9" x2="20" y2="9"/><line x1="4" y1="15" x2="20" y2="15"/><line x1="10" y1="3" x2="8" y2="21"/><line x1="16" y1="3" x2="14" y2="21"/></svg>`;
const HEART_ICON = `<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"/></svg>`;
const COMMENT_ICON = `<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5z"/></svg>`;
const CAROUSEL_BADGE_ICON = `<svg viewBox="0 0 24 24" width="18" height="18" fill="currentColor" aria-hidden="true"><path d="M18 2H8a2 2 0 0 0-2 2v10a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V4a2 2 0 0 0-2-2z"/><path d="M4 8H2v12a2 2 0 0 0 2 2h12v-2H4V8z"/></svg>`;

function renderGridTile(p: ExploreMusicPostItem, fallbackAlt: string, originalLabel: string): string {
  const isCarousel = Array.isArray(p.media) && p.media.length > 1;
  const href = `/u/${encodeURIComponent(p.username)}?post=${p.id}&from=back`;
  const thumbSrc = postMediaUrl(p.image_key, 'thumb');
  const altText = p.caption ? p.caption.slice(0, 100) : fallbackAlt;
  return `<a href="${href}" class="profile-grid-item exploremusic-grid-item${p.is_original ? ' is-original' : ''}" data-post-id="${p.id}">
    <img src="${thumbSrc}" alt="${escapeHtml(altText)}" loading="lazy" decoding="async">
    ${p.is_original ? `<span class="grid-original-badge">${escapeHtml(originalLabel)}</span>` : ''}
    ${isCarousel ? `<span class="grid-carousel-badge" aria-hidden="true">${CAROUSEL_BADGE_ICON}</span>` : ''}
    <div class="profile-grid-overlay">
      <div class="profile-grid-stat">${HEART_ICON} <span>${p.likes_count ?? 0}</span></div>
      <div class="profile-grid-stat">${COMMENT_ICON} <span>${p.comments_count ?? 0}</span></div>
    </div>
  </a>`;
}

export function exploreTagPage(
  data: ExploreTagPageData,
  _currentUser: User,
  t: Translations = ru,
  theme?: string,
): string {
  const et = t.exploreTag;

  if (data.notFound || !data.tag) {
    const notFoundBody = `
<div class="app-layout">
  <header class="top-bar">
    <div class="exploremusic-topbar-left">
      <button type="button" class="top-bar-action exploremusic-back-btn" id="exploreTagBackBtn" aria-label="${escapeHtml(et.back)}">${BACK_ICON}</button>
      <div class="top-bar-title">${escapeHtml(et.pageTitle)}</div>
    </div>
  </header>
  <main class="exploremusic-container exploremusic-bordered">
    <div class="exploremusic-not-found">
      <div class="exploremusic-not-found-icon">${HASH_ICON}</div>
      <p class="exploremusic-not-found-text">${escapeHtml(et.notFound)}</p>
      <a href="/explore" class="btn btn-secondary btn-sm">${escapeHtml(et.back)}</a>
    </div>
  </main>
  ${renderBottomNav('explore', t)}
</div>`;

    const notFoundScript = `
(function() {
  var backBtn = document.getElementById('exploreTagBackBtn');
  if (backBtn) {
    backBtn.addEventListener('click', function() {
      if (window.history.length > 1) {
        try { window.history.back(); return; } catch (e) {}
      }
      if (window.pgNavBack) window.pgNavBack('/explore');
      else window.location.href = '/explore';
    });
  }
})();`;

    return layout(`${et.pageTitle} — ${t.common.appName}`, notFoundBody, notFoundScript, t, theme);
  }

  const displayTag = `#${data.tag}`;
  const hasCover = Boolean(data.coverImageKey);
  const coverSrc = hasCover ? postMediaUrl(data.coverImageKey, 'thumb') : '';

  const gridHtml = data.posts.length > 0
    ? `<div class="profile-grid exploremusic-grid" id="exploreTagGrid">
        ${data.posts.map((p) => renderGridTile(p, displayTag, t.common.originalBadge)).join('')}
      </div>`
    : `<div class="profile-grid exploremusic-grid" id="exploreTagGrid" style="display:none;"></div>
       <div class="profile-empty exploremusic-empty" id="exploreTagEmpty">${escapeHtml(et.noPostsYet)}</div>`;

  const body = `
<div class="app-layout">
  <header class="top-bar">
    <div class="exploremusic-topbar-left">
      <button type="button" class="top-bar-action exploremusic-back-btn" id="exploreTagBackBtn" aria-label="${escapeHtml(et.back)}">${BACK_ICON}</button>
      <div class="top-bar-title">${escapeHtml(et.pageTitle)}</div>
    </div>
  </header>

  <main class="exploremusic-container exploremusic-bordered">
    <section class="exploremusic-hero exploretag-hero">
      <div class="exploremusic-header">
        <div class="exploremusic-cover-wrap exploretag-cover-wrap">
          ${hasCover ? `<img id="exploreTagCover" class="exploremusic-cover" src="${escapeHtml(coverSrc)}" alt="${escapeHtml(displayTag)}" loading="eager" decoding="async">` : ''}
          <div id="exploreTagCoverFallback" class="exploremusic-cover-fallback" style="display:${hasCover ? 'none' : 'flex'};" aria-hidden="true">${HASH_ICON}</div>
        </div>
        <div class="exploremusic-meta">
          <h1 class="exploremusic-title" id="exploreTagTitle">${escapeHtml(displayTag)}</h1>
          <div class="exploremusic-count" id="exploreTagCount">${escapeHtml(et.postsCount(data.totalCount))}</div>
        </div>
      </div>
    </section>

    <section class="exploremusic-grid-section">
      ${gridHtml}
      <div class="exploremusic-loader" id="exploreTagLoader" style="display:${data.hasMore ? 'flex' : 'none'};">${renderSkeleton('grid', 3)}</div>
    </section>
  </main>

  ${renderBottomNav('explore', t)}
  ${renderPostModalHtml(t, Boolean(_currentUser && _currentUser.id))}
</div>`;

  const clientCfg = safeJsonForScript({
    tag: data.tag,
    displayTag,
    hasMore: Boolean(data.hasMore),
    nextCursor: data.nextCursor,
    initialPostIds: data.posts.map((p) => Number(p.id)),
    icons: {
      heart: HEART_ICON,
      comment: COMMENT_ICON,
      carousel: CAROUSEL_BADGE_ICON,
    },
  });

  const script = `
${renderPostModalScript({ currentUserId: Number(_currentUser?.id || 0), interceptPostLinks: true }, t)}
(function() {
  if (window.__pgCleanupExploreTag) {
    try { window.__pgCleanupExploreTag(); } catch (e) {}
  }

  var cfg = ${clientCfg};
  var backBtn = document.getElementById('exploreTagBackBtn');
  var coverEl = document.getElementById('exploreTagCover');
  var coverFallbackEl = document.getElementById('exploreTagCoverFallback');
  var gridEl = document.getElementById('exploreTagGrid');
  var loaderEl = document.getElementById('exploreTagLoader');

  var hasMore = Boolean(cfg.hasMore);
  var nextCursor = cfg.nextCursor;
  var isLoadingMore = false;
  var activeObserver = null;
  var seenIds = {};
  for (var i = 0; i < cfg.initialPostIds.length; i++) {
    seenIds[String(cfg.initialPostIds[i])] = true;
  }

  if (coverEl) {
    coverEl.addEventListener('error', function() {
      coverEl.style.display = 'none';
      if (coverFallbackEl) coverFallbackEl.style.display = 'flex';
    });
    coverEl.addEventListener('load', function() {
      coverEl.style.display = 'block';
      if (coverFallbackEl) coverFallbackEl.style.display = 'none';
    });
  }

  if (backBtn) {
    backBtn.addEventListener('click', function() {
      if (window.history.length > 1) {
        try { window.history.back(); return; } catch (e) {}
      }
      if (window.pgNavBack) window.pgNavBack('/explore');
      else window.location.href = '/explore';
    });
  }

  function postThumbUrl(imageKey) {
    var base = '/media/' + encodeURIComponent(String(imageKey || ''));
    if (typeof imageKey === 'string' && imageKey.endsWith('.webp')) return base + '?v=thumb';
    return base;
  }

  function createPostTile(p) {
    var a = document.createElement('a');
    a.className = 'profile-grid-item exploremusic-grid-item';
    a.href = '/u/' + encodeURIComponent(String(p.username || '')) + '?post=' + encodeURIComponent(String(p.id)) + '&from=back';
    a.setAttribute('data-post-id', String(p.id));

    var img = document.createElement('img');
    img.src = postThumbUrl(p.image_key);
    img.alt = (typeof p.caption === 'string' && p.caption) ? p.caption.slice(0, 100) : cfg.displayTag;
    img.loading = 'lazy';
    img.decoding = 'async';
    a.appendChild(img);

    if (Array.isArray(p.media) && p.media.length > 1) {
      var badge = document.createElement('span');
      badge.className = 'grid-carousel-badge';
      badge.setAttribute('aria-hidden', 'true');
      badge.innerHTML = cfg.icons.carousel;
      a.appendChild(badge);
    }

    var overlay = document.createElement('div');
    overlay.className = 'profile-grid-overlay';

    var likeStat = document.createElement('div');
    likeStat.className = 'profile-grid-stat';
    likeStat.innerHTML = cfg.icons.heart + ' ';
    var likeSpan = document.createElement('span');
    likeSpan.textContent = String(Number(p.likes_count) || 0);
    likeStat.appendChild(likeSpan);

    var commentStat = document.createElement('div');
    commentStat.className = 'profile-grid-stat';
    commentStat.innerHTML = cfg.icons.comment + ' ';
    var commentSpan = document.createElement('span');
    commentSpan.textContent = String(Number(p.comments_count) || 0);
    commentStat.appendChild(commentSpan);

    overlay.appendChild(likeStat);
    overlay.appendChild(commentStat);
    a.appendChild(overlay);
    return a;
  }

  function loadMorePosts() {
    if (!hasMore || isLoadingMore || !nextCursor || !gridEl) return;
    isLoadingMore = true;
    if (loaderEl) loaderEl.style.display = 'flex';
    fetch('/api/exploretag?tag=' + encodeURIComponent(cfg.tag) + '&cursor=' + encodeURIComponent(String(nextCursor)), {
      method: 'GET',
      headers: { Accept: 'application/json' }
    })
      .then(function(res) { return res.ok ? res.json() : null; })
      .then(function(data) {
        if (!data || !Array.isArray(data.posts)) {
          hasMore = false;
          return;
        }
        var frag = document.createDocumentFragment();
        for (var k = 0; k < data.posts.length; k++) {
          var post = data.posts[k];
          var pid = String(post.id);
          if (seenIds[pid]) continue;
          seenIds[pid] = true;
          frag.appendChild(createPostTile(post));
        }
        if (frag.childNodes.length > 0) {
          gridEl.style.display = '';
          gridEl.appendChild(frag);
        }
        hasMore = Boolean(data.has_more && data.next_cursor);
        nextCursor = data.next_cursor || null;
      })
      .catch(function() {
        hasMore = false;
      })
      .finally(function() {
        isLoadingMore = false;
        if (loaderEl) loaderEl.style.display = hasMore ? 'flex' : 'none';
      });
  }

  function cleanupExploreTag() {
    if (activeObserver) {
      try { activeObserver.disconnect(); } catch (e) {}
      activeObserver = null;
    }
  }
  window.__pgCleanupExploreTag = cleanupExploreTag;

  window.__pgCapturePageState = function() {
    return {
      kind: 'exploretag',
      tag: String(cfg.tag || ''),
      gridHtml: gridEl ? gridEl.innerHTML : '',
      hasMore: Boolean(hasMore),
      nextCursor: nextCursor || null,
      scrollY: window.scrollY || document.documentElement.scrollTop || 0
    };
  };

  var pendingTagSnap = window.__pgPendingRestore;
  if (pendingTagSnap && pendingTagSnap.kind === 'exploretag' && String(pendingTagSnap.tag || '') === String(cfg.tag || '')) {
    window.__pgRestoreHandled = true;
    if (gridEl && typeof pendingTagSnap.gridHtml === 'string' && pendingTagSnap.gridHtml) {
      gridEl.style.display = '';
      gridEl.innerHTML = pendingTagSnap.gridHtml;
      seenIds = {};
      gridEl.querySelectorAll('[data-post-id]').forEach(function(el) {
        var pid = el.getAttribute('data-post-id');
        if (pid) seenIds[String(pid)] = true;
      });
    }
    hasMore = Boolean(pendingTagSnap.hasMore && pendingTagSnap.nextCursor);
    nextCursor = pendingTagSnap.nextCursor || null;
    if (loaderEl) loaderEl.style.display = hasMore ? 'flex' : 'none';
    var restoreTagY = typeof pendingTagSnap.scrollY === 'number' ? pendingTagSnap.scrollY : 0;
    window.scrollTo(0, restoreTagY);
    requestAnimationFrame(function() {
      window.scrollTo(0, restoreTagY);
    });
  }

  if (loaderEl && hasMore && 'IntersectionObserver' in window) {
    activeObserver = new IntersectionObserver(function(entries) {
      for (var n = 0; n < entries.length; n++) {
        if (entries[n].isIntersecting) {
          loadMorePosts();
          break;
        }
      }
    }, { rootMargin: '240px 0px' });
    activeObserver.observe(loaderEl);
  }
})();`;

  return layout(`${displayTag} — ${et.pageTitle} — ${t.common.appName}`, body, script, t, theme);
}
