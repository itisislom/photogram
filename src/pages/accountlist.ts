import { SavedAccountItem } from '../types';
import { MAX_SAVED_ACCOUNTS } from '../auth';
import { layout, escapeHtml, safeJsonForScript, renderVerifiedBadge } from './layout';
import { renderBottomNav } from './nav';
import { Translations } from '../languages/types';
import { ru } from '../languages/ru';

const BACK_ARROW_ICON = `<svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><line x1="19" y1="12" x2="5" y2="12"></line><polyline points="12 19 5 12 12 5"></polyline></svg>`;
const PLUS_ICON = `<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round"><line x1="12" y1="5" x2="12" y2="19"></line><line x1="5" y1="12" x2="19" y2="12"></line></svg>`;
const CHECK_ICON = `<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"></polyline></svg>`;
const REMOVE_ICON = `<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><polyline points="16 17 21 12 16 7"/><line x1="21" y1="12" x2="9" y2="12"/></svg>`;
const SHEET_CLOSE_ICON = `<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="18" y1="6" x2="6" y2="18"></line><line x1="6" y1="6" x2="18" y2="18"></line></svg>`;

function renderAccountItemsHtml(accounts: SavedAccountItem[], t: Translations): string {
  return accounts
    .map((acc) => {
      const unameSafe = escapeHtml(acc.username);
      const dispSafe = escapeHtml(acc.display_name || acc.username);
      const initial = (acc.display_name || acc.username || '?').charAt(0).toUpperCase();
      const avatarHtml = acc.avatar_key
        ? `<img src="/media/${encodeURIComponent(acc.avatar_key)}" alt="${unameSafe}">`
        : `<span>${escapeHtml(initial)}</span>`;

      const mainTagOpen = acc.is_current
        ? `<div class="accountlist-main is-active">`
        : `<button type="button" class="accountlist-main" data-switch-user-id="${acc.id}">`;
      const mainTagClose = acc.is_current ? `</div>` : `</button>`;

      return `
      <div class="accountlist-item ${acc.is_current ? 'is-current' : ''}" data-account-row-id="${acc.id}">
        ${mainTagOpen}
          <div class="settings-account-avatar">
            ${avatarHtml}
          </div>
          <div class="settings-account-info">
            <div class="settings-account-username">
              ${unameSafe}${acc.is_verified ? renderVerifiedBadge(14) : ''}
            </div>
            <div class="settings-account-display">${dispSafe}</div>
          </div>
          ${acc.is_current ? `
          <span class="accountlist-active-badge">
            ${CHECK_ICON}
            <span>${escapeHtml(t.auth.activeAccount)}</span>
          </span>` : ''}
        ${mainTagClose}
        <button type="button" class="accountlist-remove-btn" data-remove-user-id="${acc.id}" data-remove-username="${unameSafe}" data-remove-current="${acc.is_current ? '1' : '0'}" aria-label="${escapeHtml(t.auth.removeAccountBtn)}" title="${escapeHtml(t.auth.removeAccountBtn)}">
          ${REMOVE_ICON}
        </button>
      </div>`;
    })
    .join('');
}

function renderAddAccountBtnHtml(
  limitReached: boolean,
  t: Translations,
  btnId: string,
  textId: string,
  returnTo: string = '/accountlist',
): string {
  const addHref = `/login?add=1&returnTo=${encodeURIComponent(returnTo)}`;
  return limitReached
    ? `
    <button type="button" class="accountlist-add-btn is-disabled" id="${btnId}" disabled>
      <span class="accountlist-add-icon">${PLUS_ICON}</span>
      <span id="${textId}">${escapeHtml(t.auth.errAccountsLimitReached)}</span>
    </button>`
    : `
    <a href="${escapeHtml(addHref)}" class="accountlist-add-btn" id="${btnId}">
      <span class="accountlist-add-icon">${PLUS_ICON}</span>
      <span id="${textId}">${escapeHtml(t.auth.addAccount)}</span>
    </a>`;
}

