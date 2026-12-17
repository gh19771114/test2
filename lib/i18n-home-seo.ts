import type { Metadata } from 'next'

/** 首页五套内容与 SEO 配置键；日语对应站点路径为 /jp（见 canonicalPath） */
export type HomeLocale = 'ja' | 'en' | 'zh-cn' | 'zh-tw' | 'zh-hk'

export const SITE_URL = 'https://bournmark.com'

export const HOME_LOCALES: HomeLocale[] = ['ja', 'en', 'zh-cn', 'zh-tw', 'zh-hk']

export type HomeSeoConfig = {
  title: string
  description: string
  keywords: string[]
  htmlLang: string
  canonicalPath: string
  ogLocale: string
  webPageInLanguage: string
}

const KEYWORDS_JA = [
  'ボーンマーク',
  '株式会社ボーンマーク',
  'Bourn Mark',
  '川雨流痕',
  '公式サイト',
  '日本不動産',
  '不動産売買',
  '不動産管理',
  '不動産仲介',
  '投資用不動産',
  '東京不動産',
]

const KEYWORDS_EN = [
  'Bourn Mark',
  'Bournmark',
  'Japan real estate',
  'Tokyo property',
  'Property management',
  'Real estate investment',
  'Japan property sales',
]

const KEYWORDS_ZH_CN = [
  'Bourn Mark',
  'BournMark',
  '川雨流痕',
  '日本不动产',
  '日本房产',
  '买卖中介',
  '物业管理',
  '投资顾问',
  '东京房产',
]

const KEYWORDS_ZH_TW = [
  '東京買房',
  '日本買房',
  '日本不動產仲介',
  '日本包租代管',
  '日本物業管理',
  '東京置產',
  '日本房地產投資',
  'Bourn Mark',
  '川雨流痕',
  '株式会社ボーンマーク',
]

const KEYWORDS_ZH_HK = [
  '東京買樓',
  '日本買樓',
  '日本物業管理',
  '日本放租管理',
  '日本地產代理',
  '日本不動產',
  'Bourn Mark',
  '川雨流痕',
  '株式会社ボーンマーク',
]

export const HOME_SEO: Record<HomeLocale, HomeSeoConfig> = {
  ja: {
    title: '株式会社ボーンマーク（Bourn Mark）｜東京の不動産売買仲介・投資用物件管理',
    description:
      '株式会社ボーンマーク（Bourn Mark／川雨流痕）は、東京を中心に日本の不動産売買仲介、投資用物件の管理、資産バリューアップおよび海外企業の日本進出支援を提供します。',
    keywords: KEYWORDS_JA,
    htmlLang: 'ja',
    canonicalPath: '/jp',
    ogLocale: 'ja_JP',
    webPageInLanguage: 'ja',
  },
  en: {
    title: 'Tokyo Real Estate Sales, Investment & Property Management | Bourn Mark Japan',
    description:
      'Bourn Mark Co., Ltd. provides Tokyo real estate brokerage, investment property management, asset value-up, and Japan market-entry advisory for overseas investors.',
    keywords: KEYWORDS_EN,
    htmlLang: 'en',
    canonicalPath: '/en',
    ogLocale: 'en_US',
    webPageInLanguage: 'en',
  },
  'zh-cn': {
    title: '东京买房・日本不动产买卖中介与投资物业管理｜Bourn Mark 川雨流痕',
    description:
      '川雨流痕（Bourn Mark／株式会社ボーンマーク）深耕东京不动产，为个人与企业投资者提供日本买房买卖中介、投资物业托管、资产增值与企业赴日落地一站式服务。',
    keywords: KEYWORDS_ZH_CN,
    htmlLang: 'zh-CN',
    canonicalPath: '/zh-cn',
    ogLocale: 'zh_CN',
    webPageInLanguage: 'zh-CN',
  },
  'zh-tw': {
    title: '東京買房・日本不動產仲介與包租代管｜Bourn Mark 川雨流痕',
    description:
      'Bourn Mark（株式会社ボーンマーク／川雨流痕）深耕東京不動產十餘年，專為台灣與海外投資人提供日本買房仲介、投資物業管理、包租代管及企業赴日落地一站式服務。',
    keywords: KEYWORDS_ZH_TW,
    htmlLang: 'zh-TW',
    canonicalPath: '/zh-tw',
    ogLocale: 'zh_TW',
    webPageInLanguage: 'zh-TW',
  },
  'zh-hk': {
    title: '東京買樓・日本物業買賣及放租管理｜Bourn Mark 川雨流痕',
    description:
      'Bourn Mark（株式会社ボーンマーク／川雨流痕）紮根東京地產市場，為香港及海外買家提供日本買樓代理、投資物業放租管理、資產增值及企業進駐日本一站式支援。',
    keywords: KEYWORDS_ZH_HK,
    htmlLang: 'zh-HK',
    canonicalPath: '/zh-hk',
    ogLocale: 'zh_HK',
    webPageInLanguage: 'zh-HK',
  },
}

export function hreflangAlternateLanguages(innerPath = '/'): Record<string, string> {
  const isHome = !innerPath || innerPath === '/'
  const cleanInner = isHome ? '' : innerPath.startsWith('/') ? innerPath : `/${innerPath}`
  const langs: Record<string, string> = {
    ja: `${SITE_URL}/jp${cleanInner}`,
    en: `${SITE_URL}/en${cleanInner}`,
    'zh-CN': `${SITE_URL}/zh-cn${cleanInner}`,
    'zh-TW': `${SITE_URL}/zh-tw${cleanInner}`,
  }
  // 仅五语言首页保留 zh-HK 独立版本；内页繁中版本统一收口至 zh-TW，避免港台内页高度相似互相判重
  if (isHome) {
    langs['zh-HK'] = `${SITE_URL}/zh-hk`
  }
  langs['x-default'] = `${SITE_URL}/jp${cleanInner}`
  return langs
}

export function buildHomeMetadata(locale: HomeLocale): Metadata {
  const c = HOME_SEO[locale]
  const canonical = `${SITE_URL}${c.canonicalPath}`
  return {
    title: { absolute: c.title },
    description: c.description,
    keywords: c.keywords,
    alternates: {
      canonical,
      languages: hreflangAlternateLanguages('/'),
    },
    openGraph: {
      title: c.title,
      description: c.description,
      type: 'website',
      siteName: '株式会社ボーンマーク Bourn Mark 川雨流痕',
      url: canonical,
      locale: c.ogLocale,
      images: [
        {
          url: '/imgs/og-share.png',
          width: 1200,
          height: 630,
          alt: '株式会社ボーンマーク Bourn Mark 川雨流痕',
        },
      ],
    },
    twitter: {
      card: 'summary_large_image',
      title: c.title,
      description: c.description,
      images: ['/imgs/og-share.png'],
    },
    robots: { index: true, follow: true },
    authors: [{ name: '株式会社ボーンマーク Bourn Mark 川雨流痕' }],
  }
}

const ORGANIZATION_ID = `${SITE_URL}/#organization`

export function homeWebPageJsonLd(locale: HomeLocale) {
  const c = HOME_SEO[locale]
  const pageUrl = `${SITE_URL}${c.canonicalPath}`
  return {
    '@context': 'https://schema.org',
    '@type': 'WebPage',
    '@id': `${pageUrl}#webpage`,
    url: pageUrl,
    name: c.title,
    inLanguage: c.webPageInLanguage,
    mainEntity: { '@id': ORGANIZATION_ID },
  }
}
