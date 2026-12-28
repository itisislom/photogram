import { ConversationItem, DirectMessage, User } from '../types';
import { layout, escapeHtml, safeJsonForScript, renderVerifiedBadge } from './layout';
import { renderBottomNav, CLOSE_ICON } from './nav';
import { Translations, ru, formatLocalizedShortDate } from '../languages';

const BACK_ICON = `<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><line x1="19" y1="12" x2="5" y2="12"/><polyline points="12 19 5 12 12 5"/></svg>`;
const MAIL_REQ_ICON = `<svg viewBox="0 0 24 24" width="44" height="44" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/><line x1="9" y1="10" x2="15" y2="10"/></svg>`;
const SLIDERS_ICON = `<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="4" y1="21" x2="4" y2="14"/><line x1="4" y1="10" x2="4" y2="3"/><line x1="12" y1="21" x2="12" y2="12"/><line x1="12" y1="8" x2="12" y2="3"/><line x1="20" y1="21" x2="20" y2="16"/><line x1="20" y1="12" x2="20" y2="3"/><line x1="1" y1="14" x2="7" y2="14"/><line x1="9" y1="8" x2="15" y2="8"/><line x1="17" y1="16" x2="23" y2="16"/></svg>`;

export type MessageRequestsPolicy = 'always' | 'never';

export function renderMsgRequestsModalHtml(t: Translations = ru, policy: MessageRequestsPolicy = 'always'): string {
  const isNever = policy === 'never';
  return `
  <div class="modal-backdrop" id="msgRequestsModal">
    <div class="modal-content" style="max-width: 460px;">
      <div class="modal-header">
        <h3 class="modal-title">${escapeHtml(t.security.msgRequestsTitle)}</h3>
        <button class="modal-close" id="closeMsgRequestsModalBtn" type="button" aria-label="${escapeHtml(t.common.close)}">${CLOSE_ICON}</button>
      </div>
      <div class="settings-req-options" id="msgRequestsOptions" role="radiogroup" aria-label="${escapeHtml(t.security.msgRequestsTitle)}">
        <label class="settings-req-option${isNever ? '' : ' is-selected'}" for="msgReqOptAlways">
          <div class="settings-req-option-text">
            <span class="settings-req-option-title">${escapeHtml(t.security.msgRequestsAlways)}</span>
            <span class="settings-req-option-desc">${escapeHtml(t.security.msgRequestsAlwaysDesc)}</span>
          </div>
          <input type="radio" name="message_requests_policy" id="msgReqOptAlways" value="always"${isNever ? '' : ' checked'}>
          <span class="settings-req-radio" aria-hidden="true"></span>
        </label>
        <label class="settings-req-option${isNever ? ' is-selected' : ''}" for="msgReqOptNever">
          <div class="settings-req-option-text">
            <span class="settings-req-option-title">${escapeHtml(t.security.msgRequestsNever)}</span>
            <span class="settings-req-option-desc">${escapeHtml(t.security.msgRequestsNeverDesc)}</span>
          </div>
          <input type="radio" name="message_requests_policy" id="msgReqOptNever" value="never"${isNever ? ' checked' : ''}>
          <span class="settings-req-radio" aria-hidden="true"></span>
        </label>
      </div>
    </div>
  </div>`;
}

