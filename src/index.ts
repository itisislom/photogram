import { describeError, handleClientError, reportServerError } from './errorReports';
import {
  handleGetAccountKey,
  handleJoinWithAccountKey,
  handleSaveAccountKey,
  handleSignAccountDeviceList,
  handleVerifyAccountPassword,
} from './accountKey';
import { handleIosEmoji, isIosEmojiEnabled } from './functions/emoji';
import { setIosEmojiEnabled } from './pages/emoji';
import { Env, User } from './types';
import { getStyles } from './styles';
import { handleLogin, handleRegister, handleLogout, handleChangePassword, handlePasswordKdf, handleUpgradePassword, handleSwitchAccount, handleRemoveAccount, handleDeleteAccount, getUserFromRequest, getSavedAccountsForPage, resolveDeviceSessions } from './auth';
import { getProfileData, handleUpdateProfile, handleUploadAvatar, handleDeleteAvatar, getExploreData, handleSearchUsers, handleResolveMentions, handleToggleFollow, getFollowersList, getFollowingList } from './profile';
import { handleCreatePost, handleUpdatePost, getEditablePostForUser, handleDeletePost, handleToggleLike, handleGetPost, handleGetPostLikes, handleGetCommentLikes, getFeedPosts, getPostsByMusicId, getPostsByHashtag, normalizeHashtag, handleGetComments, handleCreateComment, handleDeleteComment, handleToggleCommentLike, handleToggleCommentPin } from './posts';
import { handleItunesChart, handleItunesSearch, handleItunesStream, handleItunesCover, lookupItunesTrackMeta, isValidItunesTrackId } from './functions/itunes';
import { handleKlipyTrending, handleKlipySearch } from './functions/klipy';
import { loginPage } from './pages/login';
import { registerPage } from './pages/register';
import { telegramCompletePage } from './pages/telegramComplete';
import { TELEGRAM_LOGIN_PATH, telegramLoginPage } from './pages/telegramLogin';
import {
  getTelegramBotUsername,
  prepareTelegramLogin,
  getPendingTelegramRegistration,
  handleTelegramAvatarPreview,
  handleTelegramCallback,
  handleTelegramComplete,
  hasDeviceLinkedTelegramAccount,
} from './telegramAuth';
import { profilePage, userNotFoundPage } from './pages/profile';
import { settingsPage } from './pages/settings';
import { activityPage } from './pages/activity';
import {
  ActivitySection,
  getActivitySummary,
  handleGetActivity,
  handleActivityUnlike,
  handleActivityDeleteComments,
} from './activity';
import { accountListPage } from './pages/accountlist';
import { messagesPage } from './pages/messages';
import { requestsPage } from './pages/requests';
import {
  getRequestsPageData,
  handleAcceptMessageRequest,
  handleDeleteMessageRequest,
  handleListMessageRequests,
  handleUpdateMessageRequestsPolicy,
} from './requests';
import { notificationsPage } from './pages/notifications';
import {
  getUserNotifications,
  markAllNotificationsRead,
  handleUnreadNotifications,
  handleToggleNotificationsSetting,
} from './notifications';
import { handleRealtimeWs } from './realtime';
import { handleLinkPreview, handleLinkPreviewImage, handleToggleLinkPreviews } from './linkPreview';
import {
  handleGetVapidKey,
  handlePushSubscribe,
  handlePushUnsubscribe,
} from './push';
import {
  handleRegisterE2eeKeys,
  handleUploadPreKeys,
  handlePreKeyCount,
  handleGetKeyBundle,
  handleGetIdentities,
  handleUnregisterE2eeDevice,
  handleListE2eeDevices,
  handleCreateDeviceChallenge,
  handleApproveE2eeDevice,
  handleRevokeE2eeDevice,
  handleSignDeviceList,
  handleRecoverE2eeDevice,
} from './e2ee';
import {
  handleGetBackupStatus,
  handleToggleBackup,
  handleStageBackupChunk,
  handleCommitBackupEpoch,
  handleUploadBackupDelta,
  handleDownloadBackupChunk,
  handleDeleteBackup,
  handleTransferInit,
  handleTransferListPending,
  handleTransferUpload,
  handleTransferDownload,
  handleTransferComplete,
} from './backup';
import {
  handleGetHistoryKey,
  handleSaveHistoryKey,
  handleUpsertHistoryCopies,
} from './historySync';
import {
  getStoriesFeedForUser,
  handleCreateStory,
  handleDeleteStory,
  handleGetStoriesFeed,
  handleGetStoryRings,
  handleGetStoryViewers,
  handleGetUserStories,
  handleMarkStoryViewed,
  handleToggleStoryLike,
  pruneExpiredStories,
} from './stories';
import { APP_STYLE_VERSION, setActiveCspNonce } from './pages/layout';
import {
  getChatPageData,
  canAccessDmMedia,
  handleGetConversations,
  handleStartConversation,
  handleGetMessages,
  handlePollMessages,
  handleSendMessage,
  handleMarkRead,
  handleMarkListened,
  handleDeleteMessage,
  handleDeleteConversation,
  handleClearConversationHistory,
  handleToggleReaction,
  handleEditMessage,
  handleUnreadCount,
} from './messages';
import { sublistPage } from './pages/sublist';
import { editProfilePage } from './pages/editprofile';
import { publishPostPage } from './pages/publishpost';
import { publishMenuPage } from './pages/publishmenu';
import { publishStoriesPage } from './pages/publishstories';
import { subslistPage } from './pages/subslist';
import { feedPage } from './pages/feed';
import { explorePage } from './pages/explore';
import { exploreMusicPage } from './pages/exploremusic';
import { exploreTagPage } from './pages/exploretag';
import { userAcceptPage } from './pages/useraccept';
import { errorPage } from './pages/error';
import { FAVICON_SVG, ICON_SVG, PUSH_BADGE_SVG, getFaviconPngBytes, getIconJpgBytes, getIconPngBytes, getManifestJson, SW_JS } from './assets';
import { detectLanguage, getTranslations, normalizeLang } from './languages';
import { buildRobotsTxt, buildSitemapXml } from './seo';
import {
  getPersonalizedFeed,
  getPersonalizedFeedPage,
  getPersonalizedExplore,
  getRelatedPosts,
  getRecommendedUsers,
  getSimilarAuthors,
  handleTelemetryBatch
} from './recommendations';
import { createPostgresClient } from './db/client';
import {
  buildPublicMediaEdgeCacheUrl,
  consumeRateLimitAtomic,
  getClientIp,
  hasAdminPermission,
  parsePositiveId,
  PUBLIC_MEDIA_CACHE_CONTROL,
  PUBLIC_STORY_CACHE_CONTROL,
  readJsonWithLimit,
} from './security';

function safeDecode(raw: string): string | null {
  try {
    return decodeURIComponent(raw);
  } catch {
    return null;
  }
}

let cachedAppCss: string | null = null;

function getAppCssCached(): string {
  if (cachedAppCss === null) {
    cachedAppCss = getStyles();
  }
  return cachedAppCss;
}

function extractSpaFragmentHtml(fullHtml: string): string | null {
  const titleStart = fullHtml.indexOf('<title>');
  const titleEnd = titleStart !== -1 ? fullHtml.indexOf('</title>', titleStart) : -1;
  const styleStart = fullHtml.indexOf('<link id="appMainStyles"');
  const styleEnd = styleStart !== -1 ? fullHtml.indexOf('>', styleStart) : -1;
  const rootStart = fullHtml.indexOf('<div id="appPageRoot">');
  const shellMarker = '\n<div class="modal-backdrop app-alert-backdrop';
  const rootEnd = rootStart !== -1 ? fullHtml.indexOf(shellMarker, rootStart) : -1;
  const scriptMatch = /<script\b[^>]*\bid="appPageScript"[^>]*>/.exec(fullHtml);
  const scriptStart = scriptMatch ? scriptMatch.index : -1;
  const scriptEnd = scriptStart !== -1 ? fullHtml.indexOf('</script>', scriptStart) : -1;
  if (
    titleStart === -1 ||
    titleEnd === -1 ||
    styleStart === -1 ||
    styleEnd === -1 ||
    rootStart === -1 ||
    rootEnd === -1 ||
    scriptStart === -1 ||
    scriptEnd === -1
  ) {
    return null;
  }
  const titleTag = fullHtml.slice(titleStart, titleEnd + 8);
  const styleTag = fullHtml.slice(styleStart, styleEnd + 1);
  const rootHtml = fullHtml.slice(rootStart, rootEnd).trimEnd();
  const scriptTag = fullHtml.slice(scriptStart, scriptEnd + 9);
  return `<!DOCTYPE html><html><head>${titleTag}${styleTag}</head><body>${rootHtml}\n${scriptTag}</body></html>`;
}

const CANONICAL_HOST = 'photogramapp.com';
const CANONICAL_REDIRECT_HOSTS = new Set(['www.photogramapp.com', 'photogramapp.pages.dev']);

