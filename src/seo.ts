import { Env, User } from './types';
import { LangCode, getSitePreviewMeta } from './languages';
import { esc, safeJsonForScript, trustedScriptOpen } from './pages/layout';

export const CANONICAL_ORIGIN = 'https://photogramapp.com';

export const BRAND_ALTERNATE_NAMES = [
  'Photogram',
  'Фотограм',
  'Fotogram',
  'Фотограмм',
  'Fotogramm',
  'Photogram App',
  'photogramapp.com',
];

export const BRAND_KEYWORDS =
  'Photogram, Фотограм, Fotogram, Фотограмм, Fotogramm, photogramapp, photogramapp.com, www.photogramapp.com, photogram app, фотограм соцсеть, fotogram social';

export interface SeoPageOptions {
  canonicalPath?: string;
  indexable?: boolean;
  metaDescription?: string;
  keywords?: string;
  ogType?: 'website' | 'profile';
  ogTitle?: string;
  ogDescription?: string;
  ogImage?: string;
  ogImageAlt?: string;
  includeHreflang?: boolean;
  jsonLd?: Record<string, unknown> | null;
}

const OG_LOCALE_BY_LANG: Record<LangCode, string> = {
  ru: 'ru_RU',
  en: 'en_US',
  uz: 'uz_UZ',
  kz: 'kk_KZ',
};

export function getBrandHomeSeo(lang: LangCode): {
  title: string;
  description: string;
  keywords: string;
} {
  if (lang === 'en') {
    return {
      title: 'Photogram (Fotogram) — Share Photos, Stories, Music & Private Chat',
      description:
        'Photogram (Fotogram / Фотограм) is a fast social platform and end-to-end encrypted messenger to share photos, stories, music, and private messages at photogramapp.com.',
      keywords: BRAND_KEYWORDS,
    };
  }
  if (lang === 'uz') {
    return {
      title: 'Photogram (Fotogram) — Suratlar, hikoyalar, musiqa va messenjer',
      description:
        'Photogram (Fotogram / Фотограм) — suratlar, hikoyalar, musiqa va shifrlangan shaxsiy xabarlar almashish uchun zamonaviy ijtimoiy tarmoq (photogramapp.com).',
      keywords: BRAND_KEYWORDS,
    };
  }
  if (lang === 'kz') {
    return {
      title: 'Photogram (Фотограм) — Фото, оқиғалар, музыка және мессенджер',
      description:
        'Photogram (Фотограм / Fotogram) — фотосуреттермен, оқиғалармен, музыкамен және шифрланған жеке хабарламалармен бөлісетін заманауи әлеуметтік желі (photogramapp.com).',
      keywords: BRAND_KEYWORDS,
    };
  }
  return {
    title: 'Photogram (Фотограм) — фото, истории, музыка и мессенджер',
    description:
      'Photogram (Фотограм / Fotogram) — социальная сеть и мессенджер со сквозным шифрованием: делитесь фото, историями, музыкой и общайтесь приватно на photogramapp.com.',
    keywords: BRAND_KEYWORDS,
  };
}

export function buildWebSiteJsonLd(lang: LangCode): Record<string, unknown> {
  const home = getBrandHomeSeo(lang);
  return {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'Organization',
        '@id': `${CANONICAL_ORIGIN}/#organization`,
        name: 'Photogram',
        alternateName: BRAND_ALTERNATE_NAMES,
        url: `${CANONICAL_ORIGIN}/`,
        logo: {
          '@type': 'ImageObject',
          url: `${CANONICAL_ORIGIN}/icon.jpg`,
          width: 512,
          height: 512,
        },
      },
      {
        '@type': 'WebSite',
        '@id': `${CANONICAL_ORIGIN}/#website`,
        url: `${CANONICAL_ORIGIN}/`,
        name: 'Photogram',
        alternateName: BRAND_ALTERNATE_NAMES,
        description: home.description,
        inLanguage: ['ru', 'en', 'uz', 'kk'],
        publisher: {
          '@id': `${CANONICAL_ORIGIN}/#organization`,
        },
      },
      {
        '@type': 'WebApplication',
        '@id': `${CANONICAL_ORIGIN}/#webapp`,
        name: 'Photogram',
        alternateName: ['Фотограм', 'Fotogram', 'Photogram App'],
        url: `${CANONICAL_ORIGIN}/`,
        applicationCategory: 'SocialNetworkingApplication',
        operatingSystem: 'All',
        browserRequirements: 'Requires JavaScript and HTML5',
        description: home.description,
        image: `${CANONICAL_ORIGIN}/icon.jpg`,
        inLanguage: ['ru', 'en', 'uz', 'kk'],
        offers: {
          '@type': 'Offer',
          price: '0',
          priceCurrency: 'USD',
        },
      },
    ],
  };
}