export function renderAccountSwitcherSheetHtml(
  accounts: SavedAccountItem[],
  t: Translations = ru,
): string {
  const count = accounts.length;
  const limitReached = count >= MAX_SAVED_ACCOUNTS;
  const itemsHtml = renderAccountItemsHtml(accounts, t);
  const addBtnHtml = renderAddAccountBtnHtml(limitReached, t, 'accountSwitcherAddBtn', 'accountSwitcherAddBtnText', '/profile');

  return `
<div class="comments-sheet-backdrop" id="accountSwitcherSheet" style="display:none;" aria-hidden="true">
  <div class="comments-sheet-panel account-switcher-panel" id="accountSwitcherPanel" role="dialog" aria-modal="true" aria-labelledby="accountSwitcherTitle">
    <div class="comments-sheet-header" id="accountSwitcherHeader">
      <div class="comments-sheet-grabber account-switcher-grabber" id="accountSwitcherGrabber"></div>
      <div class="comments-sheet-title" id="accountSwitcherTitle">${escapeHtml(t.auth.accountsTitle)}</div>
      <button type="button" class="comments-sheet-close-btn" id="accountSwitcherCloseBtn" aria-label="${escapeHtml(t.common.close)}">
        ${SHEET_CLOSE_ICON}
      </button>
    </div>
    <div class="comments-sheet-body account-switcher-body" id="accountSwitcherBody">
      <div class="settings-group account-switcher-group">
        <div class="settings-group-header" id="accountSwitcherCountHeader">${escapeHtml(t.auth.accountsLimitHint(count, MAX_SAVED_ACCOUNTS))}</div>
        <div class="accountlist-rows" id="accountSwitcherRows">
          ${itemsHtml}
        </div>
      </div>
      <div id="accountSwitcherAddWrap">
        ${addBtnHtml}
      </div>
    </div>
  </div>
</div>`;
}

