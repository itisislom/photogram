import { ConversationItem, DirectMessage, Env, User } from './types';
import { getUserFromRequest } from './auth';
import { consumeRateLimitAtomic, parsePositiveId, readJsonWithLimit } from './security';
import { detectLanguage, getTranslations } from './languages';
import { authorizeRealtimeConversation, emitUserEvent } from './realtime';
import { getHistoryCopiesForMessages } from './historySync';

export type MessageRequestsPolicy = 'always' | 'never';
export type ConversationRequestStatus = 'accepted' | 'pending';

export function normalizeMessageRequestsPolicy(raw: unknown): MessageRequestsPolicy {
  return raw === 'never' ? 'never' : 'always';
}

function jsonResp(body: Record<string, unknown>, status: number): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: {
      'Content-Type': 'application/json',
      'Cache-Control': 'private, no-store',
    },
  });
}

function filterEnvelopeForUser(rawEnvelope: string | undefined | null, userId: number): string {
  if (!rawEnvelope) return '';
  try {
    const parsed = JSON.parse(rawEnvelope) as Array<{ u?: unknown }>;
    if (!Array.isArray(parsed)) return '';
    return JSON.stringify(parsed.filter((item) => Number(item?.u) === Number(userId)));
  } catch {
    return '';
  }
}

export async function isUserFollowing(env: Env, followerId: number, followingId: number): Promise<boolean> {
  const row = await env.DB.prepare(
    'SELECT 1 AS ok FROM follows WHERE follower_id = ? AND following_id = ? LIMIT 1',
  )
    .bind(followerId, followingId)
    .first<{ ok: number }>();
  return Boolean(row);
}

export function isIncomingPendingRequest(
  conv: { request_status?: string | null; request_sender_id?: number | null } | null | undefined,
  viewerUserId: number,
): boolean {
  if (!conv) return false;
  return conv.request_status === 'pending' && Number(conv.request_sender_id || 0) !== Number(viewerUserId);
}

export async function hasSenderSentInConversation(
  env: Env,
  conversationId: number,
  senderId: number,
): Promise<boolean> {
  const row = await env.DB.prepare(
    'SELECT 1 AS ok FROM messages WHERE conversation_id = ? AND sender_id = ? AND deleted_at IS NULL LIMIT 1',
  )
    .bind(conversationId, senderId)
    .first<{ ok: number }>();
  return Boolean(row);
}

export async function evaluateSendRequestPolicy(
  env: Env,
  senderId: number,
  recipientId: number,
  existingConv: { id: number; request_status?: string | null; request_sender_id?: number | null } | null,
): Promise<
  | { allowed: true; status: ConversationRequestStatus; requestSenderId: number | null; autoAccept: boolean }
  | { allowed: false; code: 'REQUESTS_DISABLED' }
> {
  if (existingConv && existingConv.request_status !== 'pending') {
    return { allowed: true, status: 'accepted', requestSenderId: null, autoAccept: false };
  }

  if (existingConv && existingConv.request_status === 'pending') {
    if (Number(existingConv.request_sender_id || 0) !== Number(senderId)) {
      return { allowed: true, status: 'accepted', requestSenderId: null, autoAccept: true };
    }
    const [recipientRow, recipientFollowsSender] = await Promise.all([
      env.DB.prepare('SELECT message_requests_policy FROM users WHERE id = ?')
        .bind(recipientId)
        .first<{ message_requests_policy?: string | null }>(),
      isUserFollowing(env, recipientId, senderId),
    ]);
    if (recipientFollowsSender) {
      return { allowed: true, status: 'accepted', requestSenderId: null, autoAccept: true };
    }
    const policy = normalizeMessageRequestsPolicy(recipientRow?.message_requests_policy);
    if (policy === 'never') {
      return { allowed: false, code: 'REQUESTS_DISABLED' };
    }
    return { allowed: true, status: 'pending', requestSenderId: senderId, autoAccept: false };
  }

  const [recipientRow, recipientFollowsSender] = await Promise.all([
    env.DB.prepare('SELECT message_requests_policy FROM users WHERE id = ?')
      .bind(recipientId)
      .first<{ message_requests_policy?: string | null }>(),
    isUserFollowing(env, recipientId, senderId),
  ]);

  if (recipientFollowsSender) {
    return { allowed: true, status: 'accepted', requestSenderId: null, autoAccept: false };
  }

  const policy = normalizeMessageRequestsPolicy(recipientRow?.message_requests_policy);
  if (policy === 'never') {
    return { allowed: false, code: 'REQUESTS_DISABLED' };
  }

  return { allowed: true, status: 'pending', requestSenderId: senderId, autoAccept: false };
}

