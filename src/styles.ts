export function getStyles(): string {
  return `
:root,
html[data-theme="light"] {
  --bg-primary: #FFFFFF;
  --bg-secondary: #FAFAFA;
  --bg-elevated: #FFFFFF;
  --text-primary: #111111;
  --text-secondary: #737373;
  --border-color: #E3E3E8;
  --input-bg: #F0F0F3;
  --pill-bg: #F0F0F3;
  --modal-overlay: rgba(0, 0, 0, 0.6);
  --crop-bg: #000000;
  --like-color: #ED4956;
  --accent-color: #2196F3;
  --accent-hover: #1E88E5;
  --card-bg: #F6F6F8;
  --chip-bg: #FFFFFF;
}

html[data-theme="dark"] {
  --bg-primary: #000000;
  --bg-secondary: #121212;
  --bg-elevated: #1C1C1E;
  --text-primary: #F5F5F5;
  --text-secondary: #A8A8A8;
  --border-color: #232326;
  --input-bg: #252528;
  --pill-bg: #1E1E21;
  --modal-overlay: rgba(0, 0, 0, 0.75);
  --crop-bg: #000000;
  --like-color: #FF3040;
  --accent-color: #2196F3;
  --accent-hover: #1E88E5;
  --card-bg: #141416;
  --chip-bg: #252528;
}

*,
*::before,
*::after {
  margin: 0;
  padding: 0;
  box-sizing: border-box;
}

html {
  -webkit-text-size-adjust: 100%;
  text-size-adjust: 100%;
  background: var(--bg-primary);
  color-scheme: light dark;
  scrollbar-width: none;
  -ms-overflow-style: none;
}

#appPageRoot {
  min-height: 100dvh;
  background: var(--bg-primary);
}

body {
  font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, 'Apple Color Emoji', 'Segoe UI Emoji', 'Noto Color Emoji', sans-serif;
  background: var(--bg-primary);
  color: var(--text-primary);
  line-height: 1.5;
  min-height: 100dvh;
  overflow-x: hidden;
  scrollbar-width: none;
  -ms-overflow-style: none;
  -webkit-font-smoothing: antialiased;
  -moz-osx-font-smoothing: grayscale;
  -webkit-user-select: none;
  user-select: none;
  -webkit-tap-highlight-color: transparent;
  -webkit-touch-callout: none;
  overscroll-behavior: none;
  touch-action: pan-x pan-y;
}

.theme-switcher {
  display: flex;
  align-items: center;
  gap: 8px;
  background: var(--input-bg);
  padding: 4px;
  border-radius: 14px;
  border: none;
}

.theme-switch-btn {
  flex: 1;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  min-height: 40px;
  padding: 6px 14px;
  border: none;
  background: transparent;
  color: var(--text-secondary);
  font-size: 14px;
  font-weight: 600;
  border-radius: 11px;
  cursor: pointer;
  transition: all 0.15s ease;
  user-select: none;
}

.theme-switch-btn svg {
  flex-shrink: 0;
  color: inherit;
}

.theme-switch-btn.active {
  background: var(--bg-elevated);
  color: var(--text-primary);
  box-shadow: 0 1px 4px rgba(0, 0, 0, 0.12);
}

::-webkit-scrollbar {
  display: none;
  width: 0;
  height: 0;
}

img:not(#cropImage):not(#avatarCropImg):not(#avatarZoomPreviewImg),
.feed-card-photo,
.feed-card-img,
.explore-item,
.pics-image,
.post-view-image,
.avatar-box,
.avatar-circle {
  pointer-events: none !important;
  -webkit-touch-callout: none !important;
  -webkit-user-drag: none !important;
  user-drag: none !important;
  -webkit-user-select: none !important;
  user-select: none !important;
}

#cropImage,
#avatarCropImg {
  pointer-events: auto !important;
  -webkit-user-select: none !important;
  user-select: none !important;
}

.terms-modal-body {
  overflow-y: auto;
  -webkit-overflow-scrolling: touch;
  line-height: 1.6;
}

.terms-modal-body .legal-card {
  box-shadow: none;
  margin-bottom: 12px;
  padding: 14px 16px;
}

input,
textarea {
  -webkit-user-select: text;
  user-select: text;
}


a {
  text-decoration: none;
  color: inherit;
}

.auth-page {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  min-height: 100dvh;
  padding: 24px 16px;
  padding-top: max(24px, env(safe-area-inset-top));
  padding-bottom: max(24px, env(safe-area-inset-bottom));
  animation: pageFadeIn 0.2s ease forwards;
}

.auth-card {
  width: 100%;
  max-width: 400px;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 28px;
}

.auth-logo {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 12px;
}

.auth-logo-icon {
  width: 84px;
  height: 84px;
  border-radius: 24px;
  background: radial-gradient(circle at 100% 100%, #FFC25C 0%, #FF7A9C 42%, rgba(255, 122, 156, 0) 100%), linear-gradient(135deg, #4FB8FF, #1F6BF0);
  display: flex;
  align-items: center;
  justify-content: center;
}

.auth-logo-icon svg {
  width: 62px;
  height: 62px;
}

.auth-logo h1 {
  font-size: 28px;
  font-weight: 800;
  color: var(--text-primary);
  letter-spacing: -0.8px;
}

.auth-form {
  width: 100%;
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.input-field {
  position: relative;
  width: 100%;
}

.input-field input {
  width: 100%;
  height: 56px;
  padding: 24px 16px 8px;
  border: 1.5px solid transparent;
  border-radius: 16px;
  font-size: 16px;
  font-family: inherit;
  color: var(--text-primary);
  background: var(--input-bg);
  outline: none;
  transition: border-color 0.2s, background-color 0.2s;
}

.input-field input#password,
.password-field input {
  padding-right: 48px;
}

.password-toggle-btn {
  position: absolute;
  right: 6px;
  top: 50%;
  transform: translateY(-50%);
  width: 44px;
  height: 44px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  background: transparent;
  border: none;
  padding: 0;
  cursor: pointer;
  color: var(--text-secondary);
  border-radius: 8px;
  touch-action: manipulation;
  -webkit-tap-highlight-color: transparent;
  transition: color 0.2s;
}

.password-toggle-btn:hover {
  color: var(--text-primary);
}

.password-toggle-btn:focus-visible {
  outline: 2px solid var(--accent-color);
  outline-offset: -2px;
}

.password-toggle-btn .eye-closed {
  display: none;
}

.password-toggle-btn.is-revealed .eye-open {
  display: none;
}

.password-toggle-btn.is-revealed .eye-closed {
  display: block;
}

.input-field input:focus {
  border-color: var(--accent-color);
  background: var(--bg-elevated);
}

.input-field label {
  position: absolute;
  left: 16px;
  top: 50%;
  transform: translateY(-50%);
  font-size: 16px;
  color: var(--text-secondary);
  pointer-events: none;
  transition: top 0.2s, transform 0.2s, font-size 0.2s, color 0.2s;
}

.input-field input:focus + label,
.input-field input:not(:placeholder-shown) + label,
.input-field input:-webkit-autofill + label,
.input-field input:autofill + label,
.input-field.has-value label {
  top: 8px;
  transform: translateY(0);
  font-size: 12px;
  color: var(--text-secondary);
}

.input-field input:focus + label {
  color: var(--accent-color);
}

.input-field input:-webkit-autofill,
.input-field input:-webkit-autofill:hover,
.input-field input:-webkit-autofill:focus {
  -webkit-box-shadow: 0 0 0 1000px var(--input-bg) inset;
  -webkit-text-fill-color: var(--text-primary);
}

.input-field input:focus:-webkit-autofill {
  -webkit-box-shadow: 0 0 0 1000px var(--bg-elevated) inset;
  border-color: var(--accent-color);
}

.field-hint {
  font-size: 12px;
  color: var(--text-secondary);
  margin-top: -8px;
  margin-bottom: 2px;
  padding: 0 4px;
  line-height: 1.4;
}

.field-hint.warning {
  color: #E65100;
  font-weight: 500;
}

.btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  text-align: center;
  text-decoration: none;
  box-sizing: border-box;
  width: 100%;
  height: 52px;
  border: none;
  border-radius: 14px;
  font-size: 16px;
  font-weight: 600;
  font-family: inherit;
  cursor: pointer;
  margin-top: 4px;
}

.btn:disabled {
  cursor: not-allowed;
  transform: none;
}

.btn-primary {
  background: #2196F3;
  color: #FFFFFF;
}

.btn-primary:disabled {
  background: var(--input-bg);
  color: var(--text-secondary);
  cursor: not-allowed;
  transform: none;
  opacity: 1;
}

.pw-hint {
  margin-top: -6px;
  padding: 0 4px;
  color: var(--text-secondary);
  font-size: 12.5px;
  line-height: 1.4;
  text-align: left;
  transition: color 0.2s ease;
}

.pw-hint.is-bad {
  color: #EF5350;
}

.pw-hint.is-good {
  color: #2EA36B;
}

.auth-error {
  width: 100%;
  padding: 12px 16px;
  background: #FFEBEE;
  border-radius: 12px;
  color: #EF5350;
  font-size: 14px;
  text-align: center;
  display: none;
}

.auth-error.visible {
  display: block;
  animation: pageFadeIn 0.2s ease forwards;
}

.auth-footer {
  font-size: 14px;
  color: var(--text-secondary);
}

.auth-footer a {
  color: #2196F3;
  font-weight: 600;
}

.auth-divider {
  display: flex;
  align-items: center;
  gap: 12px;
  margin: 18px 0 14px;
  color: var(--text-secondary);
  font-size: 12px;
  font-weight: 600;
  text-transform: uppercase;
  letter-spacing: 0.4px;
}

.auth-divider::before,
.auth-divider::after {
  content: '';
  flex: 1;
  height: 1px;
  background: var(--border-color);
}

.auth-tg-btn {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  margin-bottom: 16px;
  text-decoration: none;
}

.auth-tg-hint {
  margin: 0 0 16px;
  color: var(--text-secondary);
  font-size: 13px;
  line-height: 1.45;
  text-align: center;
}

.auth-tg-wrap {
  display: flex;
  justify-content: center;
  align-items: center;
  min-height: 44px;
  margin-bottom: 16px;
}

.tg-welcome-head {
  display: flex;
  flex-direction: column;
  align-items: center;
  text-align: center;
  gap: 8px;
  margin-bottom: 18px;
}

.tg-welcome-avatar {
  width: 84px;
  height: 84px;
  border-radius: 50%;
  overflow: hidden;
  border: 1px solid var(--border-color);
  background: var(--input-bg);
  display: flex;
  align-items: center;
  justify-content: center;
}

.tg-welcome-avatar-img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  display: block;
}

.tg-welcome-avatar-fallback {
  width: 100%;
  height: 100%;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 30px;
  font-weight: 700;
  color: var(--text-primary);
}

.tg-welcome-title {
  font-size: 20px;
  font-weight: 700;
  color: var(--text-primary);
  margin: 4px 0 0;
}

.tg-welcome-sub {
  font-size: 13px;
  color: var(--text-secondary);
  line-height: 1.4;
  margin: 0;
}

.tg-field-hint {
  font-size: 12px;
  line-height: 1.4;
  color: var(--text-secondary);
  text-align: left;
  margin: -6px 2px 4px;
}

.tg-field-hint.is-ok {
  color: #2e7d32;
}

[data-theme="dark"] .tg-field-hint.is-ok {
  color: #66bb6a;
}

.tg-field-hint.is-warn {
  color: #e53935;
}

.tg-bio-field {
  display: flex;
  flex-direction: column;
  gap: 6px;
  text-align: left;
}

.tg-bio-label {
  font-size: 12px;
  font-weight: 600;
  color: var(--text-secondary);
  padding-left: 2px;
}

.tg-bio-textarea {
  width: 100%;
  padding: 11px 13px;
  border-radius: 12px;
  border: 1px solid var(--border-color);
  background: var(--input-bg);
  color: var(--text-primary);
  font: inherit;
  font-size: 14px;
  line-height: 1.4;
  resize: vertical;
  min-height: 68px;
  max-height: 140px;
}

.tg-bio-textarea:focus {
  outline: none;
  border-color: var(--text-primary);
}

.terms-checkbox-wrap {
  display: flex;
  align-items: flex-start;
  gap: 10px;
  cursor: pointer;
  user-select: none;
  font-size: 13px;
  line-height: 1.45;
  color: var(--text-secondary);
  margin: 4px 0 8px;
  text-align: left;
}

.terms-checkbox-wrap input[type="checkbox"] {
  width: 20px;
  height: 20px;
  min-width: 20px;
  margin-top: 1px;
  cursor: pointer;
  accent-color: #2196F3;
}

.terms-checkbox-text a {
  color: #2196F3;
  text-decoration: underline;
  font-weight: 500;
}

.legal-container {
  width: 100%;
  max-width: 680px;
  margin: 0 auto;
  padding: 24px 16px 60px;
  line-height: 1.6;
  color: var(--text-primary);
  animation: pageFadeIn 0.2s ease forwards;
}

.legal-header {
  margin-bottom: 24px;
}

.legal-title {
  font-size: 22px;
  font-weight: 700;
  color: var(--text-primary);
  margin-bottom: 6px;
}

.legal-date {
  font-size: 13px;
  color: var(--text-secondary);
}

.legal-card {
  background: var(--card-bg);
  border: none;
  border-radius: 22px;
  padding: 18px 20px;
  margin-bottom: 16px;
}

.legal-card h2 {
  font-size: 16px;
  font-weight: 700;
  color: var(--text-primary);
  margin-bottom: 10px;
}

.legal-card p {
  font-size: 14px;
  color: var(--text-secondary);
  margin-bottom: 10px;
}

.legal-card p:last-child {
  margin-bottom: 0;
}

.legal-card ul {
  padding-left: 20px;
  margin: 8px 0;
  font-size: 14px;
  color: var(--text-secondary);
}

.legal-card li {
  margin-bottom: 6px;
}

.legal-back-btn {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  color: #2196F3;
  font-size: 14px;
  font-weight: 600;
  text-decoration: none;
}

.legal-top-bar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  flex-wrap: wrap;
  gap: 12px;
  margin-bottom: 20px;
}

.legal-translate-bar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  flex-wrap: wrap;
  gap: 12px;
  background: var(--bg-secondary);
  border: none;
  border-radius: 18px;
  padding: 10px 14px;
  margin-bottom: 16px;
}

.legal-translate-info {
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 13px;
  font-weight: 600;
  color: var(--text-secondary);
}


.legal-translate-widget {
  min-height: 32px;
  display: flex;
  align-items: center;
}

.lang-switcher-wrap {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  background: var(--input-bg);
  border: none;
  padding: 3px;
  border-radius: 14px;
}

.lang-switch-btn {
  background: transparent;
  border: none;
  font-size: 11px;
  font-weight: 700;
  letter-spacing: 0.5px;
  color: var(--text-secondary);
  padding: 4px 8px;
  border-radius: 11px;
  cursor: pointer;
  min-height: 28px;
  min-width: 32px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
}

.lang-switch-btn:hover {
  color: var(--text-primary);
}

.lang-switch-btn.active {
  background: var(--bg-elevated);
  color: var(--text-primary);
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.12);
}

.goog-te-gadget {
  font-family: inherit !important;
  font-size: 13px !important;
  color: #757575 !important;
}

.goog-te-gadget .goog-te-combo {
  padding: 5px 8px;
  border: 1.5px solid #E0E0E0;
  border-radius: 8px;
  font-size: 13px;
  font-family: inherit;
  color: #1A1A1A;
  background: #FFFFFF;
  outline: none;
  cursor: pointer;
}

.goog-te-banner-frame,
.goog-te-banner-frame.skiptranslate {
  display: none !important;
}

body {
  top: 0px !important;
}

.temp-page {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  min-height: 100dvh;
  padding: 24px 16px;
  gap: 16px;
  text-align: center;
}

.temp-page h2 {
  font-size: 24px;
  font-weight: 700;
}

.temp-page p {
  font-size: 16px;
  color: #757575;
}

.temp-page .btn {
  max-width: 200px;
}

.app-layout {
  min-height: 100dvh;
  display: flex;
  flex-direction: column;
  padding-bottom: calc(56px + env(safe-area-inset-bottom));
}

.top-bar {
  position: sticky;
  top: 0;
  z-index: 10;
  display: flex;
  align-items: center;
  justify-content: space-between;
  height: 52px;
  padding: 0 16px;
  padding-top: env(safe-area-inset-top);
  background: var(--bg-primary);
  background: color-mix(in srgb, var(--bg-primary) 82%, transparent);
  backdrop-filter: blur(20px) saturate(1.5);
  -webkit-backdrop-filter: blur(20px) saturate(1.5);
  border-bottom: 1px solid var(--border-color);
}

.top-bar-title {
  font-size: 18px;
  font-weight: 700;
  letter-spacing: -0.3px;
  color: var(--text-primary);
}

.top-bar-action {
  background: none;
  border: none;
  padding: 8px;
  cursor: pointer;
  color: var(--text-primary);
  display: flex;
  align-items: center;
  justify-content: center;
}

.profile-container {
  width: 100%;
  max-width: 600px;
  margin: 0 auto;
  padding: 16px;
  flex: 1;
  display: flex;
  flex-direction: column;
  gap: 16px;
  animation: pageFadeIn 0.2s ease forwards;
}

@media (min-width: 602px) {
  .profile-container {
    border-left: 1px solid var(--border-color);
    border-right: 1px solid var(--border-color);
  }
}

.profile-header {
  display: flex;
  align-items: center;
  gap: 24px;
}

.profile-avatar-wrap {
  position: relative;
  width: 86px;
  height: 86px;
  flex-shrink: 0;
}

.profile-avatar {
  width: 100%;
  height: 100%;
  border-radius: 50%;
  object-fit: cover;
  background: var(--bg-secondary);
  border: none;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 32px;
  font-weight: 700;
  color: #2196F3;
  overflow: hidden;
  user-select: none;
  -webkit-user-select: none;
  -webkit-touch-callout: none;
}

.profile-avatar img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.profile-avatar-edit-badge {
  position: absolute;
  bottom: 0;
  right: 0;
  width: 26px;
  height: 26px;
  border-radius: 50%;
  background: #2196F3;
  color: #FFFFFF;
  border: 2px solid #FFFFFF;
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
}

.profile-avatar-edit-badge svg {
  width: 14px;
  height: 14px;
}

.profile-header-main {
  flex: 1;
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.profile-header-username {
  font-size: 16px;
  font-weight: 700;
  color: var(--text-primary);
  text-align: left;
  letter-spacing: -0.2px;
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 6px;
}

.follows-you-tag {
  display: inline-block;
  font-size: 11px;
  font-weight: 500;
  color: var(--text-secondary);
  background: var(--pill-bg);
  border: 1px solid var(--border-color);
  padding: 2px 8px;
  border-radius: 10px;
  line-height: 1.4;
}


.profile-stats {
  width: 100%;
  display: flex;
  justify-content: space-around;
  text-align: center;
}


.stat-item {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 2px;
}

.stat-number {
  font-size: 17px;
  font-weight: 700;
  color: var(--text-primary);
}

.stat-label {
  font-size: 13px;
  color: var(--text-secondary);
}

.profile-info {
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.profile-display-name {
  font-size: 15px;
  font-weight: 700;
  color: var(--text-primary);
}

.profile-bio {
  font-size: 14px;
  color: var(--text-primary);
  white-space: pre-wrap;
  word-break: break-word;
}

.profile-actions {
  display: flex;
  gap: 8px;
}

.profile-actions .btn {
  flex: 1;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  text-align: center;
}

.btn-secondary {
  background: var(--pill-bg);
  color: var(--text-primary);
  border: none;
}

.btn-secondary:active {
  background: var(--input-bg);
}

.btn-danger {
  background: #EF5350;
  color: #FFFFFF;
}

.btn-danger:active {
  background: #E53935;
}


.btn-sm {
  height: 38px;
  font-size: 14px;
  border-radius: 13px;
  margin-top: 0;
}

.menu-action-btn {
  width: 100%;
  height: 48px;
  display: flex;
  align-items: center;
  justify-content: flex-start;
  padding: 0 16px;
  gap: 12px;
  background: var(--pill-bg);
  border: none;
  border-radius: 16px;
  font-size: 15px;
  font-weight: 600;
  cursor: pointer;
  text-align: left;
  color: var(--text-primary);
  text-decoration: none;
  box-sizing: border-box;
}

.menu-action-btn svg {
  flex-shrink: 0;
  color: var(--text-primary);
}

.menu-action-btn:active {
  background: var(--input-bg);
}

.menu-action-danger {
  color: #EF5350;
}

.menu-action-danger svg {
  color: #EF5350;
}

.menu-action-danger:active {
  background: #FFEBEE;
}


.profile-empty {
  padding: 48px 16px;
  text-align: center;
  color: var(--text-secondary);
  font-size: 14px;
}

.bottom-nav {
  position: fixed;
  bottom: 0;
  left: 0;
  right: 0;
  height: calc(54px + env(safe-area-inset-bottom));
  padding-bottom: env(safe-area-inset-bottom);
  background: var(--bg-primary);
  background: color-mix(in srgb, var(--bg-primary) 82%, transparent);
  backdrop-filter: blur(20px) saturate(1.5);
  -webkit-backdrop-filter: blur(20px) saturate(1.5);
  border-top: 1px solid var(--border-color);
  display: flex;
  align-items: center;
  justify-content: space-around;
  z-index: 250;
}

.bottom-nav-item {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  width: 54px;
  height: 54px;
  color: var(--text-secondary);
  background: none;
  border: none;
  cursor: pointer;
  padding: 0;
  transition: color 0.2s ease;
}

.bottom-nav-item.active {
  color: var(--text-primary);
}

.bottom-nav-item svg {
  width: 24px;
  height: 24px;
  transition: stroke-width 0.2s ease;
}

.profile-grid {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 2px;
  margin-top: 16px;
  width: 100%;
}

.profile-grid-item {
  position: relative;
  width: 100%;
  aspect-ratio: 1 / 1;
  background: var(--input-bg);
  overflow: hidden;
  cursor: pointer;
  display: block;
  border: none;
  padding: 0;
}

.profile-grid-item img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  display: block;
  transition: opacity 0.2s;
}

.explore-grid-item {
  position: relative;
  width: 100%;
  aspect-ratio: 1 / 1;
  background: var(--input-bg);
  overflow: hidden;
  cursor: pointer;
  display: block;
  border: none;
  padding: 0;
}

.explore-grid-item img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  display: block;
  transition: opacity 0.2s ease;
}

.post-caption-block {
  width: 100%;
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.post-caption-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.post-caption-label {
  font-size: 14px;
  font-weight: 600;
  color: var(--text-primary);
}

.post-caption-counter {
  font-size: 12px;
  color: var(--text-secondary);
}

.post-caption-textarea {
  width: 100%;
  min-height: 104px;
  padding: 14px 16px;
  border: 1px solid transparent;
  border-radius: 18px;
  font-family: inherit;
  font-size: 15px;
  color: var(--text-primary);
  background: var(--input-bg);
  resize: none;
  outline: none;
  box-sizing: border-box;
}

.post-caption-textarea::placeholder {
  color: var(--text-secondary);
}

.post-caption-textarea:focus {
  border-color: var(--accent-color);
  background: var(--bg-elevated);
}

.post-crop-wrap {
  width: 100%;
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.crop-viewport-stage {
  width: 100%;
  display: flex;
  align-items: center;
  justify-content: center;
  background: var(--crop-bg);
  border-radius: 24px;
  overflow: visible;
}

.crop-viewport-frame {
  position: relative;
  display: flex;
  align-items: center;
  justify-content: center;
  max-width: 100%;
}

.crop-viewport {
  position: relative;
  width: 100%;
  aspect-ratio: 1 / 1;
  background: var(--crop-bg);
  border-radius: 24px;
  overflow: hidden;
  touch-action: none;
  user-select: none;
  -webkit-user-select: none;
  cursor: grab;
}

.crop-viewport-stage .crop-viewport {
  border-radius: 24px;
  aspect-ratio: auto;
}

.crop-aspect-wrap {
  position: absolute;
  left: 12px;
  bottom: 12px;
  z-index: 40;
}

.crop-aspect-toggle {
  width: 44px;
  height: 44px;
  border-radius: 50%;
  border: none;
  background: rgba(22, 22, 26, 0.42);
  backdrop-filter: blur(18px) saturate(1.4);
  -webkit-backdrop-filter: blur(18px) saturate(1.4);
  color: #FFFFFF;
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  padding: 0;
  transition: opacity 0.2s ease;
  -webkit-tap-highlight-color: transparent;
}

.crop-aspect-menu {
  position: absolute;
  left: 0;
  bottom: calc(100% + 8px);
  top: auto;
  display: flex;
  flex-direction: column;
  min-width: 136px;
  padding: 4px;
  border-radius: 18px;
  background: rgba(22, 22, 26, 0.72);
  backdrop-filter: blur(18px) saturate(1.4);
  -webkit-backdrop-filter: blur(18px) saturate(1.4);
  border: 1px solid rgba(255, 255, 255, 0.08);
  opacity: 0;
  visibility: hidden;
  pointer-events: none;
  transition: opacity 0.2s ease, visibility 0.2s ease;
}

.crop-aspect-menu.open-down {
  top: calc(100% + 8px);
  bottom: auto;
}

.crop-aspect-menu.visible {
  opacity: 1;
  visibility: visible;
  pointer-events: auto;
}

.crop-aspect-option {
  display: flex;
  align-items: center;
  gap: 10px;
  width: 100%;
  min-height: 44px;
  padding: 0 12px;
  border: none;
  border-radius: 14px;
  background: transparent;
  color: rgba(255, 255, 255, 0.78);
  font-size: 13px;
  font-weight: 600;
  cursor: pointer;
  text-align: left;
  white-space: nowrap;
  transition: opacity 0.2s ease, background-color 0.2s ease, color 0.2s ease;
  -webkit-tap-highlight-color: transparent;
}

.crop-aspect-option.active {
  color: #FFFFFF;
  background: rgba(255, 255, 255, 0.14);
}

.crop-aspect-icon {
  display: inline-block;
  border: 1.5px solid currentColor;
  border-radius: 2px;
  flex-shrink: 0;
  box-sizing: border-box;
}

.crop-aspect-icon-orig {
  width: 16px;
  height: 16px;
  border-style: dashed;
}

.crop-aspect-icon-1-1 {
  width: 15px;
  height: 15px;
}

.crop-aspect-icon-4-5 {
  width: 14px;
  height: 17px;
}

.crop-aspect-icon-3-4 {
  width: 13px;
  height: 17px;
}

.crop-aspect-icon-9-16 {
  width: 11px;
  height: 18px;
}

.crop-aspect-icon-16-9 {
  width: 18px;
  height: 11px;
}

.crop-viewport:active {
  cursor: grabbing;
}

.crop-viewport img {
  position: absolute;
  top: 0;
  left: 0;
  pointer-events: none;
  user-select: none;
  -webkit-user-drag: none;
  display: block;
  max-width: none;
  max-height: none;
  will-change: transform;
}

.crop-grid {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  pointer-events: none;
  z-index: 5;
  transition: opacity 0.2s ease;
  opacity: 0.45;
}

.crop-grid line {
  stroke: rgba(255, 255, 255, 0.35);
  stroke-width: 1px;
  vector-effect: non-scaling-stroke;
}

.crop-grid rect {
  fill: none;
  stroke: rgba(255, 255, 255, 0.2);
  stroke-width: 1.5px;
  vector-effect: non-scaling-stroke;
}

.crop-grid.active {
  opacity: 1;
}

.crop-grid.active line {
  stroke: rgba(255, 255, 255, 0.8);
  stroke-width: 1px;
}

.crop-grid.active rect {
  stroke: rgba(255, 255, 255, 0.6);
  stroke-width: 1px;
}

.crop-controls {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 10px;
  padding: 0 4px;
}

.crop-zoom-icon {
  display: flex;
  align-items: center;
  color: var(--text-secondary);
  flex-shrink: 0;
}

.crop-zoom-slider {
  -webkit-appearance: none;
  appearance: none;
  flex: 1;
  min-width: 80px;
  height: 36px;
  background: transparent;
  border: none;
  outline: none;
  cursor: pointer;
  touch-action: none;
  --zoom-progress: 0%;
}

.crop-zoom-slider:focus,
.crop-zoom-slider:focus-visible {
  outline: none;
  box-shadow: none;
}

.crop-zoom-slider::-webkit-slider-runnable-track {
  width: 100%;
  height: 4px;
  border-radius: 999px;
  background: linear-gradient(
    to right,
    var(--accent-color) 0%,
    var(--accent-color) var(--zoom-progress),
    var(--border-color) var(--zoom-progress),
    var(--border-color) 100%
  );
}

.crop-zoom-slider::-webkit-slider-thumb {
  -webkit-appearance: none;
  appearance: none;
  width: 22px;
  height: 22px;
  margin-top: -9px;
  border-radius: 50%;
  background: #FFFFFF;
  border: none;
  box-shadow: 0 1px 6px rgba(0, 0, 0, 0.3);
  cursor: pointer;
}

.crop-zoom-slider::-moz-range-track {
  width: 100%;
  height: 4px;
  border-radius: 999px;
  background: var(--border-color);
  border: none;
}

.crop-zoom-slider::-moz-range-progress {
  height: 4px;
  border-radius: 999px;
  background: var(--accent-color);
}

.crop-zoom-slider::-moz-range-thumb {
  width: 22px;
  height: 22px;
  border-radius: 50%;
  background: #FFFFFF;
  border: none;
  box-shadow: 0 1px 6px rgba(0, 0, 0, 0.3);
  cursor: pointer;
  box-sizing: border-box;
}

.post-view-modal-content {
  width: 100%;
  max-width: 560px;
  background: var(--bg-elevated);
  border-radius: 20px;
  padding: 16px;
  display: flex;
  flex-direction: column;
  gap: 12px;
  max-height: min(90dvh, 760px);
  overflow: hidden;
}

.post-view-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  flex-shrink: 0;
}

.post-view-back-btn {
  background: var(--input-bg);
  border: 1px solid var(--border-color);
  cursor: pointer;
  width: 38px;
  height: 38px;
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: 50%;
  color: var(--text-primary);
  padding: 0;
  flex-shrink: 0;
  transition: opacity 0.2s ease;
  -webkit-tap-highlight-color: transparent;
}

.post-view-author-link {
  display: flex;
  align-items: center;
  gap: 10px;
  text-decoration: none;
  flex: 1;
  min-width: 0;
  color: var(--text-primary);
}

.post-view-header-avatar {
  width: 32px;
  height: 32px;
  border-radius: 50%;
  overflow: hidden;
  background: var(--input-bg);
  display: flex;
  align-items: center;
  justify-content: center;
  font-weight: 600;
  font-size: 14px;
  color: var(--text-primary);
  flex-shrink: 0;
}

.post-view-header-avatar img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.post-view-header-author {
  font-weight: 700;
  font-size: 14.5px;
  line-height: 1.2;
  color: var(--text-primary);
  display: block;
  min-width: 0;
  max-width: 100%;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.post-view-header-actions {
  display: flex;
  align-items: center;
  gap: 6px;
}

.post-view-scroll-body {
  flex: 1;
  overflow-y: auto;
  -webkit-overflow-scrolling: touch;
  display: flex;
  flex-direction: column;
  gap: 12px;
  padding-right: 2px;
}


@keyframes modalFadeIn {
  from {
    opacity: 0;
  }
  to {
    opacity: 1;
  }
}

@keyframes pageFadeIn {
  from {
    opacity: 1;
  }
  to {
    opacity: 1;
  }
}

html[data-nav-kind="tab"] #appPageRoot,
html[data-nav-kind="tab"] #appPageRoot .app-layout,
html[data-nav-kind="tab"] #appPageRoot .main-content,
html[data-nav-kind="tab"] #appPageRoot .feed-page,
html[data-nav-kind="tab"] #appPageRoot .feed-container,
html[data-nav-kind="tab"] #appPageRoot .explore-page,
html[data-nav-kind="tab"] #appPageRoot .profile-page,
html[data-nav-kind="tab"] #appPageRoot .profile-container,
html[data-nav-kind="tab"] #appPageRoot .dm-shell {
  animation: none !important;
  transition: none !important;
}

.pg-emoji.is-ready {
  display: inline-block;
  width: 1.22em;
  height: 1.22em;
  line-height: 1.22em;
  overflow: hidden;
  vertical-align: -0.24em;
  color: transparent;
  -webkit-text-fill-color: transparent;
  text-shadow: none;
  background-position: center;
  background-size: contain;
  background-repeat: no-repeat;
}

html[data-nav-kind="tab"] .bottom-nav {
  animation: none !important;
  transform: none !important;
}

.modal-backdrop {
  position: fixed;
  inset: 0;
  background: var(--modal-overlay);
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 16px;
  padding-top: max(16px, env(safe-area-inset-top));
  padding-bottom: max(16px, env(safe-area-inset-bottom));
  z-index: 10050;
  opacity: 0;
  visibility: hidden;
  pointer-events: none;
  transition: opacity 0.24s cubic-bezier(0.4, 0, 0.3, 1), visibility 0.24s ease;
}

.modal-backdrop.visible {
  opacity: 1;
  visibility: visible;
  pointer-events: auto;
  transition: opacity 0.28s cubic-bezier(0.4, 0, 0.3, 1), visibility 0s;
}

.modal-content {
  width: 100%;
  max-width: 500px;
  background: var(--bg-elevated);
  color: var(--text-primary);
  border: 1px solid var(--border-color);
  border-radius: 24px;
  padding: 20px;
  display: flex;
  flex-direction: column;
  gap: 14px;
  max-height: min(90dvh, 760px);
  overflow-y: auto;
}

.modal-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.modal-title {
  font-size: 18px;
  font-weight: 700;
  color: var(--text-primary);
}

.modal-close,
.modal-icon-btn {
  background: none;
  border: none;
  cursor: pointer;
  width: 36px;
  height: 36px;
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: 8px;
  color: var(--text-secondary);
  padding: 0;
}

.modal-close:hover,
.modal-icon-btn:hover {
  color: var(--text-primary);
}

.modal-close svg,
.modal-icon-btn svg {
  display: block;
  flex-shrink: 0;
}

.modal-close:active,
.modal-icon-btn:active {
  background: var(--input-bg);
}

.modal-icon-danger {
  color: #EF5350;
}


.post-view-image-wrap {
  position: relative;
  width: 100%;
  aspect-ratio: 1 / 1;
  max-height: 64dvh;
  flex-shrink: 0;
  background: #000000;
  border-radius: 12px;
  overflow: hidden;
  user-select: none;
  cursor: pointer;
  touch-action: pan-x pan-y;
  display: flex;
  align-items: center;
  justify-content: center;
}

.post-view-image {
  width: 100%;
  height: 100%;
  object-fit: contain;
  display: block;
}

.post-view-image.is-pending {
  opacity: 0;
}

.post-view-image.is-hidden {
  display: none !important;
}

.post-like-burst {
  position: absolute;
  transform: translate(-50%, -50%) scale(0);
  opacity: 0;
  pointer-events: none;
  transition: transform 0.28s cubic-bezier(0.175, 0.885, 0.32, 1.275), opacity 0.22s ease;
  z-index: 10;
}

.post-like-burst.active {
  transform: translate(-50%, -50%) scale(1.15);
  opacity: 1;
}

.post-view-actions {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 0 2px;
  flex-shrink: 0;
}

.post-like-btn {
  background: none;
  border: none;
  padding: 4px;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  color: var(--text-primary);
  border-radius: 50%;
  transition: transform 0.15s cubic-bezier(0.175, 0.885, 0.32, 1.275);
}

.post-like-btn:hover {
  opacity: 0.85;
}

.post-like-btn svg {
  transition: fill 0.15s ease, stroke 0.15s ease;
}

.post-like-btn.liked svg {
  fill: #ED4956;
  stroke: #ED4956;
}

.post-likes-count {
  font-size: 14px;
  font-weight: 600;
  color: var(--text-primary);
  padding: 0 2px;
  margin-top: -6px;
  flex-shrink: 0;
}

.post-view-meta {
  display: flex;
  flex-direction: column;
  gap: 4px;
  padding: 0 2px;
  flex-shrink: 0;
}

.post-view-caption {
  font-size: 14px;
  line-height: 1.45;
  color: var(--text-primary);
  word-break: break-word;
}

.post-view-date {
  font-size: 12px;
  color: var(--text-secondary);
}


.explore-search-wrap {
  position: sticky;
  top: 0;
  z-index: 50;
  background: color-mix(in srgb, var(--bg-primary) 82%, transparent);
  padding: 12px 16px;
  border-bottom: none;
  backdrop-filter: blur(20px) saturate(1.5);
  -webkit-backdrop-filter: blur(20px) saturate(1.5);
}

.search-input-box {
  display: flex;
  align-items: center;
  background: var(--input-bg);
  border-radius: 16px;
  border: 1px solid transparent;
  padding: 9px 14px;
  gap: 8px;
  max-width: 600px;
  margin: 0 auto;
  width: 100%;
}

.search-icon {
  display: flex;
  align-items: center;
  color: var(--text-secondary);
  flex-shrink: 0;
}

.search-input {
  border: none;
  background: transparent;
  font-size: 14px;
  outline: none;
  flex: 1;
  color: var(--text-primary);
  font-family: inherit;
  padding: 0;
}

.search-input::placeholder {
  color: var(--text-secondary);
}

.pg-ce-input {
  display: block;
  min-width: 0;
  white-space: nowrap;
  overflow-x: auto;
  overflow-y: hidden;
  scrollbar-width: none;
  -webkit-user-select: text;
  user-select: text;
  cursor: text;
  touch-action: manipulation;
}

.pg-ce-input::-webkit-scrollbar {
  display: none;
}

.pg-ce-input:empty::before {
  content: attr(data-placeholder);
  color: var(--text-secondary);
  pointer-events: none;
}

.dm-input.pg-ce-input {
  white-space: pre-wrap;
  overflow-wrap: anywhere;
  word-break: break-word;
  overflow-x: hidden;
  overflow-y: auto;
  line-height: 20px;
}

.comment-input.pg-ce-input {
  min-height: 36px;
  line-height: 18px;
}

.search-input.pg-ce-input,
.dm-search-input.pg-ce-input {
  min-height: 20px;
  line-height: 20px;
}

.search-clear-btn {
  width: 20px;
  height: 20px;
  border: none;
  background: #C7C7C7;
  border-radius: 50%;
  color: #FFFFFF;
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  padding: 0;
  flex-shrink: 0;
}

.search-clear-btn svg {
  width: 12px;
  height: 12px;
}

.search-results {
  display: flex;
  flex-direction: column;
  padding: 8px 16px;
  gap: 4px;
  width: 100%;
  max-width: 600px;
  margin: 0 auto;
  animation: pageFadeIn 0.2s ease forwards;
}

.search-user-item {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 8px;
  border-radius: 10px;
  text-decoration: none;
  outline: none;
  -webkit-tap-highlight-color: transparent;
}

.search-user-item:hover,
.search-user-item:active,
.search-user-item:focus-visible {
  background: var(--input-bg);
}

.search-user-avatar {
  width: 44px;
  height: 44px;
  border-radius: 50%;
  overflow: hidden;
  background: #EEEEEE;
  display: flex;
  align-items: center;
  justify-content: center;
  font-weight: 700;
  font-size: 16px;
  color: #2196F3;
  flex-shrink: 0;
}

.search-user-avatar img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.search-user-info {
  flex: 1;
  display: flex;
  flex-direction: column;
  gap: 2px;
  overflow: hidden;
}

.search-user-name {
  font-size: 14px;
  font-weight: 600;
  color: var(--text-primary);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.search-user-username {
  font-size: 13px;
  color: var(--text-secondary);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.search-empty {
  padding: 32px 16px;
  text-align: center;
  color: var(--text-secondary);
  font-size: 14px;
}

.explore-content {
  display: flex;
  flex-direction: column;
  gap: 16px;
  padding-bottom: 24px;
  width: 100%;
  max-width: 600px;
  margin: 0 auto;
  animation: pageFadeIn 0.2s ease forwards;
}

.explore-section {
  display: flex;
  flex-direction: column;
}

.explore-section-header {
  padding: 12px 16px 8px;
}

.explore-section-title {
  font-size: 13px;
  font-weight: 700;
  color: var(--text-secondary);
  text-transform: uppercase;
  letter-spacing: 0.5px;
}

.explore-users-list {
  display: flex;
  gap: 12px;
  overflow-x: auto;
  padding: 4px 16px 12px;
  scrollbar-width: none;
}

.explore-users-list::-webkit-scrollbar {
  display: none;
}

.explore-user-card {
  display: flex;
  flex-direction: column;
  align-items: center;
  text-align: center;
  padding: 12px 14px;
  background: var(--bg-secondary);
  border: 1px solid var(--border-color);
  border-radius: 12px;
  text-decoration: none;
  min-width: 110px;
  max-width: 130px;
  flex-shrink: 0;
  transition: transform 0.15s ease, box-shadow 0.15s ease;
}

.explore-user-avatar {
  width: 54px;
  height: 54px;
  border-radius: 50%;
  overflow: hidden;
  background: #E3F2FD;
  display: flex;
  align-items: center;
  justify-content: center;
  margin-bottom: 8px;
  font-size: 20px;
  font-weight: 700;
  color: #2196F3;
}

.explore-user-avatar img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.explore-user-name {
  font-size: 13px;
  font-weight: 600;
  color: var(--text-primary);
  width: 100%;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.explore-user-username {
  font-size: 12px;
  color: var(--text-secondary);
  width: 100%;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.post-view-author {
  display: flex;
  align-items: center;
  gap: 10px;
  text-decoration: none;
  color: inherit;
}

.post-view-author-avatar {
  width: 34px;
  height: 34px;
  border-radius: 50%;
  overflow: hidden;
  background: #E3F2FD;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 14px;
  font-weight: 700;
  color: #2196F3;
  flex-shrink: 0;
}

.post-view-author-avatar img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.post-view-author-meta {
  display: flex;
  flex-direction: column;
}


.pics-modal {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  width: 100%;
  height: 100%;
  background: #000000;
  z-index: 9999;
  display: flex;
  flex-direction: column;
  overflow: hidden;
  opacity: 0;
  visibility: hidden;
  pointer-events: none;
  transition: opacity 0.24s cubic-bezier(0.4, 0, 0.3, 1), visibility 0.24s ease;
}

.pics-modal.visible {
  opacity: 1;
  visibility: visible;
  pointer-events: auto;
}

.pics-top-bar {
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 12px 14px;
  padding-top: max(12px, env(safe-area-inset-top, 12px));
  z-index: 100;
  pointer-events: none;
}

.pics-title {
  color: #FFFFFF;
  position: absolute;
  left: 50%;
  translate: -50% 0;
  font-size: 17px;
  font-weight: 700;
  letter-spacing: -0.2px;
  text-shadow: 0 1px 8px rgba(0, 0, 0, 0.45);
  user-select: none;
}

.pics-close-btn {
  background: rgba(22, 22, 26, 0.42);
  border: 1px solid rgba(255, 255, 255, 0.1);
  backdrop-filter: blur(18px) saturate(1.4);
  -webkit-backdrop-filter: blur(18px) saturate(1.4);
  color: #FFFFFF;
  width: 44px;
  height: 44px;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  pointer-events: auto;
  transition: transform 0.15s ease, background 0.15s ease;
  padding: 0;
  flex-shrink: 0;
}

.pics-close-btn:active {
  background: rgba(255, 255, 255, 0.3);
}

.pics-feed {
  width: 100%;
  flex: 1;
  height: 100%;
  min-height: 0;
  overflow-y: scroll;
  scroll-snap-type: y mandatory;
  -webkit-overflow-scrolling: touch;
  scrollbar-width: none;
  cursor: grab;
  user-select: none;
  -webkit-user-select: none;
}

.pics-feed:active {
  cursor: grabbing;
}

.pics-feed::-webkit-scrollbar {
  display: none;
}

.pics-slide {
  position: relative;
  width: 100%;
  height: 100%;
  min-height: 100%;
  scroll-snap-align: start;
  scroll-snap-stop: always;
  display: flex;
  align-items: center;
  justify-content: center;
  background: #000000;
  overflow: hidden;
  box-sizing: border-box;
  pointer-events: auto;
  user-select: none;
  -webkit-user-select: none;
}

.pics-image-wrap {
  width: 100%;
  height: 100%;
  display: flex;
  align-items: center;
  justify-content: center;
  position: relative;
  cursor: inherit;
  pointer-events: auto;
  touch-action: pan-x pan-y;
}

.pics-image {
  width: min(calc(100% - 12px), calc((100dvh - 12px) * var(--pics-ar, 1)));
  height: auto;
  max-width: calc(100% - 12px);
  max-height: calc(100% - 12px);
  border-radius: 22px;
  aspect-ratio: var(--pics-ar, 1);
  object-fit: contain;
  display: block;
  user-select: none;
  -webkit-user-select: none;
}

.pics-image-wrap,
.post-view-image-wrap,
.feed-card-image-wrap {
  isolation: isolate;
}

.pg-ambient {
  position: absolute;
  inset: 0;
  z-index: -1;
  overflow: hidden;
  pointer-events: none;
}

.pg-ambient canvas {
  position: absolute;
  top: -20%;
  left: -20%;
  width: 140%;
  height: 140%;
  opacity: 0;
  transition: opacity 0.6s ease;
  animation: pgAmbientDrift 16s ease-in-out infinite alternate;
}

.pg-ambient canvas.is-front {
  opacity: 1;
}

.pg-ambient.is-paused canvas,
.modal-backdrop:not(.visible) .pg-ambient canvas,
.pics-modal:not(.visible) .pg-ambient canvas {
  animation-play-state: paused;
}

@keyframes pgAmbientDrift {
  0% { transform: translate3d(-4%, -3%, 0) scale(1.02); }
  50% { transform: translate3d(3%, 4%, 0) scale(1.14) rotate(2deg); }
  100% { transform: translate3d(5%, -4%, 0) scale(1.06) rotate(-2deg); }
}

@media (prefers-reduced-motion: reduce) {
  .pg-ambient canvas {
    animation: none;
  }
}

.pics-gradient-overlay {
  position: absolute;
  inset: 0;
  background: linear-gradient(
    to bottom,
    rgba(0, 0, 0, 0.3) 0%,
    rgba(0, 0, 0, 0) 16%,
    rgba(0, 0, 0, 0) 58%,
    rgba(0, 0, 0, 0.16) 70%,
    rgba(0, 0, 0, 0.42) 84%,
    rgba(0, 0, 0, 0.66) 100%
  );
  pointer-events: none;
}

.pics-bottom-info {
  position: absolute;
  bottom: 0;
  left: 0;
  right: 78px;
  padding: 16px;
  padding-bottom: calc(28px + env(safe-area-inset-bottom, 0px));
  z-index: 20;
  display: flex;
  flex-direction: column;
  gap: 9px;
  color: #FFFFFF;
  pointer-events: none;
  box-sizing: border-box;
}

.pics-author-row {
  display: flex;
  align-items: center;
  gap: 10px;
  text-decoration: none;
  color: #FFFFFF;
  width: fit-content;
  pointer-events: auto;
}

.pics-author-avatar {
  width: 38px;
  height: 38px;
  border-radius: 50%;
  overflow: hidden;
  border: 1.5px solid rgba(255, 255, 255, 0.85);
  background: #2196F3;
  display: flex;
  align-items: center;
  justify-content: center;
  font-weight: 700;
  font-size: 14px;
  color: #FFFFFF;
  flex-shrink: 0;
}

.pics-author-avatar img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.pics-author-name {
  font-size: 15px;
  font-weight: 700;
  color: #FFFFFF;
  text-shadow: 0 1px 8px rgba(0, 0, 0, 0.5);
}

.pics-caption {
  font-size: 14px;
  line-height: 1.45;
  color: rgba(255, 255, 255, 0.95);
  text-shadow: 0 1px 8px rgba(0, 0, 0, 0.5);
  word-break: break-word;
  max-height: 110px;
  overflow-y: auto;
  pointer-events: auto;
}

.pics-caption .caption-hashtag,
.pics-caption .mention-link {
  color: #64B5F6;
  font-weight: 600;
}

.pics-date {
  font-size: 12px;
  color: rgba(255, 255, 255, 0.7);
  text-shadow: 0 1px 6px rgba(0, 0, 0, 0.5);
}

.pics-side-bar {
  position: absolute;
  right: 12px;
  bottom: calc(28px + env(safe-area-inset-bottom, 0px));
  z-index: 25;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 8px;
  padding: 8px 0 10px;
  border-radius: 30px;
  background: rgba(22, 22, 26, 0.42);
  border: 1px solid rgba(255, 255, 255, 0.1);
  backdrop-filter: blur(18px) saturate(1.4);
  -webkit-backdrop-filter: blur(18px) saturate(1.4);
  pointer-events: auto;
}

.pics-action-btn {
  background: transparent;
  border: none;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 4px;
  cursor: pointer;
  padding: 5px 6px;
  min-width: 44px;
  min-height: 44px;
  color: #FFFFFF;
  transition: transform 0.15s cubic-bezier(0.175, 0.885, 0.32, 1.275);
  pointer-events: auto;
  user-select: none;
  -webkit-user-select: none;
}

.pics-action-btn svg {
  width: 28px;
  height: 28px;
  stroke-width: 1.714;
  transition: fill 0.15s ease, stroke 0.15s ease;
}

.pics-action-btn.liked svg {
  fill: #ED4956;
  stroke: #ED4956;
}

.pics-like-group {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 0;
}

.pics-like-btn {
  min-height: 36px;
  padding: 6px 6px 2px;
}

.pics-like-count-btn {
  background: transparent;
  border: none;
  display: flex;
  align-items: flex-start;
  justify-content: center;
  min-width: 52px;
  min-height: 44px;
  padding: 2px 10px 22px;
  margin-bottom: -16px;
  cursor: pointer;
  color: #FFFFFF;
  pointer-events: auto;
  user-select: none;
  -webkit-user-select: none;
  -webkit-tap-highlight-color: transparent;
}

.explore-load-sentinel {
  width: 100%;
  min-height: 1px;
  overflow: hidden;
  pointer-events: none;
}

.explore-load-skeleton {
  display: none;
  padding: 2px 0 22px;
}

.explore-load-sentinel.is-loading .explore-load-skeleton {
  display: block;
}

.pg-refreshing #exploreGrid {
  opacity: 0.45;
  pointer-events: none;
}

#exploreGrid {
  transition: opacity 0.2s ease;
}

.pics-action-count {
  font-size: 12px;
  font-weight: 700;
  color: #FFFFFF;
  font-variant-numeric: tabular-nums;
}



.pics-action-label {
  font-size: 11px;
  font-weight: 600;
  color: #FFFFFF;
  text-shadow: 0 1px 3px rgba(0, 0, 0, 0.8);
}


.feed-container {
  display: flex;
  flex-direction: column;
  gap: 16px;
  max-width: 470px;
  margin: 0 auto;
  width: 100%;
  padding: 12px 0 40px;
  animation: pageFadeIn 0.2s ease forwards;
}

.feed-card {
  background: var(--bg-primary);
  border: 1px solid var(--border-color);
  border-radius: 18px;
  overflow: hidden;
  display: flex;
  flex-direction: column;
}

.feed-card-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  padding: 10px 14px;
}

.feed-card-author {
  display: flex;
  align-items: center;
  flex: 1;
  min-width: 0;
  gap: 10px;
  text-decoration: none;
  color: inherit;
}

.feed-card-avatar {
  width: 34px;
  height: 34px;
  border-radius: 50%;
  overflow: hidden;
  background: #E3F2FD;
  display: flex;
  align-items: center;
  justify-content: center;
  font-weight: 700;
  font-size: 14px;
  color: #2196F3;
  flex-shrink: 0;
}

.feed-card-avatar img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.feed-card-author-meta {
  display: flex;
  align-items: center;
  gap: 6px;
}

.feed-card-username {
  font-size: 14px;
  font-weight: 700;
  color: var(--text-primary);
  text-decoration: none;
  min-width: 0;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.feed-card-dot,
.feed-card-time {
  flex-shrink: 0;
  white-space: nowrap;
}

.feed-card-username:hover {
  text-decoration: underline;
}

.feed-card-dot {
  font-size: 12px;
  color: var(--text-secondary);
}

.feed-card-time {
  font-size: 12px;
  color: var(--text-secondary);
}

.feed-card-image-wrap {
  width: 100%;
  position: relative;
  background: #000000;
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  aspect-ratio: 1 / 1;
  max-height: min(85dvh, 760px);
  overflow: hidden;
  touch-action: pan-x pan-y;
}

.pg-pinch-zoom-backdrop {
  position: fixed;
  inset: 0;
  background: #000000;
  z-index: 23000;
  pointer-events: none;
  will-change: opacity;
}

.pg-pinch-zoom-img {
  position: fixed;
  z-index: 23001;
  pointer-events: none;
  transform-origin: center center;
  will-change: transform;
  user-select: none;
  -webkit-user-select: none;
}

.feed-card-img {
  width: 100%;
  height: 100%;
  object-fit: contain;
  display: block;
}

.feed-card-actions {
  display: flex;
  align-items: center;
  padding: 10px 14px 6px;
  gap: 12px;
}

.feed-like-btn {
  background: transparent;
  border: none;
  padding: 0;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  width: 32px;
  height: 32px;
  color: var(--text-primary);
  transition: transform 0.15s cubic-bezier(0.175, 0.885, 0.32, 1.275);
}

.feed-like-btn svg {
  transition: fill 0.15s ease, stroke 0.15s ease;
}

.feed-like-btn.liked svg {
  fill: #ED4956;
  stroke: #ED4956;
}

.feed-card-likes-count {
  font-size: 14px;
  font-weight: 700;
  color: var(--text-primary);
  padding: 0 14px 6px;
}

.feed-card-caption {
  font-size: 14px;
  line-height: 1.45;
  color: var(--text-primary);
  padding: 0 14px 6px;
  word-break: break-word;
}

.feed-caption-user {
  font-weight: 700;
  color: var(--text-primary);
  text-decoration: none;
  margin-right: 4px;
}

.feed-caption-user:hover {
  text-decoration: underline;
}

.feed-card-date {
  font-size: 11px;
  text-transform: uppercase;
  color: var(--text-secondary);
  letter-spacing: 0.2px;
  padding: 0 14px 12px;
}

.feed-empty-card {
  padding: 48px 24px;
  text-align: center;
  background: var(--bg-primary);
  border: 1px solid var(--border-color);
  border-radius: 16px;
  margin: 20px 16px;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 10px;
}

.feed-empty-card h3 {
  font-size: 18px;
  font-weight: 700;
  color: var(--text-primary);
  margin: 0;
}

.feed-empty-card p {
  font-size: 14px;
  color: var(--text-secondary);
  margin: 0;
  max-width: 280px;
}

@media (max-width: 480px) {
  .feed-card {
    border-left: none;
    border-right: none;
    border-radius: 0;
  }
}



.profile-grid-item {
  position: relative;
}


.post-view-comments-section {
  display: flex;
  flex-direction: column;
  gap: 10px;
  border-top: 1px solid var(--border-color);
  padding-top: 12px;
  margin-top: 6px;
  flex-shrink: 0;
}

.post-comments-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  font-size: 13px;
  font-weight: 700;
  color: var(--text-primary);
}

.post-comments-list {
  display: flex;
  flex-direction: column;
  gap: 12px;
  max-height: 220px;
  overflow-y: auto;
  padding-right: 4px;
  overscroll-behavior: contain;
}

.comment-item {
  display: flex;
  align-items: flex-start;
  gap: 10px;
  font-size: 13px;
  line-height: 1.4;
  word-break: break-word;
  border-radius: 10px;
  transition: background-color 0.5s ease;
}

.comment-avatar {
  width: 30px;
  height: 30px;
  border-radius: 50%;
  background: var(--pill-bg);
  color: var(--accent-color);
  display: flex;
  align-items: center;
  justify-content: center;
  font-weight: 700;
  font-size: 12px;
  flex-shrink: 0;
  overflow: hidden;
  text-decoration: none;
}

.comment-avatar img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.comment-content-wrap {
  flex: 1;
  min-width: 0;
}

.comment-author-name {
  font-weight: 700;
  color: var(--text-primary);
  text-decoration: none;
  margin-right: 6px;
}

.comment-author-name:hover {
  text-decoration: underline;
}

.comment-text {
  color: var(--text-primary);
}

.mention-link,
.bio-mention {
  color: var(--accent-color);
  font-weight: 600;
  text-decoration: none;
  cursor: pointer;
}

.mention-link:hover,
.mention-link:active,
.bio-mention:hover,
.bio-mention:active {
  text-decoration: underline;
}

.comment-meta {
  display: flex;
  align-items: center;
  gap: 12px;
  margin-top: 3px;
  font-size: 11px;
  color: var(--text-secondary);
}

.comment-delete-btn {
  background: transparent;
  border: none;
  padding: 0;
  font-size: 11px;
  color: var(--like-color);
  cursor: pointer;
  opacity: 0.8;
}

.comment-delete-btn:hover {
  opacity: 1;
  text-decoration: underline;
}

.comment-like-cluster {
  flex-shrink: 0;
  display: inline-flex;
  align-items: center;
  gap: 2px;
}

.comment-author-liked-badge {
  position: relative;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 20px;
  height: 20px;
  flex-shrink: 0;
  margin-right: 2px;
}

.comment-author-liked-avatar {
  width: 18px;
  height: 18px;
  border-radius: 50%;
  overflow: hidden;
  display: flex;
  align-items: center;
  justify-content: center;
  background: var(--bg-tertiary);
  color: var(--text-primary);
  font-size: 9px;
  font-weight: 700;
  border: 1px solid var(--border-color);
}

.comment-author-liked-avatar img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  display: block;
}

.comment-author-liked-heart {
  position: absolute;
  right: -2px;
  bottom: -2px;
  width: 11px;
  height: 11px;
  background: transparent;
  color: var(--like-color);
  display: inline-flex;
  align-items: center;
  justify-content: center;
}

.comment-author-liked-heart svg {
  width: 8px;
  height: 8px;
  fill: var(--like-color);
  display: block;
}

.comment-pinned-badge {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  font-size: 11px;
  font-weight: 600;
  color: var(--text-secondary);
  margin-bottom: 2px;
}

.comment-pinned-badge svg {
  width: 11px;
  height: 11px;
  flex-shrink: 0;
  display: block;
}

.comment-item[data-can-pin="1"],
.comment-item[data-can-delete="1"] {
  -webkit-user-select: none;
  user-select: none;
  -webkit-touch-callout: none;
}

.comment-item[data-can-pin="1"],
.comment-item[data-can-delete="1"] {
  -webkit-touch-callout: none;
  -webkit-user-select: none;
  user-select: none;
}

.comment-ctx-backdrop {
  position: fixed;
  inset: 0;
  z-index: 25000;
  background: transparent;
  touch-action: none;
}

.comment-ctx-menu {
  position: fixed;
  z-index: 25001;
  min-width: 168px;
  max-width: 240px;
  background: var(--bg-secondary);
  border: 1px solid var(--border-color);
  border-radius: 12px;
  padding: 6px;
  box-shadow: 0 10px 30px rgba(0, 0, 0, 0.35);
}

.comment-ctx-btn {
  width: 100%;
  display: flex;
  align-items: center;
  gap: 10px;
  min-height: 44px;
  padding: 8px 12px;
  background: transparent;
  border: none;
  border-radius: 8px;
  color: var(--text-primary);
  font-size: 14px;
  font-weight: 500;
  text-align: left;
  cursor: pointer;
}

.comment-ctx-btn:hover,
.comment-ctx-btn:active {
  background: var(--bg-tertiary);
}

.comment-ctx-btn.is-danger {
  color: var(--like-color, #ed4956);
}

.comment-ctx-btn svg {
  width: 16px;
  height: 16px;
  flex-shrink: 0;
}

.comment-like-btn {
  flex-shrink: 0;
  display: inline-flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 2px;
  min-width: 44px;
  min-height: 44px;
  margin: -6px -10px -6px 0;
  padding: 6px;
  background: transparent;
  border: none;
  color: var(--text-secondary);
  cursor: pointer;
  -webkit-tap-highlight-color: transparent;
}

.comment-like-btn svg {
  width: 15px;
  height: 15px;
  display: block;
}

.comment-like-btn.liked {
  color: var(--like-color);
}

.comment-like-btn.liked svg {
  fill: var(--like-color);
  stroke: var(--like-color);
}

.comment-like-btn:disabled {
  opacity: 0.6;
  cursor: default;
}

.comment-like-count {
  font-size: 11px;
  line-height: 1;
  font-weight: 500;
  color: var(--text-secondary);
  min-height: 11px;
}

.comment-like-count:empty {
  display: none;
}

.comment-thread {
  display: flex;
  flex-direction: column;
}

.comment-reply-btn {
  background: transparent;
  border: none;
  padding: 0;
  font-size: 11px;
  font-weight: 600;
  color: var(--text-secondary);
  cursor: pointer;
}

.comment-reply-btn:hover {
  color: var(--text-primary);
}

.comment-replies-block {
  position: relative;
  margin-left: 15px;
  padding-left: 25px;
  margin-top: 4px;
}

.comment-replies-block::before {
  content: '';
  position: absolute;
  left: 0;
  top: -12px;
  width: 18px;
  height: 29px;
  border-left: 1.5px solid var(--border-color);
  border-bottom: 1.5px solid var(--border-color);
  border-bottom-left-radius: 12px;
  pointer-events: none;
}

.comment-replies-toggle {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  min-height: 32px;
  padding: 4px 10px 4px 6px;
  margin-left: -4px;
  background: transparent;
  border: none;
  border-radius: 16px;
  color: var(--accent-color);
  font-size: 12px;
  font-weight: 600;
  cursor: pointer;
  -webkit-tap-highlight-color: transparent;
}

.comment-replies-toggle:hover {
  background: var(--pill-bg);
}

.comment-replies-chevron {
  flex-shrink: 0;
  display: block;
}

.comment-replies-block.is-expanded .comment-replies-chevron {
  transform: rotate(180deg);
}

.comment-replies-list {
  display: flex;
  flex-direction: column;
  gap: 10px;
  margin-top: 6px;
  position: relative;
}

.comment-item.is-reply {
  position: relative;
  padding-left: 0;
}

.comment-item.is-reply::before {
  content: '';
  position: absolute;
  left: -25px;
  top: -10px;
  bottom: -10px;
  width: 1.5px;
  background: var(--border-color);
  pointer-events: none;
}

.comment-item.is-reply:last-child::before {
  bottom: auto;
  height: 22px;
}

.comment-item.is-reply::after {
  content: '';
  position: absolute;
  left: -25px;
  top: 0;
  width: 19px;
  height: 13px;
  border-left: 1.5px solid var(--border-color);
  border-bottom: 1.5px solid var(--border-color);
  border-bottom-left-radius: 11px;
  pointer-events: none;
}

.comment-avatar.is-reply-avatar {
  width: 24px;
  height: 24px;
  font-size: 11px;
}

.comments-reply-bar {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 8px 16px;
  border-top: 1px solid var(--border-color);
  background: var(--bg-secondary);
  font-size: 12px;
  color: var(--text-secondary);
}

.comments-reply-bar-icon {
  display: inline-flex;
  color: var(--accent-color);
  flex-shrink: 0;
}

.comments-reply-bar-text {
  flex: 1;
  min-width: 0;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  font-weight: 600;
  color: var(--text-primary);
}

.comments-reply-bar-close {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 28px;
  height: 28px;
  padding: 0;
  background: transparent;
  border: none;
  border-radius: 50%;
  color: var(--text-secondary);
  cursor: pointer;
}

.comments-reply-bar-close:hover {
  color: var(--text-primary);
  background: var(--pill-bg);
}

.comment-empty-text {
  font-size: 13px;
  color: var(--text-secondary);
  text-align: center;
  padding: 16px 0;
}

.comment-input-form {
  display: flex;
  align-items: center;
  gap: 8px;
  border-top: 1px solid var(--border-color);
  padding-top: 10px;
  margin-top: 4px;
}

.comment-input {
  flex: 1;
  border: 1px solid transparent;
  border-radius: 20px;
  padding: 8px 14px;
  font-size: 13px;
  outline: none;
  background: var(--input-bg);
  color: var(--text-primary);
  transition: border-color 0.15s ease, background 0.15s ease;
}

.comment-input:focus {
  border-color: var(--text-secondary);
  background: var(--bg-elevated);
}

.comment-submit-btn {
  background: transparent;
  border: none;
  color: var(--accent-color);
  cursor: pointer;
  width: 44px;
  height: 44px;
  min-width: 44px;
  min-height: 44px;
  padding: 0;
  border-radius: 50%;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
  opacity: 0.4;
  pointer-events: none;
  transition: opacity 0.2s ease;
  -webkit-tap-highlight-color: transparent;
}

.comment-submit-btn svg {
  display: block;
}

.comment-submit-btn.active {
  opacity: 1;
  pointer-events: auto;
}

.comment-submit-btn.sending {
  opacity: 0.45;
  pointer-events: none;
}

.post-comments-count-btn {
  background: transparent;
  border: none;
  display: inline-flex;
  align-items: center;
  gap: 6px;
  font-size: 13px;
  font-weight: 700;
  color: var(--text-primary);
  padding: 0;
  cursor: pointer;
}

.app-alert-backdrop {
  z-index: 30000;
  background: var(--modal-overlay);
}

.app-alert-content {
  max-width: 360px;
  text-align: center;
  align-items: center;
  gap: 16px;
  padding: 24px;
  border-radius: 20px;
  background: var(--bg-elevated);
  border: 1px solid var(--border-color);
  box-shadow: 0 10px 30px rgba(0, 0, 0, 0.2);
}

.app-alert-icon-box {
  width: 52px;
  height: 52px;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}

.app-alert-icon-box.auth {
  background: rgba(33, 150, 243, 0.15);
  color: var(--accent-color);
}

.app-alert-icon-box.error,
.app-alert-icon-box.unfollow {
  background: rgba(239, 68, 68, 0.15);
  color: #EF4444;
}

.app-alert-icon-box.info {
  background: var(--input-bg);
  color: var(--text-primary);
}

.app-alert-text {
  display: flex;
  flex-direction: column;
  gap: 6px;
  width: 100%;
}

.app-alert-text h3 {
  font-size: 17px;
  font-weight: 700;
  color: var(--text-primary);
  margin: 0;
}

.app-alert-text p {
  font-size: 14px;
  color: var(--text-secondary);
  margin: 0;
  line-height: 1.45;
  word-break: break-word;
}

.app-alert-actions {
  display: flex;
  gap: 10px;
  width: 100%;
  margin-top: 4px;
}

.app-alert-actions button {
  flex: 1;
  min-height: 44px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
}

.comments-sheet-backdrop {
  position: fixed;
  inset: 0;
  background: var(--modal-overlay);
  z-index: 15000;
  display: flex;
  align-items: flex-end;
  justify-content: center;
  opacity: 0;
  pointer-events: none;
  will-change: opacity;
  backface-visibility: hidden;
  -webkit-backface-visibility: hidden;
  transition: opacity 0.3s cubic-bezier(0.4, 0, 0.3, 1), background-color 0.3s ease;
}

.comments-sheet-backdrop.visible {
  opacity: 1;
  pointer-events: auto;
}

.comments-sheet-panel {
  width: 100%;
  max-width: 500px;
  height: 70dvh;
  max-height: 75dvh;
  background: var(--bg-elevated);
  border-radius: 26px 26px 0 0;
  display: flex;
  flex-direction: column;
  box-shadow: 0 -8px 30px rgba(0, 0, 0, 0.25);
  overflow: hidden;
  padding-bottom: env(safe-area-inset-bottom, 0px);
  transform: translate3d(0, 100%, 0);
  opacity: 0.96;
  transition: transform 0.32s cubic-bezier(0.32, 0.72, 0, 1), opacity 0.24s ease;
  will-change: transform, opacity;
  backface-visibility: hidden;
  -webkit-backface-visibility: hidden;
}

.comments-sheet-backdrop.visible .comments-sheet-panel {
  transform: translate3d(0, 0, 0);
  opacity: 1;
}

.comments-sheet-header {
  position: relative;
  height: 48px;
  display: flex;
  align-items: center;
  justify-content: center;
  border-bottom: 1px solid var(--border-color);
  flex-shrink: 0;
  touch-action: none;
  user-select: none;
  -webkit-user-select: none;
  cursor: grab;
}

.comments-sheet-header:active {
  cursor: grabbing;
}

.comments-sheet-grabber {
  width: 36px;
  height: 4px;
  background: var(--border-color);
  border-radius: 2px;
  position: absolute;
  top: 6px;
  pointer-events: none;
}

.comments-sheet-title {
  font-size: 15px;
  font-weight: 700;
  color: var(--text-primary);
}

.comments-sheet-close-btn {
  position: absolute;
  right: 12px;
  top: 50%;
  transform: translateY(-50%);
  width: 36px;
  height: 36px;
  display: flex;
  align-items: center;
  justify-content: center;
  background: none;
  border: none;
  cursor: pointer;
  color: var(--text-secondary);
  border-radius: 50%;
  padding: 0;
}

.comments-sheet-close-btn:hover {
  background: var(--input-bg);
  color: var(--text-primary);
}

.comments-sheet-body {
  flex: 1;
  overflow-y: auto;
  padding: 14px 16px;
  display: flex;
  flex-direction: column;
  gap: 14px;
  -webkit-overflow-scrolling: touch;
}

.comments-sheet-form {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 10px 16px;
  border-top: 1px solid var(--border-color);
  background: var(--bg-elevated);
  flex-shrink: 0;
  min-height: 56px;
}

.profile-username-switch-btn {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  min-height: 44px;
  padding: 2px 6px 2px 0;
  margin: -6px 0;
  background: none;
  border: none;
  color: var(--text-primary);
  font: inherit;
  cursor: pointer;
  -webkit-tap-highlight-color: transparent;
}

.profile-username-chevron {
  color: var(--text-primary);
  flex-shrink: 0;
  margin-top: 1px;
}

.comments-sheet-panel.account-switcher-panel {
  height: auto;
  max-height: 75dvh;
}

.account-switcher-body {
  padding: 12px 16px calc(16px + env(safe-area-inset-bottom, 0px));
  gap: 12px;
}

.account-switcher-group {
  margin-bottom: 0;
}

@media (min-width: 601px) {
  .comments-sheet-panel.account-switcher-panel {
    height: auto;
    max-height: 80dvh;
  }
}

@media (min-width: 601px) {
  .comments-sheet-backdrop {
    align-items: center;
  }

  .comments-sheet-panel {
    border-radius: 24px;
    height: 560px;
    max-height: 85dvh;
    transform: scale(0.95) translate3d(0, 14px, 0);
    opacity: 0;
    transition: transform 0.26s cubic-bezier(0.32, 0.72, 0, 1), opacity 0.22s ease;
  }

  .comments-sheet-backdrop.visible .comments-sheet-panel {
    transform: scale(1) translate3d(0, 0, 0);
    opacity: 1;
  }
}

.feed-card-likes-count,
.post-likes-count {
  cursor: pointer;
  display: inline-block;
  width: fit-content;
}

.feed-card-likes-count:hover,
.post-likes-count:hover {
  opacity: 0.78;
}

.pics-like-btn .pics-action-count,
.comment-like-count {
  cursor: pointer;
}

.likelist-sheet-backdrop {
  position: fixed;
  inset: 0;
  background: var(--modal-overlay);
  z-index: 16000;
  display: flex;
  align-items: flex-end;
  justify-content: center;
  opacity: 0;
  pointer-events: none;
  overscroll-behavior: contain;
  touch-action: none;
  transition: opacity 0.3s cubic-bezier(0.4, 0, 0.3, 1), background-color 0.3s ease;
}

.likelist-sheet-backdrop.visible {
  opacity: 1;
  pointer-events: auto;
}

.likelist-sheet-panel {
  width: 100%;
  max-width: 500px;
  height: 70dvh;
  max-height: 75dvh;
  background: var(--bg-elevated);
  border-radius: 26px 26px 0 0;
  display: flex;
  flex-direction: column;
  box-shadow: 0 -8px 30px rgba(0, 0, 0, 0.25);
  overflow: hidden;
  overscroll-behavior: contain;
  padding-bottom: env(safe-area-inset-bottom, 0px);
  transform: translate3d(0, 100%, 0);
  opacity: 1;
  transition: transform 0.32s cubic-bezier(0.32, 0.72, 0, 1);
  will-change: transform;
}

.likelist-sheet-backdrop.visible .likelist-sheet-panel {
  transform: translate3d(0, 0, 0);
  opacity: 1;
}

.likelist-sheet-header {
  position: relative;
  min-height: 54px;
  padding: 16px 48px 10px;
  display: flex;
  align-items: center;
  justify-content: center;
  border-bottom: 1px solid var(--border-color);
  flex-shrink: 0;
  touch-action: none;
  user-select: none;
  -webkit-user-select: none;
  cursor: grab;
}

.likelist-sheet-header:active {
  cursor: grabbing;
}

.likelist-sheet-grabber-hit {
  position: absolute;
  top: 0;
  left: 50%;
  transform: translateX(-50%);
  width: 88px;
  height: 28px;
  display: flex;
  align-items: flex-start;
  justify-content: center;
  padding-top: 8px;
  background: transparent;
  border: none;
  cursor: pointer;
  touch-action: none;
}

.likelist-sheet-grabber {
  width: 38px;
  height: 4px;
  background: var(--border-color);
  border-radius: 999px;
  display: block;
}

.likelist-sheet-title {
  font-size: 15px;
  font-weight: 700;
  color: var(--text-primary);
  text-align: center;
}

.likelist-sheet-close-btn {
  position: absolute;
  right: 8px;
  top: 50%;
  transform: translateY(-50%);
  width: 44px;
  height: 44px;
  display: flex;
  align-items: center;
  justify-content: center;
  background: none;
  border: none;
  cursor: pointer;
  color: var(--text-secondary);
  border-radius: 50%;
  padding: 0;
}

.likelist-sheet-close-btn:hover {
  background: var(--input-bg);
  color: var(--text-primary);
}

.likelist-sheet-body {
  flex: 1;
  overflow-y: auto;
  overscroll-behavior: contain;
  touch-action: pan-y;
  padding: 8px 14px 16px;
  display: flex;
  flex-direction: column;
  gap: 6px;
  -webkit-overflow-scrolling: touch;
}

.likelist-user-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  padding: 6px 4px;
  min-height: 52px;
}

.likelist-user-link {
  display: flex;
  align-items: center;
  gap: 12px;
  min-width: 0;
  flex: 1;
  text-decoration: none;
  color: inherit;
}

.likelist-avatar {
  width: 44px;
  height: 44px;
  border-radius: 50%;
  background: var(--input-bg);
  border: 1px solid var(--border-color);
  display: flex;
  align-items: center;
  justify-content: center;
  overflow: hidden;
  flex-shrink: 0;
  font-size: 16px;
  font-weight: 700;
  color: var(--text-secondary);
}

.likelist-avatar img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  display: block;
}

.likelist-user-meta {
  display: flex;
  flex-direction: column;
  min-width: 0;
  gap: 2px;
}

.likelist-username {
  display: flex;
  align-items: center;
  font-size: 14px;
  font-weight: 600;
  color: var(--text-primary);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.likelist-display-name {
  font-size: 13px;
  color: var(--text-secondary);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.likelist-follow-btn {
  min-height: 36px;
  min-width: 96px;
  padding: 0 14px;
  border-radius: 8px;
  border: none;
  background: var(--accent-color);
  color: #FFFFFF;
  font-size: 13px;
  font-weight: 600;
  cursor: pointer;
  flex-shrink: 0;
}

.likelist-follow-btn.following {
  background: var(--input-bg);
  color: var(--text-primary);
  border: 1px solid var(--border-color);
}

.likelist-follow-btn:disabled {
  opacity: 0.6;
  cursor: default;
}

.likelist-state-msg {
  padding: 32px 16px;
  text-align: center;
  font-size: 14px;
  color: var(--text-secondary);
}

.likelist-load-more-btn {
  margin-top: 8px;
  width: 100%;
  min-height: 44px;
}

@media (min-width: 601px) {
  .likelist-sheet-backdrop {
    align-items: center;
  }

  .likelist-sheet-panel {
    max-width: 440px;
    border-radius: 24px;
    height: 520px;
    max-height: 85dvh;
    transform: scale(0.95) translate3d(0, 14px, 0);
    opacity: 0;
    transition: transform 0.26s cubic-bezier(0.32, 0.72, 0, 1), opacity 0.22s ease;
  }

  .likelist-sheet-backdrop.visible .likelist-sheet-panel {
    transform: scale(1) translate3d(0, 0, 0);
    opacity: 1;
  }

  .likelist-sheet-header {
    min-height: 48px;
    padding: 0 48px;
    cursor: default;
  }

  .likelist-sheet-header:active {
    cursor: default;
  }

  .likelist-sheet-grabber-hit {
    display: none;
  }
}

.feed-comment-btn {
  background: transparent;
  border: none;
  padding: 0;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  width: 32px;
  height: 32px;
  color: var(--text-primary);
  transition: transform 0.15s cubic-bezier(0.175, 0.885, 0.32, 1.275);
}

.feed-card-comments-link {
  font-size: 14px;
  color: var(--text-secondary);
  padding: 0 14px 6px;
  cursor: pointer;
  user-select: none;
}

.feed-card-comments-link:hover {
  color: var(--text-primary);
}

@media (max-width: 640px) {
  input,
  textarea,
  select,
  .input-field input,
  .comment-input,
  .search-input,
  .post-caption-textarea,
  #postCaptionInput,
  #viewPostCommentInput,
  #searchInput {
    font-size: 16px !important;
  }

  #viewPostModal {
    padding: 0 !important;
    background: var(--crop-bg);
  }

  #viewPostModal .post-view-modal-content {
    width: 100% !important;
    max-width: 100% !important;
    height: 100dvh !important;
    max-height: 100dvh !important;
    border-radius: 0 !important;
    padding: 0 !important;
    gap: 0 !important;
    background: var(--bg-elevated);
  }

  #viewPostModal .post-view-header {
    height: 52px;
    padding: env(safe-area-inset-top, 0) 12px 0 12px;
    background: var(--bg-elevated);
    border-bottom: 1px solid var(--border-color);
    box-sizing: content-box;
    z-index: 30;
  }

  #viewPostModal .post-view-scroll-body {
    flex: 1;
    overflow-y: auto;
    -webkit-overflow-scrolling: touch;
    gap: 0;
    padding-right: 0;
  }

  #viewPostModal .post-view-image-wrap {
    border-radius: 0 !important;
    width: 100% !important;
    aspect-ratio: 1 / 1;
    max-height: none !important;
    flex-shrink: 0 !important;
    background: var(--crop-bg);
    display: flex !important;
    align-items: center !important;
    justify-content: center !important;
  }

  #viewPostModal .post-view-image {
    width: 100% !important;
    height: 100% !important;
    max-width: 100% !important;
    max-height: none !important;
    object-fit: contain !important;
    display: block;
  }

  #viewPostModal .post-view-actions {
    padding: 10px 14px 4px 14px;
    flex-shrink: 0;
  }

  #viewPostModal .post-likes-count {
    padding: 2px 14px 6px 14px;
    margin-top: 0;
    flex-shrink: 0;
  }

  #viewPostModal .post-view-meta {
    padding: 0 14px 10px 14px;
    flex-shrink: 0;
  }

  #viewPostModal .post-view-comments-section {
    padding: 12px 14px 0 14px;
    margin-top: 0;
    border-top: 1px solid var(--border-color);
    flex-shrink: 0;
  }

  #viewPostModal .post-comments-list {
    max-height: none;
    overflow: visible;
  }

  #viewPostModal .comment-input-form {
    position: sticky;
    bottom: 0;
    background: var(--bg-elevated);
    border-top: 1px solid var(--border-color);
    padding: 8px 12px calc(8px + env(safe-area-inset-bottom, 0px)) 12px;
    margin-top: 0;
    z-index: 30;
  }
}

.feed-caught-up-banner {
  padding: 24px 16px;
  margin: 16px 0;
  text-align: center;
  display: flex;
  flex-direction: column;
  align-items: center;
}

.feed-caught-up-icon {
  margin-bottom: 8px;
  display: flex;
  align-items: center;
  justify-content: center;
}

.feed-caught-up-title {
  font-size: 16px;
  font-weight: 600;
  color: var(--text-primary);
  margin-bottom: 4px;
}

.feed-caught-up-sub {
  font-size: 13px;
  color: var(--text-secondary);
}

.feed-recommended-section {
  margin: 16px 0;
  padding: 12px 0;
  border-top: 1px solid var(--border-color);
  border-bottom: 1px solid var(--border-color);
}

.feed-section-header {
  font-size: 14px;
  font-weight: 600;
  color: var(--text-secondary);
  margin-bottom: 12px;
  padding: 0 4px;
}

.feed-recommended-carousel, .profile-similar-carousel {
  display: flex;
  gap: 12px;
  overflow-x: auto;
  scroll-snap-type: x mandatory;
  padding: 4px 2px 10px 2px;
  -webkit-overflow-scrolling: touch;
  scrollbar-width: none;
  cursor: grab;
  user-select: none;
  -webkit-user-select: none;
}

.feed-recommended-carousel:active, .profile-similar-carousel:active {
  cursor: grabbing;
}

.feed-recommended-carousel::-webkit-scrollbar, .profile-similar-carousel::-webkit-scrollbar {
  display: none;
}

.feed-rec-user-card {
  flex: 0 0 140px;
  min-width: 140px;
  background: var(--bg-elevated);
  border: 1px solid var(--border-color);
  border-radius: 8px;
  padding: 14px 10px;
  display: flex;
  flex-direction: column;
  align-items: center;
  text-align: center;
  scroll-snap-align: start;
}

.feed-rec-avatar-link {
  text-decoration: none;
  display: flex;
  flex-direction: column;
  align-items: center;
  width: 100%;
}

.feed-rec-avatar {
  width: 54px;
  height: 54px;
  border-radius: 50%;
  overflow: hidden;
  background: var(--input-bg);
  display: flex;
  align-items: center;
  justify-content: center;
  font-weight: 600;
  font-size: 20px;
  color: var(--text-primary);
  margin-bottom: 8px;
}

.feed-rec-avatar img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.feed-rec-name {
  font-size: 13px;
  font-weight: 600;
  color: var(--text-primary);
  max-width: 120px;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.feed-rec-username {
  font-size: 12px;
  color: var(--text-secondary);
  max-width: 120px;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  margin-bottom: 10px;
}

.feed-follow-btn {
  width: 100%;
  padding: 6px 12px;
  font-size: 13px;
  font-weight: 600;
  border-radius: 6px;
  border: none;
  background: var(--accent-color);
  color: #FFFFFF;
  cursor: pointer;
  transition: background 0.15s ease;
}

.feed-follow-btn:hover {
  background: var(--accent-hover);
}

.feed-follow-btn.following {
  background: var(--pill-bg);
  color: var(--text-primary);
}

.feed-card-follow-btn {
  margin-left: auto;
  background: none;
  border: none;
  color: var(--accent-color);
  font-size: 13px;
  font-weight: 600;
  cursor: pointer;
  padding: 4px 8px;
}

.feed-card-follow-btn.following {
  color: var(--text-secondary);
}

.caption-hashtag {
  color: var(--accent-color);
  font-weight: 500;
  text-decoration: none;
}

.caption-hashtag:hover {
  text-decoration: underline;
}

.explore-tags-wrap {
  width: 100%;
  background: var(--bg-primary);
  border-bottom: 1px solid var(--border-color);
  display: flex;
  justify-content: center;
}

.explore-tags-bar {
  display: flex;
  gap: 8px;
  overflow-x: auto;
  padding: 8px 16px;
  background: transparent;
  -webkit-overflow-scrolling: touch;
  scrollbar-width: none;
  max-width: 600px;
  width: 100%;
  cursor: grab;
  user-select: none;
  -webkit-user-select: none;
}

.explore-tags-bar:active {
  cursor: grabbing;
}

.explore-tags-bar::-webkit-scrollbar {
  display: none;
}

@media (min-width: 641px) {
  .explore-tags-bar {
    justify-content: safe center;
  }
}

.explore-tag-pill {
  flex: 0 0 auto;
  padding: 7px 15px;
  border-radius: 999px;
  border: 1px solid transparent;
  background: var(--pill-bg);
  color: var(--text-primary);
  font-size: 13px;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.15s ease;
  white-space: nowrap;
}

.explore-tag-pill:hover {
  background: var(--border-color);
}

.explore-tag-pill.active {
  background: var(--text-primary);
  color: var(--bg-primary);
  border-color: var(--text-primary);
}

.post-view-related-section {
  padding: 12px 14px 20px 14px;
  border-top: 1px solid var(--border-color);
  margin-top: 4px;
  flex-shrink: 0;
}

.post-related-header {
  font-size: 13px;
  font-weight: 600;
  color: var(--text-secondary);
  margin-bottom: 8px;
}

.post-related-grid {
  display: flex;
  gap: 8px;
  overflow-x: auto;
  scroll-snap-type: x mandatory;
  -webkit-overflow-scrolling: touch;
  scrollbar-width: none;
  padding-bottom: 4px;
}

.post-related-grid::-webkit-scrollbar {
  display: none;
}

.post-related-item {
  flex: 0 0 auto;
  height: 132px;
  aspect-ratio: 1 / 1;
  position: relative;
  border: none;
  padding: 0;
  margin: 0;
  overflow: hidden;
  background: var(--input-bg);
  cursor: pointer;
  border-radius: 8px;
  scroll-snap-align: start;
}

.post-related-item img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  display: block;
}

.profile-similar-section {
  margin: 12px 0 16px 0;
  padding-bottom: 12px;
  border-bottom: 1px solid var(--border-color);
}

.profile-similar-header {
  font-size: 13px;
  font-weight: 600;
  color: var(--text-secondary);
  margin-bottom: 8px;
}

.verified-badge {
  margin-left: 2px;
  vertical-align: middle;
  flex-shrink: 0;
  display: inline-flex;
}

.not-found-page {
  min-height: 100dvh;
  min-height: 100vh;
  width: 100%;
  display: flex;
  align-items: center;
  justify-content: center;
  background: var(--bg-primary);
  padding: 24px;
  box-sizing: border-box;
  animation: pageFadeIn 0.2s ease forwards;
}

.not-found-text {
  font-size: 16px;
  font-weight: 500;
  color: var(--text-secondary);
  text-align: center;
  line-height: 1.5;
}

.settings-container {
  width: 100%;
  max-width: 600px;
  margin: 0 auto;
  flex: 1;
  padding-bottom: 24px;
  box-sizing: border-box;
  animation: pageFadeIn 0.2s ease forwards;
}

.settings-top-bar {
  position: sticky;
  top: 0;
  z-index: 100;
  width: 100%;
  display: flex;
  align-items: center;
  justify-content: space-between;
  height: calc(52px + env(safe-area-inset-top, 0px));
  padding: 0 max(16px, calc((100% - 600px) / 2));
  padding-top: env(safe-area-inset-top);
  background: color-mix(in srgb, var(--bg-primary) 82%, transparent);
  border-bottom: 1px solid var(--border-color);
  box-sizing: border-box;
  backdrop-filter: blur(20px) saturate(1.5);
  -webkit-backdrop-filter: blur(20px) saturate(1.5);
}

.settings-back-btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 36px;
  height: 36px;
  color: var(--text-primary);
  text-decoration: none;
  background: transparent;
  border: none;
  cursor: pointer;
  border-radius: 50%;
  transition: opacity 0.15s ease;
}

.settings-group .lang-switcher-wrap {
  display: flex;
  width: 100%;
}

.settings-group .lang-switch-btn {
  flex: 1;
  min-height: 36px;
  font-size: 13px;
}

.settings-title {
  font-size: 17px;
  font-weight: 700;
  color: var(--text-primary);
  text-align: center;
  flex: 1;
}

.settings-top-spacer {
  width: 36px;
  height: 36px;
  flex-shrink: 0;
}

.settings-content {
  padding: 16px 12px;
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.settings-account-card {
  display: flex;
  align-items: center;
  gap: 14px;
  padding: 16px;
  background: var(--card-bg);
  border: none;
  border-radius: 22px;
  text-decoration: none;
  color: inherit;
  transition: opacity 0.15s ease;
}

.settings-account-card:hover {
  opacity: 0.95;
}

.settings-account-avatar {
  width: 60px;
  height: 60px;
  border-radius: 50%;
  overflow: hidden;
  background: var(--chip-bg);
  color: var(--accent-color);
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 20px;
  font-weight: 700;
  flex-shrink: 0;
}

.settings-account-avatar img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  display: block;
}

.settings-account-info {
  flex: 1;
  min-width: 0;
  display: flex;
  flex-direction: column;
  gap: 2px;
}

.settings-account-username {
  font-size: 17px;
  font-weight: 700;
  color: var(--text-primary);
  display: flex;
  align-items: center;
  gap: 2px;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.settings-account-display {
  font-size: 13px;
  color: var(--text-secondary);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.settings-account-arrow {
  color: var(--text-secondary);
  display: flex;
  align-items: center;
  flex-shrink: 0;
}

.settings-group {
  background: var(--card-bg);
  border: none;
  border-radius: 22px;
  overflow: hidden;
  display: flex;
  flex-direction: column;
}

.settings-group-header {
  font-size: 13px;
  font-weight: 600;
  text-transform: none;
  letter-spacing: 0;
  color: var(--text-secondary);
  padding: 16px 16px 6px;
}

.settings-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  padding: 12px 16px;
  border-top: none;
}

.settings-row-interactive {
  background: transparent;
  border: none;
  border-top: none;
  width: 100%;
  text-align: left;
  text-decoration: none;
  cursor: pointer;
  color: inherit;
  font: inherit;
  transition: opacity 0.15s ease;
  user-select: none;
}

.settings-row-interactive:hover {
  opacity: 0.85;
}

.settings-row-left {
  display: flex;
  align-items: center;
  gap: 12px;
  flex: 1;
  min-width: 0;
}

.settings-row-icon {
  width: 36px;
  height: 36px;
  color: var(--text-primary);
  display: inline-flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
  border-radius: 12px;
  background: var(--chip-bg);
}

.settings-row-text {
  display: flex;
  flex-direction: column;
  gap: 2px;
  flex: 1;
  min-width: 0;
}

.settings-row-title {
  font-size: 15px;
  font-weight: 600;
  color: var(--text-primary);
}

.settings-row-desc {
  font-size: 12px;
  color: var(--text-secondary);
}

.settings-row-danger .settings-row-title,
.settings-row-danger .settings-row-icon {
  color: var(--like-color);
}

body.is-mouse-dragging {
  cursor: grabbing !important;
  user-select: none !important;
  -webkit-user-select: none !important;
}

body.is-mouse-dragging * {
  cursor: grabbing !important;
  user-select: none !important;
  -webkit-user-select: none !important;
}

.stat-item-link {
  text-decoration: none;
  color: inherit;
  cursor: pointer;
  -webkit-tap-highlight-color: transparent;
  transition: opacity 0.15s ease;
}

.sublist-container {
  width: 100%;
  max-width: 600px;
  margin: 0 auto;
  min-height: calc(100dvh - 56px - env(safe-area-inset-bottom));
  padding-bottom: 24px;
  box-sizing: border-box;
  animation: pageFadeIn 0.2s ease forwards;
}

.sublist-top-bar {
  position: sticky;
  top: 0;
  z-index: 100;
  display: flex;
  align-items: center;
  justify-content: space-between;
  height: 52px;
  padding: 0 16px;
  padding-top: env(safe-area-inset-top);
  background: var(--bg-primary);
  border-bottom: 1px solid var(--border-color);
  box-sizing: border-box;
}

.sublist-back-btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 44px;
  height: 44px;
  color: var(--text-primary);
  text-decoration: none;
  background: transparent;
  border: none;
  cursor: pointer;
  border-radius: 50%;
  transition: opacity 0.15s ease;
  -webkit-tap-highlight-color: transparent;
}

.sublist-title-wrap {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  flex: 1;
  min-width: 0;
}

.sublist-username {
  font-size: 15px;
  font-weight: 700;
  color: var(--text-primary);
  display: inline-flex;
  align-items: center;
  gap: 2px;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
  max-width: 220px;
}

.sublist-subtitle {
  font-size: 12px;
  color: var(--text-secondary);
  font-weight: 400;
}

.sublist-top-spacer {
  width: 44px;
  height: 44px;
  flex-shrink: 0;
}

.sublist-search-wrap {
  padding: 12px 16px 8px 16px;
  background: var(--bg-primary);
}

.sublist-top-bar.follow-top-bar {
  width: 100%;
  max-width: 600px;
  margin: 0 auto;
  border-bottom: none;
}

@media (min-width: 602px) {
  .sublist-top-bar.follow-top-bar,
  .follow-tabs,
  .sublist-container {
    border-left: 1px solid var(--border-color);
    border-right: 1px solid var(--border-color);
  }
}

.follow-tabs {
  position: sticky;
  top: 52px;
  z-index: 99;
  display: flex;
  width: 100%;
  max-width: 600px;
  margin: 0 auto;
  background: var(--bg-primary);
  border-bottom: 1px solid var(--border-color);
  box-sizing: border-box;
}

.follow-tab {
  flex: 1 1 0;
  min-width: 0;
  min-height: 46px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 5px;
  padding: 10px 8px;
  border: none;
  border-bottom: 2px solid transparent;
  margin-bottom: -1px;
  background: transparent;
  color: var(--text-secondary);
  font: inherit;
  font-size: 14px;
  font-weight: 600;
  cursor: pointer;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
  -webkit-tap-highlight-color: transparent;
  transition: color 0.2s ease, border-color 0.2s ease;
}

.follow-tab.is-active {
  color: var(--text-primary);
  border-bottom-color: var(--text-primary);
}

.follow-tab-count {
  font-variant-numeric: tabular-nums;
}

.follow-tab-label {
  overflow: hidden;
  text-overflow: ellipsis;
}

.follow-container {
  display: flex;
  flex-direction: column;
}

.follow-pager {
  flex: 1;
  display: flex;
  flex-direction: column;
  width: 100%;
  overflow: hidden;
  touch-action: pan-y;
}

.follow-track {
  flex: 1;
  display: flex;
  align-items: stretch;
  width: 200%;
  transform: translate3d(0, 0, 0);
  will-change: transform;
}

.follow-track.is-second {
  transform: translate3d(-50%, 0, 0);
}

.follow-track.is-animating {
  transition: transform 0.25s ease;
}

.follow-panel {
  flex: 0 0 50%;
  width: 50%;
  min-width: 0;
  min-height: 100%;
}

.follow-panel.is-collapsed {
  height: 0;
  overflow: hidden;
  visibility: hidden;
}

.sublist-search-box {
  position: relative;
  display: flex;
  align-items: center;
  width: 100%;
  height: 42px;
  background: var(--input-bg);
  border: 1px solid transparent;
  border-radius: 16px;
  box-sizing: border-box;
  padding: 0 12px;
  transition: border-color 0.2s, background-color 0.2s;
}

.sublist-search-box:focus-within {
  border-color: var(--accent-color);
  background: var(--bg-elevated);
}

.sublist-search-icon {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  color: var(--text-secondary);
  flex-shrink: 0;
  margin-right: 8px;
}

.sublist-search-input {
  flex: 1;
  min-width: 0;
  height: 100%;
  border: none;
  background: transparent;
  outline: none;
  color: var(--text-primary);
  font-size: 14px;
  font-family: inherit;
}

.sublist-search-clear {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 28px;
  height: 28px;
  background: transparent;
  border: none;
  color: var(--text-secondary);
  cursor: pointer;
  padding: 0;
  border-radius: 50%;
  flex-shrink: 0;
}

.sublist-items {
  display: flex;
  flex-direction: column;
  padding: 4px 0;
}

.sublist-user-row {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 10px 16px;
  transition: background-color 0.15s ease;
}

.sublist-user-row:active {
  background: var(--input-bg);
}

.sublist-user-avatar {
  width: 48px;
  height: 48px;
  border-radius: 50%;
  overflow: hidden;
  background: var(--input-bg);
  color: var(--accent-color);
  display: inline-flex;
  align-items: center;
  justify-content: center;
  font-size: 17px;
  font-weight: 700;
  flex-shrink: 0;
  text-decoration: none;
}

.sublist-user-avatar img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  display: block;
}

.sublist-user-meta {
  display: flex;
  flex-direction: column;
  gap: 2px;
  flex: 1;
  min-width: 0;
  text-decoration: none;
  color: inherit;
}

.sublist-user-username {
  font-size: 14px;
  font-weight: 600;
  color: var(--text-primary);
  display: inline-flex;
  align-items: center;
  gap: 2px;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.sublist-user-display {
  font-size: 13px;
  color: var(--text-secondary);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.sublist-user-action {
  flex-shrink: 0;
}

.sublist-follow-btn {
  min-width: 96px;
  height: 36px;
  padding: 0 14px;
  font-size: 13px;
  font-weight: 600;
  border-radius: 999px;
}

.sublist-empty {
  padding: 48px 16px;
  text-align: center;
  font-size: 14px;
  color: var(--text-secondary);
}

img, a {
  -webkit-user-drag: none;
}
.editprofile-container {
  width: 100%;
  max-width: 600px;
  margin: 0 auto;
  min-height: 100dvh;
  padding: 16px;
  padding-bottom: calc(74px + env(safe-area-inset-bottom));
  box-sizing: border-box;
  animation: pageFadeIn 0.2s ease forwards;
}

.editprofile-top-bar {
  position: sticky;
  top: 0;
  z-index: 100;
  display: flex;
  align-items: center;
  justify-content: space-between;
  height: 52px;
  padding: 0 max(16px, calc((100% - 600px) / 2));
  padding-top: env(safe-area-inset-top);
  background: color-mix(in srgb, var(--bg-primary) 82%, transparent);
  border-bottom: 1px solid var(--border-color);
  box-sizing: border-box;
  backdrop-filter: blur(20px) saturate(1.5);
  -webkit-backdrop-filter: blur(20px) saturate(1.5);
}

.editprofile-back-btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 44px;
  height: 44px;
  color: var(--text-primary);
  text-decoration: none;
  background: none;
  border: none;
  cursor: pointer;
  -webkit-tap-highlight-color: transparent;
}

.editprofile-title {
  font-size: 17px;
  font-weight: 700;
  color: var(--text-primary);
  margin: 0;
  text-align: center;
  flex: 1;
}

.editprofile-save-link {
  background: none;
  border: none;
  color: var(--accent-color);
  font-size: 15px;
  font-weight: 700;
  cursor: pointer;
  padding: 8px 12px;
  min-height: 44px;
  display: inline-flex;
  align-items: center;
  -webkit-tap-highlight-color: transparent;
}

.editprofile-save-link:disabled {
  opacity: 0.4;
  cursor: default;
}

.editprofile-avatar-section {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 10px;
  padding: 24px 0 16px;
}

.editprofile-avatar-wrap {
  width: 86px;
  height: 86px;
  position: relative;
}

.editprofile-avatar-wrap .profile-avatar {
  width: 86px;
  height: 86px;
  border-radius: 50%;
  overflow: hidden;
  background: var(--input-bg);
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 32px;
  font-weight: 700;
  color: var(--text-secondary);
}

.editprofile-avatar-wrap .profile-avatar img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.editprofile-avatar-trigger {
  cursor: pointer;
  -webkit-tap-highlight-color: transparent;
}

.editprofile-avatar-delete-badge {
  position: absolute;
  bottom: 0;
  right: 0;
  width: 28px;
  height: 28px;
  border-radius: 50%;
  background: var(--like-color);
  color: #FFFFFF;
  border: 2px solid var(--bg-primary);
  display: inline-flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  z-index: 2;
  padding: 0;
  -webkit-tap-highlight-color: transparent;
}

.editprofile-avatar-delete-badge::after {
  content: '';
  position: absolute;
  top: -4px;
  left: -4px;
  right: -12px;
  bottom: -12px;
}

.editprofile-avatar-delete-badge svg {
  width: 14px;
  height: 14px;
}

.editprofile-avatar-delete-badge:disabled {
  opacity: 0.45;
  cursor: default;
}

.editprofile-form {
  display: flex;
  flex-direction: column;
  gap: 16px;
  width: 100%;
  margin-top: 8px;
}

.editprofile-form .input-field textarea {
  width: 100%;
  min-height: 90px;
  padding: 24px 16px 8px;
  border: 1.5px solid var(--border-color);
  border-radius: 16px;
  background: var(--input-bg);
  color: var(--text-primary);
  font-family: inherit;
  font-size: 15px;
  outline: none;
  resize: none;
  transition: border-color 0.2s, background-color 0.2s;
  box-sizing: border-box;
}

.editprofile-form .input-field textarea:focus {
  border-color: var(--accent-color);
  background: var(--bg-elevated);
}

.editprofile-form .input-field textarea:focus + label,
.editprofile-form .input-field textarea:not(:placeholder-shown) + label {
  top: 8px;
  transform: translateY(0);
  font-size: 12px;
  color: var(--text-secondary);
}

.editprofile-form .input-field textarea:focus + label {
  color: var(--accent-color);
}

.editprofile-bio-hint {
  display: flex;
  justify-content: flex-end;
  font-size: 12px;
  color: var(--text-secondary);
  margin-top: -8px;
}

.editprofile-submit-btn {
  width: 100%;
  margin-top: 8px;
  height: 46px;
  font-size: 15px;
  font-weight: 600;
}

.app-layout.publishpost-layout {
  padding-bottom: env(safe-area-inset-bottom);
  background: var(--bg-primary);
}

.publishpost-top-bar {
  position: sticky;
  top: 0;
  z-index: 100;
  display: grid;
  align-items: center;
  gap: 8px;
  height: calc(56px + env(safe-area-inset-top, 0px));
  padding: 0 max(12px, calc((100% - 960px) / 2));
  padding-top: env(safe-area-inset-top);
  background: color-mix(in srgb, var(--bg-primary) 82%, transparent);
  border-bottom: none;
  box-sizing: border-box;
  grid-template-columns: minmax(44px, 1fr) minmax(0, auto) minmax(44px, 1fr);
  backdrop-filter: blur(20px) saturate(1.5);
  -webkit-backdrop-filter: blur(20px) saturate(1.5);
}

.publishpost-back-btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 44px;
  height: 44px;
  flex-shrink: 0;
  color: var(--text-primary);
  text-decoration: none;
  background: none;
  border: none;
  cursor: pointer;
  transition: opacity 0.2s ease;
  -webkit-tap-highlight-color: transparent;
  border-radius: 50%;
  margin-left: -6px;
}

.publishpost-title {
  font-size: 17px;
  font-weight: 700;
  color: var(--text-primary);
  margin: 0;
  text-align: center;
  min-width: 0;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.publishpost-submit-btn {
  background: var(--accent-color);
  border: none;
  color: #FFFFFF;
  cursor: pointer;
  width: auto;
  height: 40px;
  min-width: 40px;
  min-height: 40px;
  padding: 0 10px;
  border-radius: 999px;
  flex-shrink: 0;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  transition: opacity 0.2s ease, background-color 0.2s ease;
  -webkit-tap-highlight-color: transparent;
  gap: 8px;
  font-size: 14px;
  font-weight: 700;
}

.publishpost-submit-label {
  display: none;
}

@media (min-width: 769px) {
  .publishpost-submit-label {
    display: inline;
  }

  .publishpost-submit-btn {
    padding: 0 16px 0 20px;
  }
}

.publishpost-submit-btn svg {
  display: block;
}

.publishpost-submit-btn:disabled,
.publishpost-submit-btn.sending {
  opacity: 1;
  cursor: default;
  background: var(--input-bg);
  color: var(--text-secondary);
}

.publishpost-container {
  width: 100%;
  max-width: 600px;
  margin: 0 auto;
  padding: 12px 16px 32px;
  flex: 1;
  box-sizing: border-box;
  animation: pageFadeIn 0.2s ease forwards;
}

.publishpost-form {
  display: flex;
  flex-direction: column;
  gap: 20px;
  width: 100%;
}

.publishpost-media-section {
  width: 100%;
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.publishpost-dropzone {
  width: 100%;
  aspect-ratio: 1 / 1;
  border: none;
  border-radius: 24px;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 16px;
  background: var(--card-bg);
  cursor: pointer;
  color: var(--text-secondary);
  padding: 24px;
  text-align: center;
  box-sizing: border-box;
  transition: opacity 0.2s ease;
}

.publishpost-dropzone.dragover {
  background: var(--input-bg);
  box-shadow: inset 0 0 0 2px var(--accent-color);
}

.publishpost-dropzone-icon {
  display: flex;
  align-items: center;
  justify-content: center;
  color: var(--text-primary);
  width: 76px;
  height: 76px;
  border-radius: 50%;
  background: var(--chip-bg);
}

.publishpost-dropzone-text {
  font-size: 15px;
  font-weight: 500;
  color: var(--text-secondary);
  max-width: 260px;
}

.publishpost-select-btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  min-height: 44px;
  padding: 0 24px;
  border-radius: 999px;
  border: none;
  background: var(--accent-color);
  color: #FFFFFF;
  font-size: 14px;
  font-weight: 600;
}

.publishpost-replace-btn {
  margin-left: auto;
  min-height: 44px;
  padding: 0 16px;
  border-radius: 999px;
  border: none;
  background: var(--input-bg);
  color: var(--text-primary);
  font-size: 13px;
  font-weight: 600;
  cursor: pointer;
  flex-shrink: 0;
  white-space: nowrap;
  transition: opacity 0.2s ease;
  -webkit-tap-highlight-color: transparent;
}

.publishpost-body {
  display: flex;
  flex-direction: column;
  gap: 12px;
  width: 100%;
  box-sizing: border-box;
}

.publishpost-error {
  width: 100%;
  padding: 12px 14px;
  border-radius: 16px;
  background: var(--card-bg);
  border: none;
  color: var(--like-color);
  font-size: 14px;
  text-align: center;
  display: none;
  box-sizing: border-box;
  animation: pageFadeIn 0.2s ease forwards;
}

.publishpost-error.visible {
  display: block;
}

@media (max-width: 640px) {
  .publishpost-crop-wrap .crop-zoom-icon,
  .publishpost-crop-wrap .crop-zoom-slider {
    display: none;
  }

  .publishpost-crop-wrap .publishpost-replace-btn {
    width: 100%;
    margin-left: 0;
  }
}

@media (min-width: 900px) {
  .publishpost-container {
    max-width: 992px;
    padding-top: 20px;
  }

  .publishpost-form {
    display: grid;
    grid-template-columns: minmax(0, 1fr) 340px;
    align-items: start;
    gap: 32px;
  }

  .publishpost-dropzone {
    aspect-ratio: auto;
    height: min(calc(100dvh - 112px), 620px);
  }

  .publishpost-body .post-caption-textarea {
    min-height: 220px;
  }
}

@media (hover: none) and (pointer: coarse) {
  .publishpost-crop-wrap .crop-zoom-icon,
  .publishpost-crop-wrap .crop-zoom-slider {
    display: none;
  }

  .publishpost-crop-wrap .publishpost-replace-btn {
    width: 100%;
    margin-left: 0;
  }
}

.feed-card-header-right {
  display: flex;
  align-items: center;
  gap: 6px;
  flex-shrink: 0;
}

.post-more-btn {
  background: transparent;
  border: none;
  color: var(--text-primary);
  width: 44px;
  height: 44px;
  min-width: 44px;
  min-height: 44px;
  border-radius: 50%;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  padding: 0;
  flex-shrink: 0;
  transition: opacity 0.2s ease, background 0.2s ease;
  -webkit-tap-highlight-color: transparent;
}

.post-more-btn:active {
  background: var(--input-bg);
}

.pics-top-actions {
  margin-left: auto;
  display: flex;
  align-items: center;
  gap: 8px;
  pointer-events: auto;
}

.pics-more-btn {
  margin-left: auto;
  background: rgba(22, 22, 26, 0.42);
  border: 1px solid rgba(255, 255, 255, 0.1);
  backdrop-filter: blur(18px) saturate(1.4);
  -webkit-backdrop-filter: blur(18px) saturate(1.4);
  color: #FFFFFF;
  width: 44px;
  height: 44px;
  min-width: 44px;
  min-height: 44px;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  pointer-events: auto;
  transition: opacity 0.2s ease, background 0.2s ease;
  padding: 0;
  flex-shrink: 0;
  -webkit-tap-highlight-color: transparent;
}

.pics-top-actions .pics-more-btn {
  margin-left: 0;
}

.pics-delete-btn {
  color: #EF5350;
}

.pics-more-btn:active {
  background: rgba(255, 255, 255, 0.25);
}

.post-menu-backdrop {
  z-index: 22000;
}

.post-menu-content {
  max-width: 320px;
  gap: 10px;
}

.app-bottom-toast {
  position: fixed;
  left: 50%;
  bottom: calc(74px + env(safe-area-inset-bottom, 0px));
  transform: translateX(-50%);
  z-index: 22800;
  max-width: calc(100vw - 32px);
  padding: 11px 18px;
  border-radius: 12px;
  background: #262626;
  color: #FFFFFF;
  border: 1px solid rgba(255, 255, 255, 0.12);
  font-size: 14px;
  font-weight: 600;
  text-align: center;
  line-height: 1.3;
  box-shadow: 0 6px 20px rgba(0, 0, 0, 0.28);
  opacity: 0;
  visibility: hidden;
  pointer-events: none;
  transition: opacity 0.2s ease, visibility 0.2s ease;
}

.app-bottom-toast.visible {
  opacity: 1;
  visibility: visible;
}

@media (min-width: 769px) {
  .app-bottom-toast {
    bottom: 28px;
  }
}

.pw-masked {
  -webkit-text-security: disc;
}

.pw-masked.pw-revealed {
  -webkit-text-security: none;
}

input[type="search"]::-webkit-search-decoration,
input[type="search"]::-webkit-search-cancel-button,
input[type="search"]::-webkit-search-results-button,
input[type="search"]::-webkit-search-results-decoration {
  -webkit-appearance: none;
  display: none;
}

.accountlist-rows {
  display: flex;
  flex-direction: column;
}

.accountlist-item {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 6px 10px 6px 6px;
  border-bottom: none;
  transition: background 0.2s ease, opacity 0.2s ease;
}

.accountlist-item:last-child {
  border-bottom: none;
}

.accountlist-main {
  flex: 1;
  min-width: 0;
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 8px 10px;
  background: transparent;
  border: none;
  border-radius: 16px;
  color: inherit;
  text-align: left;
  cursor: pointer;
  font-family: inherit;
  transition: background 0.2s ease, opacity 0.2s ease;
  -webkit-tap-highlight-color: transparent;
}

.accountlist-main.is-active {
  cursor: default;
}

button.accountlist-main:hover {
  background: var(--input-bg);
}

.accountlist-main.is-switching {
  opacity: 0.65;
}

.accountlist-active-badge {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  padding: 4px 10px;
  border-radius: 999px;
  background: rgba(0, 149, 246, 0.14);
  color: var(--accent-color);
  font-size: 12px;
  font-weight: 700;
  flex-shrink: 0;
  white-space: nowrap;
}

.accountlist-remove-btn {
  width: 40px;
  height: 40px;
  min-width: 40px;
  min-height: 40px;
  border-radius: 50%;
  border: none;
  background: transparent;
  color: var(--text-secondary);
  display: inline-flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  padding: 0;
  flex-shrink: 0;
  transition: color 0.2s ease, background 0.2s ease, opacity 0.2s ease;
  -webkit-tap-highlight-color: transparent;
}

.accountlist-remove-btn:hover {
  color: var(--like-color);
  background: var(--input-bg);
}

.accountlist-add-btn {
  width: 100%;
  min-height: 52px;
  padding: 12px 16px;
  border-radius: 20px;
  background: var(--card-bg);
  border: none;
  color: var(--accent-color);
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 10px;
  font-size: 15px;
  font-weight: 700;
  text-decoration: none;
  cursor: pointer;
  box-sizing: border-box;
  transition: opacity 0.2s ease, background 0.2s ease;
  -webkit-tap-highlight-color: transparent;
}

.accountlist-add-btn:hover {
  background: var(--input-bg);
}

.accountlist-add-btn.is-disabled {
  color: var(--text-secondary);
  cursor: not-allowed;
  opacity: 0.75;
}

.accountlist-add-btn.is-disabled:hover {
  background: var(--bg-elevated);
}

.accountlist-add-icon {
  width: 28px;
  height: 28px;
  border-radius: 50%;
  background: rgba(0, 149, 246, 0.14);
  display: inline-flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}

.accountlist-add-btn.is-disabled .accountlist-add-icon {
  background: var(--input-bg);
}

.auth-back-link {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  color: var(--text-secondary);
  text-decoration: none;
  font-size: 13px;
  font-weight: 600;
  margin-bottom: 10px;
  align-self: flex-start;
  transition: color 0.2s ease, opacity 0.2s ease;
}

.auth-back-link:hover {
  color: var(--text-primary);
}

.bottom-nav-item {
  position: relative;
}

.nav-unread-badge {
  position: absolute;
  top: 4px;
  right: calc(50% - 20px);
  min-width: 17px;
  height: 17px;
  padding: 0 4px;
  border-radius: 999px;
  background: var(--like-color);
  color: #FFFFFF;
  font-size: 10px;
  font-weight: 700;
  line-height: 1;
  align-items: center;
  justify-content: center;
  box-sizing: border-box;
  border: 1.5px solid var(--bg-primary);
  pointer-events: none;
}

.profile-actions {
  display: flex;
  gap: 8px;
}

.profile-actions > * {
  flex: 1;
}

.profile-message-btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  text-decoration: none;
}

html.dm-lock-scroll,
body.dm-lock-scroll {
  overflow: hidden !important;
  height: 100% !important;
  max-height: 100% !important;
  overscroll-behavior: none !important;
}

.app-layout.dm-page-layout {
  height: 100dvh;
  min-height: 100dvh;
  max-height: 100dvh;
  padding-bottom: 0;
  overflow: hidden;
  overscroll-behavior: none;
}

.dm-shell {
  width: 100%;
  max-width: 1120px;
  margin: 0 auto;
  display: flex;
  height: calc(100dvh - 54px - env(safe-area-inset-bottom, 0px));
  background: var(--bg-primary);
  border-left: none;
  border-right: none;
  box-sizing: border-box;
  overflow: hidden;
  overscroll-behavior: none;
  animation: pageFadeIn 0.2s ease forwards;
}

.dm-sidebar {
  width: 360px;
  min-width: 280px;
  max-width: 380px;
  border-right: 1px solid var(--border-color);
  display: flex;
  flex-direction: column;
  background: var(--bg-primary);
  height: 100%;
  flex-shrink: 0;
}

.dm-sidebar-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 16px 20px 8px;
  padding-top: max(16px, env(safe-area-inset-top, 16px));
  border-bottom: none;
  flex-shrink: 0;
}

.dm-sidebar-title {
  font-size: 22px;
  font-weight: 800;
  color: var(--text-primary);
  display: flex;
  align-items: center;
  gap: 3px;
  letter-spacing: -0.5px;
}

.dm-search-wrap {
  padding: 6px 16px 8px;
  border-bottom: none;
  flex-shrink: 0;
}

.dm-search-box {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 0 14px;
  height: 42px;
  border-radius: 16px;
  background: var(--input-bg);
  border: none;
}

.dm-search-icon {
  color: var(--text-secondary);
  display: flex;
  align-items: center;
  flex-shrink: 0;
}

.dm-search-input {
  flex: 1;
  min-width: 0;
  background: transparent;
  border: none;
  outline: none;
  color: var(--text-primary);
  font-size: 14px;
  font-family: inherit;
}

.dm-search-input::placeholder {
  color: var(--text-secondary);
}

.dm-search-clear {
  background: transparent;
  border: none;
  color: var(--text-secondary);
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  padding: 4px;
}

.dm-search-results,
.dm-conv-list {
  flex: 1;
  min-height: 0;
  overflow-y: auto;
  overscroll-behavior-y: contain;
  display: flex;
  flex-direction: column;
  -webkit-overflow-scrolling: touch;
}

.dm-conv-item {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 10px 12px;
  text-decoration: none;
  color: inherit;
  -webkit-touch-callout: none;
  -webkit-user-select: none;
  user-select: none;
  transition: background 0.14s ease, opacity 0.14s ease;
  margin: 2px 8px;
  border-radius: 18px;
}

.dm-conv-item:active {
  background: var(--bg-tertiary, rgba(128, 128, 128, 0.14));
}

.dm-conv-item:hover,
.dm-conv-item.active,
.dm-conv-item.is-ctx-open {
  background: var(--input-bg);
}

.dm-avatar {
  width: 52px;
  height: 52px;
  border-radius: 50%;
  overflow: hidden;
  background: var(--input-bg);
  color: var(--accent-color);
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 18px;
  font-weight: 700;
  flex-shrink: 0;
}

.dm-avatar-sm {
  width: 38px;
  height: 38px;
  font-size: 15px;
}

.dm-avatar img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  display: block;
}

.dm-conv-meta {
  flex: 1;
  min-width: 0;
  display: flex;
  flex-direction: column;
  gap: 3px;
}

.dm-conv-top,
.dm-conv-bottom {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
}

.dm-conv-name {
  font-size: 15px;
  font-weight: 600;
  color: var(--text-primary);
  display: flex;
  align-items: center;
  gap: 2px;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.dm-conv-item.unread .dm-conv-name,
.dm-conv-item.unread .dm-conv-preview {
  font-weight: 700;
  color: var(--text-primary);
}

.dm-conv-time {
  font-size: 12px;
  color: var(--text-secondary);
  flex-shrink: 0;
}

.dm-conv-preview {
  font-size: 13px;
  color: var(--text-secondary);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
  flex: 1;
  min-width: 0;
}

.dm-conv-unread {
  min-width: 20px;
  height: 20px;
  padding: 0 6px;
  border-radius: 999px;
  background: var(--accent-color);
  color: #FFFFFF;
  font-size: 11px;
  font-weight: 700;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}

.dm-thread {
  flex: 1;
  min-width: 0;
  height: 100%;
  display: flex;
  flex-direction: column;
  background: var(--bg-primary);
}

.dm-thread-active-wrap {
  flex: 1;
  min-width: 0;
  min-height: 0;
  width: 100%;
  height: 100%;
  display: flex;
  flex-direction: column;
}

.dm-thread-empty,
.dm-empty-list {
  flex: 1;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  text-align: center;
  padding: 32px 24px;
  gap: 10px;
}

.dm-empty-icon {
  width: 74px;
  height: 74px;
  border-radius: 50%;
  border: none;
  display: flex;
  align-items: center;
  justify-content: center;
  color: var(--text-primary);
  margin-bottom: 4px;
  background: var(--input-bg);
}

.dm-empty-title {
  font-size: 18px;
  font-weight: 700;
  color: var(--text-primary);
}

.dm-empty-desc {
  font-size: 14px;
  color: var(--text-secondary);
  max-width: 280px;
  line-height: 1.4;
}

.dm-thread-header {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 10px 14px;
  padding-top: max(10px, env(safe-area-inset-top, 10px));
  border-bottom: 1px solid var(--border-color);
  background: var(--bg-primary);
  flex-shrink: 0;
  position: relative;
}

.dm-thread-menu-wrap {
  margin-left: auto;
  position: relative;
  flex-shrink: 0;
}

.dm-thread-menu-btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 44px;
  height: 44px;
  margin-right: -6px;
  border: none;
  border-radius: 50%;
  background: transparent;
  color: var(--text-primary);
  cursor: pointer;
  transition: background 0.15s ease, opacity 0.15s ease;
  -webkit-tap-highlight-color: transparent;
}

.dm-thread-menu-btn:hover {
  background: var(--input-bg);
}

.dm-thread-dropdown {
  position: absolute;
  top: calc(100% + 6px);
  right: 0;
  min-width: 204px;
  max-width: calc(100vw - 24px);
  padding: 6px;
  border-radius: 18px;
  background: var(--bg-elevated);
  border: 1px solid var(--border-color);
  box-shadow: 0 10px 30px rgba(0, 0, 0, 0.25);
  z-index: 1250;
  opacity: 0;
  visibility: hidden;
  pointer-events: none;
  transition: opacity 0.2s ease, visibility 0.2s ease;
}

.dm-thread-dropdown.visible {
  opacity: 1;
  visibility: visible;
  pointer-events: auto;
}

.dm-back-btn {
  display: none;
  width: 40px;
  height: 40px;
  min-width: 40px;
  min-height: 40px;
  border-radius: 50%;
  align-items: center;
  justify-content: center;
  color: var(--text-primary);
  text-decoration: none;
  flex-shrink: 0;
}

.dm-thread-partner {
  display: flex;
  align-items: center;
  gap: 10px;
  text-decoration: none;
  color: inherit;
  min-width: 0;
  flex: 1;
}

.dm-thread-partner-info {
  min-width: 0;
  display: flex;
  flex-direction: column;
}

.dm-thread-username {
  font-size: 15px;
  font-weight: 700;
  color: var(--text-primary);
  display: flex;
  align-items: center;
  gap: 2px;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.dm-thread-display {
  font-size: 12px;
  color: var(--text-secondary);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.dm-thread-display.is-typing {
  color: var(--accent, #29B6F6);
  font-weight: 500;
}

.dm-thread-display.is-online {
  color: var(--accent-color, #2196F3);
  font-weight: 500;
}

.dm-messages-scroll {
  flex: 1;
  min-height: 0;
  overflow-y: auto;
  overflow-anchor: none;
  overscroll-behavior-y: contain;
  padding: 14px 14px 10px;
  display: flex;
  flex-direction: column;
  gap: 8px;
  -webkit-overflow-scrolling: touch;
}

.dm-older-loader {
  align-self: center;
  display: none;
  align-items: center;
  justify-content: center;
  padding: 8px 0;
}

.dm-older-spinner {
  width: 18px;
  height: 18px;
  border-radius: 50%;
  border: 2px solid var(--border-color);
  border-top-color: var(--text-secondary);
  animation: dmOlderSpin 0.75s linear infinite;
}

@keyframes dmOlderSpin {
  to {
    transform: rotate(360deg);
  }
}

.dm-messages-list {
  display: flex;
  flex-direction: column;
  gap: 6px;
}

.dm-no-msgs {
  text-align: center;
  color: var(--text-secondary);
  font-size: 13px;
  padding: 24px 12px;
}

.dm-msg-row {
  display: flex;
  align-items: flex-end;
  gap: 6px;
  max-width: 100%;
  touch-action: manipulation;
}

.dm-msg-row.mine {
  justify-content: flex-end;
}

.dm-msg-row.theirs {
  justify-content: flex-start;
}

.dm-msg-stack {
  max-width: min(76%, 460px);
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  min-width: 0;
}

.dm-msg-row.mine .dm-msg-stack {
  align-items: flex-end;
}

.dm-msg-bubble {
  max-width: 100%;
  padding: 10px 14px 7px;
  border-radius: 22px;
  background: var(--input-bg);
  color: var(--text-primary);
  word-wrap: break-word;
  overflow-wrap: anywhere;
  display: flex;
  flex-direction: column;
  gap: 4px;
  -webkit-touch-callout: none;
}

@media (pointer: coarse) {
  .dm-msg-bubble {
    -webkit-user-select: none;
    user-select: none;
  }
}

.dm-msg-reactions {
  display: flex;
  flex-wrap: wrap;
  gap: 4px;
  margin-top: 4px;
}

.dm-msg-reactions:empty {
  display: none;
}

.dm-reaction-pill {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  min-height: 26px;
  padding: 2px 8px;
  border-radius: 999px;
  border: 1px solid var(--border-color);
  background: var(--bg-elevated);
  color: var(--text-primary);
  font-size: 13px;
  line-height: 1;
  cursor: pointer;
  transition: background 0.2s ease, border-color 0.2s ease, opacity 0.2s ease;
}

.dm-reaction-pill.mine {
  border-color: var(--accent-color);
  background: rgba(0, 149, 246, 0.16);
}

.dm-reaction-emoji {
  font-size: 14px;
  line-height: 1;
}

.dm-reaction-count {
  font-size: 11px;
  font-weight: 700;
  color: var(--text-secondary);
}

.dm-reaction-pill.mine .dm-reaction-count {
  color: var(--accent-color);
}

.dm-reaction-picker {
  position: fixed;
  top: 0;
  left: 0;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 6px;
  max-width: calc(100vw - 20px);
  z-index: 1200;
  opacity: 0;
  visibility: hidden;
  pointer-events: none;
  transition: opacity 0.2s ease, visibility 0.2s ease;
}

.dm-reaction-picker.visible {
  opacity: 1;
  visibility: visible;
  pointer-events: auto;
}

.dm-reaction-row {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: center;
  gap: 2px;
  max-width: 100%;
  padding: 4px 6px;
  border-radius: 999px;
  background: var(--bg-elevated);
  border: 1px solid var(--border-color);
  box-shadow: 0 10px 30px rgba(0, 0, 0, 0.22);
}

.dm-msg-action-list {
  display: flex;
  flex-direction: column;
  min-width: 204px;
  max-width: 100%;
  padding: 4px;
  border-radius: 18px;
  background: var(--bg-elevated);
  border: 1px solid var(--border-color);
  box-shadow: 0 10px 30px rgba(0, 0, 0, 0.22);
}

.dm-msg-action-btn {
  width: 100%;
  min-height: 44px;
  padding: 10px 12px;
  border: none;
  border-radius: 14px;
  background: transparent;
  color: var(--text-primary);
  font-size: 14px;
  font-weight: 600;
  display: flex;
  align-items: center;
  gap: 10px;
  cursor: pointer;
  text-align: left;
  transition: background 0.2s ease, opacity 0.2s ease;
}

.dm-msg-action-btn:hover {
  background: var(--input-bg);
}

.dm-msg-action-danger {
  color: var(--like-color);
}

.dm-msg-edited {
  font-style: italic;
  opacity: 0.9;
}

.dm-edit-bar {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 8px 14px;
  background: var(--card-bg);
  border-top: none;
  flex-shrink: 0;
  margin: 0 12px 8px;
  border-radius: 18px;
}

.dm-edit-bar-icon {
  color: var(--accent-color);
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}

.dm-edit-replace-btn {
  width: 34px;
  height: 34px;
  padding: 0;
  border: none;
  border-radius: 8px;
  background: transparent;
  cursor: default;
}

.dm-edit-replace-btn:not(:disabled) {
  cursor: pointer;
  background: rgba(33, 150, 243, 0.14);
}

.dm-edit-bar-preview-row {
  display: flex;
  align-items: center;
  gap: 6px;
  min-width: 0;
}

.dm-edit-bar-thumb {
  width: 24px;
  height: 24px;
  border-radius: 5px;
  object-fit: cover;
  flex-shrink: 0;
  cursor: pointer;
  border: 1px solid var(--border-color);
  background: var(--input-bg);
}

.dm-edit-bar-meta {
  flex: 1;
  min-width: 0;
  display: flex;
  flex-direction: column;
  gap: 2px;
}

.dm-edit-bar-title {
  font-size: 12px;
  font-weight: 700;
  color: var(--accent-color);
  line-height: 1.2;
}

.dm-edit-bar-preview {
  font-size: 13px;
  color: var(--text-secondary);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.dm-edit-bar-close {
  width: 36px;
  height: 36px;
  min-width: 36px;
  border: none;
  border-radius: 50%;
  background: transparent;
  color: var(--text-secondary);
  display: inline-flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  flex-shrink: 0;
  transition: background 0.2s ease, color 0.2s ease;
}

.dm-edit-bar-close:hover {
  background: var(--input-bg);
  color: var(--text-primary);
}

.dm-reaction-pick-btn {
  min-width: 40px;
  min-height: 44px;
  padding: 0 4px;
  border: none;
  border-radius: 999px;
  background: transparent;
  font-size: 21px;
  line-height: 1;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  transition: background 0.2s ease, opacity 0.2s ease;
}

.dm-reaction-pick-btn:hover,
.dm-reaction-pick-btn.is-selected {
  background: var(--input-bg);
}

.dm-msg-row.mine .dm-msg-bubble {
  background: var(--accent-color);
  color: #FFFFFF;
  border-bottom-right-radius: 7px;
}

.dm-msg-row.theirs .dm-msg-bubble {
  border-bottom-left-radius: 7px;
}

.dm-msg-bubble.img-only {
  padding: 4px 4px 7px;
  gap: 6px;
}

.dm-msg-bubble.img-only .dm-msg-img-btn,
.dm-msg-bubble.img-only .dm-msg-img,
.dm-msg-bubble.img-only .dm-msg-gif-wrap {
  border-radius: 18px;
}

.dm-msg-text {
  font-size: 15px;
  line-height: 1.4;
  white-space: pre-wrap;
}

.dm-msg-img-btn {
  border: none;
  background: transparent;
  padding: 0;
  cursor: pointer;
  display: block;
  border-radius: 20px;
  overflow: hidden;
}

.dm-msg-img {
  display: block;
  max-width: 240px;
  max-height: 280px;
  width: auto;
  height: auto;
  object-fit: cover;
  border-radius: 20px;
}

.dm-msg-time {
  display: inline-flex;
  align-items: center;
  gap: 3px;
  font-size: 10px;
  align-self: flex-end;
  line-height: 1;
}

.dm-msg-clock {
  opacity: 0.76;
}

.dm-msg-status {
  display: inline-flex;
  align-items: center;
  line-height: 1;
  opacity: 0.78;
}

.dm-msg-status.is-read {
  opacity: 1;
}

.dm-check-svg {
  display: block;
  flex-shrink: 0;
}

.dm-conv-top-right {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  flex-shrink: 0;
}

.dm-conv-check {
  display: inline-flex;
  align-items: center;
  color: var(--text-secondary);
  opacity: 0.72;
}

.dm-conv-check.is-read {
  color: var(--accent, #0095f6);
  opacity: 1;
}

.dm-date-sep {
  display: flex;
  justify-content: center;
  align-items: center;
  margin: 10px 0 6px;
  pointer-events: none;
}

.dm-date-sep span {
  display: inline-flex;
  align-items: center;
  padding: 4px 12px;
  border-radius: 999px;
  background: transparent;
  border: none;
  color: var(--text-secondary);
  font-size: 12px;
  font-weight: 600;
  line-height: 1.3;
}

.dm-msg-bubble.img-only .dm-msg-time {
  padding: 0 10px;
}

.dm-seen-indicator {
  display: none;
}

.dm-attach-preview {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 8px;
  border-top: none;
  background: var(--card-bg);
  margin: 0 12px 8px;
  border-radius: 18px;
}

.dm-attach-preview img {
  width: 54px;
  height: 54px;
  object-fit: cover;
  border-radius: 14px;
  border: none;
}

.dm-attach-clear {
  width: 32px;
  height: 32px;
  border-radius: 50%;
  border: none;
  background: var(--input-bg);
  color: var(--text-primary);
  display: inline-flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
}

.dm-composer {
  display: flex;
  align-items: flex-end;
  gap: 2px;
  padding: 4px;
  border-top: none;
  background: var(--input-bg);
  flex-shrink: 0;
  margin: 4px 12px calc(12px + env(safe-area-inset-bottom, 0px));
  border-radius: 26px;
}

.dm-attach-btn {
  width: 42px;
  height: 42px;
  min-width: 42px;
  min-height: 42px;
  border-radius: 50%;
  border: none;
  background: transparent;
  color: var(--text-primary);
  display: inline-flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  padding: 0;
  flex-shrink: 0;
  transition: opacity 0.2s ease, background 0.2s ease;
}

.dm-attach-btn:active {
  background: var(--border-color);
}

.dm-input {
  flex: 1;
  min-width: 0;
  height: auto;
  min-height: 42px;
  max-height: 128px;
  padding: 11px 6px;
  border-radius: 0;
  border: none;
  background: transparent;
  color: var(--text-primary);
  font-size: 15px;
  line-height: 20px;
  font-family: inherit;
  outline: none;
}

.dm-input::placeholder {
  color: var(--text-secondary);
}

.dm-send-btn {
  width: 42px;
  height: 42px;
  min-width: 42px;
  min-height: 42px;
  border-radius: 50%;
  border: none;
  background: var(--accent-color);
  color: #FFFFFF;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  padding: 0;
  flex-shrink: 0;
  opacity: 0.35;
  transition: opacity 0.2s ease;
}

.dm-send-btn.active {
  opacity: 1;
}

.dm-voice-btn {
  width: 42px;
  height: 42px;
  min-width: 42px;
  min-height: 42px;
  border-radius: 50%;
  border: none;
  background: var(--accent-color, #0095f6);
  color: #FFFFFF;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  padding: 0;
  flex-shrink: 0;
  touch-action: none;
  user-select: none;
  -webkit-user-select: none;
  transition: opacity 0.2s ease;
}

.dm-voice-btn:disabled {
  opacity: 0.45;
  cursor: default;
}

.dm-voice-btn.recording {
  background: var(--accent-color, #0095f6);
  box-shadow: 0 0 0 5px rgba(0, 149, 246, 0.24);
}

.dm-composer.is-voice-cancelling .dm-voice-btn.recording {
  background: var(--like-color, #ed4956);
  box-shadow: 0 0 0 5px rgba(237, 73, 86, 0.24);
}

.dm-voice-rec-bar {
  display: none;
  flex: 1;
  min-width: 0;
  height: 42px;
  padding: 0 12px;
  border-radius: 999px;
  border: none;
  background: transparent;
  align-items: center;
  gap: 10px;
  user-select: none;
  -webkit-user-select: none;
}

.dm-composer.is-recording .dm-attach-btn,
.dm-composer.is-recording .dm-gif-btn,
.dm-composer.is-recording .dm-input {
  display: none;
}

.dm-composer.is-recording .dm-voice-rec-bar {
  display: flex;
}

.dm-voice-cancel-btn {
  display: none;
  width: 30px;
  height: 30px;
  min-width: 30px;
  min-height: 30px;
  border-radius: 50%;
  border: none;
  background: transparent;
  color: var(--like-color, #ed4956);
  align-items: center;
  justify-content: center;
  cursor: pointer;
  padding: 0;
  flex-shrink: 0;
  margin-left: -4px;
}

.dm-composer.is-voice-locked .dm-voice-cancel-btn {
  display: inline-flex;
}

.dm-composer.is-voice-locked .dm-voice-rec-hint {
  display: none;
}

.dm-composer.is-voice-locked .dm-voice-btn.recording {
  box-shadow: none;
}

.dm-voice-rec-dot {
  width: 8px;
  height: 8px;
  border-radius: 50%;
  background: var(--like-color, #ed4956);
  flex-shrink: 0;
}

.dm-voice-rec-timer {
  font-size: 13px;
  font-weight: 600;
  font-variant-numeric: tabular-nums;
  color: var(--text-primary);
  min-width: 34px;
  flex-shrink: 0;
}

.dm-voice-live-bars {
  flex: 1;
  min-width: 0;
  height: 20px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 2px;
  overflow: hidden;
}

.dm-voice-live-bar {
  width: 2px;
  min-height: 2px;
  max-height: 18px;
  border-radius: 99px;
  background: var(--accent-color, #0095f6);
  flex-shrink: 0;
  transition: height 0.06s linear;
}

.dm-composer.is-voice-cancelling .dm-voice-live-bar {
  background: var(--like-color, #ed4956);
}

.dm-voice-rec-hint {
  font-size: 12px;
  color: var(--text-secondary);
  white-space: nowrap;
  flex-shrink: 0;
}

.dm-composer.is-voice-cancelling .dm-voice-rec-hint {
  color: var(--like-color, #ed4956);
  font-weight: 600;
}

.dm-msg-bubble.voice-bubble {
  min-width: 215px;
  max-width: min(300px, 78vw);
  padding: 9px 11px 6px;
}

.dm-voice-msg {
  display: flex;
  align-items: center;
  gap: 10px;
  width: 100%;
}

.dm-voice-play-btn {
  width: 36px;
  height: 36px;
  min-width: 36px;
  min-height: 36px;
  border-radius: 50%;
  border: none;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  padding: 0;
  flex-shrink: 0;
  background: var(--accent-color, #0095f6);
  color: #FFFFFF;
}

.dm-msg-row.mine .dm-voice-play-btn {
  background: #FFFFFF;
  color: var(--accent-color, #0095f6);
}

.dm-voice-msg.is-loading .dm-voice-play-btn {
  opacity: 0.6;
}

.dm-voice-body {
  flex: 1;
  min-width: 0;
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.dm-voice-wave {
  height: 20px;
  display: flex;
  align-items: center;
  gap: 2px;
  cursor: pointer;
  padding: 1px 0;
}

.dm-voice-bar {
  flex: 1 1 2px;
  min-width: 2px;
  max-width: 2.5px;
  min-height: 2px;
  max-height: 18px;
  border-radius: 99px;
  background: var(--accent-color, #0095f6);
  opacity: 0.35;
}

.dm-voice-bar.played {
  opacity: 1;
}

.dm-msg-row.mine .dm-voice-bar {
  background: #FFFFFF;
  opacity: 0.4;
}

.dm-msg-row.mine .dm-voice-bar.played {
  opacity: 1;
}

.dm-voice-meta {
  display: inline-flex;
  align-items: center;
  gap: 6px;
}

.dm-voice-dur {
  font-size: 11px;
  line-height: 1;
  opacity: 0.82;
  font-variant-numeric: tabular-nums;
}

.dm-voice-unheard-dot {
  width: 6px;
  height: 6px;
  border-radius: 50%;
  background: #FFFFFF;
  flex-shrink: 0;
  display: inline-block;
}

[data-theme="light"] .dm-msg-row.theirs .dm-voice-unheard-dot {
  background: var(--accent-color, #0095f6);
}

.dm-mention-link {
  color: var(--accent-color, #0095f6);
  text-decoration: underline;
  text-underline-offset: 2px;
  text-decoration-thickness: 1.4px;
  font-weight: 500;
  cursor: pointer;
}

.dm-msg-row.mine .dm-mention-link {
  color: #FFFFFF;
}

.dm-reply-quote {
  display: flex;
  flex-direction: column;
  gap: 2px;
  padding: 5px 8px;
  margin-bottom: 5px;
  border-radius: 12px;
  border-left: 2.5px solid var(--accent-color, #0095f6);
  background: rgba(128, 128, 128, 0.14);
  cursor: pointer;
  max-width: 100%;
  min-width: 0;
  text-align: left;
  border-top: none;
  border-right: none;
  border-bottom: none;
  color: inherit;
  font-family: inherit;
}

.dm-msg-row.mine .dm-reply-quote {
  border-left-color: #FFFFFF;
  background: rgba(255, 255, 255, 0.18);
}

.dm-reply-quote-author {
  font-size: 11px;
  font-weight: 600;
  line-height: 1.25;
  color: var(--accent-color, #0095f6);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.dm-msg-row.mine .dm-reply-quote-author {
  color: #FFFFFF;
}

.dm-reply-quote-text {
  font-size: 12px;
  line-height: 1.25;
  opacity: 0.85;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.dm-msg-bubble.is-jump-highlight {
  outline: 2px solid var(--accent-color, #0095f6);
  outline-offset: 2px;
}

.dm-msg-row.mine .dm-msg-bubble.is-jump-highlight {
  outline-color: #FFFFFF;
}

.dm-msg-row {
  position: relative;
}

.dm-swipe-reply-hint {
  position: absolute;
  right: 8px;
  top: 50%;
  margin-top: -15px;
  width: 30px;
  height: 30px;
  border-radius: 50%;
  background: var(--bg-secondary);
  border: 1px solid var(--border-color);
  color: var(--text-secondary);
  display: inline-flex;
  align-items: center;
  justify-content: center;
  pointer-events: none;
  opacity: 0;
}

.dm-swipe-reply-hint.is-ready {
  background: var(--accent-color, #0095f6);
  border-color: var(--accent-color, #0095f6);
  color: #FFFFFF;
}

.dm-lightbox-backdrop {
  z-index: 21500;
}

#dmLightboxImg {
  -webkit-touch-callout: none;
  user-select: none;
  -webkit-user-select: none;
}

.dm-lightbox-inner {
  position: relative;
  max-width: 92vw;
  max-height: 90dvh;
  display: flex;
  align-items: center;
  justify-content: center;
}

.dm-lightbox-inner img {
  max-width: 92vw;
  max-height: 86dvh;
  border-radius: 12px;
  object-fit: contain;
}

.dm-lightbox-close {
  position: absolute;
  top: -14px;
  right: -14px;
  width: 38px;
  height: 38px;
  border-radius: 50%;
  border: none;
  background: rgba(0, 0, 0, 0.72);
  color: #FFFFFF;
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
}

@media (max-width: 768px) {
  .dm-shell {
    position: relative;
    max-width: none;
    border: none;
    height: calc(100dvh - 54px - env(safe-area-inset-bottom, 0px));
  }

  .dm-sidebar {
    width: 100%;
    max-width: none;
    min-width: 0;
    border-right: none;
  }

  .dm-thread {
    display: none;
  }

  .dm-shell.has-active-chat {
    position: fixed;
    top: var(--dm-vp-top, 0px);
    left: 0;
    right: 0;
    width: 100%;
    height: var(--dm-vp-h, 100dvh);
    max-height: var(--dm-vp-h, 100dvh);
    z-index: 300;
  }

  .dm-shell.has-active-chat .dm-sidebar {
    display: flex;
    width: 100%;
    height: 100%;
    visibility: hidden;
    pointer-events: none;
  }

  .dm-shell.has-active-chat .dm-thread {
    display: flex;
    position: absolute;
    inset: 0;
    width: 100%;
    height: 100%;
    min-height: 0;
    overflow: hidden;
    background: var(--bg-primary);
    z-index: 5;
  }

  .dm-input,
  .dm-search-input {
    font-size: 16px;
  }

  .dm-back-btn {
    display: inline-flex;
  }

  .dm-mobile-in-chat .bottom-nav {
    display: none;
  }
}

.top-bar-notif-btn {
  position: relative;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 40px;
  height: 40px;
  min-width: 40px;
  min-height: 40px;
  border-radius: 50%;
  color: var(--text-primary);
  text-decoration: none;
  transition: opacity 0.2s ease, background 0.2s ease;
  -webkit-tap-highlight-color: transparent;
}

.top-bar-notif-btn:active {
  background: var(--input-bg);
}

.top-notif-badge {
  position: absolute;
  top: 2px;
  right: 1px;
  min-width: 17px;
  height: 17px;
  padding: 0 4px;
  border-radius: 999px;
  background: var(--like-color);
  color: #FFFFFF;
  font-size: 10px;
  font-weight: 700;
  line-height: 1;
  align-items: center;
  justify-content: center;
  box-sizing: border-box;
  border: 1.5px solid var(--bg-primary);
  pointer-events: none;
}

.settings-toggle-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
}

.settings-row-sub {
  font-size: 12px;
  color: var(--text-secondary);
  margin-top: 2px;
}

.settings-switch {
  position: relative;
  display: inline-block;
  width: 48px;
  height: 28px;
  flex-shrink: 0;
  cursor: pointer;
}

.settings-switch input {
  opacity: 0;
  width: 0;
  height: 0;
  position: absolute;
}

.settings-switch-slider {
  position: absolute;
  inset: 0;
  border-radius: 999px;
  background: var(--border-color);
  transition: background 0.2s ease;
}

.settings-switch-slider::before {
  content: '';
  position: absolute;
  width: 22px;
  height: 22px;
  left: 3px;
  top: 3px;
  border-radius: 50%;
  background: #FFFFFF;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.25);
  transition: transform 0.2s ease;
}

.settings-switch input:checked + .settings-switch-slider {
  background: var(--accent-color);
}

.settings-switch input:checked + .settings-switch-slider::before {
  transform: translateX(20px);
}

.notif-disabled-banner {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  padding: 12px 14px;
  border-radius: 18px;
  background: var(--card-bg);
  border: none;
  color: var(--text-secondary);
  font-size: 13px;
}

.notif-settings-link {
  color: var(--accent-color);
  font-weight: 700;
  text-decoration: none;
  flex-shrink: 0;
}

.notif-list {
  background: transparent;
  border: none;
  border-radius: 0;
  overflow: hidden;
  display: flex;
  flex-direction: column;
}

.notif-row {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 10px 12px;
  border-bottom: none;
  transition: background 0.2s ease;
  border-radius: 18px;
  margin-bottom: 2px;
}

.notif-row[data-href] {
  cursor: pointer;
}

.comment-item.is-highlighted {
  background: rgba(0, 149, 246, 0.14);
  border-radius: 10px;
}

.notif-row.is-unread {
  background: rgba(0, 149, 246, 0.07);
}

.notif-avatar {
  width: 46px;
  height: 46px;
  border-radius: 50%;
  overflow: hidden;
  background: var(--input-bg);
  color: var(--accent-color);
  display: flex;
  align-items: center;
  justify-content: center;
  font-weight: 700;
  font-size: 16px;
  text-decoration: none;
  flex-shrink: 0;
}

.notif-avatar img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  display: block;
}

.notif-avatar-stack {
  position: relative;
  width: 44px;
  height: 44px;
  flex-shrink: 0;
}

.notif-avatar-stack-item {
  position: absolute;
  width: 30px;
  height: 30px;
  border-radius: 50%;
  overflow: hidden;
  background: var(--input-bg);
  color: var(--accent-color);
  display: flex;
  align-items: center;
  justify-content: center;
  font-weight: 700;
  font-size: 12px;
  text-decoration: none;
  border: 2px solid var(--bg-primary);
}

.notif-avatar-stack-item img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  display: block;
}

.notif-avatar-stack-item.is-back {
  top: 0;
  left: 0;
  z-index: 1;
}

.notif-avatar-stack-item.is-front {
  bottom: 0;
  right: 0;
  z-index: 2;
}

.notif-text {
  flex: 1;
  min-width: 0;
  font-size: 14px;
  line-height: 1.38;
  color: var(--text-primary);
  word-wrap: break-word;
}

.notif-username {
  font-weight: 700;
  color: var(--text-primary);
  text-decoration: none;
  margin-right: 4px;
}

.notif-action {
  color: var(--text-primary);
}

.notif-time {
  color: var(--text-secondary);
  font-size: 12px;
  margin-left: 6px;
  white-space: nowrap;
}

.notif-right {
  flex-shrink: 0;
  display: flex;
  align-items: center;
}

.notif-thumb {
  width: 44px;
  height: 44px;
  border-radius: 12px;
  overflow: hidden;
  display: block;
  border: none;
  padding: 0;
  background: transparent;
  cursor: pointer;
}

.notif-thumb.is-story {
  width: 34px;
  height: 48px;
  border-radius: 10px;
}

.notif-thumb img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  display: block;
}

.notif-follow-btn {
  padding: 6px 12px;
  font-size: 13px;
  white-space: nowrap;
}

.notif-empty {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  text-align: center;
  padding: 44px 20px;
  gap: 10px;
}

.dm-e2ee-banner {
  display: none;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  padding: 10px 14px;
  background: var(--card-bg);
  border-bottom: none;
  color: var(--text-secondary);
  font-size: 12px;
  line-height: 1.4;
  flex-shrink: 0;
  margin: 8px 12px 0;
  border-radius: 18px;
}

.dm-e2ee-banner.visible {
  display: flex;
}

.dm-e2ee-banner.is-warn {
  color: #F59E0B;
}

.dm-e2ee-banner-btn {
  flex-shrink: 0;
  padding: 6px 12px;
  border-radius: 999px;
  border: 1px solid var(--accent-color);
  background: var(--accent-color);
  color: #FFFFFF;
  font-size: 12px;
  font-weight: 600;
  cursor: pointer;
}

.dm-e2ee-pill {
  align-self: center;
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 6px 12px;
  margin-bottom: 6px;
  border-radius: 999px;
  background: var(--card-bg);
  border: none;
  color: var(--text-secondary);
  font-size: 11px;
  font-weight: 600;
}

.dm-msg-decrypt-err {
  font-size: 12px;
  font-style: italic;
  opacity: 0.78;
}

.dm-ctx-menu {
  position: fixed;
  top: 0;
  left: 0;
  min-width: 192px;
  max-width: calc(100vw - 20px);
  padding: 6px;
  border-radius: 12px;
  background: var(--bg-elevated);
  border: 1px solid var(--border-color);
  z-index: 1200;
  opacity: 0;
  visibility: hidden;
  pointer-events: none;
  transition: opacity 0.2s ease, visibility 0.2s ease;
}

.dm-ctx-menu.visible {
  opacity: 1;
  visibility: visible;
  pointer-events: auto;
}

.dm-ctx-item {
  width: 100%;
  min-height: 44px;
  padding: 10px 12px;
  border: none;
  border-radius: 8px;
  background: transparent;
  color: var(--text-primary);
  font-size: 14px;
  font-weight: 600;
  display: flex;
  align-items: center;
  gap: 10px;
  cursor: pointer;
  text-align: left;
  transition: background 0.2s ease, opacity 0.2s ease;
}

.dm-ctx-item:hover {
  background: var(--input-bg);
}

.dm-ctx-danger {
  color: var(--like-color);
}

.dm-delete-modal-card {
  width: calc(100% - 32px);
  max-width: 340px;
  padding: 0;
  overflow: hidden;
}

.dm-delete-modal-body {
  padding: 20px 20px 16px;
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.dm-delete-modal-title {
  margin: 0;
  font-size: 17px;
  font-weight: 700;
  color: var(--text-primary);
  text-align: left;
}

.dm-delete-modal-desc {
  margin: 0;
  font-size: 14px;
  line-height: 1.45;
  color: var(--text-secondary);
  text-align: left;
  word-break: break-word;
}

.dm-delete-check-row {
  display: flex;
  align-items: center;
  gap: 12px;
  min-height: 44px;
  padding: 4px 0;
  cursor: pointer;
  -webkit-user-select: none;
  user-select: none;
}

.dm-delete-checkbox {
  position: absolute;
  opacity: 0;
  width: 1px;
  height: 1px;
  pointer-events: none;
}

.dm-delete-check-box {
  width: 20px;
  height: 20px;
  border-radius: 6px;
  border: 2px solid var(--text-secondary);
  background: transparent;
  flex-shrink: 0;
  position: relative;
  box-sizing: border-box;
  transition: background 0.2s ease, border-color 0.2s ease;
}

.dm-delete-checkbox:checked + .dm-delete-check-box {
  background: var(--accent-color);
  border-color: var(--accent-color);
}

.dm-delete-checkbox:checked + .dm-delete-check-box::after {
  content: '';
  position: absolute;
  left: 5px;
  top: 2px;
  width: 5px;
  height: 9px;
  border: solid #FFFFFF;
  border-width: 0 2px 2px 0;
  transform: rotate(45deg);
}

.dm-delete-checkbox:focus-visible + .dm-delete-check-box {
  outline: 2px solid var(--accent-color);
  outline-offset: 2px;
}

.dm-delete-check-label {
  font-size: 14px;
  line-height: 1.35;
  color: var(--text-primary);
  word-break: break-word;
}

.dm-delete-modal-actions {
  display: flex;
  border-top: 1px solid var(--border-color);
}

.dm-delete-action-btn {
  flex: 1;
  min-height: 48px;
  padding: 12px 10px;
  border: none;
  background: transparent;
  color: var(--text-primary);
  font-size: 14px;
  font-weight: 600;
  cursor: pointer;
  transition: background 0.2s ease, opacity 0.2s ease;
}

.dm-delete-action-btn + .dm-delete-action-btn {
  border-left: 1px solid var(--border-color);
}

.dm-delete-action-btn:hover {
  background: var(--input-bg);
}

.dm-delete-action-btn:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}

.dm-delete-action-danger {
  color: var(--like-color);
  font-weight: 700;
}

.activity-top-bar {
  position: sticky;
  top: 0;
  z-index: 20;
}

.activity-select-toggle {
  min-width: 44px;
  min-height: 44px;
  padding: 0 8px;
  border: none;
  background: transparent;
  color: var(--accent-color, #0095f6);
  font-size: 14px;
  font-weight: 600;
  cursor: pointer;
  white-space: nowrap;
  flex-shrink: 0;
  transition: opacity 0.2s ease;
}

.activity-select-toggle:hover {
  opacity: 0.75;
}

.activity-select-toggle[hidden],
.activity-view[hidden],
.activity-bulk-bar[hidden],
.activity-load-more-wrap[hidden],
#activityTopSpacer[hidden] {
  display: none !important;
}

.activity-container {
  padding-bottom: calc(88px + env(safe-area-inset-bottom, 0px));
}

.activity-view {
  animation: pageFadeIn 0.2s ease;
}

.activity-view .settings-group + .settings-group {
  margin-top: 16px;
}

.activity-hub-subtitle {
  font-size: 13px;
  line-height: 1.45;
  color: var(--text-secondary);
  padding: 4px 4px 12px;
  margin: 0;
}

.activity-row-right {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  flex-shrink: 0;
}

.activity-count-badge {
  font-size: 13px;
  font-weight: 600;
  color: var(--text-secondary);
  font-variant-numeric: tabular-nums;
}

.activity-toolbar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  flex-wrap: wrap;
  padding: 4px 0 12px;
}

.activity-pills {
  display: flex;
  align-items: center;
  gap: 6px;
  flex-wrap: wrap;
}

.activity-pill {
  min-height: 36px;
  padding: 6px 14px;
  border-radius: 999px;
  border: none;
  background: var(--input-bg);
  color: var(--text-primary);
  font-size: 13px;
  font-weight: 600;
  cursor: pointer;
  transition: background 0.2s ease, color 0.2s ease, border-color 0.2s ease;
}

.activity-pill.is-active {
  background: var(--text-primary);
  color: var(--bg-primary);
}

.activity-sort-btn {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  min-height: 36px;
  padding: 6px 12px;
  border-radius: 999px;
  border: none;
  background: var(--input-bg);
  color: var(--text-primary);
  font-size: 13px;
  font-weight: 600;
  cursor: pointer;
  margin-left: auto;
  transition: opacity 0.2s ease;
}

.activity-sort-btn:hover {
  opacity: 0.8;
}

.activity-photo-grid {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 3px;
}

.activity-grid-tile {
  position: relative;
  aspect-ratio: 1 / 1;
  display: block;
  width: 100%;
  padding: 0;
  border: none;
  background: var(--input-bg);
  overflow: hidden;
  cursor: pointer;
  text-decoration: none;
}

.activity-grid-tile img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  display: block;
}

.activity-grid-tile.is-selected img {
  opacity: 0.72;
}

.activity-grid-tile .activity-select-check {
  position: absolute;
  top: 8px;
  right: 8px;
}

.activity-grid-stats {
  position: absolute;
  left: 0;
  right: 0;
  bottom: 0;
  padding: 6px 8px;
  display: flex;
  align-items: center;
  gap: 10px;
  background: rgba(0, 0, 0, 0.55);
  color: #FFFFFF;
  font-size: 12px;
  font-weight: 600;
}

.activity-grid-stat {
  display: inline-flex;
  align-items: center;
  gap: 4px;
}

.activity-items-list {
  display: flex;
  flex-direction: column;
  background: var(--card-bg);
  border: none;
  border-radius: 22px;
  overflow: hidden;
}

.activity-item-row {
  display: flex;
  align-items: flex-start;
  gap: 12px;
  padding: 12px 14px;
  border-bottom: none;
  color: var(--text-primary);
  text-decoration: none;
  transition: background 0.2s ease;
}

.activity-item-row:last-child {
  border-bottom: none;
}

.activity-item-row.activity-item-link:hover,
.activity-item-row.is-selectable:hover {
  background: var(--input-bg);
}

.activity-item-row.is-selectable {
  cursor: pointer;
}

.activity-item-row.is-selected {
  background: var(--input-bg);
}

.activity-select-check {
  width: 22px;
  height: 22px;
  border-radius: 50%;
  border: 2px solid var(--text-secondary);
  background: rgba(0, 0, 0, 0.25);
  flex-shrink: 0;
  position: relative;
  margin-top: 8px;
  transition: background 0.2s ease, border-color 0.2s ease;
}

.activity-grid-tile .activity-select-check {
  border-color: #FFFFFF;
  margin-top: 0;
}

.is-selected > .activity-select-check {
  background: var(--accent-color, #0095f6);
  border-color: var(--accent-color, #0095f6);
}

.is-selected > .activity-select-check::after {
  content: '';
  position: absolute;
  left: 6px;
  top: 2px;
  width: 5px;
  height: 10px;
  border: solid #FFFFFF;
  border-width: 0 2px 2px 0;
  transform: rotate(45deg);
}

.activity-item-avatar-link {
  flex-shrink: 0;
  text-decoration: none;
}

.activity-avatar {
  width: 40px;
  height: 40px;
  border-radius: 50%;
  background: var(--input-bg);
  color: var(--text-primary);
  display: inline-flex;
  align-items: center;
  justify-content: center;
  font-size: 15px;
  font-weight: 700;
  overflow: hidden;
  border: none;
}

.activity-avatar img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  display: block;
}

.activity-history-icon {
  width: 40px;
  height: 40px;
  border-radius: 50%;
  background: var(--input-bg);
  color: var(--text-primary);
  border: none;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}

.activity-item-body {
  flex: 1;
  min-width: 0;
  display: flex;
  flex-direction: column;
  gap: 3px;
}

.activity-item-context {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  font-size: 12px;
  font-weight: 600;
  color: var(--text-secondary);
}

.activity-reply-icon {
  display: inline-flex;
  align-items: center;
  color: var(--accent-color, #0095f6);
}

.activity-parent-quote {
  font-size: 12px;
  color: var(--text-secondary);
  padding: 4px 8px;
  border-left: 2px solid var(--border-color);
  background: var(--input-bg);
  border-radius: 0 6px 6px 0;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.activity-item-text {
  font-size: 14px;
  line-height: 1.4;
  color: var(--text-primary);
  word-break: break-word;
  white-space: pre-wrap;
}

.activity-item-username {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  font-size: 14px;
  font-weight: 600;
  color: var(--text-primary);
}

.activity-item-sub {
  font-size: 13px;
  color: var(--text-secondary);
  word-break: break-word;
}

.activity-item-time {
  font-size: 12px;
  color: var(--text-secondary);
  margin-top: 2px;
}

.activity-item-thumb {
  width: 48px;
  height: 48px;
  border-radius: 12px;
  overflow: hidden;
  flex-shrink: 0;
  background: var(--input-bg);
  border: none;
  display: block;
}

.activity-item-thumb img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  display: block;
}

.activity-empty {
  text-align: center;
  padding: 48px 20px;
  color: var(--text-secondary);
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 10px;
}

.activity-empty-icon {
  width: 74px;
  height: 74px;
  border-radius: 50%;
  border: none;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  color: var(--text-primary);
  background: var(--input-bg);
}

.activity-empty-title {
  font-size: 16px;
  font-weight: 700;
  color: var(--text-primary);
}

.activity-empty-desc {
  font-size: 13px;
  max-width: 300px;
  line-height: 1.45;
}

.activity-load-more-wrap {
  display: flex;
  justify-content: center;
  padding: 16px 0 8px;
}

.activity-bulk-bar {
  position: fixed;
  left: 0;
  right: 0;
  bottom: calc(56px + env(safe-area-inset-bottom, 0px));
  z-index: 30;
  background: var(--bg-secondary);
  border-top: 1px solid var(--border-color);
  padding: 10px 16px;
  display: flex;
  justify-content: center;
}

.activity-bulk-action-btn {
  width: 100%;
  max-width: 600px;
  min-height: 44px;
  border: none;
  border-radius: 16px;
  background: var(--like-color);
  color: #FFFFFF;
  font-size: 14px;
  font-weight: 700;
  cursor: pointer;
  transition: opacity 0.2s ease;
}

.activity-bulk-action-btn:disabled {
  opacity: 0.45;
  cursor: not-allowed;
}

@media (min-width: 768px) {
  .activity-bulk-bar {
    bottom: 0;
    padding-bottom: calc(10px + env(safe-area-inset-bottom, 0px));
  }
}

.pg-no-transition,
.pg-no-transition * {
  transition: none !important;
  animation: none !important;
}

.feed-share-btn,
.post-share-btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 5px;
  background: transparent;
  border: none;
  padding: 4px;
  color: var(--text-primary);
  cursor: pointer;
  -webkit-tap-highlight-color: transparent;
  transition: opacity 0.2s ease;
}

.feed-share-count,
.post-share-count {
  font-size: 13px;
  font-weight: 600;
  color: var(--text-primary);
  font-variant-numeric: tabular-nums;
}

.feed-share-count:empty,
.post-share-count:empty {
  display: none;
}

.feed-share-btn:hover,
.post-share-btn:hover {
  opacity: 0.7;
}

.share-sheet-backdrop {
  position: fixed;
  inset: 0;
  background: rgba(0, 0, 0, 0.55);
  z-index: 22500;
  display: flex;
  align-items: flex-end;
  justify-content: center;
  opacity: 0;
  visibility: hidden;
  pointer-events: none;
  transition: opacity 0.3s cubic-bezier(0.4, 0, 0.3, 1), visibility 0.3s ease, background-color 0.3s ease;
}

.share-sheet-backdrop.visible {
  opacity: 1;
  visibility: visible;
  pointer-events: auto;
}

.share-sheet-panel {
  width: 100%;
  max-width: 480px;
  height: 68dvh;
  max-height: 78dvh;
  background: var(--bg-secondary);
  border-radius: 26px 26px 0 0;
  border: 1px solid var(--border-color);
  border-bottom: none;
  display: flex;
  flex-direction: column;
  overflow: hidden;
  padding-bottom: env(safe-area-inset-bottom, 0px);
  transform: translate3d(0, 100%, 0);
  transition: transform 0.28s cubic-bezier(0.32, 0.72, 0, 1);
  will-change: transform;
}

.share-sheet-backdrop.visible .share-sheet-panel {
  transform: translate3d(0, 0, 0);
}

@media (min-width: 768px) {
  .share-sheet-backdrop {
    align-items: center;
    padding: 16px;
  }

  .share-sheet-panel {
    border-radius: 24px;
    border-bottom: 1px solid var(--border-color);
    height: 520px;
    max-height: 78dvh;
    transform: translate3d(0, 24px, 0);
    transition: transform 0.24s cubic-bezier(0.32, 0.72, 0, 1);
  }

  .share-sheet-backdrop.visible .share-sheet-panel {
    transform: translate3d(0, 0, 0);
  }
}

.share-sheet-drag-zone {
  flex-shrink: 0;
  touch-action: none;
  user-select: none;
  -webkit-user-select: none;
  cursor: grab;
}

.share-sheet-drag-zone:active {
  cursor: grabbing;
}

.share-sheet-handle {
  width: 36px;
  height: 4px;
  border-radius: 999px;
  background: var(--border-color);
  margin: 10px auto 4px;
  flex-shrink: 0;
  pointer-events: none;
}

.share-sheet-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  padding: 10px 16px;
  border-bottom: 1px solid var(--border-color);
  flex-shrink: 0;
}

.share-sheet-preview {
  display: flex;
  align-items: center;
  gap: 10px;
  min-width: 0;
}

.share-sheet-thumb {
  width: 40px;
  height: 40px;
  border-radius: 8px;
  object-fit: cover;
  background: var(--input-bg);
  border: 1px solid var(--border-color);
  flex-shrink: 0;
}

.share-sheet-head-meta {
  display: flex;
  flex-direction: column;
  min-width: 0;
}

.share-sheet-title {
  margin: 0;
  font-size: 15px;
  font-weight: 700;
  color: var(--text-primary);
}

.share-sheet-author {
  font-size: 12px;
  color: var(--text-secondary);
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.share-sheet-close {
  width: 36px;
  height: 36px;
  border: none;
  background: transparent;
  color: var(--text-primary);
  display: inline-flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  border-radius: 50%;
  flex-shrink: 0;
}

.share-sheet-search-wrap {
  padding: 10px 14px 8px;
  flex-shrink: 0;
}

.share-sheet-search-box {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 0 12px;
  height: 42px;
  border-radius: 16px;
  background: var(--input-bg);
  border: none;
}

.share-sheet-search-icon {
  display: inline-flex;
  color: var(--text-secondary);
  flex-shrink: 0;
}

.share-sheet-search-input {
  width: 100%;
  border: none;
  outline: none;
  background: transparent;
  color: var(--text-primary);
  font: inherit;
  font-size: 14px;
}

.share-sheet-list {
  flex: 1;
  min-height: 0;
  overflow-y: auto;
  overflow-x: hidden;
  scrollbar-gutter: stable;
  padding: 4px 0;
}

.share-contact-row {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 8px 16px;
  width: 100%;
  box-sizing: border-box;
  overflow: hidden;
}

.share-contact-avatar {
  width: 44px;
  height: 44px;
  border-radius: 50%;
  background: var(--input-bg);
  border: 1px solid var(--border-color);
  color: var(--text-primary);
  display: inline-flex;
  align-items: center;
  justify-content: center;
  font-size: 16px;
  font-weight: 700;
  overflow: hidden;
  flex-shrink: 0;
}

.share-contact-avatar img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  display: block;
}

.share-contact-meta {
  flex: 1;
  min-width: 0;
  overflow: hidden;
}

.share-contact-username {
  display: inline-flex;
  align-items: center;
  gap: 3px;
  font-size: 14px;
  font-weight: 600;
  color: var(--text-primary);
  max-width: 100%;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.share-contact-display {
  font-size: 12px;
  color: var(--text-secondary);
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.share-send-btn {
  width: auto;
  height: 34px;
  min-width: 78px;
  max-width: 132px;
  min-height: 34px;
  padding: 0 14px;
  font-size: 13px;
  font-weight: 600;
  white-space: nowrap;
  flex-shrink: 0;
}

.share-sheet-empty {
  padding: 36px 20px;
  text-align: center;
  color: var(--text-secondary);
  font-size: 14px;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 8px;
}

.share-sheet-empty-title {
  font-size: 15px;
  font-weight: 700;
  color: var(--text-primary);
}

.share-sheet-empty-desc {
  font-size: 13px;
  max-width: 280px;
  line-height: 1.4;
}

.share-sheet-empty-btn {
  width: auto;
  padding: 0 18px;
  margin-top: 6px;
  text-decoration: none;
}

.share-sheet-note-wrap {
  padding: 10px 14px;
  border-top: 1px solid var(--border-color);
  flex-shrink: 0;
}

.share-sheet-note-input {
  width: 100%;
  min-height: 38px;
  padding: 8px 12px;
  border-radius: 10px;
  border: 1px solid var(--border-color);
  background: var(--input-bg);
  color: var(--text-primary);
  font: inherit;
  font-size: 14px;
  outline: none;
  box-sizing: border-box;
}

.share-sheet-thumb.is-story {
  width: 34px;
  height: 54px;
  border-radius: 8px;
}

.dm-msg-bubble.shared-post-bubble {
  padding: 0;
  overflow: hidden;
  width: min(252px, 68vw);
  max-width: 260px;
  border-radius: 22px;
}

.dm-msg-bubble.shared-post-bubble .dm-reply-quote {
  margin: 8px 10px 4px;
}

.dm-msg-bubble.shared-post-bubble .dm-msg-time {
  padding: 5px 10px 7px;
}

.dm-shared-post {
  display: flex;
  flex-direction: column;
  text-decoration: none;
  color: inherit;
  background: transparent;
}

.dm-shared-post-head {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 9px 11px;
}

.dm-shared-post-avatar {
  width: 24px;
  height: 24px;
  border-radius: 50%;
  overflow: hidden;
  background: rgba(255, 255, 255, 0.14);
  display: inline-flex;
  align-items: center;
  justify-content: center;
  font-size: 11px;
  font-weight: 700;
  flex-shrink: 0;
}

.dm-shared-post-avatar img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  display: block;
}

.dm-shared-post-author {
  display: inline-flex;
  align-items: center;
  gap: 3px;
  font-size: 13px;
  font-weight: 700;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  min-width: 0;
}

.dm-shared-post-media {
  width: 100%;
  aspect-ratio: 1 / 1;
  max-height: 420px;
  background: rgba(0, 0, 0, 0.2);
  overflow: hidden;
}

.dm-shared-post-media img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  display: block;
}

.dm-shared-post-caption {
  padding: 8px 11px 2px;
  font-size: 13px;
  line-height: 1.35;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
  word-break: break-word;
}

.dm-shared-post-note {
  padding: 6px 11px 2px;
  border-top: 1px solid rgba(128, 128, 128, 0.22);
  margin-top: 4px;
}

.dm-msg-bubble.shared-story-bubble {
  padding: 0;
  width: min(192px, 56vw);
  max-width: 204px;
  border-radius: 22px;
  overflow: hidden;
}

.dm-msg-bubble.shared-story-bubble .dm-reply-quote {
  margin: 8px 10px 6px;
}

.dm-msg-bubble.shared-story-bubble .dm-msg-time {
  padding: 5px 10px 7px;
}

.dm-shared-story {
  position: relative;
  display: block;
  width: 100%;
  aspect-ratio: 9 / 16;
  border: none;
  padding: 0;
  border-radius: 0;
  overflow: hidden;
  background: #161616;
  color: #FFFFFF;
  cursor: pointer;
  text-align: left;
  -webkit-tap-highlight-color: transparent;
}

.dm-shared-story::before,
.dm-shared-story::after {
  content: '';
  position: absolute;
  left: 0;
  right: 0;
  pointer-events: none;
  z-index: 2;
}

.dm-shared-story::before {
  top: 0;
  height: 30%;
  background: linear-gradient(to bottom, rgba(0, 0, 0, 0.56) 0%, rgba(0, 0, 0, 0) 100%);
}

.dm-shared-story::after {
  bottom: 0;
  height: 26%;
  background: linear-gradient(to top, rgba(0, 0, 0, 0.52) 0%, rgba(0, 0, 0, 0) 100%);
}

.dm-shared-story-img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  display: block;
}

.dm-shared-story-head {
  position: absolute;
  top: 9px;
  left: 9px;
  right: 9px;
  z-index: 3;
  display: flex;
  align-items: center;
  gap: 7px;
  min-width: 0;
}

.dm-shared-story-avatar {
  width: 24px;
  height: 24px;
  border-radius: 50%;
  overflow: hidden;
  border: 1.5px solid rgba(255, 255, 255, 0.85);
  background: rgba(255, 255, 255, 0.18);
  color: #FFFFFF;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  font-size: 11px;
  font-weight: 700;
  flex-shrink: 0;
}

.dm-shared-story-avatar img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  display: block;
}

.dm-shared-story-author {
  display: inline-flex;
  align-items: center;
  gap: 3px;
  font-size: 12.5px;
  font-weight: 700;
  color: #FFFFFF;
  text-shadow: 0 1px 4px rgba(0, 0, 0, 0.65);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
  min-width: 0;
}

.dm-shared-story-music {
  position: absolute;
  left: 9px;
  right: 9px;
  bottom: 9px;
  z-index: 3;
  display: inline-flex;
  align-items: center;
  gap: 5px;
  max-width: calc(100% - 18px);
  color: #FFFFFF;
  font-size: 11.5px;
  font-weight: 600;
  text-shadow: 0 1px 4px rgba(0, 0, 0, 0.7);
}

.dm-shared-story-music-icon {
  display: inline-flex;
  align-items: center;
  flex-shrink: 0;
}

.dm-shared-story-music-text {
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.dm-shared-story-note {
  padding: 7px 11px 2px;
}

.dm-shared-story.is-unavailable {
  aspect-ratio: auto;
  padding: 14px 14px;
  background: var(--bg-elevated);
  border: 1px solid var(--border-color);
  color: var(--text-secondary);
  cursor: default;
}

.dm-shared-story.is-unavailable::before,
.dm-shared-story.is-unavailable::after {
  display: none;
}

.dm-shared-story-unavail-title {
  font-size: 13px;
  font-weight: 600;
  color: var(--text-primary);
}

.dm-shared-story-unavail-sub {
  font-size: 12px;
  color: var(--text-secondary);
  margin-top: 2px;
}

.dm-msg-link {
  color: inherit;
  text-decoration: underline;
  text-underline-offset: 2px;
  word-break: break-all;
}

.dm-msg-row.theirs .dm-msg-link {
  color: #2196F3;
}

.dm-timecode-btn {
  display: inline;
  padding: 0 4px;
  margin: 0;
  border: none;
  border-radius: 4px;
  background: rgba(33, 150, 243, 0.16);
  color: #2196F3;
  font: inherit;
  font-weight: 600;
  cursor: pointer;
  text-decoration: underline;
  text-underline-offset: 2px;
  font-variant-numeric: tabular-nums;
}

.dm-msg-row.mine .dm-timecode-btn {
  background: rgba(255, 255, 255, 0.22);
  color: #FFFFFF;
}

.dm-link-preview {
  display: flex;
  align-items: stretch;
  gap: 8px;
  margin-top: 6px;
  padding: 6px 8px 6px 0;
  border-radius: 8px;
  background: rgba(0, 0, 0, 0.06);
  max-width: 100%;
  box-sizing: border-box;
  overflow: hidden;
}

.dm-msg-row.mine .dm-link-preview {
  background: rgba(0, 0, 0, 0.16);
}

.dm-lp-bar {
  width: 3px;
  border-radius: 3px;
  background: #2196F3;
  flex-shrink: 0;
}

.dm-msg-row.mine .dm-lp-bar {
  background: rgba(255, 255, 255, 0.85);
}

.dm-link-preview.is-youtube .dm-lp-bar {
  background: #FF0033;
}

.dm-msg-row.mine .dm-link-preview.is-youtube .dm-lp-bar {
  background: rgba(255, 255, 255, 0.9);
}

.dm-lp-body {
  flex: 1;
  min-width: 0;
  display: flex;
  flex-direction: column;
  gap: 2px;
}

.dm-lp-site {
  font-size: 11px;
  font-weight: 700;
  letter-spacing: 0.01em;
  color: #2196F3;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.dm-link-preview.is-youtube .dm-lp-site {
  color: #FF3355;
}

.dm-msg-row.mine .dm-lp-site {
  color: rgba(255, 255, 255, 0.92);
}

.dm-lp-title {
  font-size: 13px;
  font-weight: 700;
  line-height: 1.3;
  color: inherit;
  text-decoration: none;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
  word-break: break-word;
}

.dm-lp-desc {
  font-size: 12px;
  line-height: 1.35;
  opacity: 0.82;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
  word-break: break-word;
}

.dm-lp-media-wrap {
  margin-top: 6px;
  border-radius: 8px;
  overflow: hidden;
  background: #000000;
  position: relative;
  width: 100%;
  aspect-ratio: 16 / 9;
}

.dm-lp-video-trigger,
.dm-lp-img-link {
  display: block;
  width: 100%;
  height: 100%;
  padding: 0;
  border: none;
  background: #000000;
  cursor: pointer;
  position: relative;
}

.dm-lp-media-img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  display: block;
}

.dm-lp-play-btn {
  position: absolute;
  top: 50%;
  left: 50%;
  transform: translate(-50%, -50%);
  width: 48px;
  height: 48px;
  border-radius: 50%;
  background: rgba(0, 0, 0, 0.68);
  color: #FFFFFF;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  pointer-events: none;
}

.dm-lp-play-btn svg {
  margin-left: 3px;
}

.dm-video-backdrop {
  z-index: 23500;
  padding: 12px;
}

.dm-video-dialog {
  width: 100%;
  max-width: 760px;
  background: var(--bg-secondary);
  border: 1px solid var(--border-color);
  border-radius: 14px;
  overflow: hidden;
  display: flex;
  flex-direction: column;
}

.dm-video-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  padding: 10px 14px;
  border-bottom: 1px solid var(--border-color);
}

.dm-video-title-wrap {
  display: flex;
  align-items: center;
  gap: 8px;
  min-width: 0;
  flex: 1;
}

.dm-video-title {
  font-size: 14px;
  font-weight: 600;
  color: var(--text-primary);
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.dm-video-time-pill {
  flex-shrink: 0;
  padding: 2px 7px;
  border-radius: 999px;
  background: rgba(33, 150, 243, 0.16);
  color: #2196F3;
  font-size: 12px;
  font-weight: 700;
  font-variant-numeric: tabular-nums;
}

.dm-video-actions {
  display: flex;
  align-items: center;
  gap: 8px;
  flex-shrink: 0;
}

.dm-video-ext-btn {
  font-size: 12px;
  font-weight: 600;
  color: #2196F3;
  text-decoration: none;
  padding: 6px 10px;
  border-radius: 8px;
  background: var(--input-bg);
  white-space: nowrap;
}

.dm-video-close-btn {
  width: 36px;
  height: 36px;
  border: none;
  border-radius: 50%;
  background: transparent;
  color: var(--text-primary);
  display: inline-flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
}

.dm-video-frame-wrap {
  position: relative;
  width: 100%;
  aspect-ratio: 16 / 9;
  background: #000000;
}

.dm-video-iframe {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  border: 0;
  display: block;
}

@media (max-width: 480px) {
  .dm-video-ext-btn {
    display: none;
  }
}

.settings-privacy-note {
  padding: 0 16px 14px 64px;
  font-size: 12px;
  line-height: 1.45;
  color: var(--text-secondary);
}

.dm-e2ee-banner-actions {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  flex-wrap: wrap;
  flex-shrink: 0;
}

.dm-e2ee-banner-btn-sec {
  background: transparent;
  color: var(--text-primary);
  border: 1px solid var(--border-color);
}

.dm-e2ee-pill-btn {
  border: none;
  font-family: inherit;
  cursor: pointer;
  min-height: 32px;
  transition: opacity 0.15s ease;
}

.dm-e2ee-pill-btn.is-verified {
  color: #16a34a;
}

.dm-safety-body {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 12px;
  padding-top: 6px;
}

.dm-safety-desc {
  margin: 0;
  font-size: 13px;
  line-height: 1.45;
  color: var(--text-secondary);
  text-align: center;
}

.dm-safety-warn {
  width: 100%;
  box-sizing: border-box;
  padding: 10px 12px;
  border-radius: 10px;
  background: rgba(239, 68, 68, 0.1);
  color: var(--like-color);
  font-size: 13px;
  line-height: 1.4;
}

.dm-safety-qr-wrap {
  padding: 12px;
  border-radius: 14px;
  background: #ffffff;
  border: 1px solid var(--border-color);
  display: inline-flex;
  align-items: center;
  justify-content: center;
}

.dm-safety-qr-wrap svg {
  width: 184px;
  height: 184px;
  display: block;
}

.dm-safety-digits {
  width: 100%;
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 8px 6px;
  padding: 10px 12px;
  border-radius: 10px;
  background: var(--input-bg);
  font-family: ui-monospace, SFMono-Regular, Menlo, Consolas, monospace;
  font-size: 14px;
  font-weight: 600;
  color: var(--text-primary);
  text-align: center;
  letter-spacing: 0.04em;
  box-sizing: border-box;
}

.dm-safety-badge {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 5px 11px;
  border-radius: 999px;
  font-size: 12px;
  font-weight: 600;
  background: var(--input-bg);
  color: var(--text-secondary);
}

.dm-safety-badge.is-verified {
  background: rgba(22, 163, 74, 0.14);
  color: #16a34a;
}

.dm-safety-video {
  width: 100%;
  max-width: 260px;
  aspect-ratio: 1 / 1;
  border-radius: 12px;
  object-fit: cover;
  background: #000000;
}

.dm-safety-scan-status {
  font-size: 13px;
  text-align: center;
  min-height: 18px;
  color: var(--text-secondary);
}

.dm-safety-scan-status.is-ok {
  color: #16a34a;
  font-weight: 600;
}

.dm-safety-scan-status.is-err {
  color: var(--like-color);
  font-weight: 600;
}

.dm-safety-actions {
  display: flex;
  gap: 8px;
  width: 100%;
  margin-top: 4px;
}

.pg-devices-modal-body {
  display: flex;
  flex-direction: column;
  gap: 10px;
  overflow-y: auto;
  padding: 6px 0;
}

.pg-device-card {
  display: flex;
  flex-direction: column;
  gap: 6px;
  padding: 12px;
  border-radius: 12px;
  background: var(--input-bg);
  border: 1px solid var(--border-color);
}

.pg-device-top {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  flex-wrap: wrap;
}

.pg-device-name {
  font-size: 14px;
  font-weight: 600;
  color: var(--text-primary);
}

.pg-device-badges {
  display: flex;
  align-items: center;
  gap: 6px;
  flex-wrap: wrap;
}

.pg-device-badge {
  font-size: 11px;
  font-weight: 600;
  padding: 2px 8px;
  border-radius: 999px;
  background: var(--bg-elevated);
  color: var(--text-secondary);
  border: 1px solid var(--border-color);
}

.pg-device-badge.is-approved {
  color: #16a34a;
  border-color: rgba(22, 163, 74, 0.35);
}

.pg-device-badge.is-pending {
  color: #d97706;
  border-color: rgba(217, 119, 6, 0.35);
}

.pg-device-badge.is-current {
  color: var(--accent-color);
  border-color: rgba(0, 149, 246, 0.35);
}

.pg-device-code {
  font-family: ui-monospace, SFMono-Regular, Menlo, Consolas, monospace;
  font-size: 13px;
  color: var(--text-secondary);
}

.pg-device-note {
  font-size: 12px;
  color: var(--text-secondary);
}

.pg-device-actions {
  display: flex;
  gap: 8px;
  margin-top: 4px;
}

.app-device-approve-backdrop {
  z-index: 19500;
}

.app-device-approve-content {
  max-width: 420px;
  max-height: min(85dvh, 620px);
}

.app-device-approve-content .pg-device-actions button {
  flex: 1;
  min-height: 44px;
}

.app-device-approve-footer {
  margin-top: 6px;
}

.app-device-approve-footer button {
  width: 100%;
  min-height: 44px;
}

.pg-recover-wrap {
  margin-top: 10px;
  padding-top: 12px;
  border-top: 1px solid var(--border-color);
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.pg-recover-title {
  font-size: 15px;
  font-weight: 700;
  color: var(--text-primary);
}

.pg-recover-desc {
  margin: 0;
  font-size: 13px;
  color: var(--text-secondary);
}

.pg-recover-warn {
  padding: 10px 12px;
  border-radius: 10px;
  background: rgba(239, 68, 68, 0.1);
  color: var(--like-color);
  font-size: 12.5px;
  line-height: 1.45;
}

.pg-backup-modal-body {
  display: flex;
  flex-direction: column;
  gap: 12px;
  overflow-y: auto;
  padding: 6px 0 4px;
}

.pg-backup-note {
  font-size: 12.5px;
  line-height: 1.45;
  color: var(--text-secondary);
}

.pg-backup-card {
  display: flex;
  flex-direction: column;
  gap: 10px;
  padding: 12px;
  border-radius: 12px;
  background: var(--input-bg);
  border: 1px solid var(--border-color);
}

.pg-backup-card-title {
  font-size: 14px;
  font-weight: 600;
  color: var(--text-primary);
}

.pg-backup-toggle-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
}

.pg-backup-toggle-text {
  display: flex;
  flex-direction: column;
  gap: 3px;
  min-width: 0;
}

.pg-backup-stats {
  display: flex;
  flex-direction: column;
  gap: 4px;
  font-size: 13px;
  color: var(--text-secondary);
}

.pg-backup-stat-row {
  display: flex;
  justify-content: space-between;
  gap: 8px;
}

.pg-backup-stat-val {
  color: var(--text-primary);
  font-weight: 600;
}

.pg-backup-actions {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}

.pg-backup-actions .btn {
  flex: 1 1 140px;
  min-height: 44px;
}

.pg-backup-key-box {
  padding: 10px 12px;
  border-radius: 10px;
  background: var(--bg-elevated);
  border: 1px solid var(--border-color);
  font-family: ui-monospace, SFMono-Regular, Menlo, Consolas, monospace;
  font-size: 13px;
  font-weight: 600;
  line-height: 1.55;
  color: var(--text-primary);
  word-break: break-all;
  user-select: all;
}

.pg-backup-check-row {
  display: flex;
  align-items: flex-start;
  gap: 8px;
  font-size: 13px;
  line-height: 1.4;
  color: var(--text-primary);
  cursor: pointer;
}

.pg-backup-check-row input {
  margin-top: 2px;
  min-width: 18px;
  min-height: 18px;
}

.pg-transfer-panel {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 10px;
  padding-top: 8px;
  border-top: 1px solid var(--border-color);
}

.pg-transfer-code {
  font-family: ui-monospace, SFMono-Regular, Menlo, Consolas, monospace;
  font-size: 20px;
  font-weight: 700;
  letter-spacing: 0.14em;
  color: var(--text-primary);
}

.pg-transfer-list {
  width: 100%;
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.pg-backup-danger-row {
  display: flex;
  justify-content: flex-end;
  padding-top: 4px;
}

.publishpost-slide-counter {
  position: absolute;
  top: 12px;
  right: 12px;
  z-index: 25;
  padding: 6px 12px;
  border-radius: 999px;
  background: rgba(22, 22, 26, 0.42);
  backdrop-filter: blur(18px) saturate(1.4);
  -webkit-backdrop-filter: blur(18px) saturate(1.4);
  color: #FFFFFF;
  font-size: 12px;
  font-weight: 700;
  letter-spacing: 0.02em;
  pointer-events: none;
  user-select: none;
}

.publishpost-nav-btn {
  position: absolute;
  top: 50%;
  transform: translateY(-50%);
  z-index: 25;
  width: 40px;
  height: 40px;
  border-radius: 50%;
  border: none;
  background: rgba(22, 22, 26, 0.42);
  backdrop-filter: blur(18px) saturate(1.4);
  -webkit-backdrop-filter: blur(18px) saturate(1.4);
  color: #FFFFFF;
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  padding: 0;
  transition: opacity 0.2s ease;
  -webkit-tap-highlight-color: transparent;
}

.publishpost-nav-prev {
  left: 10px;
}

.publishpost-nav-next {
  right: 10px;
}

.publishpost-carousel-strip {
  display: flex;
  align-items: center;
  gap: 8px;
  width: 100%;
  overflow-x: auto;
  scrollbar-width: none;
  padding: 2px 2px;
  box-sizing: border-box;
}

.publishpost-carousel-strip::-webkit-scrollbar {
  display: none;
}

.publishpost-thumbs-row {
  display: flex;
  align-items: center;
  gap: 8px;
  flex-shrink: 0;
}

.publishpost-thumb-tile {
  position: relative;
  width: 60px;
  height: 60px;
  border-radius: 16px;
  border: 2px solid transparent;
  overflow: visible;
  flex-shrink: 0;
  box-sizing: border-box;
}

.publishpost-thumb-tile.active {
  border-color: var(--accent-color);
}

.publishpost-thumb-btn {
  width: 100%;
  height: 100%;
  padding: 0;
  border: none;
  border-radius: 13px;
  overflow: hidden;
  background: var(--input-bg);
  cursor: pointer;
  display: block;
}

.publishpost-thumb-btn img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  display: block;
  pointer-events: none;
}

.publishpost-thumb-remove {
  position: absolute;
  top: -6px;
  right: -6px;
  width: 22px;
  height: 22px;
  border-radius: 50%;
  border: 1.5px solid var(--bg-primary);
  background: rgba(18, 18, 18, 0.9);
  color: #FFFFFF;
  font-size: 14px;
  line-height: 1;
  font-weight: 700;
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  padding: 0;
  z-index: 4;
}

.publishpost-add-tile {
  width: 60px;
  height: 60px;
  border-radius: 16px;
  border: none;
  background: var(--input-bg);
  color: var(--text-primary);
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  flex-shrink: 0;
  padding: 0;
  transition: opacity 0.2s ease;
  -webkit-tap-highlight-color: transparent;
}

.pg-carousel-host {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
}

.pg-carousel-track {
  display: flex;
  width: 100%;
  height: 100%;
  overflow-x: auto;
  overflow-y: hidden;
  scroll-snap-type: x mandatory;
  -webkit-overflow-scrolling: touch;
  scrollbar-width: none;
  touch-action: pan-y;
  cursor: grab;
}

.pg-carousel-track.is-dragging {
  cursor: grabbing;
  scroll-snap-type: none;
}

.pg-carousel-track::-webkit-scrollbar {
  display: none;
}

.pg-carousel-slide {
  flex: 0 0 100%;
  width: 100%;
  height: 100%;
  scroll-snap-align: start;
  scroll-snap-stop: always;
  display: flex;
  align-items: center;
  justify-content: center;
  position: relative;
  overflow: hidden;
}

.pg-carousel-counter {
  position: absolute;
  top: 12px;
  right: 12px;
  z-index: 15;
  padding: 4px 10px;
  border-radius: 999px;
  background: rgba(18, 18, 18, 0.72);
  backdrop-filter: blur(8px);
  -webkit-backdrop-filter: blur(8px);
  color: #FFFFFF;
  font-size: 12px;
  font-weight: 700;
  line-height: 1.2;
  pointer-events: none;
  user-select: none;
}

.pics-carousel-counter {
  top: calc(64px + env(safe-area-inset-top, 0px));
  right: 16px;
  z-index: 26;
}

.pg-carousel-prev,
.pg-carousel-next {
  position: absolute;
  top: 50%;
  transform: translateY(-50%);
  z-index: 16;
  width: 34px;
  height: 34px;
  border-radius: 50%;
  border: none;
  background: rgba(18, 18, 18, 0.65);
  color: #FFFFFF;
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  padding: 0;
  transition: opacity 0.2s ease;
  -webkit-tap-highlight-color: transparent;
}

.pg-carousel-prev {
  left: 10px;
}

.pg-carousel-next {
  right: 10px;
}

.pg-carousel-dots {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 5px;
  padding: 10px 12px 2px;
  width: 100%;
  box-sizing: border-box;
}

.post-view-carousel-dots {
  padding: 8px 12px 0;
}

.pg-carousel-dot {
  width: 6px;
  height: 6px;
  border-radius: 999px;
  border: none;
  padding: 0;
  background: var(--text-secondary);
  opacity: 0.35;
  cursor: pointer;
  transition: opacity 0.25s ease, background-color 0.25s ease, width 0.4s cubic-bezier(0.3, 1.2, 0.5, 1);
}

.pg-carousel-dot.active {
  width: 16px;
  background: var(--accent-color);
  opacity: 1;
}

.pics-carousel-dots {
  position: absolute;
  left: 0;
  right: 0;
  bottom: calc(10px + env(safe-area-inset-bottom, 0px));
  z-index: 28;
  padding: 4px 16px;
  pointer-events: auto;
}

.pics-carousel-dots .pg-carousel-dot {
  background: rgba(255, 255, 255, 0.45);
  opacity: 1;
}

.pics-carousel-dots .pg-carousel-dot.active {
  background: #FFFFFF;
}

.grid-original-badge {
  position: absolute;
  top: 7px;
  right: 7px;
  z-index: 4;
  max-width: calc(100% - 14px);
  padding: 4px 7px;
  border-radius: 6px;
  background: rgba(0, 0, 0, 0.62);
  color: #FFFFFF;
  font-size: 10px;
  font-weight: 700;
  line-height: 1;
  letter-spacing: 0.5px;
  white-space: nowrap;
  overflow: hidden;
  pointer-events: none;
}

.is-original .grid-carousel-badge {
  right: auto;
  left: 7px;
}

.grid-carousel-badge {
  position: absolute;
  top: 7px;
  right: 7px;
  z-index: 4;
  color: #FFFFFF;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  filter: drop-shadow(0 1px 3px rgba(0, 0, 0, 0.7));
  pointer-events: none;
}

@media (max-width: 640px) {
  .publishpost-carousel-strip {
    padding: 2px;
  }
}

@media (hover: none) and (pointer: coarse) {
  .pg-carousel-prev,
  .pg-carousel-next {
    display: none !important;
  }
}

.avatar-crop-backdrop {
  z-index: 22600;
}

.avatar-crop-content {
  width: min(92vw, 400px);
  max-width: 400px;
  display: flex;
  flex-direction: column;
  gap: 14px;
}

.avatar-crop-viewport {
  width: 100%;
  aspect-ratio: 1 / 1;
  max-height: min(62dvh, 368px);
  margin: 0 auto;
}

.avatar-crop-circle-mask {
  position: absolute;
  inset: 0;
  border-radius: 50%;
  border: 1.5px solid rgba(255, 255, 255, 0.85);
  box-shadow: 0 0 0 9999px rgba(0, 0, 0, 0.56);
  pointer-events: none;
  z-index: 6;
}

.avatar-crop-controls {
  padding: 0 2px;
}

.avatar-crop-actions {
  display: flex;
  gap: 10px;
  width: 100%;
}

.avatar-crop-actions .btn {
  flex: 1;
  min-height: 44px;
}

.avatar-zoom-overlay {
  position: fixed;
  inset: 0;
  z-index: 23500;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 24px;
  background: rgba(0, 0, 0, 0.48);
  backdrop-filter: blur(18px);
  -webkit-backdrop-filter: blur(18px);
  opacity: 0;
  visibility: hidden;
  pointer-events: none;
  transition: opacity 0.2s ease, visibility 0.2s ease;
  touch-action: none;
  user-select: none;
  -webkit-user-select: none;
}

.avatar-zoom-overlay.visible {
  opacity: 1;
  visibility: visible;
  pointer-events: auto;
}

.avatar-zoom-circle {
  position: relative;
  width: min(78vw, 56dvh, 320px);
  height: min(78vw, 56dvh, 320px);
  border-radius: 50%;
  overflow: hidden;
  background: var(--bg-secondary);
  border: 2px solid rgba(255, 255, 255, 0.24);
  box-shadow: 0 18px 50px rgba(0, 0, 0, 0.5);
  transform-origin: center center;
  will-change: transform;
  touch-action: none;
  cursor: grab;
}

.avatar-zoom-circle.is-grabbing {
  cursor: grabbing;
}

#avatarZoomPreviewImg {
  width: 100%;
  height: 100%;
  object-fit: cover;
  display: block;
  pointer-events: none !important;
  -webkit-user-select: none !important;
  user-select: none !important;
}

@media (max-width: 640px), (hover: none) and (pointer: coarse) {
  .avatar-crop-controls {
    display: none;
  }
}

.publishmenu-screen {
  position: fixed;
  inset: 0;
  background: #000000;
  color: #FFFFFF;
  overflow: hidden;
  z-index: 1200;
  display: flex;
  flex-direction: column;
  animation: pageFadeIn 0.2s ease forwards;
}

.publishmenu-viewfinder {
  position: relative;
  width: 100%;
  height: 100%;
  background: #000000;
  overflow: hidden;
  touch-action: none;
  user-select: none;
  -webkit-user-select: none;
}

.publishmenu-frame {
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  overflow: hidden;
  background: #000000;
  box-sizing: border-box;
}

.publishmenu-frame.is-cropped {
  border-radius: 24px;
  border: 1px solid rgba(255, 255, 255, 0.16);
}

.publishmenu-frame.is-full {
  border-radius: 0;
  border: none;
}

.publishmenu-video {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  object-fit: cover;
  display: block;
  background: #000000;
}

.publishmenu-video.is-mirrored {
  transform: scaleX(-1);
}

.publishmenu-flash-fx {
  position: absolute;
  inset: 0;
  background: #FFFFFF;
  opacity: 0;
  pointer-events: none;
  z-index: 15;
  transition: opacity 0.16s ease;
}

.publishmenu-flash-fx.active {
  opacity: 0.72;
}

.publishmenu-flash-fx.active.screen-fill {
  opacity: 0.96;
}

.publishmenu-zoom-badge {
  position: absolute;
  top: calc(70px + env(safe-area-inset-top, 0px));
  left: 50%;
  transform: translateX(-50%);
  padding: 4px 12px;
  border-radius: 999px;
  background: rgba(18, 18, 18, 0.72);
  color: #FFFFFF;
  font-size: 13px;
  font-weight: 700;
  opacity: 0;
  visibility: hidden;
  pointer-events: none;
  z-index: 18;
  transition: opacity 0.2s ease, visibility 0.2s ease;
}

.publishmenu-zoom-badge.visible {
  opacity: 1;
  visibility: visible;
}

.publishmenu-top-bar {
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  z-index: 22;
  display: grid;
  grid-template-columns: 44px 1fr 44px;
  align-items: center;
  gap: 8px;
  padding: calc(12px + env(safe-area-inset-top, 0px)) 16px 12px;
  background: linear-gradient(to bottom, rgba(0, 0, 0, 0.65) 0%, rgba(0, 0, 0, 0) 100%);
}

.publishmenu-top-slot {
  width: 44px;
  height: 44px;
  display: flex;
  align-items: center;
  justify-content: flex-start;
}

.publishmenu-top-slot-right {
  grid-column: 3;
  justify-content: flex-end;
}

.publishmenu-aspect-wrap {
  position: relative;
  display: flex;
  justify-content: center;
  align-items: center;
}

.publishmenu-aspect-btn {
  min-height: 44px;
  padding: 0 14px;
  border-radius: 999px;
  border: none;
  background: rgba(22, 22, 26, 0.42);
  backdrop-filter: blur(18px) saturate(1.4);
  -webkit-backdrop-filter: blur(18px) saturate(1.4);
  color: #FFFFFF;
  font-size: 13px;
  font-weight: 600;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 6px;
  cursor: pointer;
  white-space: nowrap;
  transition: opacity 0.2s ease;
  -webkit-tap-highlight-color: transparent;
}

.publishmenu-aspect-btn-icon,
.publishmenu-aspect-btn-chevron {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}

.publishmenu-aspect-menu {
  position: absolute;
  top: calc(100% + 8px);
  left: 50%;
  transform: translateX(-50%);
  min-width: 152px;
  background: rgba(22, 22, 26, 0.72);
  backdrop-filter: blur(18px) saturate(1.4);
  -webkit-backdrop-filter: blur(18px) saturate(1.4);
  border: 1px solid rgba(255, 255, 255, 0.08);
  border-radius: 18px;
  padding: 6px;
  display: flex;
  flex-direction: column;
  gap: 2px;
  z-index: 28;
  opacity: 0;
  visibility: hidden;
  pointer-events: none;
  transition: opacity 0.18s ease, visibility 0.18s ease;
}

.publishmenu-aspect-menu.visible {
  opacity: 1;
  visibility: visible;
  pointer-events: auto;
}

.publishmenu-aspect-menu .crop-aspect-option {
  min-height: 40px;
}

.publishmenu-icon-btn {
  width: 44px;
  height: 44px;
  border-radius: 50%;
  border: none;
  background: rgba(22, 22, 26, 0.42);
  backdrop-filter: blur(18px) saturate(1.4);
  -webkit-backdrop-filter: blur(18px) saturate(1.4);
  color: #FFFFFF;
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  text-decoration: none;
  padding: 0;
  transition: opacity 0.2s ease;
  -webkit-tap-highlight-color: transparent;
}

.publishmenu-icon-btn.is-active {
  background: #FFFFFF;
  color: #111111;
}

.publishmenu-icon-btn:disabled {
  opacity: 0.45;
  cursor: default;
}

.publishmenu-controls-overlay {
  position: absolute;
  left: 0;
  right: 0;
  bottom: 0;
  z-index: 22;
  display: flex;
  flex-direction: column;
  gap: 18px;
  padding: 24px 16px calc(18px + env(safe-area-inset-bottom, 0px));
  background: linear-gradient(to top, rgba(0, 0, 0, 0.85) 0%, rgba(0, 0, 0, 0.35) 65%, rgba(0, 0, 0, 0) 100%);
}

.publishmenu-shutter-row {
  display: grid;
  grid-template-columns: 1fr auto 1fr;
  align-items: center;
  width: 100%;
}

.publishmenu-side-slot {
  display: flex;
  align-items: center;
  justify-content: center;
}

.publishmenu-shutter-btn {
  width: 76px;
  height: 76px;
  border-radius: 50%;
  border: 4px solid #FFFFFF;
  background: transparent;
  padding: 4px;
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  transition: opacity 0.2s ease;
  -webkit-tap-highlight-color: transparent;
}

.publishmenu-shutter-btn:disabled {
  opacity: 0.45;
  cursor: default;
}

.publishmenu-shutter-inner {
  width: 100%;
  height: 100%;
  border-radius: 50%;
  background: #FFFFFF;
  display: block;
}

.publishmenu-mode-bar {
  display: flex;
  align-items: center;
  justify-content: safe center;
  gap: clamp(6px, 3vw, 18px);
  width: 100%;
  min-height: 44px;
  overflow-x: auto;
  scrollbar-width: none;
  padding: 0 4px;
  box-sizing: border-box;
}

.publishmenu-mode-bar::-webkit-scrollbar {
  display: none;
}

.publishmenu-mode-spacer {
  display: none;
}

.publishmenu-mode-item {
  flex-shrink: 0;
  font-size: clamp(11px, 3.4vw, 13px);
  font-weight: 700;
  letter-spacing: 0.06em;
  text-transform: uppercase;
  white-space: nowrap;
  color: rgba(255, 255, 255, 0.58);
  text-decoration: none;
  min-height: 36px;
  display: inline-flex;
  align-items: center;
  padding: 0 clamp(8px, 3vw, 14px);
  transition: opacity 0.2s ease;
  -webkit-tap-highlight-color: transparent;
  border-radius: 999px;
}

.publishmenu-mode-item.active {
  color: #FFFFFF;
  background: rgba(255, 255, 255, 0.16);
}

.publishmenu-fallback {
  position: absolute;
  inset: 0;
  z-index: 16;
  background: #000000;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 16px;
  padding: 24px 24px 160px;
  text-align: center;
  box-sizing: border-box;
}

.publishmenu-fallback-icon {
  color: #FFFFFF;
  width: 76px;
  height: 76px;
  border-radius: 50%;
  background: rgba(255, 255, 255, 0.1);
  display: flex;
  align-items: center;
  justify-content: center;
}

.publishmenu-fallback-text {
  margin: 0;
  max-width: 280px;
  font-size: 14px;
  line-height: 1.45;
  color: rgba(255, 255, 255, 0.8);
}

.publishmenu-fallback-actions {
  display: flex;
  flex-wrap: wrap;
  justify-content: center;
  gap: 10px;
  margin-top: 4px;
}

.publishmenu-fallback-actions .btn {
  min-height: 44px;
  border-radius: 999px;
}

.add-source-modal {
  position: fixed;
  inset: 0;
  z-index: 1200;
  background: rgba(0, 0, 0, 0.72);
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 20px;
  padding-bottom: calc(20px + env(safe-area-inset-bottom, 0px));
  box-sizing: border-box;
  opacity: 0;
  pointer-events: none;
  transition: opacity 0.24s cubic-bezier(0.4, 0, 0.3, 1);
}

.add-source-modal.visible {
  opacity: 1;
  pointer-events: auto;
  transition: opacity 0.28s cubic-bezier(0.4, 0, 0.3, 1);
}

.add-source-card {
  width: 100%;
  max-width: 320px;
  background: var(--bg-elevated, #1c1c1e);
  border: none;
  border-radius: 26px;
  overflow: hidden;
  display: flex;
  flex-direction: column;
  padding: 6px;
}

.add-source-header {
  padding: 16px 18px 14px;
  text-align: center;
  border-bottom: none;
}

.add-source-title {
  margin: 0;
  font-size: 16px;
  font-weight: 600;
  color: var(--text-primary, #ffffff);
}

.add-source-actions {
  display: flex;
  flex-direction: column;
}

.add-source-option {
  width: 100%;
  min-height: 52px;
  padding: 12px 18px;
  border: none;
  border-bottom: none;
  background: transparent;
  color: var(--text-primary, #ffffff);
  font-size: 15px;
  font-weight: 500;
  display: flex;
  align-items: center;
  gap: 12px;
  cursor: pointer;
  text-align: left;
  -webkit-tap-highlight-color: transparent;
  border-radius: 18px;
}

.add-source-option:active {
  background: var(--bg-hover, rgba(255, 255, 255, 0.08));
}

.add-source-option:disabled {
  opacity: 0.5;
  cursor: default;
}

.add-source-option-icon {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  color: var(--accent, #0095f6);
  flex-shrink: 0;
}

.add-source-cancel {
  width: 100%;
  min-height: 48px;
  padding: 12px 18px;
  border: none;
  background: transparent;
  color: var(--text-secondary, #a8a8a8);
  font-size: 15px;
  font-weight: 500;
  cursor: pointer;
  text-align: center;
  -webkit-tap-highlight-color: transparent;
  border-radius: 18px;
}

.add-source-cancel:active {
  background: var(--bg-hover, rgba(255, 255, 255, 0.08));
}

.settings-perm-row {
  min-height: 54px;
}

.settings-perm-row:disabled {
  opacity: 0.6;
  cursor: default;
}

.settings-perm-badge {
  flex-shrink: 0;
  font-size: 12px;
  font-weight: 600;
  padding: 5px 10px;
  border-radius: 999px;
  white-space: nowrap;
  line-height: 1.2;
}

.settings-perm-badge.is-granted {
  background: rgba(34, 197, 94, 0.16);
  color: #22c55e;
}

.settings-perm-badge.is-denied {
  background: rgba(239, 68, 68, 0.16);
  color: var(--like-color, #ef4444);
}

.settings-perm-badge.is-prompt {
  background: rgba(0, 149, 246, 0.16);
  color: var(--accent, #0095f6);
}

.settings-perm-badge.is-unsupported {
  background: var(--bg-hover, rgba(128, 128, 128, 0.14));
  color: var(--text-secondary);
}

.pg-mention-popup {
  position: fixed;
  z-index: 24500;
  background: var(--bg-elevated, var(--bg-primary));
  border: 1px solid var(--border-color);
  border-radius: 14px;
  box-shadow: 0 12px 32px rgba(0, 0, 0, 0.28);
  padding: 6px;
  overflow-y: auto;
  overscroll-behavior: contain;
  -webkit-overflow-scrolling: touch;
  opacity: 0;
  visibility: hidden;
  pointer-events: none;
  transition: opacity 0.18s ease, visibility 0.18s ease;
  box-sizing: border-box;
}

.pg-mention-popup.visible {
  opacity: 1;
  visibility: visible;
  pointer-events: auto;
}

.pg-mention-item {
  width: 100%;
  min-height: 46px;
  padding: 6px 10px;
  border: none;
  border-radius: 10px;
  background: transparent;
  color: var(--text-primary);
  display: flex;
  align-items: center;
  gap: 10px;
  text-align: left;
  cursor: pointer;
  font: inherit;
  -webkit-tap-highlight-color: transparent;
}

.pg-mention-item.active,
.pg-mention-item:active {
  background: var(--bg-hover, rgba(128, 128, 128, 0.14));
}

.pg-mention-avatar {
  width: 34px;
  height: 34px;
  border-radius: 50%;
  overflow: hidden;
  background: var(--bg-secondary);
  color: #2196F3;
  font-size: 14px;
  font-weight: 700;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}

.pg-mention-avatar img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  display: block;
}

.pg-mention-meta {
  display: flex;
  flex-direction: column;
  min-width: 0;
  flex: 1;
  gap: 1px;
}

.pg-mention-username {
  font-size: 13.5px;
  font-weight: 600;
  color: var(--text-primary);
  display: inline-flex;
  align-items: center;
  gap: 3px;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.pg-mention-verified {
  display: inline-flex;
  align-items: center;
  flex-shrink: 0;
}

.pg-mention-name {
  font-size: 12px;
  color: var(--text-secondary);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.publishpost-top-actions {
  display: flex;
  align-items: center;
  gap: 6px;
  justify-content: flex-end;
}

.publishpost-music-btn {
  width: 100%;
  height: 54px;
  min-width: 0;
  min-height: 54px;
  border-radius: 18px;
  border: none;
  background: var(--card-bg);
  color: var(--text-primary);
  display: inline-flex;
  align-items: center;
  justify-content: flex-start;
  cursor: pointer;
  padding: 0 16px;
  transition: opacity 0.2s ease, background 0.2s ease, color 0.2s ease;
  gap: 12px;
  font: inherit;
  font-size: 15px;
  font-weight: 600;
}

.publishpost-music-btn.is-active {
  display: none;
}

.publishpost-music-chip {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  padding: 8px 8px 8px 10px;
  margin-bottom: 0;
  border-radius: 18px;
  background: var(--card-bg);
  border: none;
}

.publishpost-music-chip-main {
  flex: 1;
  min-width: 0;
  display: flex;
  align-items: center;
  gap: 10px;
  border: none;
  background: transparent;
  padding: 0;
  text-align: left;
  cursor: pointer;
  color: var(--text-primary);
}

.publishpost-music-chip-cover {
  width: 38px;
  height: 38px;
  border-radius: 10px;
  overflow: hidden;
  flex-shrink: 0;
  background: rgba(128, 128, 128, 0.18);
  display: flex;
  align-items: center;
  justify-content: center;
  color: var(--text-secondary);
}

.publishpost-music-chip-cover img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  display: block;
}

.publishpost-music-chip-meta {
  min-width: 0;
  display: flex;
  flex-direction: column;
  gap: 2px;
}

.publishpost-music-chip-title {
  font-size: 13.5px;
  font-weight: 600;
  color: var(--text-primary);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.publishpost-music-chip-artist {
  font-size: 12px;
  color: var(--text-secondary);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.publishpost-music-chip-remove {
  width: 36px;
  height: 36px;
  min-width: 36px;
  border-radius: 50%;
  border: none;
  background: transparent;
  color: var(--text-secondary);
  font-size: 20px;
  line-height: 1;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  flex-shrink: 0;
}

.choosemusic-backdrop {
  position: fixed;
  inset: 0;
  z-index: 25000;
  background: rgba(0, 0, 0, 0.62);
  display: flex;
  align-items: flex-end;
  justify-content: center;
  opacity: 0;
  visibility: hidden;
  pointer-events: none;
  transition: opacity 0.24s cubic-bezier(0.4, 0, 0.3, 1), visibility 0.24s ease;
}

.choosemusic-backdrop.visible {
  opacity: 1;
  visibility: visible;
  pointer-events: auto;
}

.choosemusic-sheet {
  width: 100%;
  max-width: 520px;
  height: min(82dvh, 660px);
  background: var(--bg-surface, var(--bg-primary));
  color: var(--text-primary);
  border-radius: 26px 26px 0 0;
  border: 1px solid var(--border-color, rgba(128, 128, 128, 0.2));
  border-bottom: none;
  display: flex;
  flex-direction: column;
  overflow: hidden;
  padding-bottom: env(safe-area-inset-bottom, 0px);
}

@media (min-width: 640px) {
  .choosemusic-backdrop {
    align-items: center;
    padding: 16px;
  }
  .choosemusic-sheet {
    border-radius: 24px;
    border-bottom: 1px solid var(--border-color, rgba(128, 128, 128, 0.2));
    height: min(76dvh, 620px);
  }
}

.choosemusic-header {
  position: relative;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 16px 48px 10px;
  border-bottom: none;
  flex-shrink: 0;
  touch-action: none;
  cursor: grab;
  user-select: none;
  -webkit-user-select: none;
}

.choosemusic-header.is-dragging {
  cursor: grabbing;
}

.choosemusic-grabber {
  position: absolute;
  top: 7px;
  left: 50%;
  transform: translateX(-50%);
  width: 40px;
  height: 4px;
  border-radius: 999px;
  background: rgba(128, 128, 128, 0.45);
}

.choosemusic-title {
  margin: 0;
  font-size: 16px;
  font-weight: 700;
  color: var(--text-primary);
}

.choosemusic-close-btn {
  position: absolute;
  right: 8px;
  top: 50%;
  transform: translateY(-50%);
  width: 40px;
  height: 40px;
  border: none;
  background: transparent;
  color: var(--text-primary);
  display: inline-flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  border-radius: 50%;
}

.choosemusic-search-wrap {
  padding: 10px 14px 8px;
  flex-shrink: 0;
}

.choosemusic-search-box {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 0 12px;
  height: 42px;
  border-radius: 16px;
  background: var(--input-bg);
  border: none;
}

.choosemusic-search-icon {
  display: inline-flex;
  color: var(--text-secondary);
  flex-shrink: 0;
}

.choosemusic-search-input {
  flex: 1;
  min-width: 0;
  border: none;
  outline: none;
  background: transparent;
  color: var(--text-primary);
  font-size: 14.5px;
  font-family: inherit;
}

.choosemusic-clear-btn {
  width: 32px;
  height: 32px;
  border: none;
  background: transparent;
  color: var(--text-secondary);
  display: inline-flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  flex-shrink: 0;
  padding: 0;
}

.choosemusic-section-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  padding: 4px 16px 8px;
  flex-shrink: 0;
}

.choosemusic-section-label {
  font-size: 13px;
  font-weight: 600;
  text-transform: none;
  letter-spacing: 0;
  color: var(--text-secondary);
}

.choosemusic-source-badge {
  display: inline-flex;
  align-items: center;
  padding: 2px 7px;
  border-radius: 999px;
  font-size: 11px;
  font-weight: 600;
  color: var(--text-secondary);
  background: var(--bg-secondary, rgba(128, 128, 128, 0.14));
  border: 1px solid var(--border-color, rgba(128, 128, 128, 0.2));
  flex-shrink: 0;
}

.choosemusic-list {
  flex: 1;
  overflow-y: auto;
  overscroll-behavior: contain;
  padding: 0 8px 12px;
}

.choosemusic-empty {
  padding: 32px 16px;
  text-align: center;
  font-size: 14px;
  color: var(--text-secondary);
}

.choosemusic-row {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 6px 8px;
  border-radius: 16px;
}

.choosemusic-row.is-selected {
  background: rgba(0, 149, 246, 0.12);
}

.choosemusic-row-main {
  flex: 1;
  min-width: 0;
  min-height: 48px;
  display: flex;
  align-items: center;
  gap: 12px;
  border: none;
  background: transparent;
  padding: 0;
  text-align: left;
  cursor: pointer;
  color: var(--text-primary);
}

.choosemusic-cover {
  width: 46px;
  height: 46px;
  border-radius: 12px;
  overflow: hidden;
  flex-shrink: 0;
  background: rgba(128, 128, 128, 0.18);
  display: flex;
  align-items: center;
  justify-content: center;
  color: var(--text-secondary);
}

.choosemusic-cover img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  display: block;
}

.choosemusic-meta {
  flex: 1;
  min-width: 0;
  display: flex;
  flex-direction: column;
  gap: 2px;
}

.choosemusic-track-title {
  font-size: 14px;
  font-weight: 600;
  color: var(--text-primary);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.choosemusic-track-artist {
  font-size: 12.5px;
  color: var(--text-secondary);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.choosemusic-selected-check {
  color: var(--accent, #0095F6);
  display: inline-flex;
  align-items: center;
  flex-shrink: 0;
}

.choosemusic-preview-btn {
  width: 44px;
  height: 44px;
  min-width: 44px;
  min-height: 44px;
  border-radius: 50%;
  border: none;
  background: var(--input-bg);
  color: var(--text-primary);
  display: inline-flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  flex-shrink: 0;
  padding: 0;
}

.choosemusic-preview-btn.is-playing {
  background: var(--accent, #0095F6);
  border-color: var(--accent, #0095F6);
  color: #FFFFFF;
}

.post-view-author-col,
.feed-card-author-col {
  flex: 1;
  min-width: 0;
  display: flex;
  flex-direction: column;
  justify-content: center;
  gap: 2px;
  line-height: 1.2;
  overflow: hidden;
}

.post-header-music {
  display: flex;
  align-items: center;
  gap: 5px;
  width: 100%;
  min-width: 0;
  max-width: 100%;
  font-size: 12px;
  font-weight: 500;
  color: var(--text-secondary);
  line-height: 1.2;
}

.post-header-music-cover {
  width: 16px;
  height: 16px;
  border-radius: 4px;
  object-fit: cover;
  flex-shrink: 0;
  background: var(--bg-secondary, rgba(128, 128, 128, 0.18));
}

.post-header-music-icon {
  display: inline-flex;
  align-items: center;
  flex-shrink: 0;
  color: var(--text-secondary);
}

.post-header-music-marquee {
  flex: 1;
  min-width: 0;
  overflow: hidden;
  display: block;
  position: relative;
}

.post-header-music-marquee.is-marquee {
  mask-image: linear-gradient(90deg, #000 0%, #000 90%, transparent 100%);
  -webkit-mask-image: linear-gradient(90deg, #000 0%, #000 90%, transparent 100%);
}

.post-header-music-track {
  display: inline-block;
  white-space: nowrap;
  will-change: transform, opacity;
}

.post-header-music-marquee.is-marquee .post-header-music-track {
  animation: pgMusicMarquee var(--pg-marquee-dur, 10s) linear infinite;
}

@keyframes pgMusicMarquee {
  0%, 24% {
    transform: translateX(0);
    opacity: 1;
  }
  72% {
    transform: translateX(var(--pg-marquee-dist, 0px));
    opacity: 1;
  }
  80% {
    transform: translateX(var(--pg-marquee-dist, 0px));
    opacity: 1;
  }
  88% {
    transform: translateX(var(--pg-marquee-dist, 0px));
    opacity: 0;
  }
  89% {
    transform: translateX(0);
    opacity: 0;
  }
  97%, 100% {
    transform: translateX(0);
    opacity: 1;
  }
}

.post-header-music-text {
  min-width: 0;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.post-music-source {
  font-size: 10px;
  font-weight: 600;
  color: var(--text-secondary);
  opacity: 0.85;
  padding: 1px 5px;
  border-radius: 4px;
  border: 1px solid var(--border-color, rgba(128, 128, 128, 0.28));
  flex-shrink: 0;
  line-height: 1.2;
}

.post-music-sound-btn.post-music-sound-corner {
  position: absolute;
  right: 12px;
  bottom: 12px;
  z-index: 6;
  width: 32px;
  height: 32px;
  min-width: 32px;
  min-height: 32px;
  background: rgba(18, 18, 18, 0.82);
  backdrop-filter: blur(8px);
  -webkit-backdrop-filter: blur(8px);
  border: 1px solid rgba(255, 255, 255, 0.08);
}

.post-music-bar {
  position: absolute;
  left: 10px;
  right: 10px;
  bottom: 10px;
  z-index: 6;
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 5px 6px 5px 10px;
  border-radius: 999px;
  background: rgba(15, 15, 15, 0.68);
  backdrop-filter: blur(10px);
  -webkit-backdrop-filter: blur(10px);
  color: #FFFFFF;
  max-width: calc(100% - 20px);
}

.post-music-bar-icon {
  display: inline-flex;
  align-items: center;
  flex-shrink: 0;
  color: #FFFFFF;
}

.post-music-bar-text {
  flex: 1;
  min-width: 0;
  font-size: 12.5px;
  font-weight: 600;
  color: #FFFFFF;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.post-music-sound-btn {
  width: 34px;
  height: 34px;
  min-width: 34px;
  min-height: 34px;
  border-radius: 50%;
  border: none;
  background: rgba(255, 255, 255, 0.16);
  color: #FFFFFF;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  flex-shrink: 0;
  padding: 0;
}

.pics-music-pill {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  margin-top: 4px;
  padding: 4px 5px 4px 6px;
  border-radius: 999px;
  background: rgba(22, 22, 26, 0.42);
  border: 1px solid rgba(255, 255, 255, 0.1);
  backdrop-filter: blur(18px) saturate(1.4);
  -webkit-backdrop-filter: blur(18px) saturate(1.4);
  max-width: min(268px, calc(100vw - 96px));
  color: rgba(255, 255, 255, 0.92);
  pointer-events: auto;
}

.pics-music-pill .post-header-music-marquee {
  font-size: 12px;
  font-weight: 500;
  color: rgba(255, 255, 255, 0.92);
  line-height: 1.25;
}

.pics-music-pill .post-music-sound-btn {
  width: 26px;
  height: 26px;
  min-width: 26px;
  min-height: 26px;
  background: rgba(0, 0, 0, 0.34);
  color: rgba(255, 255, 255, 0.9);
}

.pics-music-pill .post-music-sound-btn svg {
  width: 14px;
  height: 14px;
}

.pics-music-cover {
  width: 22px;
  height: 22px;
  border-radius: 6px;
  object-fit: cover;
  flex-shrink: 0;
  background: rgba(255, 255, 255, 0.14);
}

.pics-music-source {
  font-size: 9.5px;
  font-weight: 600;
  color: rgba(255, 255, 255, 0.65);
  padding: 1px 4px;
  border-radius: 4px;
  border: 1px solid rgba(255, 255, 255, 0.16);
  background: transparent;
  flex-shrink: 0;
  line-height: 1.2;
}

.pics-sound-center-indicator {
  position: fixed;
  left: 50%;
  top: 50%;
  transform: translate(-50%, -50%) scale(0.76);
  width: 68px;
  height: 68px;
  border-radius: 50%;
  background: rgba(18, 18, 18, 0.78);
  backdrop-filter: blur(10px);
  -webkit-backdrop-filter: blur(10px);
  border: 1px solid rgba(255, 255, 255, 0.12);
  color: #FFFFFF;
  display: flex;
  align-items: center;
  justify-content: center;
  opacity: 0;
  pointer-events: none;
  z-index: 45;
  will-change: transform, opacity;
}

.pics-sound-center-indicator svg {
  width: 28px;
  height: 28px;
}

.pics-sound-center-indicator.is-pop {
  animation: pgPicsSoundPop 0.78s cubic-bezier(0.22, 1, 0.36, 1) forwards;
}

@keyframes pgPicsSoundPop {
  0% {
    opacity: 0;
    transform: translate(-50%, -50%) scale(0.72);
  }
  18% {
    opacity: 1;
    transform: translate(-50%, -50%) scale(1.05);
  }
  30%, 68% {
    opacity: 1;
    transform: translate(-50%, -50%) scale(1);
  }
  100% {
    opacity: 0;
    transform: translate(-50%, -50%) scale(0.92);
  }
}

.choosemusic-back-btn {
  position: absolute;
  left: 8px;
  top: 50%;
  transform: translateY(-50%);
  width: 40px;
  height: 40px;
  border: none;
  background: transparent;
  color: var(--text-primary);
  display: inline-flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  border-radius: 50%;
}

.choosemusic-list-view {
  flex: 1;
  min-height: 0;
  display: flex;
  flex-direction: column;
}

.choosemusic-trim-view {
  flex: 1;
  min-height: 0;
  display: flex;
  flex-direction: column;
  padding: 16px;
  gap: 18px;
  overflow-y: auto;
}

.choosemusic-trim-track {
  display: flex;
  align-items: center;
  gap: 12px;
}

.choosemusic-trim-cover {
  width: 52px;
  height: 52px;
  border-radius: 10px;
}

.choosemusic-trim-times {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
}

.choosemusic-trim-time {
  font-size: 13px;
  font-weight: 600;
  font-variant-numeric: tabular-nums;
  color: var(--text-secondary);
}

.choosemusic-trim-dur-pill {
  padding: 4px 12px;
  border-radius: 999px;
  font-size: 12.5px;
  font-weight: 700;
  background: rgba(0, 149, 246, 0.15);
  color: var(--accent, #0095F6);
}

.choosemusic-timeline {
  position: relative;
  height: 76px;
  border-radius: 18px;
  background: var(--bg-secondary, rgba(128, 128, 128, 0.12));
  border: none;
  overflow: hidden;
  touch-action: none;
  user-select: none;
  -webkit-user-select: none;
}

.choosemusic-waveform {
  position: absolute;
  inset: 10px 6px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 2px;
  pointer-events: none;
}

.choosemusic-wave-bar {
  flex: 1;
  min-width: 2px;
  border-radius: 999px;
  background: rgba(128, 128, 128, 0.36);
}

.choosemusic-wave-bar.in-range {
  background: var(--accent, #0095F6);
}

.choosemusic-trim-mask {
  position: absolute;
  top: 0;
  bottom: 0;
  background: rgba(0, 0, 0, 0.34);
  pointer-events: none;
}

.choosemusic-trim-mask-left {
  left: 0;
}

.choosemusic-trim-mask-right {
  right: 0;
}

.choosemusic-trim-box {
  position: absolute;
  top: 0;
  bottom: 0;
  border-top: 3px solid var(--accent, #0095F6);
  border-bottom: 3px solid var(--accent, #0095F6);
  box-sizing: border-box;
  cursor: grab;
  touch-action: none;
}

.choosemusic-trim-box.is-dragging {
  cursor: grabbing;
}

.choosemusic-trim-handle {
  position: absolute;
  top: -3px;
  bottom: -3px;
  width: 16px;
  padding: 0;
  border: none;
  background: var(--accent, #0095F6);
  cursor: ew-resize;
  touch-action: none;
  display: flex;
  align-items: center;
  justify-content: center;
}

.choosemusic-trim-handle::after {
  content: '';
  width: 3px;
  height: 22px;
  border-radius: 999px;
  background: #FFFFFF;
}

.choosemusic-trim-handle-left {
  left: 0;
  border-radius: 10px 0 0 10px;
}

.choosemusic-trim-handle-right {
  right: 0;
  border-radius: 0 10px 10px 0;
}

.choosemusic-playhead {
  position: absolute;
  top: 4px;
  bottom: 4px;
  left: 0;
  width: 2px;
  background: #FFFFFF;
  border-radius: 999px;
  pointer-events: none;
  box-shadow: 0 0 6px rgba(0, 0, 0, 0.55);
}

.choosemusic-presets {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  flex-wrap: wrap;
}

.choosemusic-preset-btn {
  min-height: 36px;
  padding: 6px 14px;
  border-radius: 999px;
  border: 1px solid var(--border-color, rgba(128, 128, 128, 0.24));
  background: transparent;
  color: var(--text-primary);
  font-size: 13px;
  font-weight: 600;
  cursor: pointer;
}

.choosemusic-preset-btn.active {
  background: var(--accent, #0095F6);
  border-color: var(--accent, #0095F6);
  color: #FFFFFF;
}

.choosemusic-trim-actions {
  margin-top: auto;
  display: flex;
  align-items: center;
  gap: 10px;
  padding-top: 8px;
}

.choosemusic-trim-change-btn,
.choosemusic-trim-done-btn {
  flex: 1;
  min-height: 44px;
}

.feed-card-avatar-link,
.post-view-author-avatar-link {
  display: inline-flex;
  align-items: center;
  flex-shrink: 0;
  text-decoration: none;
  color: inherit;
}

.feed-card-author-meta,
.post-view-author-name-link {
  text-decoration: none;
  color: inherit;
}

.post-view-author-name-link {
  display: inline-flex;
  align-items: center;
  min-width: 0;
  max-width: 100%;
}

.post-header-music-link {
  text-decoration: none;
  color: inherit;
  cursor: pointer;
}

.pics-music-link {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  min-width: 0;
  flex: 1;
  text-decoration: none;
  color: inherit;
  cursor: pointer;
}

.top-bar:has(.exploremusic-topbar-left) {
  padding-left: max(16px, calc((100% - 903px) / 2));
  padding-right: max(16px, calc((100% - 903px) / 2));
}

.exploremusic-topbar-left {
  display: flex;
  align-items: center;
  gap: 6px;
  min-width: 0;
}

.exploremusic-back-btn {
  min-width: 44px;
  min-height: 44px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  margin-left: -10px;
}

.exploremusic-container {
  width: 100%;
  max-width: 935px;
  margin: 0 auto;
  padding: 0 0 calc(84px + env(safe-area-inset-bottom, 0px));
}

.exploremusic-bordered {
  flex: 1;
  padding: 0 0 28px;
}

@media (min-width: 937px) {
  .exploremusic-bordered {
    border-left: 1px solid var(--border-color);
    border-right: 1px solid var(--border-color);
  }
}

.exploremusic-hero {
  display: flex;
  flex-direction: column;
  gap: 16px;
  padding: 16px;
  border-bottom: 1px solid var(--border-color);
  background: var(--bg-primary);
}

.exploremusic-header {
  display: flex;
  align-items: center;
  gap: 14px;
  min-width: 0;
}

.exploremusic-cover-wrap {
  position: relative;
  width: clamp(72px, 22vw, 96px);
  height: clamp(72px, 22vw, 96px);
  border-radius: 20px;
  overflow: hidden;
  flex-shrink: 0;
  background: var(--input-bg);
  border: none;
  display: flex;
  align-items: center;
  justify-content: center;
}

.exploremusic-cover {
  width: 100%;
  height: 100%;
  object-fit: cover;
  display: block;
}

.exploremusic-cover-fallback {
  width: 100%;
  height: 100%;
  display: flex;
  align-items: center;
  justify-content: center;
  color: var(--text-secondary);
}

.exploretag-hero {
  gap: 0;
}

.exploretag-cover-wrap {
  border-radius: 50%;
}

.exploremusic-meta {
  flex: 1;
  min-width: 0;
  display: flex;
  flex-direction: column;
  gap: 3px;
}

.exploremusic-title {
  font-size: clamp(17px, 4.4vw, 22px);
  font-weight: 700;
  line-height: 1.25;
  color: var(--text-primary);
  overflow: hidden;
  text-overflow: ellipsis;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  word-break: break-word;
}

.exploremusic-artist {
  font-size: 14px;
  font-weight: 500;
  color: var(--text-secondary);
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.exploremusic-count {
  font-size: 13px;
  color: var(--text-secondary);
  margin-top: 2px;
}

.exploremusic-player {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 10px 14px;
  border-radius: 22px;
  background: var(--card-bg);
  border: none;
}

.exploremusic-play-btn {
  width: 44px;
  height: 44px;
  min-width: 44px;
  min-height: 44px;
  border-radius: 50%;
  border: none;
  background: var(--accent-color);
  color: #FFFFFF;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  flex-shrink: 0;
}

.exploremusic-play-icon,
.exploremusic-pause-icon {
  display: inline-flex;
  align-items: center;
  justify-content: center;
}

.exploremusic-play-icon svg {
  margin-left: 2px;
}

.exploremusic-progress-wrap {
  flex: 1;
  min-width: 0;
  display: flex;
  flex-direction: column;
  gap: 6px;
}

.exploremusic-progress-bar {
  position: relative;
  width: 100%;
  height: 6px;
  border-radius: 999px;
  background: var(--input-bg);
  overflow: hidden;
  cursor: pointer;
}

.exploremusic-progress-fill {
  width: 0%;
  height: 100%;
  border-radius: 999px;
  background: var(--accent-color);
}

.exploremusic-time-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  font-size: 12px;
  font-variant-numeric: tabular-nums;
  color: var(--text-secondary);
  line-height: 1;
}

.exploremusic-player-hint {
  font-size: 13px;
  color: var(--text-secondary);
  margin-top: -8px;
}

.exploremusic-itunes-row {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 10px 14px;
}

.exploremusic-itunes-btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  min-height: 44px;
  padding: 0 16px;
  border-radius: 999px;
  background: #000000;
  color: #FFFFFF;
  border: 1px solid #000000;
  text-decoration: none;
  font-size: 14px;
  font-weight: 600;
  letter-spacing: -0.01em;
}

html[data-theme="dark"] .exploremusic-itunes-btn {
  background: #1C1C1E;
  color: #FFFFFF;
  border-color: #3A3A3C;
}

.exploremusic-itunes-apple {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}

.exploremusic-itunes-text {
  white-space: nowrap;
}

.exploremusic-courtesy {
  font-size: 12px;
  color: var(--text-secondary);
}

.exploremusic-grid-section {
  width: 100%;
}

.exploremusic-grid {
  margin-top: 2px;
}

.exploremusic-grid-item {
  text-decoration: none;
  color: inherit;
}

.exploremusic-empty {
  padding: 48px 16px;
}

.exploremusic-loader {
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 20px 16px;
  font-size: 13px;
  color: var(--text-secondary);
}

.exploremusic-not-found {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 14px;
  padding: 64px 20px;
  text-align: center;
}

.exploremusic-not-found-icon {
  width: 64px;
  height: 64px;
  border-radius: 50%;
  background: var(--input-bg);
  color: var(--text-secondary);
  display: flex;
  align-items: center;
  justify-content: center;
}

.exploremusic-not-found-text {
  font-size: 15px;
  color: var(--text-secondary);
}

@media (min-width: 736px) {
  .exploremusic-hero {
    padding: 24px 20px;
  }
}

@media (max-width: 320px) {
  .exploremusic-header {
    flex-direction: column;
    align-items: flex-start;
  }
  .exploremusic-itunes-btn {
    width: 100%;
  }
}

.gif-picker-backdrop {
  z-index: 25500;
}

.gif-picker-panel {
  height: 74dvh;
  max-height: 82dvh;
}

.gif-picker-search-wrap {
  padding: 10px 14px 6px;
  flex-shrink: 0;
}

.gif-picker-search-box {
  display: flex;
  align-items: center;
  gap: 8px;
  background: var(--input-bg);
  border-radius: 16px;
  padding: 0 10px;
  min-height: 42px;
}

.gif-picker-search-icon {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  color: var(--text-secondary);
  flex-shrink: 0;
}

.gif-picker-search-input {
  flex: 1;
  min-width: 0;
  border: none;
  outline: none;
  background: transparent;
  color: var(--text-primary);
  font-size: 14px;
  line-height: 1.4;
  padding: 8px 0;
  font-family: inherit;
}

.gif-picker-search-input::placeholder {
  color: var(--text-secondary);
}

.gif-picker-search-input::-webkit-search-cancel-button {
  -webkit-appearance: none;
  appearance: none;
}

.gif-picker-search-clear {
  width: 32px;
  height: 32px;
  min-width: 32px;
  min-height: 32px;
  border: none;
  border-radius: 50%;
  background: transparent;
  color: var(--text-secondary);
  display: inline-flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  flex-shrink: 0;
}

.gif-picker-section-label {
  padding: 2px 16px 8px;
  font-size: 12px;
  font-weight: 600;
  color: var(--text-secondary);
  flex-shrink: 0;
}

.gif-picker-body {
  padding: 0 10px calc(16px + env(safe-area-inset-bottom, 0px));
  overflow-y: auto;
  -webkit-overflow-scrolling: touch;
}

.gif-picker-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 6px;
  align-items: start;
}

@media (min-width: 520px) {
  .gif-picker-grid {
    grid-template-columns: repeat(3, minmax(0, 1fr));
  }
}

.gif-picker-tile {
  position: relative;
  width: 100%;
  min-height: 88px;
  max-height: 220px;
  padding: 0;
  border: none;
  border-radius: 16px;
  overflow: hidden;
  background: var(--input-bg);
  cursor: pointer;
  display: block;
  -webkit-tap-highlight-color: transparent;
}

.gif-picker-tile > .pg-gif {
  height: 100%;
}

.gif-picker-skeleton {
  cursor: default;
}

.pg-gif {
  position: relative;
  display: block;
  width: 100%;
  overflow: hidden;
  background: var(--input-bg);
}

.pg-gif > img {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  object-fit: cover;
  display: block;
}

.pg-gif-poster {
  animation: pgGifPosterIn 0.18s ease both;
}

.pg-gif > .pg-gif-full {
  opacity: 0;
  transition: opacity 0.28s ease;
}

.pg-gif.is-loaded > .pg-gif-full {
  opacity: 1;
}

.pg-gif.is-loaded > .pg-gif-poster {
  visibility: hidden;
  transition: visibility 0s linear 0.3s;
}

.pg-gif.no-size {
  min-height: 120px;
}

.pg-gif.no-size > .pg-gif-full {
  position: relative;
  height: auto;
  max-height: inherit;
}

.pg-gif.no-size.is-loaded {
  min-height: 0;
}

.pg-gif::after,
.pg-bone::after,
.pg-wait::after,
.post-view-image-wrap:has(> .post-view-image.is-pending:not(.is-hidden))::after {
  content: '';
  position: absolute;
  inset: 0;
  pointer-events: none;
  background: linear-gradient(100deg, transparent 20%, rgba(255, 255, 255, 0.22) 50%, transparent 80%);
  transform: translateX(-100%);
  animation: pgGifSweep 1.25s ease-in-out infinite;
}

.pg-bone::after,
.pg-wait::after {
  background: linear-gradient(100deg, transparent 20%, rgba(255, 255, 255, 0.13) 50%, transparent 80%);
}

html[data-theme="light"] .pg-gif::after,
html[data-theme="light"] .pg-bone::after,
html[data-theme="light"] .pg-wait::after {
  background: linear-gradient(100deg, transparent 20%, rgba(255, 255, 255, 0.6) 50%, transparent 80%);
}

.pg-gif.is-loaded::after,
.pg-gif.is-failed::after {
  display: none;
}

.pg-wait {
  background: var(--input-bg);
}

.pg-wait img {
  opacity: 0;
}

.pg-skel {
  width: 100%;
  opacity: 0;
  animation: pgSkelIn 0.2s ease 0.1s forwards;
  pointer-events: none;
}

.pg-skel-users,
.pg-skel-comments,
.pg-skel-tracks,
.pg-skel-activity,
.pg-skel-notes,
.pg-skel-chat {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.pg-skel-users,
.pg-skel-tracks,
.pg-skel-activity {
  padding: 8px 12px;
}

.pg-skel-row,
.pg-skel-card {
  display: flex;
  align-items: center;
  gap: 12px;
}

.pg-skel-lines {
  flex: 1;
  min-width: 0;
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.pg-bone {
  position: relative;
  display: block;
  flex-shrink: 0;
  overflow: hidden;
  border-radius: 6px;
  background: var(--input-bg);
}

.pg-bone.is-line {
  width: 58%;
  height: 11px;
}

.pg-bone.is-line.is-short {
  width: 34%;
}

.pg-skel-row:nth-child(even) .pg-bone.is-line {
  width: 72%;
}

.pg-skel-row:nth-child(even) .pg-bone.is-line.is-short {
  width: 46%;
}

.pg-bone.is-avatar {
  width: 44px;
  height: 44px;
  border-radius: 50%;
}

.pg-bone.is-avatar.is-small {
  width: 32px;
  height: 32px;
}

.pg-bone.is-cover {
  width: 46px;
  height: 46px;
  border-radius: 9px;
}

.pg-skel-grid {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 2px;
}

.pg-bone.is-tile {
  aspect-ratio: 1 / 1;
  border-radius: 0;
}

.pg-skel-chat {
  gap: 10px;
  padding: 12px 0;
}

.pg-bone.is-bubble {
  width: 46%;
  height: 38px;
  border-radius: 18px;
}

.pg-bone.is-bubble:nth-child(3n) {
  width: 58%;
  height: 58px;
  align-self: flex-end;
}

.pg-bone.is-bubble:nth-child(4n) {
  width: 34%;
  align-self: flex-end;
}

.pg-skel-card {
  flex-direction: column;
  align-items: stretch;
  padding: 12px;
  border: 1px solid var(--border-color);
  border-radius: 12px;
}

.pg-bone.is-photo {
  aspect-ratio: 1 / 1;
  border-radius: 10px;
}

.pg-nav-wait {
  position: fixed;
  top: env(safe-area-inset-top, 0px);
  left: 0;
  right: 0;
  height: 2px;
  z-index: 23000;
  overflow: hidden;
  pointer-events: none;
}

.pg-nav-wait::after {
  content: '';
  position: absolute;
  inset: 0;
  background: linear-gradient(90deg, transparent, var(--accent-color), transparent);
  transform: translateX(-100%);
  animation: pgGifSweep 1.1s ease-in-out infinite;
}

@keyframes pgGifSweep {
  to {
    transform: translateX(100%);
  }
}

@keyframes pgSkelIn {
  to {
    opacity: 1;
  }
}

@keyframes pgSoftPulse {
  from {
    opacity: 0.1;
  }
  to {
    opacity: 1;
  }
}

@keyframes pgGifPosterIn {
  from {
    opacity: 0;
  }
}

@media (prefers-reduced-motion: reduce) {
  .pg-gif::after,
  .pg-bone::after,
  .pg-wait::after,
  .pg-nav-wait::after,
  .post-view-image-wrap:has(> .post-view-image.is-pending:not(.is-hidden))::after {
    transform: none;
    animation: pgSoftPulse 0.9s ease-in-out infinite alternate;
  }
}

.gif-picker-status {
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 24px 12px;
  font-size: 13px;
  color: var(--text-secondary);
  text-align: center;
}

.comment-gif-btn,
.dm-gif-btn {
  width: 40px;
  height: 40px;
  min-width: 40px;
  min-height: 40px;
  border: none;
  border-radius: 50%;
  background: transparent;
  color: var(--text-secondary);
  display: inline-flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  flex-shrink: 0;
  -webkit-tap-highlight-color: transparent;
  margin-bottom: 1px;
}

.comment-gif-btn:active,
.dm-gif-btn:active {
  color: var(--text-primary);
}

.comment-gif-wrap {
  margin-top: 6px;
  display: inline-block;
  width: min(210px, 66vw);
  max-width: 100%;
  border-radius: 12px;
  overflow: hidden;
  background: var(--input-bg);
  border: 1px solid var(--border-color);
}

.comment-gif-wrap .pg-gif {
  max-height: 220px;
}

.dm-msg-gif-wrap {
  display: block;
  width: min(240px, 68vw);
  max-width: 100%;
  border-radius: 20px;
  overflow: hidden;
  background: var(--input-bg);
}

.dm-msg-gif-wrap .pg-gif {
  max-height: 260px;
}

.dm-sidebar-tabs-bar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 8px 20px 6px;
  flex-shrink: 0;
}

.dm-sidebar-tabs-title {
  font-size: 15px;
  font-weight: 700;
  color: var(--text-primary);
}

.dm-sidebar-requests-link {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  min-height: 32px;
  padding: 4px 2px;
  font-size: 14px;
  font-weight: 600;
  color: var(--accent-color);
  text-decoration: none;
}

.dm-sidebar-requests-link:hover {
  opacity: 0.8;
}

.dm-requests-count-badge {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  min-width: 18px;
  height: 18px;
  padding: 0 5px;
  border-radius: 999px;
  background: var(--accent-color);
  color: #FFFFFF;
  font-size: 11px;
  font-weight: 700;
}

.dm-requests-header-left {
  display: flex;
  align-items: center;
  gap: 10px;
  min-width: 0;
}

.dm-requests-back-btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 36px;
  height: 36px;
  margin-left: -8px;
  border-radius: 50%;
  color: var(--text-primary);
  text-decoration: none;
  flex-shrink: 0;
}

.dm-requests-back-btn:hover {
  background: var(--input-bg);
}

.dm-requests-title {
  font-size: 20px;
  font-weight: 800;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.dm-requests-info-bar {
  padding: 14px 16px 8px;
  border-bottom: none;
  background: var(--card-bg);
  flex-shrink: 0;
  margin: 4px 12px 8px;
  border-radius: 18px;
}

.dm-requests-hint {
  font-size: 12.5px;
  line-height: 1.4;
  color: var(--text-secondary);
  margin-bottom: 8px;
}

.dm-requests-manage-link {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  min-height: 36px;
  padding: 0;
  border: none;
  background: transparent;
  font-family: inherit;
  font-size: 13px;
  font-weight: 600;
  color: var(--accent-color);
  text-decoration: none;
  cursor: pointer;
}

.dm-requests-manage-link:hover {
  opacity: 0.8;
}

.dm-requests-empty {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  text-align: center;
  padding: 48px 24px;
  gap: 8px;
  flex: 1;
}

.dm-req-decision-bar {
  padding: 16px;
  padding-bottom: max(16px, env(safe-area-inset-bottom, 16px));
  border-top: none;
  background: var(--card-bg);
  text-align: center;
  flex-shrink: 0;
  margin: 0 12px 12px;
  border-radius: 24px;
}

.dm-req-decision-title {
  font-size: 15px;
  font-weight: 700;
  color: var(--text-primary);
  margin-bottom: 4px;
}

.dm-req-decision-desc {
  font-size: 13px;
  color: var(--text-secondary);
  margin-bottom: 14px;
}

.dm-req-decision-actions {
  display: flex;
  gap: 10px;
  max-width: 360px;
  margin: 0 auto;
}

.dm-req-btn {
  flex: 1;
  min-height: 44px;
  border-radius: 16px;
  border: none;
  font-size: 14px;
  font-weight: 700;
  cursor: pointer;
  background: var(--input-bg);
}

.dm-req-btn-delete {
  color: var(--like-color);
}

.dm-req-btn-accept {
  color: #FFFFFF;
  background: var(--accent-color);
}

.dm-req-disabled-notice {
  padding: 14px 16px;
  padding-bottom: max(14px, env(safe-area-inset-bottom, 14px));
  border-top: none;
  background: var(--card-bg);
  color: var(--text-secondary);
  font-size: 13px;
  text-align: center;
  flex-shrink: 0;
  margin: 0 12px 12px;
  border-radius: 18px;
}

.settings-req-options {
  display: flex;
  flex-direction: column;
  gap: 10px;
  padding: 12px 0 4px;
}

.settings-req-option {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 14px;
  min-height: 56px;
  padding: 12px 14px;
  border-radius: 18px;
  border: 1px solid var(--border-color);
  background: var(--card-bg);
  cursor: pointer;
}

.settings-req-option.is-selected {
  border-color: var(--accent-color);
}

.settings-req-option input[type="radio"] {
  position: absolute;
  opacity: 0;
  pointer-events: none;
}

.settings-req-option-text {
  display: flex;
  flex-direction: column;
  gap: 2px;
  min-width: 0;
}

.settings-req-option-title {
  font-size: 14.5px;
  font-weight: 600;
  color: var(--text-primary);
}

.settings-req-option-desc {
  font-size: 12.5px;
  line-height: 1.35;
  color: var(--text-secondary);
}

.settings-req-radio {
  width: 22px;
  height: 22px;
  border-radius: 50%;
  border: 2px solid var(--border-color);
  flex-shrink: 0;
  position: relative;
}

.settings-req-option.is-selected .settings-req-radio {
  border-color: var(--accent-color);
}

.settings-req-option.is-selected .settings-req-radio::after {
  content: '';
  position: absolute;
  inset: 4px;
  border-radius: 50%;
  background: var(--accent-color);
}

.stories-tray {
  display: flex;
  align-items: flex-start;
  gap: 14px;
  padding: 10px 14px 6px;
  overflow-x: auto;
  scrollbar-width: none;
  -ms-overflow-style: none;
  border-bottom: 1px solid var(--border-color);
  background: var(--bg-primary);
}

.stories-tray::-webkit-scrollbar {
  display: none;
}

.stories-tray-followed {
  display: contents;
}

.story-tray-item {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 6px;
  flex-shrink: 0;
  width: 74px;
}

.story-ring-wrap {
  position: relative;
  width: 70px;
  height: 70px;
  border-radius: 50%;
  padding: 2px;
  display: flex;
  align-items: center;
  justify-content: center;
  background: transparent;
}

.story-ring-wrap.has-story {
  background: linear-gradient(135deg, #4FB8FF 0%, #FF7A9C 55%, #FFC25C 100%);
}

.story-ring-wrap.has-story.is-seen {
  padding: 1px;
  background: #C7C7CC;
}

.story-ring-wrap.has-story.is-seen > .story-avatar-btn {
  border-width: 3.5px;
}

html[data-theme="dark"] .story-ring-wrap.has-story.is-seen {
  background: #555558;
}

.pg-story-avatar-ring {
  --pg-ring-width: 2px;
  --pg-ring-gap: 2px;
  --pg-ring-out: 0px;
  --pg-ring-fill: linear-gradient(135deg, #4FB8FF 0%, #FF7A9C 55%, #FFC25C 100%);
  position: relative;
  overflow: visible !important;
  border: none !important;
  padding: calc(var(--pg-ring-width) + var(--pg-ring-gap) - var(--pg-ring-out)) !important;
  background: transparent !important;
  cursor: pointer;
}

.pg-story-avatar-ring::before {
  content: '';
  position: absolute;
  inset: calc(0px - var(--pg-ring-out));
  border-radius: 50%;
  background: var(--pg-ring-fill);
  -webkit-mask: radial-gradient(farthest-side, transparent calc(100% - var(--pg-ring-width) - 0.5px), #000 calc(100% - var(--pg-ring-width) + 0.5px));
  mask: radial-gradient(farthest-side, transparent calc(100% - var(--pg-ring-width) - 0.5px), #000 calc(100% - var(--pg-ring-width) + 0.5px));
  pointer-events: none;
}

.pg-story-avatar-ring.is-seen {
  --pg-ring-fill: #C2C2C8;
}

html[data-theme="dark"] .pg-story-avatar-ring.is-seen {
  --pg-ring-fill: #56565C;
}

.feed-main .pg-story-avatar-ring {
  --pg-ring-width: 1.5px;
  --pg-ring-gap: 1.5px;
}

.post-view-header-avatar.pg-story-avatar-ring {
  --pg-ring-gap: 1.5px;
  --pg-ring-out: 2.5px;
}

.comment-avatar.pg-story-avatar-ring {
  --pg-ring-gap: 1.5px;
  width: 35px;
  height: 35px;
  margin-right: -5px;
}

.comment-avatar.is-reply-avatar.pg-story-avatar-ring {
  width: 29px;
  height: 29px;
}

.pics-author-avatar.pg-story-avatar-ring {
  --pg-ring-width: 2.5px;
  --pg-ring-out: 3px;
}

html .pics-modal .pics-author-avatar.pg-story-avatar-ring.is-seen {
  --pg-ring-fill: rgba(255, 255, 255, 0.6);
}

.pg-story-avatar-ring > img,
.pg-story-avatar-ring > span {
  width: 100%;
  height: 100%;
  border-radius: 50%;
  border: none;
  display: flex;
  align-items: center;
  justify-content: center;
  object-fit: cover;
}

.pg-story-avatar-ring > span {
  background: var(--bg-secondary);
}

.profile-avatar.pg-story-avatar-ring {
  --pg-ring-width: 2.5px;
  --pg-ring-gap: 3px;
}

.pics-author-avatar:has(> img),
.feed-card-avatar:has(> img),
.search-user-avatar:has(> img) {
  background: transparent;
}

.story-ring-wrap.story-ring-pop {
  animation: pgStoryRingReveal 0.34s ease;
}

@keyframes pgStoryRingReveal {
  0% { transform: scale(0.92); opacity: 0.7; }
  100% { transform: scale(1); opacity: 1; }
}

.story-avatar-btn {
  width: 100%;
  height: 100%;
  border-radius: 50%;
  border: 2.5px solid var(--bg-primary);
  background: var(--bg-primary);
  padding: 0;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  overflow: hidden;
  -webkit-tap-highlight-color: transparent;
}

.story-avatar-inner {
  width: 100%;
  height: 100%;
  border-radius: 50%;
  overflow: hidden;
  background: var(--input-bg);
  color: var(--text-primary);
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 22px;
  font-weight: 700;
}

.story-avatar-inner img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  display: block;
}

.story-add-badge {
  position: absolute;
  right: 0;
  bottom: 0;
  width: 24px;
  height: 24px;
  border-radius: 50%;
  background: var(--accent-color);
  color: #FFFFFF;
  border: 2.5px solid var(--bg-primary);
  display: flex;
  align-items: center;
  justify-content: center;
  text-decoration: none;
  cursor: pointer;
  z-index: 2;
  -webkit-tap-highlight-color: transparent;
}

.story-add-badge::after {
  content: '';
  position: absolute;
  inset: -10px;
}

.story-tray-label {
  font-size: 11.5px;
  line-height: 1.25;
  color: var(--text-primary);
  text-align: center;
  max-width: 74px;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.story-fly-ghost {
  position: fixed;
  z-index: 2500;
  pointer-events: none;
  overflow: hidden;
  background: #000000;
  will-change: left, top, width, height, border-radius, opacity;
}

.story-fly-ghost.is-flying {
  transition: left 0.56s cubic-bezier(0.22, 1, 0.36, 1), top 0.56s cubic-bezier(0.22, 1, 0.36, 1), width 0.56s cubic-bezier(0.22, 1, 0.36, 1), height 0.56s cubic-bezier(0.22, 1, 0.36, 1), border-radius 0.5s cubic-bezier(0.22, 1, 0.36, 1), opacity 0.24s ease 0.32s;
}

.story-fly-ghost img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  display: block;
}

.publishmenu-controls-overlay.is-story-mode {
  padding-bottom: calc(28px + env(safe-area-inset-bottom, 0px));
}

.publishmenu-controls-overlay.is-story-mode .publishmenu-shutter-row {
  max-width: 460px;
  margin: 0 auto;
}

.publishmenu-story-gallery-slot {
  align-items: flex-end;
  justify-content: flex-start;
  padding-left: 14px;
}

.publishmenu-gallery-btn {
  width: 48px;
  height: 48px;
  border-radius: 15px;
  border: 1.5px solid rgba(255, 255, 255, 0.85);
  background: rgba(24, 24, 28, 0.72);
  color: #FFFFFF;
  padding: 0;
  overflow: hidden;
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  -webkit-tap-highlight-color: transparent;
}

.publishmenu-gallery-thumb {
  width: 100%;
  height: 100%;
  object-fit: cover;
  display: block;
}

.publishmenu-gallery-icon {
  display: flex;
  align-items: center;
  justify-content: center;
}

.publishstories-screen {
  position: fixed;
  inset: 0;
  background: #000000;
  color: #FFFFFF;
  z-index: 1200;
  display: flex;
  align-items: center;
  justify-content: center;
  overflow: hidden;
  animation: pageFadeIn 0.2s ease forwards;
}

.publishstories-viewport {
  position: relative;
  width: 100%;
  height: 100%;
  display: flex;
  align-items: center;
  justify-content: center;
}

.publishstories-stage {
  position: relative;
  width: 100%;
  height: 100%;
  background: #000000;
  overflow: hidden;
  touch-action: none;
  user-select: none;
  -webkit-user-select: none;
  isolation: isolate;
}

.publishstories-img {
  position: absolute;
  left: 50%;
  top: 50%;
  transform: translate(-50%, -50%);
  transform-origin: center center;
  pointer-events: none;
  user-select: none;
  -webkit-user-drag: none;
  display: block;
}

.publishstories-img.is-animating {
  transition: transform 0.2s ease;
}

.publishstories-guide {
  position: absolute;
  pointer-events: none;
  z-index: 6;
  background: var(--accent-color);
  opacity: 0;
  transition: opacity 0.12s ease;
}

.publishstories-guide.visible {
  opacity: 0.9;
}

.publishstories-guide-v {
  top: 0;
  bottom: 0;
  left: 50%;
  width: 1.5px;
  transform: translateX(-50%);
}

.publishstories-guide-h {
  left: 0;
  right: 0;
  top: 50%;
  height: 1.5px;
  transform: translateY(-50%);
}

.publishstories-empty {
  position: absolute;
  inset: 0;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 14px;
  padding: 24px;
  text-align: center;
}

.publishstories-empty-text {
  font-size: 15px;
  color: rgba(255, 255, 255, 0.78);
}

.publishstories-top-bar {
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  z-index: 10;
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 10px;
  padding: calc(14px + env(safe-area-inset-top, 0px)) 16px 12px;
  pointer-events: none;
}

.publishstories-top-bar > * {
  pointer-events: auto;
}

.publishstories-top-actions {
  display: flex;
  align-items: center;
  gap: 10px;
}

.publishstories-right-rail {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 2px;
  flex-shrink: 0;
  padding: 3px;
  border-radius: 999px;
  background: rgba(22, 22, 26, 0.42);
  backdrop-filter: blur(18px) saturate(1.4);
  -webkit-backdrop-filter: blur(18px) saturate(1.4);
}

.publishstories-icon-btn {
  width: 44px;
  height: 44px;
  border-radius: 50%;
  border: none;
  background: rgba(22, 22, 26, 0.42);
  backdrop-filter: blur(18px) saturate(1.4);
  -webkit-backdrop-filter: blur(18px) saturate(1.4);
  color: #FFFFFF;
  display: flex;
  align-items: center;
  justify-content: center;
  text-decoration: none;
  cursor: pointer;
  padding: 0;
  flex-shrink: 0;
  -webkit-tap-highlight-color: transparent;
}

.publishstories-right-rail .publishstories-icon-btn {
  background: transparent;
  backdrop-filter: none;
  -webkit-backdrop-filter: none;
}

.publishstories-right-rail .publishstories-icon-btn.is-active {
  background: #FFFFFF;
  color: #111111;
}

.publishstories-music-chip {
  display: inline-flex;
  align-items: center;
  min-width: 0;
  max-width: calc(100% - 116px);
  height: 44px;
  margin-top: 3px;
  border-radius: 999px;
  background: rgba(22, 22, 26, 0.42);
  border: none;
  backdrop-filter: blur(18px) saturate(1.4);
  -webkit-backdrop-filter: blur(18px) saturate(1.4);
  padding: 4px 6px 4px 6px;
  gap: 4px;
}

.publishstories-music-chip-main {
  display: inline-flex;
  align-items: center;
  gap: 7px;
  min-width: 0;
  border: none;
  background: transparent;
  color: #FFFFFF;
  padding: 0 4px 0 0;
  cursor: pointer;
  -webkit-tap-highlight-color: transparent;
}

.publishstories-music-chip-cover {
  width: 34px;
  height: 34px;
  border-radius: 50%;
  overflow: hidden;
  background: rgba(255, 255, 255, 0.14);
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}

.publishstories-music-chip-cover img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  display: block;
}

.publishstories-music-chip-text {
  flex: 0 1 auto;
  font-size: 13px;
  font-weight: 600;
  line-height: 1.2;
  white-space: nowrap;
  overflow: hidden;
  color: #FFFFFF;
}

.publishstories-music-chip-remove {
  width: 30px;
  height: 30px;
  border-radius: 50%;
  border: none;
  background: rgba(255, 255, 255, 0.12);
  color: #FFFFFF;
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  flex-shrink: 0;
  padding: 0;
  -webkit-tap-highlight-color: transparent;
}

.publishstories-music-chip-remove svg {
  width: 14px;
  height: 14px;
}

.publishstories-text-layer {
  position: absolute;
  inset: 0;
  z-index: 5;
  pointer-events: none;
  overflow: hidden;
}

.ps-text-sticker {
  position: absolute;
  left: 50%;
  top: 50%;
  pointer-events: auto;
  max-width: 84%;
  text-align: center;
  font-weight: 700;
  line-height: 1.24;
  white-space: pre-wrap;
  word-break: break-word;
  cursor: grab;
  touch-action: none;
  user-select: none;
  -webkit-user-select: none;
  text-shadow: 0 2px 8px rgba(0, 0, 0, 0.72);
  padding: 2px 6px;
  border-radius: 14px;
  -webkit-tap-highlight-color: transparent;
}

.ps-text-sticker:active {
  cursor: grabbing;
}

.ps-text-sticker.has-pill {
  padding: 6px 14px;
  border-radius: 14px;
  text-shadow: none;
}

.publishstories-trash-zone {
  position: absolute;
  left: 50%;
  bottom: calc(28px + env(safe-area-inset-bottom, 0px));
  transform: translateX(-50%);
  z-index: 12;
  opacity: 0;
  visibility: hidden;
  pointer-events: none;
  transition: opacity 0.16s ease, visibility 0.16s ease;
}

.publishstories-trash-zone.visible {
  opacity: 1;
  visibility: visible;
}

.publishstories-trash-circle {
  width: 60px;
  height: 60px;
  border-radius: 50%;
  background: rgba(22, 22, 26, 0.42);
  border: none;
  color: #FFFFFF;
  display: flex;
  align-items: center;
  justify-content: center;
  transition: background 0.14s ease, border-color 0.14s ease, transform 0.14s ease;
  backdrop-filter: blur(18px) saturate(1.4);
  -webkit-backdrop-filter: blur(18px) saturate(1.4);
}

.publishstories-trash-zone.is-hot .publishstories-trash-circle {
  background: #FF3040;
  border-color: #FF3040;
  transform: scale(1.14);
}

.publishstories-text-overlay {
  position: absolute;
  inset: 0;
  z-index: 25;
  background: rgba(0, 0, 0, 0.72);
  backdrop-filter: blur(6px);
  -webkit-backdrop-filter: blur(6px);
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  padding: calc(14px + env(safe-area-inset-top, 0px)) 16px calc(20px + env(safe-area-inset-bottom, 0px));
  opacity: 0;
  visibility: hidden;
  pointer-events: none;
  transition: opacity 0.18s ease, visibility 0.18s ease;
}

.publishstories-text-overlay.visible {
  opacity: 1;
  visibility: visible;
  pointer-events: auto;
}

.ps-text-editor-top {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
}

.ps-text-style-btn {
  min-width: 44px;
  height: 44px;
  border-radius: 50%;
  border: none;
  background: rgba(255, 255, 255, 0.18);
  color: #FFFFFF;
  font-size: 16px;
  font-weight: 700;
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  flex-shrink: 0;
  padding: 0;
  -webkit-tap-highlight-color: transparent;
}

.ps-text-done-btn {
  min-height: 44px;
  padding: 0 20px;
  border-radius: 999px;
  border: none;
  background: #FFFFFF;
  color: #111111;
  font-size: 14px;
  font-weight: 700;
  cursor: pointer;
  flex-shrink: 0;
  -webkit-tap-highlight-color: transparent;
}

.ps-text-editor-center {
  flex: 1;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 16px 8px;
  min-height: 0;
}

.ps-text-editor-input {
  width: 100%;
  max-width: 92%;
  max-height: 100%;
  border: none;
  outline: none;
  resize: none;
  background: transparent;
  color: #FFFFFF;
  text-align: center;
  font-family: inherit;
  font-weight: 700;
  font-size: 26px;
  line-height: 1.24;
  padding: 8px 14px;
  border-radius: 14px;
  overflow-y: auto;
  text-shadow: 0 2px 8px rgba(0, 0, 0, 0.72);
}

.ps-text-editor-input::placeholder {
  color: rgba(255, 255, 255, 0.56);
}

.ps-text-colors {
  display: flex;
  align-items: center;
  justify-content: center;
  flex-wrap: wrap;
  gap: 10px;
  padding-top: 8px;
  align-self: center;
  padding: 10px 14px;
  border-radius: 28px;
  background: rgba(255, 255, 255, 0.12);
}

.ps-color-swatch {
  width: 30px;
  height: 30px;
  border-radius: 50%;
  border: 2px solid rgba(255, 255, 255, 0.75);
  cursor: pointer;
  padding: 0;
  flex-shrink: 0;
  -webkit-tap-highlight-color: transparent;
}

.ps-color-swatch.active {
  border-color: var(--accent-color);
  box-shadow: 0 0 0 2px #FFFFFF;
}

.publishstories-bottom-bar {
  position: absolute;
  left: 0;
  right: 0;
  bottom: 0;
  z-index: 10;
  display: flex;
  align-items: center;
  justify-content: flex-end;
  padding: 16px 16px calc(20px + env(safe-area-inset-bottom, 0px));
}

.publishstories-publish-btn {
  width: auto;
  height: 50px;
  border-radius: 999px;
  border: none;
  background: var(--accent-color);
  color: #FFFFFF;
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  padding: 0 16px 0 22px;
  transition: opacity 0.2s ease;
  -webkit-tap-highlight-color: transparent;
  gap: 10px;
  font: inherit;
  font-size: 15px;
  font-weight: 700;
  box-shadow: 0 6px 20px rgba(0, 0, 0, 0.28);
}

.publishstories-publish-btn:disabled {
  opacity: 0.45;
  cursor: default;
}

.story-viewer-backdrop {
  position: fixed;
  inset: 0;
  z-index: 22200;
  background: rgba(0, 0, 0, 0.88);
  display: flex;
  align-items: center;
  justify-content: center;
  opacity: 0;
  visibility: hidden;
  pointer-events: none;
  transition: opacity 0.24s cubic-bezier(0.4, 0, 0.3, 1), visibility 0.24s ease;
}

.story-viewer-backdrop.visible {
  opacity: 1;
  visibility: visible;
  pointer-events: auto;
}

.story-viewer-card {
  position: relative;
  width: 100%;
  height: 100dvh;
  background: #141416;
  color: #FFFFFF;
  overflow: hidden;
  display: flex;
  flex-direction: column;
  user-select: none;
  -webkit-user-select: none;
}

@keyframes storyAuthorNext {
  from { transform: translate3d(38%, 0, 0); opacity: 0.4; }
}

@keyframes storyAuthorPrev {
  from { transform: translate3d(-38%, 0, 0); opacity: 0.4; }
}

.story-viewer-card.is-author-next {
  animation: storyAuthorNext 0.24s cubic-bezier(0.22, 1, 0.36, 1);
}

.story-viewer-card.is-author-prev {
  animation: storyAuthorPrev 0.24s cubic-bezier(0.22, 1, 0.36, 1);
}

@media (prefers-reduced-motion: reduce) {
  .story-viewer-card.is-author-next,
  .story-viewer-card.is-author-prev {
    animation: none;
  }
}

.story-viewer-media-wrap {
  position: absolute;
  inset: 0;
  display: flex;
  align-items: center;
  justify-content: center;
  background: inherit;
}

.story-viewer-media-wrap::before,
.story-viewer-media-wrap::after {
  content: '';
  position: absolute;
  left: 0;
  right: 0;
  height: 18%;
  pointer-events: none;
  z-index: 2;
}

.story-viewer-media-wrap::before {
  top: 0;
  background: linear-gradient(to bottom, rgba(0, 0, 0, 0.52) 0%, rgba(0, 0, 0, 0.2) 52%, rgba(0, 0, 0, 0) 100%);
}

.story-viewer-media-wrap::after {
  bottom: 0;
  background: linear-gradient(to top, rgba(0, 0, 0, 0.52) 0%, rgba(0, 0, 0, 0.2) 52%, rgba(0, 0, 0, 0) 100%);
}

.story-viewer-img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  display: block;
}

.story-viewer-top {
  position: relative;
  z-index: 12;
  padding: calc(12px + env(safe-area-inset-top, 0px)) 14px 10px;
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.story-progress-bar {
  display: flex;
  align-items: center;
  gap: 4px;
  width: 100%;
}

.story-progress-seg {
  flex: 1;
  height: 3px;
  border-radius: 999px;
  background: rgba(255, 255, 255, 0.32);
  overflow: hidden;
}

.story-progress-fill {
  height: 100%;
  width: 0%;
  border-radius: 999px;
  background: #FFFFFF;
}

.story-viewer-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
}

.story-viewer-author-wrap {
  display: flex;
  align-items: center;
  gap: 8px;
  min-width: 0;
  flex: 1;
}

.story-viewer-author-avatar-link {
  display: inline-flex;
  text-decoration: none;
  flex-shrink: 0;
}

.story-viewer-author-col {
  display: flex;
  flex-direction: column;
  min-width: 0;
  gap: 2px;
}

.story-viewer-author-row {
  display: flex;
  align-items: center;
  gap: 6px;
  min-width: 0;
}

.story-viewer-author {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  text-decoration: none;
  color: inherit;
  min-width: 0;
}

.story-viewer-time {
  font-size: 13px;
  font-weight: 500;
  line-height: 1.2;
  color: inherit;
  opacity: 0.76;
  white-space: nowrap;
  flex-shrink: 0;
}

.story-viewer-music-link {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  font-size: 12px;
  font-weight: 500;
  line-height: 1.2;
  color: inherit;
  opacity: 0.92;
  text-decoration: none;
  min-width: 0;
  max-width: 100%;
}

.story-viewer-music-link svg {
  flex-shrink: 0;
}

.story-viewer-music-text {
  min-width: 0;
  flex: 0 1 auto;
  white-space: nowrap;
  overflow: hidden;
}

.story-viewer-music-source {
  font-size: 9.5px;
  font-weight: 600;
  color: rgba(255, 255, 255, 0.85);
  padding: 1px 4px;
  border-radius: 4px;
  border: 1px solid rgba(255, 255, 255, 0.28);
  background: transparent;
  flex-shrink: 0;
  line-height: 1.2;
  white-space: nowrap;
}

.story-viewer-avatar {
  width: 38px;
  height: 38px;
  border-radius: 50%;
  overflow: hidden;
  background: rgba(255, 255, 255, 0.2);
  color: #FFFFFF;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 13px;
  font-weight: 700;
  flex-shrink: 0;
}

.story-viewer-avatar img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  display: block;
}

.story-viewer-username {
  font-size: 14px;
  font-weight: 600;
  line-height: 1.2;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.story-viewer-verified {
  display: inline-flex;
  align-items: center;
  flex-shrink: 0;
}

.story-viewer-header-actions {
  display: flex;
  align-items: center;
  gap: 2px;
  flex-shrink: 0;
}

.story-viewer-more-wrap {
  position: relative;
}

.story-viewer-icon-btn {
  width: 44px;
  height: 44px;
  border: none;
  background: transparent;
  color: inherit;
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  padding: 0;
  -webkit-tap-highlight-color: transparent;
}

.story-viewer-menu {
  position: absolute;
  top: calc(100% + 4px);
  right: 0;
  min-width: 168px;
  background: var(--bg-elevated);
  border: 1px solid var(--border-color);
  border-radius: 18px;
  padding: 6px;
  z-index: 25;
  opacity: 0;
  visibility: hidden;
  pointer-events: none;
  transition: opacity 0.16s ease, visibility 0.16s ease;
}

.story-viewer-menu.visible {
  opacity: 1;
  visibility: visible;
  pointer-events: auto;
}

.story-viewer-menu-item {
  width: 100%;
  min-height: 44px;
  padding: 0 12px;
  border: none;
  border-radius: 14px;
  background: transparent;
  color: var(--text-primary);
  font-size: 14px;
  font-weight: 600;
  display: flex;
  align-items: center;
  justify-content: flex-start;
  cursor: pointer;
}

.story-viewer-menu-item.is-danger {
  color: var(--like-color);
}

.story-viewer-tap-zones {
  position: relative;
  z-index: 8;
  flex: 1;
  display: flex;
  width: 100%;
}

.story-tap-zone {
  height: 100%;
}

.story-tap-prev {
  width: 32%;
}

.story-tap-next {
  width: 68%;
}

.story-viewer-bottom {
  position: relative;
  z-index: 12;
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 10px 12px calc(14px + env(safe-area-inset-bottom, 0px));
}

.story-views-btn {
  margin-right: auto;
  min-width: 48px;
  height: 48px;
  padding: 0 12px;
  border: none;
  font-family: inherit;
  background: rgba(22, 22, 26, 0.42);
  color: #FFFFFF;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  flex-shrink: 0;
  -webkit-tap-highlight-color: transparent;
  border-radius: 24px;
  backdrop-filter: blur(18px) saturate(1.4);
  -webkit-backdrop-filter: blur(18px) saturate(1.4);
  position: relative;
}

.story-views-btn svg {
  width: 24px;
  height: 24px;
}

.story-viewers-sheet-backdrop {
  z-index: 22600;
}

.story-viewers-sheet-title {
  display: inline-flex;
  align-items: center;
  gap: 7px;
}

.story-viewers-title-eye {
  display: inline-flex;
  align-items: center;
}

.story-viewers-sheet-body {
  padding: 8px 0 calc(16px + env(safe-area-inset-bottom, 0px));
}

.story-viewers-empty {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 10px;
  padding: 48px 20px;
  color: var(--text-secondary);
  text-align: center;
}

.story-viewers-empty-icon svg {
  width: 34px;
  height: 34px;
  opacity: 0.7;
}

.story-viewers-empty-text {
  font-size: 14px;
  font-weight: 500;
}

.story-viewer-list-row {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 10px 18px;
  text-decoration: none;
  color: var(--text-primary);
  min-height: 58px;
  -webkit-tap-highlight-color: transparent;
}

.story-viewer-list-row:active {
  background: var(--bg-hover);
}

.story-viewer-list-avatar {
  width: 46px;
  height: 46px;
  border-radius: 50%;
  overflow: hidden;
  background: var(--input-bg);
  color: var(--accent-color);
  display: inline-flex;
  align-items: center;
  justify-content: center;
  font-size: 15px;
  font-weight: 700;
  flex-shrink: 0;
}

.story-viewer-list-avatar img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  display: block;
}

.story-viewer-list-meta {
  flex: 1;
  min-width: 0;
  display: flex;
  flex-direction: column;
  gap: 2px;
}

.story-viewer-list-username {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  font-size: 14px;
  font-weight: 600;
  color: var(--text-primary);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.story-viewer-list-verified {
  display: inline-flex;
  align-items: center;
  flex-shrink: 0;
}

.story-viewer-list-sub {
  font-size: 12.5px;
  color: var(--text-secondary);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.story-viewer-list-liked {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
  margin-left: 6px;
}

.story-reply-pill {
  flex: 1;
  min-width: 0;
  height: 48px;
  border-radius: 999px;
  border: none;
  background: rgba(22, 22, 26, 0.42);
  display: flex;
  align-items: center;
  padding: 0 18px;
  backdrop-filter: blur(18px) saturate(1.4);
  -webkit-backdrop-filter: blur(18px) saturate(1.4);
}

.story-reply-input {
  flex: 1;
  min-width: 0;
  border: none;
  outline: none;
  background: transparent;
  color: inherit;
  font-size: 15px;
  line-height: 1.3;
  -webkit-user-select: text;
  user-select: text;
}

.story-reply-input::placeholder {
  color: rgba(255, 255, 255, 0.76);
}

.story-reply-send-btn {
  display: none;
  width: 44px;
  height: 44px;
  margin-right: -14px;
  padding: 0;
  border: none;
  background: transparent;
  color: #FFFFFF;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
  cursor: pointer;
  -webkit-tap-highlight-color: transparent;
}

.story-reply-send-btn svg {
  width: 32px;
  height: 32px;
  padding: 7px;
  border-radius: 50%;
  background: var(--accent-color);
}

.story-reply-input:not(:placeholder-shown) + .story-reply-send-btn {
  display: flex;
}

.story-reply-pill.is-sending {
  opacity: 0.6;
}

.story-bottom-icon-btn {
  width: 48px;
  height: 48px;
  border: none;
  background: rgba(22, 22, 26, 0.42);
  color: inherit;
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  padding: 0;
  flex-shrink: 0;
  -webkit-tap-highlight-color: transparent;
  border-radius: 50%;
  backdrop-filter: blur(18px) saturate(1.4);
  -webkit-backdrop-filter: blur(18px) saturate(1.4);
}

.story-views-btn svg,
.story-like-btn svg,
.story-share-btn svg {
  filter: drop-shadow(0 1px 4px rgba(0, 0, 0, 0.78));
}

.story-like-btn.is-liked {
  color: #FF2E63;
}

.story-like-btn.is-liked .story-heart-svg {
  fill: #FF2E63;
  stroke: #FF2E63;
}

@media (min-width: 769px) {
  .publishstories-stage {
    width: auto;
    height: min(92dvh, 840px);
    aspect-ratio: 9 / 16;
    max-width: 92vw;
    border-radius: 28px;
    border: none;
  }

  .story-viewer-card {
    width: auto;
    height: min(92dvh, 840px);
    aspect-ratio: 9 / 16;
    max-width: 92vw;
    border-radius: 28px;
    border: none;
  }

  .stories-tray {
    border: 1px solid var(--border-color);
    border-radius: 18px;
  }
}

@media (max-width: 600px) {
  .comments-sheet-backdrop.visible .comments-sheet-panel,
  .likelist-sheet-backdrop.visible .likelist-sheet-panel,
  .share-sheet-backdrop.visible .share-sheet-panel {
    transition: transform 0.46s cubic-bezier(0.32, 0.72, 0, 1), opacity 0.24s ease;
    box-shadow: 0 -8px 30px rgba(0, 0, 0, 0.25), 0 72px 0 var(--bg-elevated);
  }

  .share-sheet-backdrop.visible .share-sheet-panel {
    box-shadow: 0 72px 0 var(--bg-secondary);
  }
}

.settings-switch-slider {
  transition: background 0.3s ease;
}

.settings-switch-slider::before {
  transition: transform 0.38s cubic-bezier(0.3, 1.35, 0.5, 1);
}

.menu-action-btn,
.comment-ctx-btn,
.dm-ctx-item,
.sublist-user-row,
.story-viewer-list-row,
.add-source-option {
  transition: background-color 0.25s ease;
}

.pg-masonry-host {
  width: 100%;
  container-type: inline-size;
}

.pg-masonry {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 3px;
  width: 100%;
}

.pg-masonry > .profile-empty {
  grid-column: 1 / -1;
}

.pg-masonry > .pg-tile {
  border-radius: 6px;
}

@supports (width: 1cqw) {
  .pg-masonry {
    gap: 0 3px;
    grid-auto-flow: dense;
    grid-auto-rows: calc((100cqw - 6px) / 60);
  }

  .pg-masonry > .pg-tile {
    aspect-ratio: auto;
    height: calc(100% - 3px);
    grid-row: span var(--pg-h, 20);
  }

  .pg-masonry > .profile-empty {
    grid-row: span 24;
  }
}

.story-views-count {
  display: inline-flex;
  align-items: center;
  height: 24px;
  max-width: 0;
  overflow: hidden;
  font-size: 16px;
  font-weight: 600;
  line-height: 24px;
  letter-spacing: 0.01em;
  font-variant-numeric: tabular-nums;
  white-space: pre;
  text-shadow: 0 1px 4px rgba(0, 0, 0, 0.78);
  opacity: 0;
  transition: max-width 0.42s cubic-bezier(0.32, 0.72, 0, 1), margin 0.42s cubic-bezier(0.32, 0.72, 0, 1), opacity 0.26s ease;
}

.story-views-count.is-shown {
  max-width: 72px;
  margin: 0 3px 0 7px;
  opacity: 1;
}

.story-views-count.is-instant,
.story-views-count.is-instant * {
  transition: none;
}

.pg-roll-digit {
  display: inline-block;
  height: 24px;
  overflow: hidden;
}

.pg-roll-strip {
  display: block;
  transition: transform 0.6s cubic-bezier(0.22, 1, 0.36, 1);
}

.pg-roll-strip > span {
  display: block;
  height: 24px;
}

@media (min-width: 601px) {
  .comments-sheet-backdrop.visible .comments-sheet-panel,
  .likelist-sheet-backdrop.visible .likelist-sheet-panel,
  .share-sheet-backdrop.visible .share-sheet-panel {
    transition: transform 0.42s cubic-bezier(0.22, 1, 0.36, 1), opacity 0.24s ease;
  }

  #viewPostModal .post-view-modal-content {
    height: min(90dvh, 760px);
  }
}

body:has(.modal-backdrop.visible, .comments-sheet-backdrop.visible, .likelist-sheet-backdrop.visible, .share-sheet-backdrop.visible, .choosemusic-backdrop.visible, .story-viewer-backdrop.visible, .pics-modal.visible, .add-source-modal.visible) {
  overflow: hidden;
}

.top-bar-brand {
  display: flex;
  align-items: center;
  gap: 9px;
  font-size: 20px;
  font-weight: 800;
  letter-spacing: -0.6px;
  -webkit-tap-highlight-color: transparent;
}

.top-bar-brand svg {
  display: block;
  flex-shrink: 0;
}

.bottom-nav-item.active .nav-fill {
  fill: currentColor;
}

.bottom-nav-item.active svg {
  stroke-width: 2.4;
}

.bottom-nav-center svg {
  box-sizing: content-box;
  padding: 5px 12px;
  border-radius: 13px;
  background: var(--input-bg);
  color: var(--text-primary);
}

.pics-slide .pg-ambient::after {
  content: '';
  position: absolute;
  inset: 0;
  background: rgba(0, 0, 0, 0.3);
}

@media (min-width: 602px) {
  .bottom-nav {
    justify-content: center;
    gap: 44px;
  }
}

@media (min-width: 768px) {
  .pics-title {
    position: static;
    translate: none;
  }

  .pics-image {
    width: min(calc(100% - 200px), calc((100dvh - 40px) * var(--pics-ar, 1)));
    max-width: calc(100% - 200px);
    max-height: calc(100% - 40px);
  }

  .pics-bottom-info {
    left: max(0px, calc(50% - 580px));
    right: auto;
    width: min(420px, 50%);
    padding: 0 0 28px 20px;
  }

  .pics-side-bar {
    right: max(20px, calc(50% - 560px));
  }

  .pics-slide .pg-carousel-prev {
    left: max(28px, calc(50% - 552px));
  }

  .pics-slide .pg-carousel-next,
  .pics-carousel-counter {
    right: max(28px, calc(50% - 552px));
  }
}
`;
}