export function getRegisterPageSeo(lang: LangCode, isAddMode: boolean): SeoPageOptions {
  if (isAddMode) {
    return { indexable: false };
  }
  const home = getBrandHomeSeo(lang);
  return {
    canonicalPath: '/register',
    indexable: true,
    includeHreflang: true,
    metaDescription: home.description,
    keywords: BRAND_KEYWORDS,
    jsonLd: buildWebSiteJsonLd(lang),
  };
}

export function getUserAcceptPageSeo(lang: LangCode): SeoPageOptions {
  const home = getBrandHomeSeo(lang);
  return {
    canonicalPath: '/useraccept',
    indexable: true,
    includeHreflang: true,
    metaDescription: home.description,
    keywords: BRAND_KEYWORDS,
    jsonLd: buildWebSiteJsonLd(lang),
  };
}

export function getProfilePageSeo(
  user: User,
  postsCount: number,
  followersCount: number,
  followingCount: number,
  lang: LangCode,
): { title: string; seo: SeoPageOptions } {
  const cleanUsername = String(user.username || '').trim();
  const cleanDisplay = String(user.display_name || cleanUsername).trim();
  const canonicalPath = `/u/${encodeURIComponent(cleanUsername.toLowerCase())}`;
  const canonicalUrl = `${CANONICAL_ORIGIN}${canonicalPath}`;
  const avatarUrl =
    user.avatar_key && String(user.avatar_key).startsWith('avatars/')
      ? `${CANONICAL_ORIGIN}/media/${encodeURIComponent(String(user.avatar_key))}`
      : `${CANONICAL_ORIGIN}/icon.jpg`;
  const bioSnippet = user.bio ? String(user.bio).replace(/\s+/g, ' ').trim().slice(0, 140) : '';

  let title = `${cleanDisplay} (@${cleanUsername}) — Photogram (Фотограм)`;
  let statsDesc = '';
  if (lang === 'en') {
    title = `${cleanDisplay} (@${cleanUsername}) • Photogram (Fotogram)`;
    statsDesc = `${followersCount} followers, ${followingCount} following, ${postsCount} posts — see photos and stories from ${cleanDisplay} (@${cleanUsername}) on Photogram.`;
  } else if (lang === 'uz') {
    title = `${cleanDisplay} (@${cleanUsername}) • Photogram (Fotogram)`;
    statsDesc = `${followersCount} obunachi, ${followingCount} obuna, ${postsCount} post — ${cleanDisplay} (@${cleanUsername}) Photogram sahifasi.`;
  } else if (lang === 'kz') {
    title = `${cleanDisplay} (@${cleanUsername}) — Photogram (Фотограм)`;
    statsDesc = `${followersCount} жазылушы, ${followingCount} жазылым, ${postsCount} жарияланым — ${cleanDisplay} (@${cleanUsername}) Photogram парақшасы.`;
  } else {
    statsDesc = `${followersCount} подписчиков, ${followingCount} подписок, ${postsCount} публикаций — фото и истории ${cleanDisplay} (@${cleanUsername}) в Photogram (Фотограм).`;
  }
  const fullDesc = bioSnippet ? `${bioSnippet} • ${statsDesc}` : statsDesc;

  const jsonLd: Record<string, unknown> = {
    '@context': 'https://schema.org',
    '@type': 'ProfilePage',
    url: canonicalUrl,
    name: title,
    description: fullDesc,
    isPartOf: {
      '@id': `${CANONICAL_ORIGIN}/#website`,
    },
    mainEntity: {
      '@type': 'Person',
      name: cleanDisplay,
      alternateName: `@${cleanUsername}`,
      identifier: cleanUsername,
      description: bioSnippet || undefined,
      image: avatarUrl,
      url: canonicalUrl,
      interactionStatistic: [
        {
          '@type': 'InteractionCounter',
          interactionType: 'https://schema.org/FollowAction',
          userInteractionCount: Math.max(0, Number(followersCount) || 0),
        },
        {
          '@type': 'InteractionCounter',
          interactionType: 'https://schema.org/WriteAction',
          userInteractionCount: Math.max(0, Number(postsCount) || 0),
        },
      ],
    },
  };

  return {
    title,
    seo: {
      canonicalPath,
      indexable: true,
      includeHreflang: true,
      metaDescription: fullDesc,
      keywords: `${cleanUsername}, ${cleanDisplay}, ${BRAND_KEYWORDS}`,
      ogType: 'profile',
      ogTitle: title,
      ogDescription: fullDesc,
      ogImage: avatarUrl,
      ogImageAlt: `${cleanDisplay} (@${cleanUsername})`,
      jsonLd,
    },
  };
}