export default {
  async fetch(request: Request, env: Env, ctx?: ExecutionContext): Promise<Response> {
    const activeEnv = env.DATABASE_URL
      ? { ...env, DB: createPostgresClient(env.DATABASE_URL) }
      : env;
    setIosEmojiEnabled(isIosEmojiEnabled(activeEnv));
    const url = new URL(request.url);
    const isMedia = url.pathname.startsWith('/media/');
    if (CANONICAL_REDIRECT_HOSTS.has(url.hostname.toLowerCase())) {
      const cleanPath = '/' + url.pathname.replace(/^\/+/, '');
      const target = `https://${CANONICAL_HOST}${cleanPath}${url.search}`;
      const status = request.method === 'GET' || request.method === 'HEAD' ? 301 : 308;
      return withSecurityHeaders(
        new Response(null, { status, headers: { Location: target } }),
        isMedia,
        url,
        false,
      );
    }
    const allowTelegramWidget = url.pathname === TELEGRAM_LOGIN_PATH && Boolean(getTelegramBotUsername(activeEnv));
    try {
      let response = await handleRequest(request, activeEnv, url, ctx);
      if (response.status >= 500) {
        inBackground(ctx, reportServerError(activeEnv, request, APP_STYLE_VERSION, { name: `HTTP ${response.status}` }));
      }
      if (
        request.method === 'GET' &&
        request.headers.get('X-Requested-With') === 'photogram-spa' &&
        response.status === 200 &&
        (response.headers.get('Content-Type') || '').includes('text/html')
      ) {
        const fullText = await response.text();
        const frag = extractSpaFragmentHtml(fullText);
        const h = new Headers(response.headers);
        h.set('Vary', 'Cookie, X-Requested-With');
        response = new Response(frag || fullText, { status: response.status, headers: h });
      }
      return withSecurityHeaders(response, isMedia, url, allowTelegramWidget);
    } catch (err: any) {
      console.error('[server] request failed', describeError(err));
      inBackground(ctx, reportServerError(activeEnv, request, APP_STYLE_VERSION, err));
      return withSecurityHeaders(new Response('Internal Server Error', {
        status: 500,
        headers: { 'Content-Type': 'text/plain; charset=utf-8' }
      }), isMedia, url, false);
    }
  },
};

function inBackground(ctx: ExecutionContext | undefined, task: Promise<void>): void {
  if (ctx && typeof ctx.waitUntil === 'function') ctx.waitUntil(task);
}

function isValidTimeZone(tz: string): boolean {
  if (!tz || tz.length > 64 || !/^[A-Za-z0-9_+-]+(?:\/[A-Za-z0-9_+-]+){0,2}$/.test(tz)) {
    return false;
  }
  try {
    new Intl.DateTimeFormat('en-US', { timeZone: tz });
    return true;
  } catch {
    return false;
  }
}

function detectTimeZone(request: Request, cookieHeader: string): string {
  const m = /(?:^|;\s*)tz=([^;]+)/.exec(cookieHeader);
  if (m && m[1]) {
    try {
      const decoded = decodeURIComponent(m[1]).trim();
      if (isValidTimeZone(decoded)) return decoded;
    } catch {}
  }
  const cfTz = (request as Request & { cf?: { timezone?: unknown } }).cf?.timezone;
  if (typeof cfTz === 'string' && isValidTimeZone(cfTz.trim())) {
    return cfTz.trim();
  }
  return 'UTC';
}

function sanitizeAuthReturnTo(raw: string | null | undefined, request: Request, url: URL, fallback = '/accountlist'): string {
  const checkPath = (candidate: string): string | null => {
    const v = candidate.trim();
    if (!v || v.length > 128) return null;
    if (!v.startsWith('/') || v.startsWith('//') || v.includes('\\') || /[\u0000-\u001F\u007F]/.test(v)) return null;
    if (
      v === '/login' ||
      v.startsWith('/login?') ||
      v === '/register' ||
      v.startsWith('/register?') ||
      v.startsWith('/auth/')
    ) {
      return null;
    }
    return v;
  };
  const explicit = checkPath(raw || '');
  if (explicit) return explicit;
  const referer = request.headers.get('Referer');
  if (referer) {
    try {
      const refUrl = new URL(referer);
      if (refUrl.origin === url.origin) {
        const fromRef = checkPath(refUrl.pathname + refUrl.search);
        if (fromRef) return fromRef;
      }
    } catch {}
  }
  return fallback;
}

