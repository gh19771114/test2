import type { AppLanguage } from '@/lib/locale-translations'
import type { HomeLocale } from '@/lib/i18n-home-seo'

export type LocalePrefix = '/jp' | '/en' | '/zh-cn' | '/zh-tw' | '/zh-hk'

export type LocaleRouteInfo = {
  prefix: LocalePrefix
  language: AppLanguage
  homeLocale: HomeLocale
  htmlLang: string
  ogLocale: string
  hreflang: string
  homeLabel: string
}

export const LOCALE_ROUTE_TABLE: readonly LocaleRouteInfo[] = [
  {
    prefix: '/jp',
    language: 'ja',
    homeLocale: 'ja',
    htmlLang: 'ja',
    ogLocale: 'ja_JP',
    hreflang: 'ja',
    homeLabel: 'ホーム',
  },
  {
    prefix: '/en',
    language: 'en',
    homeLocale: 'en',
    htmlLang: 'en',
    ogLocale: 'en_US',
    hreflang: 'en',
    homeLabel: 'Home',
  },
  {
    prefix: '/zh-cn',
    language: 'zh',
    homeLocale: 'zh-cn',
    htmlLang: 'zh-CN',
    ogLocale: 'zh_CN',
    hreflang: 'zh-CN',
    homeLabel: '首页',
  },
  {
    prefix: '/zh-tw',
    language: 'zh-TW',
    homeLocale: 'zh-tw',
    htmlLang: 'zh-TW',
    ogLocale: 'zh_TW',
    hreflang: 'zh-TW',
    homeLabel: '首頁',
  },
  {
    prefix: '/zh-hk',
    language: 'zh-HK',
    homeLocale: 'zh-hk',
    htmlLang: 'zh-HK',
    ogLocale: 'zh_HK',
    hreflang: 'zh-HK',
    homeLabel: '首頁',
  },
] as const

const BY_PREFIX = new Map<string, LocaleRouteInfo>(
  LOCALE_ROUTE_TABLE.map((item) => [item.prefix, item])
)

const BY_LANGUAGE = new Map<AppLanguage, LocaleRouteInfo>(
  LOCALE_ROUTE_TABLE.map((item) => [item.language, item])
)

export function getLocaleInfoByLanguage(language: AppLanguage): LocaleRouteInfo {
  return BY_LANGUAGE.get(language) ?? LOCALE_ROUTE_TABLE[0]
}

export function languageToPrefix(language: AppLanguage): LocalePrefix {
  return getLocaleInfoByLanguage(language).prefix
}

export function normalizeRoutePath(pathname: string): string {
  if (!pathname || pathname === '/') return '/'
  const noQuery = pathname.split('?')[0]?.split('#')[0] ?? '/'
  if (!noQuery || noQuery === '/') return '/'
  const withLeading = noQuery.startsWith('/') ? noQuery : `/${noQuery}`
  return withLeading.replace(/\/+$/, '') || '/'
}

export type ParsedLocalePath = {
  localeInfo: LocaleRouteInfo | null
  prefix: LocalePrefix | null
  language: AppLanguage | null
  homeLocale: HomeLocale | null
  htmlLang: string | null
  /** 去掉语言前缀后的内部路径；五语言首页为 '/'，内页为 '/encyclopedia/...' */
  innerPath: string
  /** 是否为五语言首页之一 */
  isHome: boolean
}

export function parseLocalePath(pathname: string | null | undefined): ParsedLocalePath {
  const normalized = normalizeRoutePath(pathname || '/')

  for (const item of LOCALE_ROUTE_TABLE) {
    if (normalized === item.prefix) {
      return {
        localeInfo: item,
        prefix: item.prefix,
        language: item.language,
        homeLocale: item.homeLocale,
        htmlLang: item.htmlLang,
        innerPath: '/',
        isHome: true,
      }
    }
    if (normalized.startsWith(`${item.prefix}/`)) {
      const rest = normalized.slice(item.prefix.length) || '/'
      return {
        localeInfo: item,
        prefix: item.prefix,
        language: item.language,
        homeLocale: item.homeLocale,
        htmlLang: item.htmlLang,
        innerPath: rest,
        isHome: false,
      }
    }
  }

  return {
    localeInfo: null,
    prefix: null,
    language: null,
    homeLocale: null,
    htmlLang: null,
    innerPath: normalized,
    isHome: false,
  }
}

export function stripLocalePrefix(pathname: string | null | undefined): string {
  return parseLocalePath(pathname).innerPath
}

const NON_LOCALIZABLE_PREFIXES = ['/api/', '/_next/', '/imgs/', '/fonts/', '/videos/']
/** 仅保留单一规范 URL 的日文法定方针页 */
const NON_LOCALIZABLE_EXACT_PATHS = new Set(['/customer-harassment'])

export function isNonLocalizablePath(pathname: string): boolean {
  const clean = normalizeRoutePath(pathname)
  if (NON_LOCALIZABLE_EXACT_PATHS.has(clean)) return true
  return NON_LOCALIZABLE_PREFIXES.some((prefix) => clean.startsWith(prefix))
}

/**
 * 为站内相对路径加上当前语言前缀，保持 hash 与 query 不变。
 * 外链、锚点、API、静态资源及单一语言方针页（/customer-harassment）直接原样返回。
 */
export function localizePath(href: string, language: AppLanguage): string {
  if (!href) return languageToPrefix(language)
  if (
    href.startsWith('#') ||
    href.startsWith('http://') ||
    href.startsWith('https://') ||
    href.startsWith('mailto:') ||
    href.startsWith('tel:')
  ) {
    return href
  }

  const hashIdx = href.indexOf('#')
  const hash = hashIdx >= 0 ? href.slice(hashIdx) : ''
  const beforeHash = hashIdx >= 0 ? href.slice(0, hashIdx) : href

  const queryIdx = beforeHash.indexOf('?')
  const query = queryIdx >= 0 ? beforeHash.slice(queryIdx) : ''
  const pathPart = queryIdx >= 0 ? beforeHash.slice(0, queryIdx) : beforeHash

  if (!pathPart) {
    return `${languageToPrefix(language)}${query}${hash}`
  }

  const parsed = parseLocalePath(pathPart)
  if (isNonLocalizablePath(parsed.innerPath)) {
    return `${parsed.innerPath}${query}${hash}`
  }

  const prefix = languageToPrefix(language)
  const targetPath = parsed.innerPath === '/' ? prefix : `${prefix}${parsed.innerPath}`
  return `${targetPath}${query}${hash}`
}

/**
 * 在任意页面切换语言时，将当前 pathname 转换为目标语言的对应路径。
 */
export function switchLocaleInPath(pathname: string | null | undefined, targetLanguage: AppLanguage): string {
  const parsed = parseLocalePath(pathname || '/')
  if (isNonLocalizablePath(parsed.innerPath)) return parsed.innerPath
  const prefix = languageToPrefix(targetLanguage)
  if (parsed.innerPath === '/') return prefix
  return `${prefix}${parsed.innerPath}`
}

export function getLocaleInfoFromPrefix(prefix: string): LocaleRouteInfo | null {
  return BY_PREFIX.get(prefix) ?? null
}
