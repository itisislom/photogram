import { LOGO_MARK } from '../assets';
import { layout, esc, safeJsonForScript, trustedScriptOpen, EYE_OPEN_ICON, EYE_CLOSED_ICON } from './layout';
import { Translations, ru, renderLangSwitcherHtml, getSitePreviewMeta } from '../languages';
import { buildWebSiteJsonLd, getBrandHomeSeo, SeoPageOptions } from '../seo';


export function loginPage(
  t: Translations = ru,
  theme?: string,
  addMode = false,
  telegramBotUsername = '',
  telegramAuthUrl = '',
  initialError = '',
  backHref = '/accountlist',
  isHome = false,
): string {
  const safeBackHref = backHref || '/accountlist';
  const returnQuery = safeBackHref !== '/accountlist' ? `&returnTo=${encodeURIComponent(safeBackHref)}` : '';
  const registerHref = addMode ? `/register?add=1${returnQuery}` : '/register';
  const backLabel = safeBackHref === '/accountlist' ? t.auth.backToAccounts : t.post.back;
  const backLinkHtml = addMode
    ? `<a href="${esc(safeBackHref)}" class="auth-back-link" id="authBackLink"><svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><line x1="19" y1="12" x2="5" y2="12"></line><polyline points="12 19 5 12 12 5"></polyline></svg><span>${esc(backLabel)}</span></a>`
    : '';
  const tgLang = t.code === 'kz' ? 'kk' : t.code;
  const telegramBlockHtml = telegramBotUsername && telegramAuthUrl
    ? `<div class="auth-divider"><span>${esc(t.auth.orDivider)}</span></div>
    <div class="auth-tg-wrap" id="telegramLoginWrap">
      ${trustedScriptOpen(`async src="https://telegram.org/js/telegram-widget.js?22" data-telegram-login="${esc(telegramBotUsername)}" data-size="large" data-radius="10" data-auth-url="${esc(telegramAuthUrl)}" data-request-access="write" data-lang="${esc(tgLang)}"`)}</script>
    </div>`
    : '';
  const body = `
<div class="auth-page">
  <div class="auth-card">
    ${backLinkHtml}
    <div class="auth-logo">
      <div class="auth-logo-icon">${LOGO_MARK}</div>
      <h1>Photogram</h1>
    </div>
    <div class="auth-error${initialError ? ' visible' : ''}" id="err">${esc(initialError)}</div>
    <form class="auth-form" id="form" autocomplete="off">
      <div class="input-field">
        <input type="text" id="login" placeholder=" " required autocomplete="off" autocorrect="off" autocapitalize="none" spellcheck="false" data-lpignore="true" data-1p-ignore="true" data-bwignore="true" data-form-type="other">
        <label for="login">${esc(t.auth.username)}</label>
      </div>
      <div class="input-field">
        <input type="text" id="password" class="pw-masked" placeholder=" " required autocomplete="off" autocorrect="off" autocapitalize="none" spellcheck="false" data-lpignore="true" data-1p-ignore="true" data-bwignore="true" data-form-type="other">
        <label for="password">${esc(t.auth.password)}</label>
        <button type="button" class="password-toggle-btn" id="togglePasswordBtn" aria-label="${esc(t.auth.showPassword)}" title="${esc(t.auth.showPassword)}">
          ${EYE_OPEN_ICON}
          ${EYE_CLOSED_ICON}
        </button>
      </div>
      <button type="submit" class="btn btn-primary" id="btn">${esc(t.auth.loginBtn)}</button>
    </form>
    ${telegramBlockHtml}
    <div class="auth-footer">
      ${esc(t.auth.noAccount)} <a href="${registerHref}">${esc(t.auth.registerBtn)}</a>
    </div>
    <div style="display: flex; justify-content: center; margin-top: 18px;">
      ${renderLangSwitcherHtml(t.code)}
    </div>
  </div>
</div>`;

  const script = `
function syncLabels() {
  document.querySelectorAll('.input-field input').forEach(function(el) {
    var parent = el.closest('.input-field');
    if (!parent) return;
    var autofilled = false;
    try {
      autofilled = el.matches(':-webkit-autofill') || el.matches(':autofill');
    } catch (e) {}
    if (el.value || autofilled) {
      parent.classList.add('has-value');
    } else {
      parent.classList.remove('has-value');
    }
  });
}

document.querySelectorAll('.input-field input').forEach(function(el) {
  el.addEventListener('input', syncLabels);
  el.addEventListener('change', syncLabels);
  el.addEventListener('focus', syncLabels);
  el.addEventListener('blur', syncLabels);
});

syncLabels();
setTimeout(syncLabels, 100);
setTimeout(syncLabels, 300);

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

document.getElementById('form').addEventListener('submit', async function(e) {
  e.preventDefault();
  var btn = document.getElementById('btn');
  var err = document.getElementById('err');
  err.classList.remove('visible');
  btn.disabled = true;
  btn.textContent = ${safeJsonForScript(t.common.loading)};
  try {
    var loginInput = document.getElementById('login');
    var pwVal = passwordInput ? passwordInput.value : '';
    var fd = new FormData();
    var loginVal = (loginInput ? loginInput.value : '').trim().toLowerCase();
    var pwApi = await window.loadPhotogramPassword();
    var credential = await pwApi.forLogin(loginVal, pwVal);
    fd.append('login', loginVal);
    fd.append('password', credential.password);
    var res = await fetch('/api/auth/login', { method: 'POST', body: fd });
    var data = await res.json();
    if (res.ok) {
      if (credential.legacy) {
        try { await pwApi.upgrade(pwVal); } catch (upErr) {}
      }
      try {
        if (pwApi.problem(pwVal, loginVal.split('@')[0])) sessionStorage.setItem('pgWeakPassword', '1');
      } catch (wkErr) {}
      if (data && data.user_id && pwVal && window.loadPhotogramE2ee) {
        try {
          var e2Mod = await window.loadPhotogramE2ee();
          if (e2Mod && e2Mod.getClient) {
            await e2Mod.getClient(Number(data.user_id)).ensureHistoryKeyWithPassword(pwVal);
          }
        } catch (hkErr) {}
      }
      pwVal = '';
      var loginEl = document.getElementById('login');
      if (loginEl) loginEl.value = '';
      if (passwordInput) passwordInput.value = '';
      window.location.href = '/';
      return;
    } else {
      err.textContent = data.error;
      err.classList.add('visible');
    }
  } catch (x) {
    err.textContent = (x && x.userMessage) || ${safeJsonForScript(t.common.networkError)};
    err.classList.add('visible');
  }
  btn.disabled = false;
  btn.textContent = ${safeJsonForScript(t.auth.loginBtn)};
});`;

  const homeSeo = getBrandHomeSeo(t.code);
  const siteMeta = getSitePreviewMeta(t.code);
  const isIndexable = !addMode && !initialError;
  const pageTitle = isHome ? homeSeo.title : t.auth.loginTitle;
  const seoOpts: SeoPageOptions = isIndexable
    ? {
        canonicalPath: '/',
        indexable: true,
        includeHreflang: true,
        metaDescription: homeSeo.description,
        keywords: homeSeo.keywords,
        ogTitle: siteMeta.title,
        ogDescription: siteMeta.description,
        jsonLd: buildWebSiteJsonLd(t.code),
      }
    : {
        indexable: false,
        ogTitle: siteMeta.title,
        ogDescription: siteMeta.description,
      };

  return layout(pageTitle, body, script, t, theme, seoOpts);
}