function normalizeCanonicalPath(rawPath?: string): string {
  if (!rawPath || typeof rawPath !== 'string') return '';
  const trimmed = rawPath.trim();
  if (!trimmed.startsWith('/')) return `/${trimmed}`;
  return trimmed;
}

export function renderSeoHeadTags(
  seo: SeoPageOptions | undefined,
  lang: LangCode,
  defaultOgTitle: string,
  defaultOgDesc: string,
): string {
  const siteMeta = getSitePreviewMeta(lang);
  const indexable = Boolean(seo?.indexable);
  const robotsValue = indexable
    ? 'index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1'
    : 'noindex, nofollow';

  const cleanPath = normalizeCanonicalPath(seo?.canonicalPath);
  const canonicalUrl = cleanPath ? `${CANONICAL_ORIGIN}${cleanPath}` : '';
  const ogUrl = canonicalUrl || `${CANONICAL_ORIGIN}/`;
  const metaDesc = seo?.metaDescription || defaultOgDesc || siteMeta.description;
  const ogTitle = seo?.ogTitle || defaultOgTitle || siteMeta.title;
  const ogDesc = seo?.ogDescription || defaultOgDesc || siteMeta.description;
  const ogType = seo?.ogType || 'website';
  const ogImage = seo?.ogImage || `${CANONICAL_ORIGIN}/icon.jpg`;
  const ogImageAlt = seo?.ogImageAlt || 'Photogram';
  const primaryLocale = OG_LOCALE_BY_LANG[lang] || 'ru_RU';
  const altLocales = (Object.values(OG_LOCALE_BY_LANG) as string[]).filter((loc) => loc !== primaryLocale);

  const lines: string[] = [
    `<meta name="robots" content="${robotsValue}">`,
    `<meta name="googlebot" content="${robotsValue}">`,
    `<meta name="yandex" content="${indexable ? 'index, follow' : 'noindex, nofollow'}">`,
    `<meta name="description" content="${esc(metaDesc)}">`,
  ];

  if (seo?.keywords) {
    lines.push(`<meta name="keywords" content="${esc(seo.keywords)}">`);
  }
  if (canonicalUrl) {
    lines.push(`<link rel="canonical" href="${esc(canonicalUrl)}">`);
  }
  if (indexable && seo?.includeHreflang && canonicalUrl) {
    const joiner = canonicalUrl.includes('?') ? '&' : '?';
    lines.push(`<link rel="alternate" hreflang="x-default" href="${esc(canonicalUrl)}">`);
    lines.push(`<link rel="alternate" hreflang="ru" href="${esc(`${canonicalUrl}${joiner}hl=ru`)}">`);
    lines.push(`<link rel="alternate" hreflang="en" href="${esc(`${canonicalUrl}${joiner}hl=en`)}">`);
    lines.push(`<link rel="alternate" hreflang="uz" href="${esc(`${canonicalUrl}${joiner}hl=uz`)}">`);
    lines.push(`<link rel="alternate" hreflang="kk" href="${esc(`${canonicalUrl}${joiner}hl=kz`)}">`);
  }

  lines.push(`<meta property="og:type" content="${esc(ogType)}">`);
  lines.push(`<meta property="og:site_name" content="Photogram">`);
  lines.push(`<meta property="og:locale" content="${primaryLocale}">`);
  for (const altLoc of altLocales) {
    lines.push(`<meta property="og:locale:alternate" content="${altLoc}">`);
  }
  lines.push(`<meta property="og:url" content="${esc(ogUrl)}">`);
  lines.push(`<meta property="og:title" content="${esc(ogTitle)}">`);
  lines.push(`<meta property="og:description" content="${esc(ogDesc)}">`);
  lines.push(`<meta property="og:image" content="${esc(ogImage)}">`);
  lines.push(`<meta property="og:image:alt" content="${esc(ogImageAlt)}">`);
  if (ogImage === `${CANONICAL_ORIGIN}/icon.jpg`) {
    lines.push(`<meta property="og:image:type" content="image/jpeg">`);
    lines.push(`<meta property="og:image:width" content="512">`);
    lines.push(`<meta property="og:image:height" content="512">`);
  }
  lines.push(`<meta name="twitter:card" content="summary">`);
  lines.push(`<meta name="twitter:title" content="${esc(ogTitle)}">`);
  lines.push(`<meta name="twitter:description" content="${esc(ogDesc)}">`);
  lines.push(`<meta name="twitter:image" content="${esc(ogImage)}">`);

  if (seo?.jsonLd) {
    lines.push(`${trustedScriptOpen('type="application/ld+json"')}${safeJsonForScript(seo.jsonLd)}</script>`);
  }

  return lines.join('\n');
}