export function renderMsgRequestsModalScript(
  t: Translations = ru,
  triggerBtnId: string,
  valueElId: string = '',
): string {
  const labels = safeJsonForScript({ always: t.security.msgRequestsAlways, never: t.security.msgRequestsNever });
  const netErr = safeJsonForScript(t.common.networkError);
  return `
  (function() {
    var msgReqModal = document.getElementById('msgRequestsModal');
    var openMsgReqBtn = document.getElementById(${safeJsonForScript(triggerBtnId)});
    var closeMsgReqBtn = document.getElementById('closeMsgRequestsModalBtn');
    var msgReqValueEl = ${valueElId ? `document.getElementById(${safeJsonForScript(valueElId)})` : 'null'};
    var msgReqLabels = ${labels};
    var currentPolicy = (document.getElementById('msgReqOptNever') && document.getElementById('msgReqOptNever').checked) ? 'never' : 'always';
    var isSavingPolicy = false;
    function syncMsgReqOptionUi(val) {
      document.querySelectorAll('input[name="message_requests_policy"]').forEach(function(r) {
        var lbl = r.closest('.settings-req-option');
        var checked = r.value === val;
        r.checked = checked;
        if (lbl) lbl.classList.toggle('is-selected', checked);
      });
      if (msgReqValueEl && msgReqLabels[val]) {
        msgReqValueEl.textContent = msgReqLabels[val];
      }
    }
    function openMsgReqModal() {
      if (!msgReqModal) return;
      msgReqModal.classList.add('visible');
    }
    function closeMsgReqModal() {
      if (!msgReqModal) return;
      msgReqModal.classList.remove('visible');
    }
    if (openMsgReqBtn) openMsgReqBtn.addEventListener('click', openMsgReqModal);
    if (closeMsgReqBtn) closeMsgReqBtn.addEventListener('click', closeMsgReqModal);
    if (msgReqModal) {
      msgReqModal.addEventListener('click', function(e) {
        if (e.target === msgReqModal) closeMsgReqModal();
      });
      document.addEventListener('keydown', function(e) {
        if (e.key === 'Escape' && msgReqModal.classList.contains('visible')) closeMsgReqModal();
      });
      msgReqModal.querySelectorAll('input[name="message_requests_policy"]').forEach(function(radio) {
        radio.addEventListener('change', async function() {
          if (isSavingPolicy) {
            syncMsgReqOptionUi(currentPolicy);
            return;
          }
          var nextPolicy = radio.value === 'never' ? 'never' : 'always';
          if (nextPolicy === currentPolicy) return;
          var prevPolicy = currentPolicy;
          isSavingPolicy = true;
          syncMsgReqOptionUi(nextPolicy);
          try {
            var res = await fetch('/api/settings/message-requests', {
              method: 'POST',
              credentials: 'same-origin',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({ policy: nextPolicy })
            });
            var data = await res.json().catch(function() { return null; });
            if (res.ok && data && data.ok) {
              currentPolicy = data.policy === 'never' ? 'never' : 'always';
              syncMsgReqOptionUi(currentPolicy);
            } else {
              syncMsgReqOptionUi(prevPolicy);
              if (window.showAppAlert) window.showAppAlert({ message: (data && data.error) || ${netErr} });
            }
          } catch (err) {
            syncMsgReqOptionUi(prevPolicy);
            if (window.showAppAlert) window.showAppAlert({ message: ${netErr} });
          } finally {
            isSavingPolicy = false;
          }
        });
      });
    }
  })();`;
}

export interface RequestsPageData {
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
}

function formatReqShortTime(dateStr: string, t: Translations, timeZone: string): string {
  try {
    if (!dateStr) return '';
    const s = String(dateStr).trim();
    const d = s.includes('T') ? new Date(s.endsWith('Z') ? s : s + 'Z') : new Date(s.replace(' ', 'T') + 'Z');
    if (isNaN(d.getTime())) return '';
    const diff = Math.floor((Date.now() - d.getTime()) / 1000);
    if (diff < 60) return t.common.justNow;
    if (diff < 3600) return `${Math.floor(diff / 60)} ${t.common.minutesShort}`;
    if (diff < 86400) return `${Math.floor(diff / 3600)} ${t.common.hoursShort}`;
    if (diff < 7 * 86400) return `${Math.floor(diff / 86400)} ${t.common.daysShort}`;
    return formatLocalizedShortDate(d, t.code, timeZone);
  } catch {
    return '';
  }
}