async function handleRequest(request: Request, env: Env, url: URL, ctx?: ExecutionContext): Promise<Response> {
  const pathname = url.pathname;
  const method = request.method;
  const isHttps = url.protocol === 'https:' || !['localhost', '127.0.0.1'].includes(url.hostname);

  const cookieHeader = request.headers.get('Cookie') || '';
  const hasLangCookie = /(?:^|;\s*)lang=([a-zA-Z-]+)/.test(cookieHeader);
  const hlLang = normalizeLang(url.searchParams.get('hl'));
  const userLang = detectLanguage(request);
  const setLangCookie = hlLang || (!hasLangCookie ? userLang : undefined);
  const t = getTranslations(userLang);
  const userTheme = /(?:^|;\s*)theme=(dark|light)/.exec(cookieHeader)?.[1];
  const userTimeZone = detectTimeZone(request, cookieHeader);

    if (method === 'POST') {
      const origin = request.headers.get('Origin');
      const secFetchSite = request.headers.get('Sec-Fetch-Site');
      if (origin) {
        try {
          const originUrl = new URL(origin);
          if (originUrl.host !== url.host) {
            return new Response('Forbidden: Cross-site request rejected', { status: 403 });
          }
        } catch {
          return new Response('Forbidden: Invalid origin', { status: 403 });
        }
      }
      if (secFetchSite === 'cross-site') {
        return new Response('Forbidden: Cross-site request rejected', { status: 403 });
      }
      if (!origin && !secFetchSite) {
        const referer = request.headers.get('Referer');
        if (referer) {
          try {
            const refUrl = new URL(referer);
            if (refUrl.host !== url.host) {
              return new Response('Forbidden: Cross-site request rejected', { status: 403 });
            }
          } catch {
            return new Response('Forbidden: Invalid referer', { status: 403 });
          }
        }
      }
    }

    if (pathname === '/google8204d54255a0546e.html' && (method === 'GET' || method === 'HEAD')) {
      return new Response(
        method === 'HEAD' ? null : 'google-site-verification: google8204d54255a0546e.html',
        {
          status: 200,
          headers: {
            'Content-Type': 'text/html; charset=utf-8',
            'Cache-Control': 'public, max-age=3600',
          },
        },
      );
    }

    if (pathname === '/robots.txt' && (method === 'GET' || method === 'HEAD')) {
      return new Response(method === 'HEAD' ? null : buildRobotsTxt(), {
        status: 200,
        headers: {
          'Content-Type': 'text/plain; charset=utf-8',
          'Cache-Control': 'public, max-age=3600',
        },
      });
    }

    if (pathname === '/sitemap.xml' && (method === 'GET' || method === 'HEAD')) {
      const xml = method === 'HEAD' ? '' : await buildSitemapXml(env);
      return new Response(method === 'HEAD' ? null : xml, {
        status: 200,
        headers: {
          'Content-Type': 'application/xml; charset=utf-8',
          'Cache-Control': 'public, max-age=3600',
        },
      });
    }

    if (pathname === '/app.css' && (method === 'GET' || method === 'HEAD')) {
      return new Response(method === 'HEAD' ? null : getAppCssCached(), {
        status: 200,
        headers: {
          'Content-Type': 'text/css; charset=utf-8',
          'Cache-Control': url.searchParams.get('v') === APP_STYLE_VERSION
            ? 'public, max-age=31536000, immutable'
            : 'no-store',
          'X-Content-Type-Options': 'nosniff',
        },
      });
    }

    if (pathname === '/icon.svg' || pathname === '/favicon.svg') {
      return new Response(pathname === '/favicon.svg' ? FAVICON_SVG : ICON_SVG, {
        headers: {
          'Content-Type': 'image/svg+xml; charset=utf-8',
          'Cache-Control': 'public, max-age=86400',
        },
      });
    }

    if (pathname === '/icon.png' || pathname === '/favicon.png' || pathname === '/favicon.ico') {
      return new Response(pathname === '/icon.png' ? getIconPngBytes() : getFaviconPngBytes(), {
        headers: {
          'Content-Type': 'image/png',
          'Cache-Control': 'public, max-age=86400',
        },
      });
    }

    if (pathname === '/push-badge.svg') {
      return new Response(PUSH_BADGE_SVG, {
        headers: {
          'Content-Type': 'image/svg+xml; charset=utf-8',
          'Cache-Control': 'public, max-age=86400',
        },
      });
    }

    if (pathname === '/icon.jpg') {
      return new Response(getIconJpgBytes(), {
        headers: {
          'Content-Type': 'image/jpeg',
          'Cache-Control': 'public, max-age=86400',
        },
      });
    }

    if (pathname === '/manifest.webmanifest' || pathname === '/manifest.json') {
      return new Response(getManifestJson(userTheme), {
        headers: {
          'Content-Type': 'application/manifest+json; charset=utf-8',
          'Cache-Control': 'no-cache, must-revalidate',
        },
      });
    }

    if (pathname === '/sw.js') {
      return new Response(SW_JS, {
        headers: {
          'Content-Type': 'application/javascript; charset=utf-8',
          'Cache-Control': 'no-cache, no-store, must-revalidate',
        },
      });
    }

    if (pathname === '/e2ee.js' && method === 'GET' && env.ASSETS) {
      const assetRes = await env.ASSETS.fetch(request);
      if (assetRes && assetRes.ok) {
        const headers = new Headers(assetRes.headers);
        headers.set('Content-Type', 'application/javascript; charset=utf-8');
        headers.set('X-License', 'GPL-3.0-only; source="https://github.com/itisislom/photogram/blob/main/src/client/e2ee.ts"');
        headers.set('Cache-Control', url.searchParams.get('v') === APP_STYLE_VERSION ? 'public, max-age=31536000, immutable' : 'no-cache, must-revalidate');
        return new Response(assetRes.body, { status: assetRes.status, headers });
      }
    }

    if (/^\/imgdec-(heic|tiff|jxl)\.js$/.test(pathname) && method === 'GET' && env.ASSETS) {
      const assetRes = await env.ASSETS.fetch(request);
      if (assetRes && assetRes.ok) {
        const headers = new Headers(assetRes.headers);
        headers.set('Content-Type', 'application/javascript; charset=utf-8');
        headers.set('Cache-Control', url.searchParams.get('v') === APP_STYLE_VERSION ? 'public, max-age=31536000, immutable' : 'no-cache, must-revalidate');
        return new Response(assetRes.body, { status: assetRes.status, headers });
      }
    }

    if (pathname === '/offline') {
      return html(() => errorPage(t, userTheme), setLangCookie, isHttps);
    }

    if (pathname === '/' && method === 'GET') {
      const user = await getUserFromRequest(env, request);
      if (user) return redirect('/feed', request, setLangCookie);
      const signedIn = await getSignedInUserIds(env, request);
      return html(() => loginPage(t, userTheme, false, telegramLoginHref(env), '', '/accountlist', true, signedIn), setLangCookie, isHttps);
    }

    if (pathname === '/') {
      const user = await getUserFromRequest(env, request);
      return redirect(user ? '/feed' : '/login', request, setLangCookie);
    }

    if (pathname === '/login' && method === 'GET') {
      const addMode = url.searchParams.get('add') === '1';
      const user = await getUserFromRequest(env, request);
      if (user && !addMode) return redirect('/feed', request, setLangCookie);
      const isAdd = Boolean(user && addMode);
      const backHref = isAdd ? sanitizeAuthReturnTo(url.searchParams.get('returnTo'), request, url, '/accountlist') : '/accountlist';
      const hideTgInAddMode = isAdd && (await hasDeviceLinkedTelegramAccount(env, request));
      const tgHref = hideTgInAddMode ? '' : telegramLoginHref(env, isAdd ? backHref : '');
      const tgErrCode = (url.searchParams.get('tg_err') || '').trim();
      let initialError = '';
      if (tgErrCode === 'expired') initialError = t.auth.telegramSessionExpired;
      else if (tgErrCode === 'limit') initialError = t.auth.errAccountsLimitReached;
      else if (tgErrCode === 'rate') initialError = t.auth.errTooManyIpAttempts(10);
      else if (tgErrCode === 'already_added') initialError = t.auth.telegramAlreadyLinked;
      else if (tgErrCode) initialError = t.auth.telegramAuthFailed;
      const signedIn = await getSignedInUserIds(env, request);
      return html(() => loginPage(t, userTheme, isAdd, tgHref, initialError, backHref, false, signedIn), setLangCookie, isHttps);
    }

    if (pathname === '/register' && method === 'GET') {
      const addMode = url.searchParams.get('add') === '1';
      const user = await getUserFromRequest(env, request);
      if (user && !addMode) return redirect('/feed', request, setLangCookie);
      const isAdd = Boolean(user && addMode);
      const backHref = isAdd ? sanitizeAuthReturnTo(url.searchParams.get('returnTo'), request, url, '/accountlist') : '/accountlist';
      const hideTgInAddMode = isAdd && (await hasDeviceLinkedTelegramAccount(env, request));
      const tgHref = hideTgInAddMode ? '' : telegramLoginHref(env, isAdd ? backHref : '');
      return html(() => registerPage(t, userTheme, isAdd, tgHref, backHref), setLangCookie, isHttps);
    }

    if (pathname === TELEGRAM_LOGIN_PATH && method === 'GET') {
      const user = await getUserFromRequest(env, request);
      const isAdd = Boolean(user && url.searchParams.get('add') === '1');
      if (user && !isAdd) return redirect('/feed', request, setLangCookie);
      const returnTo = isAdd ? sanitizeAuthReturnTo(url.searchParams.get('returnTo'), request, url, '/accountlist') : '';
      const loginHref = isAdd ? `/login?add=1&returnTo=${encodeURIComponent(returnTo)}` : '/login';
      const hidden = isAdd && (await hasDeviceLinkedTelegramAccount(env, request));
      const tg = hidden ? { bot: '', authUrl: '' } : prepareTelegramLogin(env, request, url, isAdd);
      if (!tg.bot) return redirect(loginHref, request, setLangCookie);
      return html(() => telegramLoginPage(tg.bot, tg.authUrl, loginHref, t, userTheme), setLangCookie, isHttps, 200, tg.stateCookie);
    }

    if (pathname === '/auth/telegram' && method === 'GET') {
      return handleTelegramCallback(request, env, url, false);
    }

    if (pathname === '/auth/telegram/add' && method === 'GET') {
      return handleTelegramCallback(request, env, url, true);
    }

    if (pathname === '/auth/telegram/complete' && method === 'GET') {
      const pendingState = await getPendingTelegramRegistration(request, env);
      if (!pendingState) {
        return redirect('/login?tg_err=expired', request, setLangCookie);
      }
      return html(
        () =>
          telegramCompletePage(
            pendingState.pending,
            pendingState.usernameStatus,
            pendingState.suggestedUsername,
            t,
            userTheme,
          ),
        setLangCookie,
        isHttps,
      );
    }

    if ((pathname === '/useraccept' || pathname === '/terms' || pathname === '/useraccept.ts') && method === 'GET') {
      return html(() => userAcceptPage(t, userTheme), setLangCookie, isHttps);
    }

    if (pathname === '/feed' && method === 'GET') {
      const user = await getUserFromRequest(env, request);
      if (!user) return redirect('/login', request, setLangCookie);
      await pruneExpiredStories(env);
      const [feedData, storiesFeed] = await Promise.all([
        getPersonalizedFeed(env, user.id),
        getStoriesFeedForUser(env, user.id, hasAdminPermission(user, env, 'posts.delete')),
      ]);
      return html(
        () => feedPage(
          feedData,
          user,
          t,
          userTheme,
          hasAdminPermission(user, env, 'posts.delete'),
          hasAdminPermission(user, env, 'posts.edit'),
          storiesFeed,
        ),
        setLangCookie,
        isHttps,
      );
    }

    if (pathname === '/explore' && method === 'GET') {
      const user = await getUserFromRequest(env, request);
      if (!user) return redirect('/login', request, setLangCookie);
      const tagParam = url.searchParams.get('tag') || 'all';
      const exploreData = await getPersonalizedExplore(env, user.id, tagParam);
      return html(
        () => explorePage(exploreData, user, t, userTheme, hasAdminPermission(user, env, 'posts.delete'), hasAdminPermission(user, env, 'posts.edit')),
        setLangCookie,
        isHttps,
      );
    }

    if ((pathname === '/exploremusic' || pathname === '/exploremusic.ts') && method === 'GET') {
      const user = await getUserFromRequest(env, request);
      if (!user) return redirect('/login', request, setLangCookie);
      const rawTrackId = (url.searchParams.get('trackId') || '').trim();
      if (!isValidItunesTrackId(rawTrackId)) {
        return html(
          () =>
            exploreMusicPage(
              {
                trackId: '',
                title: '',
                artist: '',
                artworkUrl: '',
                previewUrl: '',
                trackViewUrl: '',
                totalCount: 0,
                posts: [],
                hasMore: false,
                nextCursor: null,
                notFound: true,
              },
              user,
              t,
              userTheme,
            ),
          setLangCookie,
          isHttps,
          400,
        );
      }
      const [dbResult, itunesMeta] = await Promise.all([
        getPostsByMusicId(env, rawTrackId, null, 24),
        lookupItunesTrackMeta(rawTrackId),
      ]);
      const title = itunesMeta?.title || dbResult.fallbackMeta?.title || '';
      const artist = itunesMeta?.artist || dbResult.fallbackMeta?.artist || '';
      const artworkUrl = itunesMeta?.artworkUrl || '';
      const previewUrl = itunesMeta?.previewUrl || '';
      const trackViewUrl = itunesMeta?.trackViewUrl || `https://music.apple.com/us/song/${encodeURIComponent(rawTrackId)}`;
      return html(
        () =>
          exploreMusicPage(
            {
              trackId: rawTrackId,
              title,
              artist,
              artworkUrl,
              previewUrl,
              trackViewUrl,
              totalCount: dbResult.total_count,
              posts: dbResult.posts,
              hasMore: dbResult.has_more,
              nextCursor: dbResult.next_cursor,
            },
            user,
            t,
            userTheme,
          ),
        setLangCookie,
        isHttps,
      );
    }

    if ((pathname === '/exploretag' || pathname === '/exploretag.ts' || pathname === '/hashtag') && method === 'GET') {
      const user = await getUserFromRequest(env, request);
      if (!user) return redirect('/login', request, setLangCookie);
      const normalizedTag = normalizeHashtag(url.searchParams.get('tag') || '');
      if (!normalizedTag) {
        return html(
          () =>
            exploreTagPage(
              {
                tag: '',
                coverImageKey: '',
                totalCount: 0,
                posts: [],
                hasMore: false,
                nextCursor: null,
                notFound: true,
              },
              user,
              t,
              userTheme,
            ),
          setLangCookie,
          isHttps,
          400,
        );
      }
      const dbResult = await getPostsByHashtag(env, normalizedTag, null, 24);
      return html(
        () =>
          exploreTagPage(
            {
              tag: normalizedTag,
              coverImageKey: dbResult.cover_image_key,
              totalCount: dbResult.total_count,
              posts: dbResult.posts,
              hasMore: dbResult.has_more,
              nextCursor: dbResult.next_cursor,
            },
            user,
            t,
            userTheme,
          ),
        setLangCookie,
        isHttps,
      );
    }

    if (pathname === '/profile' && method === 'GET') {
      const user = await getUserFromRequest(env, request);
      if (!user) return redirect('/login', request, setLangCookie);
      return redirect(`/u/${encodeURIComponent(user.username)}`, request, setLangCookie);
    }

    if (pathname === '/settings' && method === 'GET') {
      const user = await getUserFromRequest(env, request);
      if (!user) return redirect('/login', request, setLangCookie);
      const settingsBackHref = sanitizeAuthReturnTo(url.searchParams.get('returnTo'), request, url, '/profile');
      const safeSettingsBack = url.searchParams.has('returnTo') ? settingsBackHref : '/profile';
      return html(() => settingsPage(user, t, userTheme, safeSettingsBack), setLangCookie, isHttps);
    }

    if ((pathname === '/activity' || pathname === '/activity.ts') && method === 'GET') {
      const user = await getUserFromRequest(env, request);
      if (!user) return redirect('/login', request, setLangCookie);
      const summary = await getActivitySummary(env, user.id);
      const rawSec = (url.searchParams.get('section') || '').trim();
      const validSec: ActivitySection | null =
        rawSec === 'likes' ||
        rawSec === 'comment_likes' ||
        rawSec === 'comments' ||
        rawSec === 'follows' ||
        rawSec === 'posts' ||
        rawSec === 'history'
          ? rawSec
          : null;
      return html(() => activityPage(user, summary, validSec, t, userTheme), setLangCookie, isHttps);
    }

    if ((pathname === '/accountlist' || pathname === '/accountlist.ts') && method === 'GET') {
      const user = await getUserFromRequest(env, request);
      if (!user) return redirect('/login', request, setLangCookie);
      const { accounts, syncCookie } = await getSavedAccountsForPage(env, request, user);
      return html(() => accountListPage(accounts, t, userTheme), setLangCookie, isHttps, 200, syncCookie);
    }

    if ((pathname === '/messages' || pathname === '/messages.ts') && method === 'GET') {
      const user = await getUserFromRequest(env, request);
      if (!user) return redirect('/login', request, setLangCookie);
      const chatData = await getChatPageData(env, user, undefined, ctx);
      return html(() => messagesPage(chatData, user, t, userTheme, userTimeZone), setLangCookie, isHttps);
    }

    if ((pathname === '/requests' || pathname === '/requests.ts') && method === 'GET') {
      const user = await getUserFromRequest(env, request);
      if (!user) return redirect('/login', request, setLangCookie);
      const reqData = await getRequestsPageData(env, user);
      return html(() => requestsPage(reqData, user, t, userTheme, userTimeZone), setLangCookie, isHttps);
    }

    if (pathname.startsWith('/requests/') && method === 'GET') {
      const user = await getUserFromRequest(env, request);
      if (!user) return redirect('/login', request, setLangCookie);
      const decodedTarget = safeDecode(pathname.slice('/requests/'.length));
      if (decodedTarget === null) return new Response('Bad Request', { status: 400 });
      const targetUsername = decodedTarget.replace(/\/+$/, '').trim();
      if (!targetUsername) return redirect('/requests', request, setLangCookie);
      const reqData = await getRequestsPageData(env, user, targetUsername);
      if (reqData.notFound) return redirect('/requests', request, setLangCookie);
      return html(() => requestsPage(reqData, user, t, userTheme, userTimeZone), setLangCookie, isHttps);
    }

    if ((pathname === '/notifications' || pathname === '/notifications.ts') && method === 'GET') {
      const user = await getUserFromRequest(env, request);
      if (!user) return redirect('/login', request, setLangCookie);
      const items = await getUserNotifications(env, user.id);
      await markAllNotificationsRead(env, user.id);
      return html(() => notificationsPage(items, user, t, userTheme), setLangCookie, isHttps);
    }

    if (pathname.startsWith('/messages/') && method === 'GET') {
      const user = await getUserFromRequest(env, request);
      if (!user) return redirect('/login', request, setLangCookie);
      const decodedTarget = safeDecode(pathname.slice('/messages/'.length));
      if (decodedTarget === null) return new Response('Bad Request', { status: 400 });
      const targetUsername = decodedTarget.replace(/\/+$/, '').trim();
      if (!targetUsername) return redirect('/messages', request, setLangCookie);
      const chatData = await getChatPageData(env, user, targetUsername, ctx);
      if (chatData.redirectToRequest) return redirect(chatData.redirectToRequest, request, setLangCookie);
      if (chatData.notFound) return redirect('/messages', request, setLangCookie);
      return html(() => messagesPage(chatData, user, t, userTheme, userTimeZone), setLangCookie, isHttps);
    }

    if ((pathname === '/publishpost' || pathname === '/publishpost.ts') && method === 'GET') {
      const user = await getUserFromRequest(env, request);
      if (!user) return redirect('/login', request, setLangCookie);
      return html(() => publishPostPage(user, t, userTheme), setLangCookie, isHttps);
    }

    if (pathname.startsWith('/editpost/') && method === 'GET') {
      const user = await getUserFromRequest(env, request);
      if (!user) return redirect('/login', request, setLangCookie);
      const rawId = pathname.slice('/editpost/'.length).replace(/\/+$/, '');
      const editPostId = /^\d+$/.test(rawId) ? parseInt(rawId, 10) : 0;
      if (!editPostId || editPostId <= 0) return redirect('/feed', request, setLangCookie);
      const editablePost = await getEditablePostForUser(env, editPostId, user.id, hasAdminPermission(user, env, 'posts.edit'));
      if (!editablePost) return redirect('/feed', request, setLangCookie);
      return html(() => publishPostPage(user, t, userTheme, editablePost), setLangCookie, isHttps);
    }

    if ((pathname === '/publishmenu' || pathname === '/publishmenu.ts') && method === 'GET') {
      const user = await getUserFromRequest(env, request);
      if (!user) return redirect('/login', request, setLangCookie);
      const isStoryMode = url.searchParams.get('mode') === 'story';
      return html(() => publishMenuPage(user, t, userTheme, isStoryMode), setLangCookie, isHttps);
    }

    if ((pathname === '/publishstories' || pathname === '/publishstories.ts') && method === 'GET') {
      const user = await getUserFromRequest(env, request);
      if (!user) return redirect('/login', request, setLangCookie);
      return html(() => publishStoriesPage(user, t, userTheme), setLangCookie, isHttps);
    }

    if (pathname.startsWith('/u/') && method === 'GET') {
      const rest = pathname.slice(3);
      const sublistMatch = /^([^\/]+)\/sublist(?:\.ts)?$/i.exec(rest);
      if (sublistMatch) {
        const decodedSub = safeDecode(sublistMatch[1]);
        if (decodedSub === null) return new Response('Bad Request', { status: 400 });
        const sublistUsername = decodedSub.toLowerCase().trim();
        const currentUser = await getUserFromRequest(env, request);
        const targetUser = await env.DB.prepare(
          'SELECT id, username, display_name, bio, avatar_key, is_verified, created_at FROM users WHERE username = ?',
        )
          .bind(sublistUsername)
          .first<User>();
        if (!targetUser) {
          return html(() => userNotFoundPage(t, userTheme), setLangCookie, isHttps, 404);
        }
        const [followers, followingUsers] = await Promise.all([
          getFollowersList(env, targetUser.id, currentUser?.id),
          getFollowingList(env, targetUser.id, currentUser?.id),
        ]);
        return html(() => sublistPage(targetUser, followers, followingUsers, currentUser, t, userTheme), setLangCookie, isHttps);
      }
      const subslistMatch = /^([^\/]+)\/subslist(?:\.ts)?$/i.exec(rest);
      if (subslistMatch) {
        const decodedSubs = safeDecode(subslistMatch[1]);
        if (decodedSubs === null) return new Response('Bad Request', { status: 400 });
        const subslistUsername = decodedSubs.toLowerCase().trim();
        const currentUser = await getUserFromRequest(env, request);
        const targetUser = await env.DB.prepare(
          'SELECT id, username, display_name, bio, avatar_key, is_verified, created_at FROM users WHERE username = ?',
        )
          .bind(subslistUsername)
          .first<User>();
        if (!targetUser) {
          return html(() => userNotFoundPage(t, userTheme), setLangCookie, isHttps, 404);
        }
        const [subsFollowers, followingUsers] = await Promise.all([
          getFollowersList(env, targetUser.id, currentUser?.id),
          getFollowingList(env, targetUser.id, currentUser?.id),
        ]);
        return html(() => subslistPage(targetUser, subsFollowers, followingUsers, currentUser, t, userTheme), setLangCookie, isHttps);
      }

      const editprofileMatch = /^([^\/]+)\/editprofile(?:\.ts)?$/i.exec(rest);
      if (editprofileMatch) {
        const decodedEdit = safeDecode(editprofileMatch[1]);
        if (decodedEdit === null) return new Response('Bad Request', { status: 400 });
        const requestedUsername = decodedEdit.toLowerCase().trim();
        const currentUser = await getUserFromRequest(env, request);
        if (!currentUser) {
          return redirect('/login', request, setLangCookie);
        }
        const isSelfEdit = currentUser.username.toLowerCase() === requestedUsername;
        const canAdminEditProfile = hasAdminPermission(currentUser, env, 'users.edit');
        if (!isSelfEdit && !canAdminEditProfile) {
          return redirect(`/u/${encodeURIComponent(currentUser.username)}/editprofile`, request, setLangCookie);
        }
        const profile = await getProfileData(env, isSelfEdit ? currentUser.username : requestedUsername, currentUser.id, false);
        if (!profile) {
          return html(() => userNotFoundPage(t, userTheme), setLangCookie, isHttps, 404);
        }
        profile.can_admin_edit_profile = canAdminEditProfile;
        return html(() => editProfilePage(profile, t, userTheme), setLangCookie, isHttps);
      }

      const decodedProfile = safeDecode(rest);
      if (decodedProfile === null) return new Response('Bad Request', { status: 400 });
      const targetUsername = decodedProfile.toLowerCase().trim();
      const currentUser = await getUserFromRequest(env, request);
      const profile = await getProfileData(env, targetUsername, currentUser?.id);
      if (!profile) {
        return html(() => userNotFoundPage(t, userTheme), setLangCookie, isHttps, 404);
      }
      profile.is_admin = hasAdminPermission(currentUser, env, 'posts.delete');
      profile.can_admin_edit = hasAdminPermission(currentUser, env, 'posts.edit');
      profile.can_admin_edit_profile = hasAdminPermission(currentUser, env, 'users.edit');
      let savedAccounts: import('./types').SavedAccountItem[] = [];
      let accountSyncCookie: string | undefined;
      if (profile.is_owner && currentUser) {
        const saved = await getSavedAccountsForPage(env, request, currentUser);
        savedAccounts = saved.accounts;
        accountSyncCookie = saved.syncCookie;
      }
      return html(() => profilePage(profile, t, userTheme, savedAccounts), setLangCookie, isHttps, 200, accountSyncCookie);
    }

    if (pathname.startsWith('/media/') && (method === 'GET' || method === 'HEAD')) {
      const key = safeDecode(pathname.slice('/media/'.length));
      if (key === null) {
        return new Response('Bad Request', { status: 400 });
      }
      const isDmMedia = key.startsWith('dm/');
      if (
        !key ||
        key.includes('..') ||
        key.includes('\\') ||
        /[\x00-\x1f\x7f]/.test(key) ||
        (!key.startsWith('posts/') && !key.startsWith('avatars/') && !key.startsWith('stories/') && !isDmMedia)
      ) {
        return new Response('Not Found', { status: 404 });
      }
      if (isDmMedia) {
        const user = await getUserFromRequest(env, request);
        if (!user) return new Response('Unauthorized', { status: 401 });
        const allowed = await canAccessDmMedia(env, user.id, key);
        if (!allowed) return new Response('Forbidden', { status: 403 });
      }

      const rawVariant = url.searchParams.get('v');
      const variant =
        !isDmMedia &&
        (rawVariant === 'thumb' || rawVariant === 'full') &&
        key.startsWith('posts/') &&
        key.endsWith('.webp') &&
        !key.endsWith('_thumb.webp') &&
        !key.endsWith('_full.webp')
          ? rawVariant
          : null;
      const resolvedKey = variant ? `${key.slice(0, -5)}_${variant}.webp` : key;
      const isDownload = url.searchParams.get('download') === '1' && key.startsWith('posts/');
      const ifNoneMatch = request.headers.get('If-None-Match');

      const edgeCache = !isDmMedia
        ? (globalThis as unknown as { caches?: { default?: Cache } }).caches?.default || null
        : null;
      const edgeCacheUrl = buildPublicMediaEdgeCacheUrl(resolvedKey, isDownload);

      if (edgeCache && method === 'GET') {
        try {
          const cachedRes = await edgeCache.match(edgeCacheUrl);
          if (cachedRes) {
            const cachedEtag = cachedRes.headers.get('etag');
            if (ifNoneMatch && cachedEtag && ifNoneMatch === cachedEtag) {
              return new Response(null, { status: 304, headers: cachedRes.headers });
            }
            return cachedRes;
          }
        } catch {}
      }

      let object = await env.STORAGE.get(resolvedKey);
      if (!object && variant) {
        object = await env.STORAGE.get(key);
      }
      if (!object) return new Response('Not Found', { status: 404 });

      const headers = new Headers();
      object.writeHttpMetadata(headers);
      if (object.httpEtag) {
        headers.set('etag', object.httpEtag);
      }
      if (isDmMedia) {
        headers.set('Cache-Control', 'private, no-store');
        headers.set('CDN-Cache-Control', 'private, no-store');
        headers.set('Vary', 'Cookie');
      } else {
        const mediaCacheControl = key.startsWith('stories/')
          ? PUBLIC_STORY_CACHE_CONTROL
          : PUBLIC_MEDIA_CACHE_CONTROL;
        headers.set('Cache-Control', mediaCacheControl);
        headers.set('CDN-Cache-Control', mediaCacheControl);
      }
      headers.set('X-Content-Type-Options', 'nosniff');
      headers.set('Content-Security-Policy', "default-src 'none'");
      if (!headers.has('Content-Type')) {
        headers.set('Content-Type', 'application/octet-stream');
      }
      if (isDownload) {
        const ct = (headers.get('Content-Type') || '').toLowerCase();
        const ext = ct.includes('png') ? 'png' : ct.includes('webp') ? 'webp' : ct.includes('gif') ? 'gif' : 'jpg';
        headers.set('Content-Disposition', `attachment; filename="photogram-photo.${ext}"`);
      }

      if (!isDmMedia && ifNoneMatch && object.httpEtag && ifNoneMatch === object.httpEtag) {
        return new Response(null, { status: 304, headers });
      }

      if (method === 'HEAD') {
        return new Response(null, { headers });
      }

      const response = new Response(object.body, { headers });
      if (edgeCache) {
        try {
          const putTask = edgeCache.put(edgeCacheUrl, response.clone()).catch(() => {});
          if (ctx && typeof ctx.waitUntil === 'function') {
            ctx.waitUntil(putTask);
          } else {
            void putTask;
          }
        } catch {}
      }
      return response;
    }

    if (pathname === '/api/auth/login' && method === 'POST') {
      return handleLogin(request, env);
    }

    if (pathname === '/api/auth/register' && method === 'POST') {
      return handleRegister(request, env);
    }

    if (pathname === '/api/auth/telegram/complete' && method === 'POST') {
      return handleTelegramComplete(request, env);
    }

    if (pathname === '/api/auth/telegram/avatar-preview' && method === 'GET') {
      return handleTelegramAvatarPreview(request, env);
    }

    if (pathname === '/api/auth/logout' && method === 'POST') {
      return handleLogout(request, env);
    }

    if (pathname === '/api/auth/password-kdf' && method === 'POST') {
      return handlePasswordKdf(request, env);
    }

    if (pathname === '/api/auth/upgrade-password' && method === 'POST') {
      return handleUpgradePassword(request, env);
    }

    if (pathname === '/api/auth/change-password' && method === 'POST') {
      return handleChangePassword(request, env);
    }

    if (pathname === '/api/auth/switch-account' && method === 'POST') {
      return handleSwitchAccount(request, env);
    }

    if (pathname === '/api/auth/remove-account' && method === 'POST') {
      return handleRemoveAccount(request, env);
    }

    if (pathname === '/api/auth/delete-account' && method === 'POST') {
      return handleDeleteAccount(request, env);
    }

    if (pathname === '/api/profile/update' && method === 'POST') {
      return handleUpdateProfile(request, env);
    }

    if (pathname === '/api/profile/avatar' && method === 'POST') {
      return handleUploadAvatar(request, env);
    }

    if (pathname === '/api/profile/avatar/delete' && method === 'POST') {
      return handleDeleteAvatar(request, env);
    }

    if (pathname === '/api/posts/create' && method === 'POST') {
      return handleCreatePost(request, env);
    }

    if (pathname === '/api/posts/update' && method === 'POST') {
      return handleUpdatePost(request, env);
    }

    if (pathname === '/api/itunes/chart' && method === 'GET') {
      return handleItunesChart(request, env);
    }

    if (pathname === '/api/itunes/search' && method === 'GET') {
      return handleItunesSearch(request, env);
    }

    if (pathname.startsWith('/api/itunes/stream/') && method === 'GET') {
      const trackId = pathname.slice('/api/itunes/stream/'.length).replace(/\/+$/, '');
      return handleItunesStream(request, env, trackId);
    }

    if (pathname.startsWith('/emoji/ios/') && method === 'GET') {
      return handleIosEmoji(env, pathname.slice('/emoji/ios/'.length), url.origin, ctx);
    }

    if (pathname.startsWith('/api/itunes/cover/') && method === 'GET') {
      const coverId = pathname.slice('/api/itunes/cover/'.length).replace(/\/+$/, '');
      return handleItunesCover(request, env, coverId, ctx);
    }

    if (pathname === '/api/klipy/trending' && method === 'GET') {
      return handleKlipyTrending(request, env);
    }

    if (pathname === '/api/klipy/search' && method === 'GET') {
      return handleKlipySearch(request, env);
    }

    if (pathname === '/api/exploremusic' && method === 'GET') {
      const user = await getUserFromRequest(env, request);
      if (!user) {
        return new Response(JSON.stringify({ error: 'Unauthorized' }), {
          status: 401,
          headers: { 'Content-Type': 'application/json', 'Cache-Control': 'private, no-store' },
        });
      }
      const allowed = await consumeRateLimitAtomic(env, `exploremusic:${user.id}`, 60, 60);
      if (!allowed) {
        return new Response(JSON.stringify({ error: 'Too many requests' }), {
          status: 429,
          headers: { 'Content-Type': 'application/json', 'Cache-Control': 'private, no-store' },
        });
      }
      const rawTrackId = (url.searchParams.get('trackId') || '').trim();
      if (!isValidItunesTrackId(rawTrackId)) {
        return new Response(JSON.stringify({ error: 'Invalid trackId' }), {
          status: 400,
          headers: { 'Content-Type': 'application/json', 'Cache-Control': 'private, no-store' },
        });
      }
      const rawCursor = url.searchParams.get('cursor');
      const parsedCursor = rawCursor ? parsePositiveId(rawCursor) : null;
      if (rawCursor && !parsedCursor) {
        return new Response(JSON.stringify({ error: 'Invalid cursor' }), {
          status: 400,
          headers: { 'Content-Type': 'application/json', 'Cache-Control': 'private, no-store' },
        });
      }
      const resData = await getPostsByMusicId(env, rawTrackId, parsedCursor, 24);
      return new Response(
        JSON.stringify({
          posts: resData.posts,
          total_count: resData.total_count,
          has_more: resData.has_more,
          next_cursor: resData.next_cursor,
        }),
        {
          status: 200,
          headers: { 'Content-Type': 'application/json', 'Cache-Control': 'private, no-store' },
        },
      );
    }

    if (pathname === '/api/exploretag' && method === 'GET') {
      const user = await getUserFromRequest(env, request);
      if (!user) {
        return new Response(JSON.stringify({ error: 'Unauthorized' }), {
          status: 401,
          headers: { 'Content-Type': 'application/json', 'Cache-Control': 'private, no-store' },
        });
      }
      const allowed = await consumeRateLimitAtomic(env, `exploretag:${user.id}`, 60, 60);
      if (!allowed) {
        return new Response(JSON.stringify({ error: 'Too many requests' }), {
          status: 429,
          headers: { 'Content-Type': 'application/json', 'Cache-Control': 'private, no-store' },
        });
      }
      const normalizedTag = normalizeHashtag(url.searchParams.get('tag') || '');
      if (!normalizedTag) {
        return new Response(JSON.stringify({ error: 'Invalid tag' }), {
          status: 400,
          headers: { 'Content-Type': 'application/json', 'Cache-Control': 'private, no-store' },
        });
      }
      const rawCursor = url.searchParams.get('cursor');
      const parsedCursor = rawCursor ? parsePositiveId(rawCursor) : null;
      if (rawCursor && !parsedCursor) {
        return new Response(JSON.stringify({ error: 'Invalid cursor' }), {
          status: 400,
          headers: { 'Content-Type': 'application/json', 'Cache-Control': 'private, no-store' },
        });
      }
      const resData = await getPostsByHashtag(env, normalizedTag, parsedCursor, 24);
      return new Response(
        JSON.stringify({
          tag: resData.tag,
          posts: resData.posts,
          total_count: resData.total_count,
          has_more: resData.has_more,
          next_cursor: resData.next_cursor,
        }),
        {
          status: 200,
          headers: { 'Content-Type': 'application/json', 'Cache-Control': 'private, no-store' },
        },
      );
    }

    if (pathname === '/api/posts/delete' && method === 'POST') {
      return handleDeletePost(request, env);
    }

    if (pathname === '/api/posts/like' && method === 'POST') {
      return handleToggleLike(request, env);
    }

    if (pathname === '/api/users/search' && method === 'GET') {
      return handleSearchUsers(request, env);
    }

    if (pathname === '/api/users/resolve-mentions' && method === 'POST') {
      return handleResolveMentions(request, env);
    }

    if ((pathname === '/api/profile/follow' || pathname === '/api/users/follow') && method === 'POST') {
      return handleToggleFollow(request, env);
    }

    if (pathname === '/api/client-error' && method === 'POST') {
      return handleClientError(env, request);
    }

    if (pathname === '/api/telemetry' && method === 'POST') {
      const user = await getUserFromRequest(env, request);
      if (!user) {
        return new Response(JSON.stringify({ error: 'Unauthorized' }), {
          status: 401,
          headers: { 'Content-Type': 'application/json' },
        });
      }
      const parsed = await readJsonWithLimit<{ events?: unknown }>(request, 16384);
      if (!parsed.ok) {
        return new Response(JSON.stringify({ error: parsed.status === 413 ? 'Payload too large' : 'Bad request' }), {
          status: parsed.status,
          headers: { 'Content-Type': 'application/json' },
        });
      }
      const result = await handleTelemetryBatch(env, user.id, parsed.data?.events);
      return new Response(
        JSON.stringify(result.ok ? { success: true, accepted: result.accepted || 0 } : { error: result.error || 'Bad request' }),
        {
          status: result.status,
          headers: { 'Content-Type': 'application/json' },
        }
      );
    }

    if (pathname === '/api/recommendations/feed' && method === 'GET') {
      const user = await getUserFromRequest(env, request);
      if (!user) {
        return new Response(JSON.stringify({ error: 'Unauthorized' }), {
          status: 401,
          headers: { 'Content-Type': 'application/json', 'Cache-Control': 'private, no-store' },
        });
      }
      const allowed = await consumeRateLimitAtomic(env, `feed:user:${user.id}`, 60, 60);
      if (!allowed) {
        return new Response(JSON.stringify({ error: 'Too many requests' }), {
          status: 429,
          headers: { 'Content-Type': 'application/json', 'Cache-Control': 'private, no-store' },
        });
      }
      const cursor = url.searchParams.get('cursor') || undefined;
      const limit = parseInt(url.searchParams.get('limit') || '20', 10);
      const data = await getPersonalizedFeedPage(env, user.id, cursor, limit);
      return new Response(JSON.stringify(data), {
        headers: { 'Content-Type': 'application/json', 'Cache-Control': 'private, no-store' },
      });
    }

    if (pathname === '/api/recommendations/explore' && method === 'GET') {
      const user = await getUserFromRequest(env, request);
      if (!user) {
        return new Response(JSON.stringify({ error: 'Unauthorized' }), {
          status: 401,
          headers: { 'Content-Type': 'application/json', 'Cache-Control': 'private, no-store' },
        });
      }
      const allowed = await consumeRateLimitAtomic(env, `explore:user:${user.id}`, 60, 60);
      if (!allowed) {
        return new Response(JSON.stringify({ error: 'Too many requests' }), {
          status: 429,
          headers: { 'Content-Type': 'application/json', 'Cache-Control': 'private, no-store' },
        });
      }
      const tag = (url.searchParams.get('tag') || 'all').slice(0, 40);
      const limit = parseInt(url.searchParams.get('limit') || '18', 10);
      const cursor = url.searchParams.get('cursor') || undefined;
      const data = await getPersonalizedExplore(env, user.id, tag, limit, cursor);
      return new Response(JSON.stringify(data), {
        headers: { 'Content-Type': 'application/json', 'Cache-Control': 'private, no-store' },
      });
    }

    if (pathname === '/api/posts/get' && method === 'GET') {
      return handleGetPost(request, env);
    }

    if (pathname === '/api/stories/create' && method === 'POST') {
      return handleCreateStory(request, env);
    }

    if (pathname === '/api/stories/feed' && method === 'GET') {
      return handleGetStoriesFeed(request, env);
    }

    if (pathname === '/api/stories/rings' && method === 'GET') {
      return handleGetStoryRings(request, env, url);
    }

    if (pathname === '/api/stories/user' && method === 'GET') {
      return handleGetUserStories(request, env, url);
    }

    if (pathname === '/api/stories/view' && method === 'POST') {
      return handleMarkStoryViewed(request, env, ctx);
    }

    if (pathname === '/api/stories/like' && method === 'POST') {
      return handleToggleStoryLike(request, env, ctx);
    }

    if (pathname === '/api/stories/delete' && method === 'POST') {
      return handleDeleteStory(request, env);
    }

    if (pathname === '/api/stories/viewers' && method === 'GET') {
      return handleGetStoryViewers(request, env, url);
    }

    if (pathname === '/api/posts/related' && method === 'GET') {
      const user = await getUserFromRequest(env, request);
      const rlKey = user ? `related:u:${user.id}` : `related:ip:${getClientIp(request)}`;
      const allowed = await consumeRateLimitAtomic(env, rlKey, 40, 60);
      if (!allowed) {
        return new Response(JSON.stringify({ error: 'Too many requests' }), {
          status: 429,
          headers: { 'Content-Type': 'application/json' },
        });
      }
      const postId = parsePositiveId(url.searchParams.get('post_id'));
      if (!postId) {
        return new Response(JSON.stringify({ posts: [] }), {
          headers: { 'Content-Type': 'application/json' },
        });
      }
      const related = await getRelatedPosts(env, postId, user?.id || 0, 6);
      return new Response(JSON.stringify({ posts: related }), {
        headers: { 'Content-Type': 'application/json' },
      });
    }

    if (pathname === '/api/recommendations/users' && method === 'GET') {
      const user = await getUserFromRequest(env, request);
      if (!user) {
        return new Response(JSON.stringify({ error: 'Unauthorized' }), {
          status: 401,
          headers: { 'Content-Type': 'application/json' },
        });
      }
      const allowed = await consumeRateLimitAtomic(env, `recusers:u:${user.id}`, 40, 60);
      if (!allowed) {
        return new Response(JSON.stringify({ error: 'Too many requests' }), {
          status: 429,
          headers: { 'Content-Type': 'application/json' },
        });
      }
      const users = await getRecommendedUsers(env, user.id, 8);
      return new Response(JSON.stringify({ users }), {
        headers: { 'Content-Type': 'application/json' },
      });
    }

    if (pathname === '/api/authors/similar' && method === 'GET') {
      const user = await getUserFromRequest(env, request);
      const rlKey = user ? `similar:u:${user.id}` : `similar:ip:${getClientIp(request)}`;
      const allowed = await consumeRateLimitAtomic(env, rlKey, 40, 60);
      if (!allowed) {
        return new Response(JSON.stringify({ error: 'Too many requests' }), {
          status: 429,
          headers: { 'Content-Type': 'application/json' },
        });
      }
      const authorId = parsePositiveId(url.searchParams.get('author_id'));
      if (!authorId) {
        return new Response(JSON.stringify({ users: [] }), {
          headers: { 'Content-Type': 'application/json' },
        });
      }
      const similar = await getSimilarAuthors(env, authorId, user?.id || 0, 6);
      return new Response(JSON.stringify({ users: similar }), {
        headers: { 'Content-Type': 'application/json' },
      });
    }

    if (pathname === '/api/posts/comments' && method === 'GET') {
      return handleGetComments(request, env);
    }

    if (pathname === '/api/posts/comment' && method === 'POST') {
      return handleCreateComment(request, env);
    }

    if (pathname === '/api/posts/comment/delete' && method === 'POST') {
      return handleDeleteComment(request, env);
    }

    if (pathname === '/api/posts/comment/like' && method === 'POST') {
      return handleToggleCommentLike(request, env);
    }

    if (pathname === '/api/posts/likes' && method === 'GET') {
      return handleGetPostLikes(request, env, url);
    }

    if (pathname === '/api/posts/comment/likes' && method === 'GET') {
      return handleGetCommentLikes(request, env, url);
    }

    if (pathname === '/api/posts/comment/pin' && method === 'POST') {
      return handleToggleCommentPin(request, env);
    }

    if (pathname === '/api/realtime/ws' && method === 'GET') {
      return handleRealtimeWs(request, env, url);
    }

    if (pathname === '/api/messages/conversations' && method === 'GET') {
      return handleGetConversations(request, env, ctx);
    }

    if (pathname === '/api/messages/start' && method === 'POST') {
      return handleStartConversation(request, env);
    }

    if (pathname === '/api/messages/list' && method === 'GET') {
      return handleGetMessages(request, env, url, ctx);
    }

    if (pathname === '/api/messages/poll' && method === 'GET') {
      return handlePollMessages(request, env, url);
    }

    if (pathname === '/api/messages/send' && method === 'POST') {
      return handleSendMessage(request, env, ctx);
    }

    if (pathname === '/api/messages/read' && method === 'POST') {
      return handleMarkRead(request, env, ctx);
    }

    if (pathname === '/api/messages/listened' && method === 'POST') {
      return handleMarkListened(request, env, ctx);
    }

    if (pathname === '/api/messages/delete' && method === 'POST') {
      return handleDeleteMessage(request, env, ctx);
    }

    if (pathname === '/api/messages/conversation/delete' && method === 'POST') {
      return handleDeleteConversation(request, env, ctx);
    }

    if (pathname === '/api/messages/conversation/clear' && method === 'POST') {
      return handleClearConversationHistory(request, env, ctx);
    }

    if (pathname === '/api/messages/react' && method === 'POST') {
      return handleToggleReaction(request, env, ctx);
    }

    if (pathname === '/api/messages/edit' && method === 'POST') {
      return handleEditMessage(request, env, ctx);
    }

    if (pathname === '/api/messages/unread' && method === 'GET') {
      return handleUnreadCount(request, env);
    }

    if (pathname === '/api/messages/link-preview' && method === 'GET') {
      return handleLinkPreview(request, env, url);
    }

    if (pathname === '/api/messages/link-preview-img' && method === 'GET') {
      return handleLinkPreviewImage(request, env, url);
    }

    if (pathname === '/api/notifications/unread' && method === 'GET') {
      return handleUnreadNotifications(request, env);
    }

    if (pathname === '/api/settings/notifications' && method === 'POST') {
      return handleToggleNotificationsSetting(request, env);
    }

    if (pathname === '/api/settings/link-previews' && method === 'POST') {
      return handleToggleLinkPreviews(request, env);
    }

    if (pathname === '/api/settings/message-requests' && method === 'POST') {
      return handleUpdateMessageRequestsPolicy(request, env);
    }

    if (pathname === '/api/requests' && method === 'GET') {
      return handleListMessageRequests(request, env);
    }

    if (pathname === '/api/requests/accept' && method === 'POST') {
      return handleAcceptMessageRequest(request, env, ctx);
    }

    if (pathname === '/api/requests/delete' && method === 'POST') {
      return handleDeleteMessageRequest(request, env);
    }

    if (pathname === '/api/activity' && method === 'GET') {
      return handleGetActivity(request, env, url);
    }

    if (pathname === '/api/activity/unlike' && method === 'POST') {
      return handleActivityUnlike(request, env);
    }

    if (pathname === '/api/activity/delete-comments' && method === 'POST') {
      return handleActivityDeleteComments(request, env);
    }

    if (pathname === '/api/push/vapid-key' && method === 'GET') {
      return handleGetVapidKey(env);
    }

    if (pathname === '/api/push/subscribe' && method === 'POST') {
      return handlePushSubscribe(request, env);
    }

    if (pathname === '/api/push/unsubscribe' && method === 'POST') {
      return handlePushUnsubscribe(request, env);
    }

    if (pathname === '/api/e2ee/keys/register' && method === 'POST') {
      return handleRegisterE2eeKeys(request, env);
    }

    if (pathname === '/api/e2ee/keys/prekeys' && method === 'POST') {
      return handleUploadPreKeys(request, env);
    }

    if (pathname === '/api/e2ee/keys/count' && method === 'GET') {
      return handlePreKeyCount(request, env, url);
    }

    if (pathname === '/api/e2ee/keys/bundle' && method === 'POST') {
      return handleGetKeyBundle(request, env);
    }

    if (pathname === '/api/e2ee/keys/identities' && method === 'GET') {
      return handleGetIdentities(request, env, url);
    }

    if (pathname === '/api/e2ee/keys/unregister' && method === 'POST') {
      return handleUnregisterE2eeDevice(request, env);
    }

    if (pathname === '/api/e2ee/devices' && method === 'GET') {
      return handleListE2eeDevices(request, env);
    }

    if (pathname === '/api/e2ee/devices/challenge' && method === 'POST') {
      return handleCreateDeviceChallenge(request, env);
    }

    if (pathname === '/api/e2ee/devices/approve' && method === 'POST') {
      return handleApproveE2eeDevice(request, env);
    }

    if (pathname === '/api/e2ee/devices/revoke' && method === 'POST') {
      return handleRevokeE2eeDevice(request, env);
    }

    if (pathname === '/api/e2ee/devices/sign-list' && method === 'POST') {
      return handleSignDeviceList(request, env);
    }

    if (pathname === '/api/e2ee/devices/recover' && method === 'POST') {
      return handleRecoverE2eeDevice(request, env);
    }

    if (pathname === '/api/e2ee/backup/status' && method === 'GET') {
      return handleGetBackupStatus(request, env);
    }

    if (pathname === '/api/e2ee/account-key' && method === 'GET') {
      return handleGetAccountKey(request, env);
    }

    if (pathname === '/api/e2ee/account-key' && method === 'POST') {
      return handleSaveAccountKey(request, env);
    }

    if (pathname === '/api/e2ee/account-key/sign-list' && method === 'POST') {
      return handleSignAccountDeviceList(request, env);
    }

    if (pathname === '/api/e2ee/account-key/join' && method === 'POST') {
      return handleJoinWithAccountKey(request, env);
    }

    if (pathname === '/api/e2ee/account-key/verify-password' && method === 'POST') {
      return handleVerifyAccountPassword(request, env);
    }

    if (pathname === '/api/e2ee/history-key' && method === 'GET') {
      return handleGetHistoryKey(request, env);
    }

    if (pathname === '/api/e2ee/history-key' && method === 'POST') {
      return handleSaveHistoryKey(request, env);
    }

    if (pathname === '/api/messages/history-copy' && method === 'POST') {
      return handleUpsertHistoryCopies(request, env);
    }

    if (pathname === '/api/e2ee/backup/toggle' && method === 'POST') {
      return handleToggleBackup(request, env);
    }

    if (pathname === '/api/e2ee/backup/stage-chunk' && method === 'POST') {
      return handleStageBackupChunk(request, env);
    }

    if (pathname === '/api/e2ee/backup/commit' && method === 'POST') {
      return handleCommitBackupEpoch(request, env);
    }

    if (pathname === '/api/e2ee/backup/delta' && method === 'POST') {
      return handleUploadBackupDelta(request, env);
    }

    if (pathname === '/api/e2ee/backup/chunk' && method === 'GET') {
      return handleDownloadBackupChunk(request, env, url);
    }

    if (pathname === '/api/e2ee/backup/delete' && method === 'POST') {
      return handleDeleteBackup(request, env);
    }

    if (pathname === '/api/e2ee/transfer/init' && method === 'POST') {
      return handleTransferInit(request, env);
    }

    if (pathname === '/api/e2ee/transfer/pending' && method === 'GET') {
      return handleTransferListPending(request, env);
    }

    if (pathname === '/api/e2ee/transfer/upload' && method === 'POST') {
      return handleTransferUpload(request, env);
    }

    if (pathname === '/api/e2ee/transfer/download' && method === 'GET') {
      return handleTransferDownload(request, env, url);
    }

    if (pathname === '/api/e2ee/transfer/complete' && method === 'POST') {
      return handleTransferComplete(request, env);
    }

    if (pathname === '/api/lang' && method === 'POST') {
      const parsed = await readJsonWithLimit<{ lang?: string }>(request, 1024);
      if (!parsed.ok) {
        return new Response(JSON.stringify({ error: 'Bad request' }), {
          status: parsed.status,
          headers: { 'Content-Type': 'application/json' },
        });
      }
      const valid = normalizeLang(parsed.data?.lang);
      if (!valid) {
        return new Response(JSON.stringify({ error: 'Invalid language' }), {
          status: 400,
          headers: { 'Content-Type': 'application/json' },
        });
      }
      try {
        const langUser = await getUserFromRequest(env, request);
        if (langUser) {
          await env.DB.prepare('UPDATE push_subscriptions SET lang = ? WHERE user_id = ?')
            .bind(valid, langUser.id)
            .run();
        }
      } catch {}
      return new Response(JSON.stringify({ success: true, lang: valid }), {
        headers: {
          'Content-Type': 'application/json',
          'Set-Cookie': `lang=${valid}; Path=/; Max-Age=31536000; SameSite=Lax${isHttps ? '; Secure' : ''}`,
        },
      });
    }

    return new Response('Not Found', { status: 404 });
}

