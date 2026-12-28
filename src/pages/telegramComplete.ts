import { layout, esc, safeJsonForScript, EYE_OPEN_ICON, EYE_CLOSED_ICON } from './layout';
import { getLegalCardsHtml, renderTranslateBarHtml, getTranslateScript } from './useraccept';
import { CLOSE_ICON } from './nav';
import { Translations, ru, renderLangSwitcherHtml } from '../languages';
import type { TelegramPendingData, TelegramUsernameStatus } from '../telegramAuth';

export function telegramCompletePage(
  pending: TelegramPendingData,
  usernameStatus: TelegramUsernameStatus,
  suggestedUsername: string,
  t: Translations = ru,
  theme?: string,
): string {
  const loginHref = pending.addMode ? '/login?add=1' : '/login';
  const initialLetter = (pending.displayName || pending.tgUsername || 'U').charAt(0).toUpperCase();
  const avatarHtml = pending.photoUrl
    ? `<img src="/api/auth/telegram/avatar-preview" alt="${esc(pending.displayName)}" class="tg-welcome-avatar-img" id="tgAvatarPreview"><span class="tg-welcome-avatar-fallback" id="tgAvatarFallback" style="display:none;">${esc(initialLetter)}</span>`
    : `<span class="tg-welcome-avatar-fallback">${esc(initialLetter)}</span>`;

  let usernameHintText = t.auth.telegramUsernameChooseHint;
  let usernameHintClass = 'tg-field-hint';
  if (usernameStatus === 'available') {
    usernameHintText = t.auth.telegramUsernameReady;
    usernameHintClass = 'tg-field-hint is-ok';
  } else if (usernameStatus === 'taken' && pending.tgUsername) {
    usernameHintText = t.auth.telegramUsernameTakenHint(pending.tgUsername);
    usernameHintClass = 'tg-field-hint is-warn';
  }

  const body = `
<div class="auth-page notranslate" translate="no">
  <div class="auth-card tg-welcome-card">
    <div class="tg-welcome-head">
      <div class="tg-welcome-avatar">${avatarHtml}</div>
      <h1 class="tg-welcome-title">${esc(t.auth.telegramWelcomeTitle)}</h1>
      <p class="tg-welcome-sub">${esc(t.auth.telegramWelcomeSubtitle)}</p>
    </div>
    <div class="auth-error" id="err"></div>
    <form class="auth-form" id="form" autocomplete="off">
      <div class="input-field${suggestedUsername ? ' has-value' : ''}">
        <input type="text" id="username" value="${esc(suggestedUsername)}" placeholder=" " required autocomplete="off" autocorrect="off" autocapitalize="none" spellcheck="false" maxlength="24" data-lpignore="true" data-1p-ignore="true" data-bwignore="true" data-form-type="other">
        <label for="username">${esc(t.auth.username)}</label>
      </div>
      <div class="${usernameHintClass}" id="usernameHint">${esc(usernameHintText)}</div>
      <div class="input-field${pending.displayName ? ' has-value' : ''}">
        <input type="text" id="display_name" value="${esc(pending.displayName)}" placeholder=" " required autocomplete="off" autocorrect="off" spellcheck="false" maxlength="40" data-lpignore="true" data-1p-ignore="true" data-bwignore="true" data-form-type="other">
        <label for="display_name">${esc(t.auth.displayName)}</label>
      </div>
      <div class="tg-bio-field">
        <label class="tg-bio-label" for="bio">${esc(t.auth.telegramBioLabel)}</label>
        <textarea id="bio" class="tg-bio-textarea" rows="3" maxlength="150" placeholder="${esc(t.auth.telegramBioLabel)}">${esc(pending.bio)}</textarea>
      </div>
      <div class="input-field">
        <input type="text" id="password" class="pw-masked" placeholder=" " required autocomplete="off" autocorrect="off" autocapitalize="none" spellcheck="false" data-lpignore="true" data-1p-ignore="true" data-bwignore="true" data-form-type="other">
        <label for="password">${esc(t.auth.telegramPasswordLabel)}</label>
        <button type="button" class="password-toggle-btn" id="togglePasswordBtn" aria-label="${esc(t.auth.showPassword)}" title="${esc(t.auth.showPassword)}">
          ${EYE_OPEN_ICON}
          ${EYE_CLOSED_ICON}
        </button>
      </div>
      <div class="pw-hint" id="passwordHint" aria-live="polite">${esc(t.auth.passwordHint)}</div>
      <label class="terms-checkbox-wrap" for="terms">
        <input type="checkbox" id="terms" name="terms" value="1">
        <span class="terms-checkbox-text">
          ${esc(t.auth.termsNotice)} <a href="/useraccept" id="openTermsLink">${esc(t.auth.termsLinkText)}</a>
        </span>
      </label>
      <button type="submit" class="btn btn-primary" id="btn" disabled>${esc(t.auth.telegramContinueBtn)}</button>
    </form>
    <div class="auth-footer">
      <a href="${loginHref}">${esc(t.auth.telegramBackToLogin)}</a>
    </div>
    <div style="display: flex; justify-content: center; margin-top: 18px;">
      ${renderLangSwitcherHtml(t.code)}
    </div>
  </div>
</div>

<div class="modal-backdrop" id="termsModal">
  <div class="modal-content" style="max-width: 680px; max-height: 88vh; display: flex; flex-direction: column; padding: 20px;">
    <div class="modal-header notranslate" translate="no" style="padding-bottom: 12px; border-bottom: 1px solid #EBEBEB;">
      <h3 class="modal-title">${esc(t.auth.termsModalTitle)}</h3>
      <button class="modal-close" id="closeTermsBtn" type="button" aria-label="${esc(t.common.close)}">${CLOSE_ICON}</button>
    </div>
    ${renderTranslateBarHtml(t)}
    <div class="terms-modal-body" style="overflow-y: auto; padding: 4px 4px 16px 4px; flex: 1;">
      ${getLegalCardsHtml(t)}
    </div>
    <div class="notranslate" translate="no" style="display: flex; gap: 8px; justify-content: flex-end; padding-top: 14px; border-top: 1px solid #EBEBEB;">
      <button type="button" class="btn btn-secondary btn-sm" id="closeTermsSecondaryBtn">${esc(t.common.close)}</button>
      <button type="button" class="btn btn-primary btn-sm" id="acceptTermsModalBtn">${esc(t.auth.accept18Plus)}</button>
    </div>
  </div>
</div>`;

  const script = `
  var tgAvImg = document.getElementById('tgAvatarPreview');
  var tgAvFallback = document.getElementById('tgAvatarFallback');
  if (tgAvImg) {
    tgAvImg.addEventListener('error', function() {
      tgAvImg.style.display = 'none';
      if (tgAvFallback) tgAvFallback.style.display = 'flex';
    });
  }

  function syncLabels() {
    document.querySelectorAll('.input-field input').forEach(function(el) {
      var parent = el.closest('.input-field');
      if (!parent) return;
      if (el.value) parent.classList.add('has-value');
      else parent.classList.remove('has-value');
    });
  }

  document.querySelectorAll('.input-field input').forEach(function(el) {
    el.addEventListener('input', syncLabels);
    el.addEventListener('change', syncLabels);
    el.addEventListener('focus', syncLabels);
    el.addEventListener('blur', syncLabels);
  });
  syncLabels();

  var togglePasswordBtn = document.getElementById('togglePasswordBtn');
  var passwordInput = document.getElementById('password');
  var supportsTextSecurity = Boolean(window.CSS && typeof window.CSS.supports === 'function' && window.CSS.supports('-webkit-text-security', 'disc'));
  if (passwordInput && !supportsTextSecurity) {
    passwordInput.classList.remove('pw-masked');
    passwordInput.type = 'password';
  }
  if (togglePasswordBtn && passwordInput) {
    togglePasswordBtn.addEventListener('click', function() {
      var shouldReveal = supportsTextSecurity
        ? !passwordInput.classList.contains('pw-revealed')
        : passwordInput.type === 'password';
      if (supportsTextSecurity) {
        if (shouldReveal) passwordInput.classList.add('pw-revealed');
        else passwordInput.classList.remove('pw-revealed');
      } else {
        passwordInput.type = shouldReveal ? 'text' : 'password';
      }
      if (shouldReveal) {
        togglePasswordBtn.classList.add('is-revealed');
        togglePasswordBtn.setAttribute('aria-label', ${safeJsonForScript(t.auth.hidePassword)});
        togglePasswordBtn.setAttribute('title', ${safeJsonForScript(t.auth.hidePassword)});
      } else {
        togglePasswordBtn.classList.remove('is-revealed');
        togglePasswordBtn.setAttribute('aria-label', ${safeJsonForScript(t.auth.showPassword)});
        togglePasswordBtn.setAttribute('title', ${safeJsonForScript(t.auth.showPassword)});
      }
      passwordInput.focus();
    });
  }

  var termsCheckbox = document.getElementById('terms');
  var btn = document.getElementById('btn');
  var termsModal = document.getElementById('termsModal');
  var openTermsLink = document.getElementById('openTermsLink');
  var closeTermsBtn = document.getElementById('closeTermsBtn');
  var closeTermsSecondaryBtn = document.getElementById('closeTermsSecondaryBtn');
  var acceptTermsModalBtn = document.getElementById('acceptTermsModalBtn');

  if (termsCheckbox && btn) {
    termsCheckbox.addEventListener('change', function() {
      btn.disabled = !termsCheckbox.checked;
    });
  }

  function showTerms(e) {
    if (e) e.preventDefault();
    if (termsModal) {
      termsModal.classList.add('visible');
      document.body.style.overflow = 'hidden';
    }
  }
  function hideTerms() {
    if (termsModal) {
      termsModal.classList.remove('visible');
      document.body.style.overflow = '';
    }
  }
  if (openTermsLink) openTermsLink.addEventListener('click', showTerms);
  if (closeTermsBtn) closeTermsBtn.addEventListener('click', hideTerms);
  if (closeTermsSecondaryBtn) closeTermsSecondaryBtn.addEventListener('click', hideTerms);
  if (termsModal) {
    termsModal.addEventListener('click', function(e) {
      if (e.target === termsModal) hideTerms();
    });
    document.addEventListener('keydown', function(e) {
      if (e.key === 'Escape' && termsModal.classList.contains('visible')) hideTerms();
    });
  }
  if (acceptTermsModalBtn && termsCheckbox) {
    acceptTermsModalBtn.addEventListener('click', function() {
      termsCheckbox.checked = true;
      if (btn) btn.disabled = false;
      hideTerms();
    });
  }

  var usernameInput = document.getElementById('username');
  if (usernameInput) {
    usernameInput.addEventListener('input', function() {
      this.value = this.value.toLowerCase().replace(/[^a-z0-9_]/g, '');
    });
  }

  window.bindPasswordHint(passwordInput, document.getElementById('passwordHint'), function() {
    return usernameInput ? usernameInput.value : '';
  });

  document.getElementById('form').addEventListener('submit', async function(e) {
    e.preventDefault();
    var err = document.getElementById('err');
    err.classList.remove('visible');

    if (!termsCheckbox || !termsCheckbox.checked) {
      err.textContent = ${safeJsonForScript(t.auth.errTermsRequired)};
      err.classList.add('visible');
      if (btn) btn.disabled = true;
      return;
    }

    var username = usernameInput ? usernameInput.value.toLowerCase().trim() : '';
    if (!/^[a-z0-9_]{3,24}$/.test(username)) {
      err.textContent = ${safeJsonForScript(t.auth.errUsernameFormat)};
      err.classList.add('visible');
      return;
    }
    var displayNameEl = document.getElementById('display_name');
    var displayName = displayNameEl ? displayNameEl.value.trim() : '';
    if (!displayName) {
      err.textContent = ${safeJsonForScript(t.auth.errDisplayNameRequired)};
      err.classList.add('visible');
      return;
    }
    var pwVal = passwordInput ? passwordInput.value : '';

    var bioEl = document.getElementById('bio');
    var bioVal = bioEl ? bioEl.value.trim().slice(0, 150) : '';

    btn.disabled = true;
    btn.textContent = ${safeJsonForScript(t.common.creating)};
    try {
      var pwApi = await window.loadPhotogramPassword();
      var pwProblem = pwApi.problem(pwVal, username);
      if (pwProblem) {
        throw { userMessage: pwProblem === 'weak' ? ${safeJsonForScript(t.auth.errPasswordWeak)} : ${safeJsonForScript(t.auth.errPasswordMin)} };
      }
      var credential = await pwApi.create(pwVal);
      var fd = new FormData();
      fd.append('username', username);
      fd.append('display_name', displayName);
      fd.append('bio', bioVal);
      fd.append('password', credential.password);
      fd.append('password_kdf', credential.password_kdf);
      fd.append('terms', '1');
      var res = await fetch('/api/auth/telegram/complete', { method: 'POST', body: fd });
      var data = await res.json();
      if (res.ok) {
        if (data && data.user_id && pwVal && window.loadPhotogramE2ee) {
          try {
            var e2Mod = await window.loadPhotogramE2ee();
            if (e2Mod && e2Mod.getClient) {
              await e2Mod.getClient(Number(data.user_id)).ensureHistoryKeyWithPassword(pwVal);
            }
          } catch (hkErr) {}
        }
        pwVal = '';
        if (passwordInput) passwordInput.value = '';
        window.location.href = '/feed';
        return;
      } else {
        err.textContent = (data && data.error) || ${safeJsonForScript(t.common.networkError)};
        err.classList.add('visible');
      }
    } catch (x) {
      err.textContent = (x && x.userMessage) || ${safeJsonForScript(t.common.networkError)};
      err.classList.add('visible');
    }
    btn.disabled = !termsCheckbox.checked;
    btn.textContent = ${safeJsonForScript(t.auth.telegramContinueBtn)};
  });

  ${getTranslateScript(true)}
  `;

  return layout(t.auth.telegramWelcomeTitle, body, script, t, theme);
}
