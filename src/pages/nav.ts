import { LOGO_OUTLINE } from '../assets';
import { Translations, ru } from '../languages';
import { esc } from './layout';

const HOME_ICON = `<svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path class="nav-fill" d="M3.5 10.4 12 3.5l8.5 6.9V18a2.5 2.5 0 0 1-2.5 2.5h-3v-5a1.5 1.5 0 0 0-1.5-1.5h-3A1.5 1.5 0 0 0 9 15.5v5H6A2.5 2.5 0 0 1 3.5 18z"/></svg>`;
const SEARCH_ICON = `<svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="11" cy="11" r="7.2"/><path d="m20.5 20.5-4.3-4.3"/></svg>`;
const PLUS_ICON = `<svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 5.5v13M5.5 12h13"/></svg>`;
const CHAT_ICON = `<svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path class="nav-fill" d="M20.7 11.6a8.2 8.2 0 0 1-12 7.3l-5.2 1.6 1.7-5a8.2 8.2 0 1 1 15.5-3.9z"/></svg>`;
const USER_ICON = `<svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle class="nav-fill" cx="12" cy="8" r="4.2"/><path class="nav-fill" d="M4.5 20c.5-3.6 3.5-5.8 7.5-5.8s7 2.2 7.5 5.8z"/></svg>`;
export const CLOSE_ICON = `<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><line x1="19" y1="5" x2="5" y2="19"/><line x1="5" y1="5" x2="19" y2="19"/></svg>`;

export function renderBottomNav(activeTab: 'feed' | 'explore' | 'profile' | 'create' | 'messages', t: Translations = ru): string {
  return `
  <nav class="bottom-nav">
    <a href="/feed" class="bottom-nav-item ${activeTab === 'feed' ? 'active' : ''}" aria-label="${esc(t.nav.feed)}" title="${esc(t.nav.feed)}">${HOME_ICON}</a>
    <a href="/explore" class="bottom-nav-item ${activeTab === 'explore' ? 'active' : ''}" aria-label="${esc(t.nav.explore)}" title="${esc(t.nav.explore)}">${SEARCH_ICON}</a>
    <a href="/publishpost" class="bottom-nav-item bottom-nav-center ${activeTab === 'create' ? 'active' : ''}" aria-label="${esc(t.nav.create)}" title="${esc(t.nav.create)}">${PLUS_ICON}</a>
    <a href="/messages" class="bottom-nav-item bottom-nav-messages ${activeTab === 'messages' ? 'active' : ''}" aria-label="${esc(t.nav.messages)}" title="${esc(t.nav.messages)}">${CHAT_ICON}<span class="nav-unread-badge" id="navMessagesBadge" style="display:none;"></span></a>
    <a href="/profile" class="bottom-nav-item ${activeTab === 'profile' ? 'active' : ''}" aria-label="${esc(t.nav.profile)}" title="${esc(t.nav.profile)}">${USER_ICON}</a>
  </nav>`;
}

export function renderBrand(homeHref = ''): string {
  const inner = `${LOGO_OUTLINE}<span>Photogram</span>`;
  return homeHref
    ? `<a href="${esc(homeHref)}" class="top-bar-title top-bar-brand">${inner}</a>`
    : `<div class="top-bar-title top-bar-brand">${inner}</div>`;
}