function generateCspNonce(): string {
  const bytes = new Uint8Array(16);
  crypto.getRandomValues(bytes);
  let bin = '';
  for (let i = 0; i < bytes.length; i++) bin += String.fromCharCode(bytes[i]);
  return btoa(bin);
}

function telegramLoginHref(env: Env, addReturnTo = ''): string {
  if (!getTelegramBotUsername(env)) return '';
  return addReturnTo ? `${TELEGRAM_LOGIN_PATH}?add=1&returnTo=${encodeURIComponent(addReturnTo)}` : TELEGRAM_LOGIN_PATH;
}

async function getSignedInUserIds(env: Env, request: Request): Promise<number[]> {
  const { entries } = await resolveDeviceSessions(env, request);
  return entries.map((entry) => entry.user.id);
}

function withSecurityHeaders(response: Response, isMedia = false, url?: URL, allowTelegramWidget = false): Response {
  if (response.status === 101 || Boolean((response as Response & { webSocket?: unknown }).webSocket)) {
    return response;
  }
  const headers = new Headers(response.headers);
  const cspNonce = headers.get('X-Pg-Csp-Nonce') || '';
  if (cspNonce) headers.delete('X-Pg-Csp-Nonce');

  headers.set('Strict-Transport-Security', 'max-age=31536000; includeSubDomains; preload');
  headers.set('X-Content-Type-Options', 'nosniff');
  headers.set('X-Frame-Options', 'DENY');
  headers.set('Referrer-Policy', 'strict-origin-when-cross-origin');
  headers.set('Permissions-Policy', 'camera=(self), microphone=(self), geolocation=()');
  if (url && (url.pathname.startsWith('/api/') || url.pathname.startsWith('/auth/'))) {
    headers.set('X-Robots-Tag', 'noindex, nofollow');
  }

  if (isMedia) {
    headers.set('Content-Security-Policy', "default-src 'none'; style-src 'unsafe-inline'; sandbox");
  } else if (url && url.pathname.startsWith('/imgdec-')) {
    headers.set('Content-Security-Policy', "default-src 'none'; script-src 'self' 'wasm-unsafe-eval'");
  } else {
    const wsScheme = url && url.protocol === 'http:' ? 'ws:' : 'wss:';
    const wsOrigin = url ? ` ${wsScheme}//${url.host}` : '';
    const tgScript = allowTelegramWidget ? ' https://telegram.org' : '';
    const tgFrame = allowTelegramWidget ? ' https://oauth.telegram.org' : '';
    const scriptDirective = cspNonce ? `script-src 'self' 'nonce-${cspNonce}'${tgScript}` : `script-src 'self'${tgScript}`;
    headers.set(
      'Content-Security-Policy',
      `default-src 'self'; ${scriptDirective}; style-src 'self' 'unsafe-inline' https://fonts.googleapis.com; font-src 'self' data: https://fonts.gstatic.com; img-src 'self' data: blob: https://is1-ssl.mzstatic.com https://is2-ssl.mzstatic.com https://is3-ssl.mzstatic.com https://is4-ssl.mzstatic.com https://is5-ssl.mzstatic.com https://static.klipy.com https://static2.klipy.com https://media.klipy.com; media-src 'self' blob: https://audio-ssl.itunes.apple.com; connect-src 'self'${wsOrigin} https://itunes.apple.com https://audio-ssl.itunes.apple.com; frame-src 'self' https://www.youtube-nocookie.com${tgFrame}; worker-src 'self'; manifest-src 'self'; frame-ancestors 'none'; base-uri 'self'; form-action 'self';`
    );
  }

  return new Response(response.body, {
    status: response.status,
    statusText: response.statusText,
    headers,
  });
}