export async function getPendingRequestsCount(env: Env, userId: number): Promise<number> {
  const row = await env.DB.prepare(
    `SELECT COUNT(*) AS cnt
     FROM conversations c
     WHERE c.request_status = 'pending'
       AND c.request_sender_id IS NOT NULL
       AND c.request_sender_id != ?
       AND ((c.user1_id = ? AND c.user1_hidden = 0) OR (c.user2_id = ? AND c.user2_hidden = 0))`,
  )
    .bind(userId, userId, userId)
    .first<{ cnt: number }>();
  return Number(row?.cnt || 0);
}

export async function getUserMessageRequests(env: Env, userId: number): Promise<ConversationItem[]> {
  const res = await env.DB.prepare(
    `SELECT
       c.id,
       c.last_message_at,
       u.id AS other_user_id,
       u.username AS other_username,
       u.display_name AS other_display_name,
       u.avatar_key AS other_avatar_key,
       u.is_verified AS other_is_verified,
       lm.id AS last_message_id,
       lm.body AS last_message_body,
       lm.image_key AS last_message_image_key,
       lm.is_encrypted AS last_message_encrypted,
       lm.sender_id AS last_message_sender_id,
       lm.sender_device_id AS last_message_sender_device_id,
       lm.ciphertext_envelope AS last_message_ciphertext_envelope,
       lm.edit_version AS last_message_edit_version
     FROM conversations c
     JOIN users u ON u.id = CASE WHEN c.user1_id = ? THEN c.user2_id ELSE c.user1_id END
     LEFT JOIN messages lm
       ON lm.id = (
         SELECT m2.id
         FROM messages m2
         WHERE m2.conversation_id = c.id
           AND m2.deleted_at IS NULL
           AND m2.id > CASE WHEN c.user1_id = ? THEN c.user1_cleared_before_id ELSE c.user2_cleared_before_id END
           AND (CASE WHEN c.user1_id = ? THEN m2.deleted_for_user1 ELSE m2.deleted_for_user2 END) = 0
         ORDER BY m2.id DESC
         LIMIT 1
       )
     WHERE c.request_status = 'pending'
       AND c.request_sender_id IS NOT NULL
       AND c.request_sender_id != ?
       AND ((c.user1_id = ? AND c.user1_hidden = 0) OR (c.user2_id = ? AND c.user2_hidden = 0))
     ORDER BY c.last_message_at DESC, c.id DESC
     LIMIT 60`,
  )
    .bind(userId, userId, userId, userId, userId, userId)
    .all<{
      id: number;
      last_message_at: string;
      other_user_id: number;
      other_username: string;
      other_display_name: string;
      other_avatar_key: string;
      other_is_verified?: number | boolean;
      last_message_id?: number | null;
      last_message_body: string | null;
      last_message_image_key: string | null;
      last_message_encrypted?: number | boolean | null;
      last_message_sender_id: number | null;
      last_message_sender_device_id?: number | null;
      last_message_ciphertext_envelope?: string | null;
      last_message_edit_version?: number | null;
    }>();

  const rawRows = res.results || [];
  const lastMsgIds = rawRows
    .filter((r) => Boolean(r.last_message_encrypted) && r.last_message_id)
    .map((r) => Number(r.last_message_id));
  const historyMap = await getHistoryCopiesForMessages(env, lastMsgIds, userId);

  return rawRows.map((r) => {
    const encrypted = Boolean(r.last_message_encrypted);
    const lastId = r.last_message_id ? Number(r.last_message_id) : null;
    return {
      id: Number(r.id),
      other_user_id: Number(r.other_user_id),
      other_username: r.other_username,
      other_display_name: r.other_display_name || r.other_username,
      other_avatar_key: r.other_avatar_key || '',
      other_is_verified: r.other_is_verified,
      last_message_id: lastId,
      last_message_body: encrypted ? '' : (r.last_message_body || ''),
      last_message_image: Boolean(r.last_message_image_key),
      last_message_encrypted: encrypted,
      last_message_sender_id: r.last_message_sender_id !== null ? Number(r.last_message_sender_id) : null,
      last_message_sender_device_id: encrypted ? Number(r.last_message_sender_device_id || 0) : 0,
      last_message_ciphertext_envelope: encrypted
        ? filterEnvelopeForUser(r.last_message_ciphertext_envelope, userId)
        : '',
      last_message_history_copy: encrypted && lastId ? (historyMap.get(lastId) || null) : null,
      last_message_edit_version: Number(r.last_message_edit_version || 0),
      last_message_read: false,
      last_message_at: r.last_message_at,
      unread_count: 1,
    };
  });
}

