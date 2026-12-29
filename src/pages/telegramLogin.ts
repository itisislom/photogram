import { LOGO_MARK } from '../assets';
import { layout, esc, trustedScriptOpen } from './layout';
import { Translations, ru } from '../languages';

export const TELEGRAM_LOGIN_PATH = '/auth/telegram/start';

export function telegramLoginButton(href: string, t: Translations): string {
  if (!href) return '';
  return `<div class="auth-divider"><span>${esc(t.auth.orDivider)}</span></div>
    <a href="${esc(href)}" class="btn btn-secondary auth-tg-btn" id="telegramLoginBtn"><svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 4 3 11l6 2.5L17 8l-6.5 7 7 5z"></path></svg><span>${esc(t.auth.telegramLoginBtn)}</span></a>`;
}

export function telegramLoginPage(
  bot: string,
  authUrl: string,
  backHref: string,
  t: Translations = ru,
  theme?: string,
): string {
  const lang = t.code === 'kz' ? 'kk' : t.code;
  const body = `
<div class="auth-page">
  <div class="auth-card">
    <a href="${esc(backHref)}" class="auth-back-link" id="authBackLink"><svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><line x1="19" y1="12" x2="5" y2="12"></line><polyline points="12 19 5 12 12 5"></polyline></svg><span>${esc(t.auth.telegramBackToLogin)}</span></a>
    <div class="auth-logo">
      <div class="auth-logo-icon">${LOGO_MARK}</div>
      <h1>Photogram</h1>
    </div>
    <p class="auth-tg-hint">${esc(t.auth.telegramLoginHint)}</p>
    <div class="auth-tg-wrap" id="telegramLoginWrap">
      ${trustedScriptOpen(`async src="https://telegram.org/js/telegram-widget.js?22" data-telegram-login="${esc(bot)}" data-size="large" data-radius="10" data-auth-url="${esc(authUrl)}" data-request-access="write" data-lang="${esc(lang)}"`)}</script>
    </div>
  </div>
</div>`;
  return layout(t.auth.telegramLoginBtn, body, '', t, theme);
}