export function requestsPage(
  data: RequestsPageData,
  currentUser: User,
  t: Translations = ru,
  theme?: string,
  timeZone: string = 'UTC',
): string {
  const { requests, activeConversationId, activePartner, messages } = data;
  const hasActive = Boolean(activePartner);
  const currentPolicy: MessageRequestsPolicy = currentUser.message_requests_policy === 'never' ? 'never' : 'always';

  const listHtml = requests.length > 0
    ? requests
        .map((c) => {
          const isCurrent = Boolean(activePartner && Number(activePartner.id) === Number(c.other_user_id));
          const initial = (c.other_display_name || c.other_username || '?').charAt(0).toUpperCase();
          const avatarHtml = c.other_avatar_key
            ? `<img src="/media/${encodeURIComponent(c.other_avatar_key)}" alt="${escapeHtml(c.other_username)}">`
            : `<span>${escapeHtml(initial)}</span>`;
          const previewText = c.last_message_encrypted
            ? t.messages.encryptedPreview
            : (c.last_message_body || (c.last_message_image ? t.messages.photoLabel : ''));
          const timeText = formatReqShortTime(c.last_message_at, t, timeZone);
          return `
        <a href="/requests/${encodeURIComponent(c.other_username)}" class="dm-conv-item${isCurrent ? ' active' : ''}" data-req-conv-id="${c.id}" data-req-username="${escapeHtml(c.other_username)}">
          <div class="dm-avatar">${avatarHtml}</div>
          <div class="dm-conv-meta">
            <div class="dm-conv-top">
              <span class="dm-conv-name">${escapeHtml(c.other_display_name || c.other_username)}${c.other_is_verified ? renderVerifiedBadge(13) : ''}</span>
              <span class="dm-conv-time">${escapeHtml(timeText)}</span>
            </div>
            <div class="dm-conv-bottom">
              <span class="dm-conv-preview">${escapeHtml(previewText)}</span>
            </div>
          </div>
        </a>`;
        })
        .join('')
    : `
      <div class="dm-requests-empty" id="dmRequestsEmpty">
        <div class="dm-empty-icon">${MAIL_REQ_ICON}</div>
        <div class="dm-empty-title">${escapeHtml(t.security.msgRequestsEmptyTitle)}</div>
        <div class="dm-empty-desc">${escapeHtml(t.security.msgRequestsEmptyDesc)}</div>
      </div>`;

  let threadHtml = '';
  if (activePartner) {
    const pInitial = (activePartner.display_name || activePartner.username || '?').charAt(0).toUpperCase();
    const pAvatar = activePartner.avatar_key
      ? `<img src="/media/${encodeURIComponent(activePartner.avatar_key)}" alt="${escapeHtml(activePartner.username)}">`
      : `<span>${escapeHtml(pInitial)}</span>`;
    const msgsHtml = messages.length > 0
      ? messages
          .map((m) => {
            const text = Number(m.is_encrypted) === 1 ? t.messages.encryptedPreview : (m.body || '');
            return `
          <div class="dm-msg-row theirs" data-msg-id="${m.id}">
            <div class="dm-msg-stack">
              <div class="dm-msg-bubble">
                <div class="dm-msg-text">${escapeHtml(text)}</div>
              </div>
            </div>
          </div>`;
          })
          .join('')
      : '';

    threadHtml = `
    <div class="dm-thread-active-wrap" id="dmReqActiveWrap">
      <header class="dm-thread-header">
        <a href="/requests" class="dm-back-btn" id="dmReqThreadBackBtn" aria-label="${escapeHtml(t.post.back)}">${BACK_ICON}</a>
        <a href="/u/${encodeURIComponent(activePartner.username)}" class="dm-thread-partner">
          <div class="dm-avatar dm-avatar-sm">${pAvatar}</div>
          <div class="dm-thread-partner-info">
            <div class="dm-thread-username">${escapeHtml(activePartner.username)}${activePartner.is_verified ? renderVerifiedBadge(13.5) : ''}</div>
            <div class="dm-thread-display">${escapeHtml(activePartner.display_name || activePartner.username)}</div>
          </div>
        </a>
      </header>
      <div class="dm-e2ee-banner" id="dmReqE2eeBanner">
        <span id="dmReqE2eeBannerText"></span>
      </div>
      <div class="dm-messages-scroll" id="dmReqMessagesScroll">
        <div class="dm-messages-list" id="dmReqMessagesList">${msgsHtml}</div>
      </div>
      <div class="dm-req-decision-bar" id="dmReqDecisionBar" data-conv-id="${activeConversationId || 0}">
        <div class="dm-req-decision-title">${escapeHtml(t.security.msgRequestsBannerTitle(activePartner.username))}</div>
        <div class="dm-req-decision-desc">${escapeHtml(t.security.msgRequestsBannerDesc)}</div>
        <div class="dm-req-decision-actions">
          <button type="button" class="dm-req-btn dm-req-btn-delete" id="dmReqDeleteBtn">${escapeHtml(t.security.msgRequestsDelete)}</button>
          <button type="button" class="dm-req-btn dm-req-btn-accept" id="dmReqAcceptBtn">${escapeHtml(t.security.msgRequestsAccept)}</button>
        </div>
      </div>
    </div>`;
  } else {
    threadHtml = `
    <div class="dm-thread-empty" id="dmReqThreadEmpty">
      <div class="dm-empty-icon">${MAIL_REQ_ICON}</div>
      <div class="dm-empty-title">${escapeHtml(t.security.msgRequestsSelectTitle)}</div>
      <div class="dm-empty-desc">${escapeHtml(t.security.msgRequestsSelectDesc)}</div>
    </div>`;
  }

  const body = `
<div class="app-layout dm-page-layout ${hasActive ? 'dm-mobile-in-chat' : ''}">
  <div class="dm-shell ${hasActive ? 'has-active-chat' : ''}">
    <aside class="dm-sidebar dm-requests-sidebar">
      <header class="dm-sidebar-header dm-requests-header">
        <div class="dm-requests-header-left">
          <a href="/messages" class="dm-requests-back-btn" id="dmRequestsBackBtn" aria-label="${escapeHtml(t.post.back)}">${BACK_ICON}</a>
          <h1 class="dm-sidebar-title dm-requests-title">${escapeHtml(t.security.msgRequestsPageTitle)}</h1>
        </div>
      </header>
      <div class="dm-requests-info-bar">
        <p class="dm-requests-hint">${escapeHtml(t.security.msgRequestsPrivacyHint)}</p>
        <button type="button" class="dm-requests-manage-link" id="dmRequestsManageBtn">
          ${SLIDERS_ICON}
          <span>${escapeHtml(t.security.msgRequestsManageLink)}</span>
        </button>
      </div>
      <div class="dm-conv-list" id="dmRequestsList">
        ${listHtml}
      </div>
    </aside>
    <section class="dm-thread">
      ${threadHtml}
    </section>
  </div>
  ${renderBottomNav('messages', t)}
  ${renderMsgRequestsModalHtml(t, currentPolicy)}
</div>`;

  const reqPreviews = requests
    .filter((r) => Boolean(r.last_message_encrypted) && r.last_message_id && (r.last_message_ciphertext_envelope || r.last_message_history_copy))
    .map((r) => ({
      convId: Number(r.id),
      id: Number(r.last_message_id),
      sender_id: Number(r.last_message_sender_id || 0),
      sender_device_id: Number(r.last_message_sender_device_id || 0),
      is_encrypted: 1,
      image_key: r.last_message_image ? '1' : '',
      ciphertext_envelope: r.last_message_ciphertext_envelope || '',
      history_copy: r.last_message_history_copy || null,
      edit_version: Number(r.last_message_edit_version || 0),
    }));

  const reqClientState = safeJsonForScript({
    currentUserId: Number(currentUser.id),
    activeConversationId: Number(activeConversationId || 0),
    messages: messages.filter((m) => Number(m.is_encrypted) === 1),
    previews: reqPreviews,
    networkError: t.common.networkError,
    photoLabel: t.messages.photoLabel,
    voiceLabel: t.messages.voiceLabel,
    sharedPostPreview: t.share.sharedPostPreview,
    sharedStoryPreview: t.share.sharedStoryPreview,
    e2eeNotForThisDevice: t.security.e2eeNotForThisDevice,
    e2eeDecryptFailed: t.messages.e2eeDecryptFailed,
    devicePendingBanner: t.security.devicePendingBanner,
    devicePendingCodePrefix: t.security.devicePendingCodePrefix,
  });

  const script = `
  ${renderMsgRequestsModalScript(t, 'dmRequestsManageBtn')}
  (function() {
    var st = ${reqClientState};
    var acceptBtn = document.getElementById('dmReqAcceptBtn');
    var deleteBtn = document.getElementById('dmReqDeleteBtn');
    var busy = false;
    function setBtnsDisabled(disabled) {
      if (acceptBtn) acceptBtn.disabled = disabled;
      if (deleteBtn) deleteBtn.disabled = disabled;
    }
    async function runReqAction(endpoint) {
      if (busy || !st.activeConversationId) return;
      busy = true;
      setBtnsDisabled(true);
      try {
        var res = await fetch(endpoint, {
          method: 'POST',
          credentials: 'same-origin',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ conversation_id: st.activeConversationId })
        });
        var data = await res.json().catch(function() { return null; });
        if (res.ok && data && data.ok) {
          var dest = (data.redirect && typeof data.redirect === 'string' && data.redirect.charAt(0) === '/') ? data.redirect : '/requests';
          if (window.spaNavigate) window.spaNavigate(dest);
          else window.location.href = dest;
          return;
        }
        if (window.showAppAlert) window.showAppAlert({ message: (data && data.error) || st.networkError });
      } catch (err) {
        if (window.showAppAlert) window.showAppAlert({ message: st.networkError });
      } finally {
        busy = false;
        setBtnsDisabled(false);
      }
    }
    if (acceptBtn) acceptBtn.addEventListener('click', function() { runReqAction('/api/requests/accept'); });
    if (deleteBtn) deleteBtn.addEventListener('click', function() { runReqAction('/api/requests/delete'); });

    window.__pgE2eeUserId = st.currentUserId;
    var hasEncMsgs = Boolean(st.messages && st.messages.length > 0);
    var hasEncPreviews = Boolean(st.previews && st.previews.length > 0);
    if ((hasEncMsgs || hasEncPreviews) && window.loadPhotogramE2ee) {
      function formatReqPayload(p, imageKey) {
        if (p.text) return String(p.text);
        if (p.voice) return st.voiceLabel || 'Voice';
        if (p.gifUrl) return 'GIF';
        if (p.sharedPost) return st.sharedPostPreview || 'Post';
        if (p.sharedStory) return st.sharedStoryPreview || 'Story';
        if (p.media || imageKey) return st.photoLabel || 'Photo';
        return '';
      }
      function getReqDecryptErr(reason) {
        if (reason === 'NOT_FOR_THIS_DEVICE' && st.e2eeNotForThisDevice) return st.e2eeNotForThisDevice;
        return st.e2eeDecryptFailed || '';
      }
      async function syncReqDeviceBanner(client) {
        var bannerEl = document.getElementById('dmReqE2eeBanner');
        var bannerTxt = document.getElementById('dmReqE2eeBannerText');
        if (!bannerEl || !bannerTxt || typeof client.getDeviceStatus !== 'function') return;
        try {
          var ds = await client.getDeviceStatus();
          if (ds && ds.approvalStatus === 'pending') {
            await client.syncAccountKey();
            ds = await client.getDeviceStatus();
          }
          if (ds && ds.approvalStatus === 'pending') {
            var code = ds.verificationCode || '';
            bannerTxt.textContent = (st.devicePendingBanner || '') + (code ? (' (' + (st.devicePendingCodePrefix || '') + ': ' + code + ')') : '');
            bannerEl.classList.add('visible', 'is-warn');
          } else {
            bannerEl.classList.remove('visible', 'is-warn');
            bannerTxt.textContent = '';
          }
        } catch (be) {}
      }
      async function resolveReqPayload(client, item, cachedMap) {
        var id = Number(item.id || 0);
        var ver = Math.max(0, Number(item.edit_version || 0));
        var hit = cachedMap ? cachedMap.get(id) : null;
        if (hit && Number(hit.editVersion || 0) >= ver) {
          return { ok: true, payload: hit };
        }
        return await client.decryptMessage(item);
      }
      async function runReqDecryptPass(client) {
        if (!document.getElementById('dmRequestsList')) return;
        await syncReqDeviceBanner(client);
        var allIds = [];
        var i;
        if (hasEncMsgs) {
          for (i = 0; i < st.messages.length; i++) allIds.push(Number(st.messages[i].id || 0));
        }
        if (hasEncPreviews) {
          for (i = 0; i < st.previews.length; i++) allIds.push(Number(st.previews[i].id || 0));
        }
        var uniqIds = Array.from(new Set(allIds.filter(function(x) { return x > 0; })));
        var cachedMap = (uniqIds.length > 0 && typeof client.getCachedMessagesBatch === 'function')
          ? await client.getCachedMessagesBatch(uniqIds)
          : new Map();
        if (hasEncMsgs) {
          for (i = 0; i < st.messages.length; i++) {
            var m = st.messages[i];
            var row = document.querySelector('#dmReqMessagesList .dm-msg-row[data-msg-id="' + m.id + '"] .dm-msg-text');
            if (!row) continue;
            try {
              var dec = await resolveReqPayload(client, m, cachedMap);
              if (dec && dec.ok && dec.payload) {
                var txt = formatReqPayload(dec.payload, m.image_key);
                if (txt) row.textContent = txt;
                row.classList.remove('dm-msg-decrypt-err');
              } else {
                row.textContent = getReqDecryptErr((dec && dec.reason) || '');
                row.classList.add('dm-msg-decrypt-err');
              }
            } catch (de) {
              row.textContent = getReqDecryptErr('');
              row.classList.add('dm-msg-decrypt-err');
            }
          }
          var scrollEl = document.getElementById('dmReqMessagesScroll');
          if (scrollEl) scrollEl.scrollTop = scrollEl.scrollHeight;
        }
        if (hasEncPreviews) {
          for (i = 0; i < st.previews.length; i++) {
            var pv = st.previews[i];
            var pvEl = document.querySelector('#dmRequestsList .dm-conv-item[data-req-conv-id="' + pv.convId + '"] .dm-conv-preview');
            if (!pvEl) continue;
            try {
              var pdec = await resolveReqPayload(client, pv, cachedMap);
              if (pdec && pdec.ok && pdec.payload) {
                var ptxt = formatReqPayload(pdec.payload, pv.image_key);
                if (ptxt) pvEl.textContent = ptxt;
              }
            } catch (pe) {}
          }
        }
      }
      (async function() {
        try {
          var mod = await window.loadPhotogramE2ee();
          var client = mod.getClient(st.currentUserId);
          await client.ensureInitialized();
          await runReqDecryptPass(client);
          if (typeof client.onSyncEvent === 'function') {
            var unsubReqSync = null;
            unsubReqSync = client.onSyncEvent(function(sev) {
              if (!document.getElementById('dmRequestsList')) {
                if (typeof unsubReqSync === 'function') unsubReqSync();
                return;
              }
              if (!sev || typeof sev.type !== 'string') return;
              if (sev.type === 'backup_restored' || sev.type === 'history_key_ready' || sev.type === 'device_approved') {
                runReqDecryptPass(client).catch(function() {});
              }
            });
          }
        } catch (e) {}
      })();
    }
  })();`;
  return layout(t.security.msgRequestsPageTitle, body, script, t, theme);
}