export async function getRequestsPageData(
  env: Env,
  currentUser: User,
  targetUsername?: string,
): Promise<{
  requests: ConversationItem[];
  activeConversationId: number | null;
  activePartner: {
    id: number;
    username: string;
    display_name: string;
    avatar_key: string;
    is_verified?: number | boolean;
  } | null;
  messages: DirectMessage[];
  notFound?: boolean;
}> {
  const requests = await getUserMessageRequests(env, currentUser.id);
  if (!targetUsername) {
    return { requests, activeConversationId: null, activePartner: null, messages: [] };
  }

  const cleanTarget = targetUsername.toLowerCase().trim();
  const matched = requests.find((r) => r.other_username.toLowerCase() === cleanTarget);
  if (!matched) {
    return { requests, activeConversationId: null, activePartner: null, messages: [], notFound: true };
  }

  const convRow = await env.DB.prepare(
    'SELECT id, user1_id, user2_id, user1_cleared_before_id, user2_cleared_before_id FROM conversations WHERE id = ?',
  )
    .bind(matched.id)
    .first<{
      id: number;
      user1_id: number;
      user2_id: number;
      user1_cleared_before_id?: number;
      user2_cleared_before_id?: number;
    }>();
  const viewerSlot = convRow && Number(convRow.user1_id) === Number(currentUser.id) ? 1 : 2;
  const clearedBefore = convRow
    ? Number(viewerSlot === 1 ? convRow.user1_cleared_before_id || 0 : convRow.user2_cleared_before_id || 0)
    : 0;
  const delCol = viewerSlot === 1 ? 'deleted_for_user1' : 'deleted_for_user2';

  const msgRowsRes = await env.DB.prepare(
    `SELECT id, conversation_id, sender_id, body, image_key, is_encrypted, sender_device_id, ciphertext_envelope, read_at, listened_at, edited_at, edit_version, created_at
     FROM messages
     WHERE conversation_id = ?
       AND deleted_at IS NULL
       AND ${delCol} = 0
       AND id > ?
     ORDER BY id DESC
     LIMIT 40`,
  )
    .bind(matched.id, clearedBefore)
    .all<{
      id: number;
      conversation_id: number;
      sender_id: number;
      body: string;
      image_key: string;
      is_encrypted?: number | boolean;
      sender_device_id?: number | null;
      ciphertext_envelope?: string | null;
      read_at?: string | null;
      listened_at?: string | null;
      edited_at?: string | null;
      edit_version?: number | null;
      created_at: string;
    }>();

  const rows = (msgRowsRes.results || []).reverse();
  const encMsgIds = rows
    .filter((m) => Number(m.is_encrypted) === 1 || m.is_encrypted === true)
    .map((m) => Number(m.id));
  const historyMap = await getHistoryCopiesForMessages(env, encMsgIds, currentUser.id);
  const messages: DirectMessage[] = rows.map((m) => {
    const encrypted = Number(m.is_encrypted) === 1 || m.is_encrypted === true;
    return {
      id: Number(m.id),
      conversation_id: Number(m.conversation_id),
      sender_id: Number(m.sender_id),
      body: encrypted ? '' : (m.body || ''),
      image_key: m.image_key || '',
      is_encrypted: encrypted ? 1 : 0,
      sender_device_id: encrypted ? Number(m.sender_device_id || 0) : 0,
      ciphertext_envelope: encrypted ? filterEnvelopeForUser(m.ciphertext_envelope, currentUser.id) : '',
      history_copy: encrypted ? (historyMap.get(Number(m.id)) || null) : null,
      read_at: null,
      listened_at: null,
      edited_at: m.edited_at || null,
      edit_version: Number(m.edit_version || 0),
      created_at: m.created_at,
      reactions: [],
    };
  });

  return {
    requests,
    activeConversationId: matched.id,
    activePartner: {
      id: matched.other_user_id,
      username: matched.other_username,
      display_name: matched.other_display_name,
      avatar_key: matched.other_avatar_key,
      is_verified: matched.other_is_verified,
    },
    messages,
  };
}