export function renderAccountSwitcherSheetScript(t: Translations = ru): string {
  const hintTemplates = Array.from({ length: MAX_SAVED_ACCOUNTS + 1 }, (_, n) =>
    t.auth.accountsLimitHint(n, MAX_SAVED_ACCOUNTS),
  );
  const clientI18n = safeJsonForScript({
    networkError: t.common.networkError,
    addAccount: t.auth.addAccount,
    removeTitle: t.auth.removeAccountTitle,
    removeConfirmTpl: t.auth.removeAccountConfirm('{username}'),
    removeBtn: t.auth.removeAccountBtn,
    hintByCount: hintTemplates,
    plusIcon: PLUS_ICON,
  });

  return `
(function() {
  var i18n = ${clientI18n};
  var sheet = document.getElementById('accountSwitcherSheet');
  var panel = document.getElementById('accountSwitcherPanel');
  var header = document.getElementById('accountSwitcherHeader');
  var grabber = document.getElementById('accountSwitcherGrabber');
  var closeBtn = document.getElementById('accountSwitcherCloseBtn');
  if (!sheet || !panel) return;

  var isBusy = false;
  var isDragging = false;
  var dragStartY = 0;
  var currentY = 0;
  var lastY = 0;
  var lastTime = 0;
  var velocityY = 0;
  var resetTimer = null;
  var closeTimer = null;

  function canDrag() {
    if (!panel || !sheet || !sheet.classList.contains('visible')) return false;
    if (!grabber) return false;
    return window.getComputedStyle(grabber).display !== 'none';
  }

  function closeSheet(fromDrag, fromPop) {
    if (!sheet || sheet.style.display === 'none') return;
    isDragging = false;
    sheet.style.transition = '';
    sheet.style.opacity = '';
    sheet.style.backgroundColor = '';
    sheet.classList.remove('visible');
    sheet.setAttribute('aria-hidden', 'true');
    if (closeTimer) clearTimeout(closeTimer);
    closeTimer = setTimeout(function() {
      if (!sheet.classList.contains('visible')) {
        sheet.style.display = 'none';
        sheet.style.opacity = '';
        sheet.style.backgroundColor = '';
        sheet.style.transition = '';
        panel.style.transform = '';
        panel.style.transition = '';
      }
      if (!document.querySelector('.modal-backdrop.visible, .comments-sheet-backdrop.visible')) {
        document.body.style.overflow = '';
      }
      closeTimer = null;
    }, 320);
    if (!fromPop && window.__pgPopOverlay) {
      window.__pgPopOverlay('account-switcher');
    }
  }

  window.openAccountSwitcherSheet = function() {
    if (!sheet || !panel) return;
    if (closeTimer) {
      clearTimeout(closeTimer);
      closeTimer = null;
    }
    if (resetTimer) {
      clearTimeout(resetTimer);
      resetTimer = null;
    }
    currentY = 0;
    sheet.style.opacity = '';
    sheet.style.backgroundColor = '';
    sheet.style.transition = '';
    panel.style.transform = '';
    panel.style.transition = '';
    sheet.style.display = 'flex';
    sheet.setAttribute('aria-hidden', 'false');
    void sheet.offsetHeight;
    sheet.classList.add('visible');
    document.body.style.overflow = 'hidden';
    if (window.__pgPushOverlay) {
      window.__pgPushOverlay('account-switcher', function(fromPop) {
        closeSheet(false, fromPop);
      });
    }
  };

  window.closeAccountSwitcherSheet = function(fromDrag) {
    closeSheet(Boolean(fromDrag), false);
  };

  function startDrag(clientY) {
    if (!canDrag()) return;
    if (resetTimer) {
      clearTimeout(resetTimer);
      resetTimer = null;
    }
    isDragging = true;
    dragStartY = clientY - currentY;
    lastY = clientY;
    lastTime = performance.now();
    velocityY = 0;
    panel.style.transition = 'none';
    sheet.style.transition = 'none';
  }

  function moveDrag(clientY) {
    if (!isDragging || !panel) return;
    var dy = clientY - dragStartY;
    if (dy < 0) dy = window.pgRubber(dy);
    var now = performance.now();
    var dt = now - lastTime;
    if (dt > 0) velocityY = (clientY - lastY) / dt;
    lastY = clientY;
    lastTime = now;
    currentY = dy;
    panel.style.transform = 'translate3d(0, ' + dy + 'px, 0)';
    var panelHeight = panel.offsetHeight || 320;
    var progress = Math.min(1, dy / panelHeight);
    window.pgSheetDim(sheet, progress);
  }

  function endDrag() {
    if (!isDragging || !panel) return;
    isDragging = false;
    var panelHeight = panel.offsetHeight || 320;
    var closeThreshold = Math.min(panelHeight * 0.25, 110);
    sheet.style.transition = '';
    if (currentY > closeThreshold || (currentY > 36 && velocityY > 0.5)) {
      panel.style.transition = window.pgSheetOut(panelHeight - currentY, velocityY);
      void panel.offsetHeight;
      panel.style.transform = 'translate3d(0, 100%, 0)';
      closeSheet(true, false);
    } else {
      sheet.style.opacity = '';
      sheet.style.backgroundColor = '';
      panel.style.transition = window.pgSheetBack;
      void panel.offsetHeight;
      panel.style.transform = 'translate3d(0, 0, 0)';
      currentY = 0;
      if (resetTimer) clearTimeout(resetTimer);
      resetTimer = setTimeout(function() {
        if (panel && !isDragging) {
          panel.style.transition = '';
          panel.style.transform = '';
        }
        resetTimer = null;
      }, 310);
    }
  }

  if (header) {
    header.addEventListener('touchstart', function(e) {
      if (!e.touches || e.touches.length !== 1) return;
      if (e.target && e.target.closest && e.target.closest('.comments-sheet-close-btn')) return;
      startDrag(e.touches[0].clientY);
    }, { passive: true });

    header.addEventListener('touchmove', function(e) {
      if (!isDragging || !e.touches || e.touches.length !== 1) return;
      if (e.cancelable) e.preventDefault();
      moveDrag(e.touches[0].clientY);
    }, { passive: false });

    header.addEventListener('touchend', endDrag);
    header.addEventListener('touchcancel', endDrag);

    header.addEventListener('mousedown', function(e) {
      if (e.button !== 0) return;
      if (e.target && e.target.closest && e.target.closest('.comments-sheet-close-btn')) return;
      if (!canDrag()) return;
      e.preventDefault();
      startDrag(e.clientY);
    });

    var onWinMouseMove = function(e) {
      if (!isDragging) return;
      moveDrag(e.clientY);
    };
    window.addEventListener('mousemove', onWinMouseMove);
    window.addEventListener('mouseup', endDrag);
    if (window.__pgRegisterCleanup) {
      window.__pgRegisterCleanup(function() {
        window.removeEventListener('mousemove', onWinMouseMove);
        window.removeEventListener('mouseup', endDrag);
      });
    }
  }

  if (closeBtn) {
    closeBtn.addEventListener('click', function() {
      closeSheet(false, false);
    });
  }

  sheet.addEventListener('click', function(e) {
    if (e.target === sheet) {
      closeSheet(false, false);
    }
  });

  document.addEventListener('keydown', function(e) {
    if (e.key === 'Escape' && sheet.classList.contains('visible')) {
      closeSheet(false, false);
    }
  });

  sheet.querySelectorAll('[data-switch-user-id]').forEach(function(btn) {
    btn.addEventListener('click', async function() {
      if (isBusy) return;
      var targetId = parseInt(this.getAttribute('data-switch-user-id'), 10);
      if (!targetId) return;
      isBusy = true;
      this.classList.add('is-switching');
      try {
        var res = await fetch('/api/auth/switch-account', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ user_id: targetId })
        });
        var data = await res.json();
        if (res.ok && data && data.success) {
          window.location.href = '/profile';
          return;
        }
        if (window.showAppAlert) {
          window.showAppAlert({ message: (data && data.error) || i18n.networkError });
        }
      } catch (err) {
        if (window.showAppAlert) {
          window.showAppAlert({ message: i18n.networkError });
        }
      }
      this.classList.remove('is-switching');
      isBusy = false;
    });
  });

  sheet.querySelectorAll('[data-remove-user-id]').forEach(function(btn) {
    btn.addEventListener('click', function(e) {
      e.stopPropagation();
      if (isBusy) return;
      var targetId = parseInt(this.getAttribute('data-remove-user-id'), 10);
      var uname = this.getAttribute('data-remove-username') || '';
      var isCurrentAcc = this.getAttribute('data-remove-current') === '1';
      if (!targetId) return;

      async function doRemove() {
        isBusy = true;
        try {
          if (isCurrentAcc && window.unsubscribePushNotifications) {
            await window.unsubscribePushNotifications();
          }
        } catch (e1) {}
        try {
          if (window.wipeLocalAccountData) {
            await window.wipeLocalAccountData(targetId);
          }
        } catch (e2) {}
        fetch('/api/auth/remove-account', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ user_id: targetId })
        }).then(function(res) {
          return res.json().then(function(data) {
            if (res.ok && data && data.success) {
              if (data.redirect && typeof data.redirect === 'string' && data.redirect.startsWith('/') && !data.redirect.startsWith('//')) {
                window.location.href = data.redirect;
                return;
              }
              var row = sheet.querySelector('.accountlist-item[data-account-row-id="' + targetId + '"]');
              if (row) row.remove();
              var leftCount = sheet.querySelectorAll('.accountlist-item').length;
              var headerEl = document.getElementById('accountSwitcherCountHeader');
              if (headerEl && i18n.hintByCount[leftCount]) {
                headerEl.textContent = i18n.hintByCount[leftCount];
              }
              if (leftCount < ${MAX_SAVED_ACCOUNTS}) {
                var wrap = document.getElementById('accountSwitcherAddWrap');
                if (wrap) {
                  var retPath = (window.location && window.location.pathname && window.location.pathname.charAt(0) === '/') ? window.location.pathname : '/profile';
                  var addHref = '/login?add=1&returnTo=' + encodeURIComponent(retPath);
                  wrap.innerHTML = '<a href="' + addHref + '" class="accountlist-add-btn" id="accountSwitcherAddBtn">' +
                    '<span class="accountlist-add-icon">' + i18n.plusIcon + '</span>' +
                    '<span>' + i18n.addAccount + '</span>' +
                  '</a>';
                }
              }
            } else if (window.showAppAlert) {
              window.showAppAlert({ message: (data && data.error) || i18n.networkError });
            }
          });
        }).catch(function() {
          if (window.showAppAlert) window.showAppAlert({ message: i18n.networkError });
        }).finally(function() {
          isBusy = false;
        });
      }

      var confirmMsg = i18n.removeConfirmTpl.replace('{username}', uname);
      if (window.showAppConfirm) {
        window.showAppConfirm({
          type: 'unfollow',
          title: i18n.removeTitle,
          message: confirmMsg,
          okText: i18n.removeBtn,
          danger: true,
          onOk: doRemove
        });
      } else if (window.confirm(confirmMsg)) {
        doRemove();
      }
    });
  });
})();
`;
}