function html(content: string | (() => string), setLangCookie?: string, isHttps = true, status = 200, extraCookie?: string): Response {
  const nonce = generateCspNonce();
  let rendered: string;
  if (typeof content === 'function') {
    setActiveCspNonce(nonce);
    try {
      rendered = content();
    } finally {
      setActiveCspNonce('');
    }
  } else {
    rendered = content;
  }
  const headers = new Headers({
    'Content-Type': 'text/html; charset=utf-8',
    'Cache-Control': 'no-store, no-cache, must-revalidate',
    Vary: 'Accept-Language, Cookie',
    'X-Pg-Csp-Nonce': nonce,
  });
  if (setLangCookie) {
    headers.append('Set-Cookie', `lang=${setLangCookie}; Path=/; Max-Age=31536000; SameSite=Lax${isHttps ? '; Secure' : ''}`);
  }
  if (extraCookie) {
    headers.append('Set-Cookie', extraCookie);
  }
  return new Response(rendered, { status, headers });
}

function redirect(path: string, request: Request, setLangCookie?: string): Response {
  const isHttps = new URL(request.url).protocol === 'https:' || !['localhost', '127.0.0.1'].includes(new URL(request.url).hostname);
  const headers = new Headers({ Location: new URL(path, request.url).toString() });
  if (setLangCookie) {
    headers.set('Set-Cookie', `lang=${setLangCookie}; Path=/; Max-Age=31536000; SameSite=Lax${isHttps ? '; Secure' : ''}`);
  }
  return new Response(null, { status: 302, headers });
}