export function buildRobotsTxt(): string {
  const disallowRules = [
    'Disallow: /api/',
    'Disallow: /auth/',
    'Disallow: /feed',
    'Disallow: /explore',
    'Disallow: /messages',
    'Disallow: /requests',
    'Disallow: /settings',
    'Disallow: /notifications',
    'Disallow: /activity',
    'Disallow: /accountlist',
    'Disallow: /publishpost',
    'Disallow: /publishmenu',
    'Disallow: /publishstories',
    'Disallow: /editpost/',
    'Disallow: /offline',
    'Disallow: /profile',
  ];

  const allowRules = [
    'Allow: /',
    'Allow: /register',
    'Allow: /useraccept',
    'Allow: /u/',
    'Allow: /app.css',
    'Allow: /icon.svg',
    'Allow: /icon.jpg',
    'Allow: /manifest.webmanifest',
  ];

  return [
    'User-agent: *',
    ...allowRules,
    ...disallowRules,
    '',
    'User-agent: Googlebot',
    ...allowRules,
    ...disallowRules,
    '',
    'User-agent: Yandex',
    ...allowRules,
    ...disallowRules,
    'Clean-param: from&post&comment&comments /u/',
    '',
    `Host: ${CANONICAL_ORIGIN}`,
    `Sitemap: ${CANONICAL_ORIGIN}/sitemap.xml`,
    '',
  ].join('\n');
}

function escapeXml(str: string): string {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

function formatIsoDate(raw?: string | null): string {
  if (!raw) return new Date().toISOString().slice(0, 10);
  try {
    const s = String(raw).trim();
    const d = new Date(s.includes('T') ? (s.endsWith('Z') ? s : `${s}Z`) : `${s.replace(' ', 'T')}Z`);
    if (!isNaN(d.getTime())) return d.toISOString().slice(0, 10);
  } catch {}
  return new Date().toISOString().slice(0, 10);
}

function renderSitemapUrlEntry(
  path: string,
  priority: string,
  changefreq: string,
  lastmod?: string,
): string {
  const loc = `${CANONICAL_ORIGIN}${path}`;
  const joiner = loc.includes('?') ? '&' : '?';
  const lastmodTag = lastmod ? `\n    <lastmod>${escapeXml(lastmod)}</lastmod>` : '';
  return `  <url>
    <loc>${escapeXml(loc)}</loc>${lastmodTag}
    <changefreq>${changefreq}</changefreq>
    <priority>${priority}</priority>
    <xhtml:link rel="alternate" hreflang="x-default" href="${escapeXml(loc)}"/>
    <xhtml:link rel="alternate" hreflang="ru" href="${escapeXml(`${loc}${joiner}hl=ru`)}"/>
    <xhtml:link rel="alternate" hreflang="en" href="${escapeXml(`${loc}${joiner}hl=en`)}"/>
    <xhtml:link rel="alternate" hreflang="uz" href="${escapeXml(`${loc}${joiner}hl=uz`)}"/>
    <xhtml:link rel="alternate" hreflang="kk" href="${escapeXml(`${loc}${joiner}hl=kz`)}"/>
  </url>`;
}

export async function buildSitemapXml(env: Env): Promise<string> {
  const today = new Date().toISOString().slice(0, 10);
  const entries: string[] = [
    renderSitemapUrlEntry('/', '1.0', 'daily', today),
    renderSitemapUrlEntry('/register', '0.8', 'monthly', today),
    renderSitemapUrlEntry('/useraccept', '0.5', 'monthly', today),
  ];

  try {
    const rows = await env.DB.prepare(
      'SELECT username, created_at FROM users WHERE username IS NOT NULL ORDER BY is_verified DESC, id ASC LIMIT 1000',
    ).all<{ username: string; created_at?: string | null }>();
    for (const r of rows.results || []) {
      const uname = String(r.username || '').trim().toLowerCase();
      if (!uname || !/^[a-z0-9._]{1,30}$/.test(uname)) continue;
      entries.push(
        renderSitemapUrlEntry(`/u/${encodeURIComponent(uname)}`, '0.7', 'weekly', formatIsoDate(r.created_at)),
      );
    }
  } catch {}

  return [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">',
    ...entries,
    '</urlset>',
  ].join('\n');
}