export async function handleUpdateMessageRequestsPolicy(request: Request, env: Env): Promise<Response> {
  const t = getTranslations(detectLanguage(request));
  const user = await getUserFromRequest(env, request);
  if (!user) return jsonResp({ ok: false, error: t.common.authRequired }, 401);

  const allowed = await consumeRateLimitAtomic(env, `settings:msgreq:u:${user.id}`, 30, 60);
  if (!allowed) return jsonResp({ ok: false, error: t.messages.errRateLimit }, 429);

  const parsed = await readJsonWithLimit<{ policy?: unknown }>(request, 1024);
  if (!parsed.ok) return jsonResp({ ok: false, error: t.common.networkError }, parsed.status);

  const rawPolicy = parsed.data?.policy;
  if (rawPolicy !== 'always' && rawPolicy !== 'never') {
    return jsonResp({ ok: false, error: t.common.networkError }, 400);
  }

  await env.DB.prepare('UPDATE users SET message_requests_policy = ? WHERE id = ?')
    .bind(rawPolicy, user.id)
    .run();

  return jsonResp({ ok: true, policy: rawPolicy }, 200);
}

export async function handleListMessageRequests(request: Request, env: Env): Promise<Response> {
  const t = getTranslations(detectLanguage(request));
  const user = await getUserFromRequest(env, request);
  if (!user) return jsonResp({ ok: false, error: t.common.authRequired }, 401);

  const allowed = await consumeRateLimitAtomic(env, `dm:reqs:u:${user.id}`, 60, 60);
  if (!allowed) return jsonResp({ ok: false, error: t.messages.errRateLimit }, 429);

  const requests = await getUserMessageRequests(env, user.id);
  return jsonResp({ ok: true, requests, count: requests.length }, 200);
}