export function accountListPage(
  accounts: SavedAccountItem[],
  t: Translations = ru,
  theme?: string,
): string {
  const count = accounts.length;
  const limitReached = count >= MAX_SAVED_ACCOUNTS;
  const itemsHtml = renderAccountItemsHtml(accounts, t);
  const addBtnHtml = renderAddAccountBtnHtml(limitReached, t, 'addAccountBtn', 'addAccountBtnText');

  const hintTemplates = Array.from({ length: MAX_SAVED_ACCOUNTS + 1 }, (_, n) =>
    t.auth.accountsLimitHint(n, MAX_SAVED_ACCOUNTS),
  );

  const body = `
<div class="app-layout">
  <header class="settings-top-bar">
    <a href="/settings" class="settings-back-btn" aria-label="${escapeHtml(t.post.back)}">
      ${BACK_ARROW_ICON}
    </a>
    <h1 class="settings-title">${escapeHtml(t.auth.accountsTitle)}</h1>
    <div class="settings-top-spacer"></div>
  </header>

  <main class="settings-container">
    <div class="settings-content">
      <section class="settings-group">
        <div class="settings-group-header" id="accountsCountHeader">${escapeHtml(t.auth.accountsLimitHint(count, MAX_SAVED_ACCOUNTS))}</div>
        <div class="accountlist-rows" id="accountListRows">
          ${itemsHtml}
        </div>
      </section>

      <div id="addAccountWrap">
        ${addBtnHtml}
      </div>
    </div>
  </main>

  ${renderBottomNav('profile', t)}
</div>`;

  const clientI18n = safeJsonForScript({
    networkError: t.common.networkError,
    addAccount: t.auth.addAccount,
    removeTitle: t.auth.removeAccountTitle,
    removeConfirmTpl: t.auth.removeAccountConfirm('{username}'),
    removeBtn: t.auth.removeAccountBtn,
    hintByCount: hintTemplates,
    plusIcon: PLUS_ICON,
  });

  const script = `
  if (window.clearSignedOutChats) window.clearSignedOutChats(${safeJsonForScript(accounts.map((a) => Number(a.id)))});
(function() {
  var i18n = ${clientI18n};
  var isBusy = false;

  document.querySelectorAll('[data-switch-user-id]').forEach(function(btn) {
    btn.addEventListener('click', async function() {
      if (isBusy) return;
      var targetId = parseInt(this.getAttribute('data-switch-user-id'), 10);
      if (!targetId) return;
      isBusy = true;
      this.classList.add('is-switching');
      try {
        var res = await fetch('/api/auth/switch-account', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ user_id: targetId })
        });
        var data = await res.json();
        if (res.ok && data && data.success) {
          window.location.href = '/profile';
          return;
        }
        if (window.showAppAlert) {
          window.showAppAlert({ message: (data && data.error) || i18n.networkError });
        }
      } catch (err) {
        if (window.showAppAlert) {
          window.showAppAlert({ message: i18n.networkError });
        }
      }
      this.classList.remove('is-switching');
      isBusy = false;
    });
  });

  document.querySelectorAll('[data-remove-user-id]').forEach(function(btn) {
    btn.addEventListener('click', function(e) {
      e.stopPropagation();
      if (isBusy) return;
      var targetId = parseInt(this.getAttribute('data-remove-user-id'), 10);
      var uname = this.getAttribute('data-remove-username') || '';
      var isCurrentAcc = this.getAttribute('data-remove-current') === '1';
      if (!targetId) return;

      async function doRemove() {
        isBusy = true;
        try {
          if (isCurrentAcc && window.unsubscribePushNotifications) {
            await window.unsubscribePushNotifications();
          }
        } catch (e1) {}
        try {
          if (window.wipeLocalAccountData) {
            await window.wipeLocalAccountData(targetId);
          }
        } catch (e2) {}
        fetch('/api/auth/remove-account', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ user_id: targetId })
        }).then(function(res) {
          return res.json().then(function(data) {
            if (res.ok && data && data.success) {
              if (data.redirect && typeof data.redirect === 'string' && data.redirect.startsWith('/') && !data.redirect.startsWith('//')) {
                window.location.href = data.redirect;
                return;
              }
              var row = document.querySelector('.accountlist-item[data-account-row-id="' + targetId + '"]');
              if (row) row.remove();
              var leftCount = document.querySelectorAll('.accountlist-item').length;
              var headerEl = document.getElementById('accountsCountHeader');
              if (headerEl && i18n.hintByCount[leftCount]) {
                headerEl.textContent = i18n.hintByCount[leftCount];
              }
              if (leftCount < ${MAX_SAVED_ACCOUNTS}) {
                var wrap = document.getElementById('addAccountWrap');
                if (wrap) {
                  wrap.innerHTML = '<a href="/login?add=1&returnTo=%2Faccountlist" class="accountlist-add-btn" id="addAccountBtn">' +
                    '<span class="accountlist-add-icon">' + i18n.plusIcon + '</span>' +
                    '<span>' + i18n.addAccount + '</span>' +
                  '</a>';
                }
              }
            } else if (window.showAppAlert) {
              window.showAppAlert({ message: (data && data.error) || i18n.networkError });
            }
          });
        }).catch(function() {
          if (window.showAppAlert) window.showAppAlert({ message: i18n.networkError });
        }).finally(function() {
          isBusy = false;
        });
      }

      var confirmMsg = i18n.removeConfirmTpl.replace('{username}', uname);
      if (window.showAppConfirm) {
        window.showAppConfirm({
          type: 'unfollow',
          title: i18n.removeTitle,
          message: confirmMsg,
          okText: i18n.removeBtn,
          danger: true,
          onOk: doRemove
        });
      } else if (window.confirm(confirmMsg)) {
        doRemove();
      }
    });
  });
})();
`;

  return layout(t.auth.accountsTitle, body, script, t, theme);
}