export async function handleAcceptMessageRequest(
  request: Request,
  env: Env,
  ctx?: ExecutionContext,
): Promise<Response> {
  const t = getTranslations(detectLanguage(request));
  const user = await getUserFromRequest(env, request);
  if (!user) return jsonResp({ ok: false, error: t.common.authRequired }, 401);

  const allowed = await consumeRateLimitAtomic(env, `dm:reqact:u:${user.id}`, 30, 60);
  if (!allowed) return jsonResp({ ok: false, error: t.messages.errRateLimit }, 429);

  const parsed = await readJsonWithLimit<{ conversation_id?: unknown }>(request, 2048);
  if (!parsed.ok) return jsonResp({ ok: false, error: t.common.networkError }, parsed.status);

  const convId = parsePositiveId(parsed.data?.conversation_id);
  if (!convId) return jsonResp({ ok: false, error: t.common.networkError }, 400);

  const conv = await env.DB.prepare(
    'SELECT id, user1_id, user2_id, request_status, request_sender_id FROM conversations WHERE id = ? AND (user1_id = ? OR user2_id = ?)',
  )
    .bind(convId, user.id, user.id)
    .first<{
      id: number;
      user1_id: number;
      user2_id: number;
      request_status?: string | null;
      request_sender_id?: number | null;
    }>();

  if (!conv) return jsonResp({ ok: false, error: t.common.authRequired }, 403);
  if (!isIncomingPendingRequest(conv, user.id)) {
    return jsonResp({ ok: false, error: t.common.authRequired }, 403);
  }

  const partnerId = Number(conv.user1_id) === Number(user.id) ? Number(conv.user2_id) : Number(conv.user1_id);
  await env.DB.prepare(
    "UPDATE conversations SET request_status = 'accepted', request_sender_id = NULL, user1_hidden = 0, user2_hidden = 0 WHERE id = ?",
  )
    .bind(convId)
    .run();

  const partner = await env.DB.prepare('SELECT username FROM users WHERE id = ?')
    .bind(partnerId)
    .first<{ username: string }>();

  const bgTask = Promise.all([
    authorizeRealtimeConversation(env, user.id, convId, partnerId),
    authorizeRealtimeConversation(env, partnerId, convId, user.id),
    emitUserEvent(env, partnerId, { type: 'request.accepted', conversation_id: convId }),
  ]).catch(() => {});
  if (ctx && typeof ctx.waitUntil === 'function') ctx.waitUntil(bgTask);
  else await bgTask;

  const redirect = partner ? `/messages/${encodeURIComponent(partner.username)}` : '/messages';
  return jsonResp({ ok: true, conversation_id: convId, redirect }, 200);
}

export async function handleDeleteMessageRequest(request: Request, env: Env): Promise<Response> {
  const t = getTranslations(detectLanguage(request));
  const user = await getUserFromRequest(env, request);
  if (!user) return jsonResp({ ok: false, error: t.common.authRequired }, 401);

  const allowed = await consumeRateLimitAtomic(env, `dm:reqact:u:${user.id}`, 30, 60);
  if (!allowed) return jsonResp({ ok: false, error: t.messages.errRateLimit }, 429);

  const parsed = await readJsonWithLimit<{ conversation_id?: unknown }>(request, 2048);
  if (!parsed.ok) return jsonResp({ ok: false, error: t.common.networkError }, parsed.status);

  const convId = parsePositiveId(parsed.data?.conversation_id);
  if (!convId) return jsonResp({ ok: false, error: t.common.networkError }, 400);

  const conv = await env.DB.prepare(
    'SELECT id, user1_id, user2_id, last_message_id, request_status, request_sender_id FROM conversations WHERE id = ? AND (user1_id = ? OR user2_id = ?)',
  )
    .bind(convId, user.id, user.id)
    .first<{
      id: number;
      user1_id: number;
      user2_id: number;
      last_message_id?: number | null;
      request_status?: string | null;
      request_sender_id?: number | null;
    }>();

  if (!conv) return jsonResp({ ok: false, error: t.common.authRequired }, 403);
  if (!isIncomingPendingRequest(conv, user.id)) {
    return jsonResp({ ok: false, error: t.common.authRequired }, 403);
  }

  const lastId = Number(conv.last_message_id || 0);
  if (Number(conv.user1_id) === Number(user.id)) {
    await env.DB.prepare('UPDATE conversations SET user1_hidden = 1, user1_cleared_before_id = ? WHERE id = ?')
      .bind(lastId, convId)
      .run();
  } else {
    await env.DB.prepare('UPDATE conversations SET user2_hidden = 1, user2_cleared_before_id = ? WHERE id = ?')
      .bind(lastId, convId)
      .run();
  }

  return jsonResp({ ok: true, conversation_id: convId, redirect: '/requests' }, 200);
}
