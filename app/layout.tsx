import type { Metadata, Viewport } from 'next'
import { headers } from 'next/headers'
import './globals.css'
import { Inter, Noto_Sans_JP, Noto_Sans_SC, Noto_Sans_TC } from 'next/font/google'
import { LanguageProvider } from '@/contexts/LanguageContext'
import { BreadcrumbStructuredData } from '@/components/BreadcrumbStructuredData'
import { PerformanceMeasureGuard } from '@/components/PerformanceMeasureGuard'
import { SITE_URL, buildHomeMetadata } from '@/lib/i18n-home-seo'
import { parseLocalePath, getLocaleInfoByLanguage } from '@/lib/locale-routing'
import { buildInnerPageMetadata, getLocalizedOrganizationDescription } from '@/lib/page-seo'
import type { AppLanguage } from '@/lib/locale-translations'

type SiteLocale = AppLanguage

function getLocaleFromAcceptLanguage(acceptLanguage: string): SiteLocale {
  const t = acceptLanguage.trim()
  if (!t) return 'zh'
  const lower = t.toLowerCase()
  if (lower.includes('zh-hk') || lower.includes('zh-hant-hk')) return 'zh-HK'
  if (lower.includes('zh-tw') || lower.includes('zh-hant-tw')) return 'zh-TW'
  if (lower.includes('zh-cn') || lower.includes('zh-hans')) return 'zh'
  if (lower.includes('zh')) return 'zh'
  if (lower.includes('ja')) return 'ja'
  if (lower.includes('en')) return 'en'
  return 'zh'
}

const COOKIE_LOCALE = 'NEXT_LOCALE'
const VALID_LOCALES: SiteLocale[] = ['zh', 'zh-TW', 'zh-HK', 'ja', 'en']

function resolveFallbackLocale(headersList: Headers): SiteLocale {
  const cookie = headersList.get('cookie') || ''
  const match = cookie.match(new RegExp(`${COOKIE_LOCALE}=([^;]+)`))
  const fromCookie = match?.[1]?.trim()
  if (fromCookie && VALID_LOCALES.includes(fromCookie as SiteLocale)) {
    return fromCookie as SiteLocale
  }
  const acceptLanguage = headersList.get('accept-language') || ''
  return getLocaleFromAcceptLanguage(acceptLanguage)
}

async function resolveRequestLocale() {
  const headersList = await headers()
  const pathname = headersList.get('x-pathname') || '/'
  const parsed = parseLocalePath(pathname)
  const locale: SiteLocale =
    parsed.innerPath === '/customer-harassment' ||
    parsed.innerPath === '/news/2026-07-09-impersonation-email-alert'
      ? 'ja'
      : parsed.language ?? resolveFallbackLocale(headersList)
  const localeInfo = getLocaleInfoByLanguage(locale)
  return { pathname, parsed, locale, localeInfo }
}

const inter = Inter({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700'],
  display: 'swap',
  variable: '--font-inter',
})

const notoSansSc = Noto_Sans_SC({
  weight: ['400', '500', '600', '700'],
  display: 'swap',
  preload: false,
  variable: '--font-noto-sans-sc',
})

const notoSansTc = Noto_Sans_TC({
  weight: ['400', '500', '600', '700'],
  display: 'swap',
  preload: false,
  variable: '--font-noto-sans-tc',
})

const notoSansJp = Noto_Sans_JP({
  weight: ['400', '500', '600', '700'],
  display: 'swap',
  preload: false,
  variable: '--font-noto-sans-jp',
})

const FONT_VARIABLES = `${inter.variable} ${notoSansSc.variable} ${notoSansTc.variable} ${notoSansJp.variable}`

const COMPANY_PHONE = '+81-3-6661-7745'
const COMPANY_FAX = '+81-3-6661-7744'
const COMPANY_EMAIL = 'info@bournmark.jp'

const organizationAddress = {
  '@type': 'PostalAddress',
  addressCountry: 'JP',
  addressRegion: '東京都',
  addressLocality: '中央区',
  streetAddress: '日本橋人形町1-2-12 Bourn Mark Ningyocho BLD. 2F',
} as const

const OPENING_HOURS_SPEC = {
  '@type': 'OpeningHoursSpecification',
  dayOfWeek: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'],
  opens: '10:00',
  closes: '18:00',
} as const

const ORGANIZATION_ID = `${SITE_URL}/#organization`

function buildStructuredData(locale: SiteLocale) {
  const desc = getLocalizedOrganizationDescription(locale)
  const organizationJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'Organization',
    '@id': ORGANIZATION_ID,
    name: 'Bourn Mark',
    legalName: '株式会社ボーンマーク',
    alternateName: ['株式会社ボーンマーク', '川雨流痕', 'Bourn Mark'],
    url: SITE_URL,
    description: desc,
    logo: `${SITE_URL}/imgs/logo-icon.png`,
    image: `${SITE_URL}/imgs/logo-icon.png`,
    telephone: COMPANY_PHONE,
    faxNumber: COMPANY_FAX,
    email: COMPANY_EMAIL,
    address: organizationAddress,
    openingHoursSpecification: OPENING_HOURS_SPEC,
    contactPoint: {
      '@type': 'ContactPoint',
      telephone: COMPANY_PHONE,
      email: COMPANY_EMAIL,
      contactType: 'customer service',
      areaServed: ['JP', 'TW', 'HK', 'CN'],
      availableLanguage: ['Japanese', 'Chinese', 'English'],
      hoursAvailable: OPENING_HOURS_SPEC,
    },
    sameAs: [
      'https://www.facebook.com/bournmarkjapan/',
      'https://www.youtube.com/@bournmark',
      'https://line.me/ti/p/ErxgTcaKMx',
    ],
  }

  const localBusinessJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'RealEstateAgent',
    name: 'Bourn Mark',
    legalName: '株式会社ボーンマーク',
    url: SITE_URL,
    description: desc,
    telephone: COMPANY_PHONE,
    faxNumber: COMPANY_FAX,
    email: COMPANY_EMAIL,
    address: organizationAddress,
    openingHoursSpecification: OPENING_HOURS_SPEC,
    logo: `${SITE_URL}/imgs/logo-icon.png`,
    image: `${SITE_URL}/imgs/logo-icon.png`,
  }

  const websiteJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'WebSite',
    name: '株式会社ボーンマーク Bourn Mark',
    alternateName: ['Bourn Mark', '川雨流痕'],
    url: SITE_URL,
    description: desc,
    publisher: { '@id': ORGANIZATION_ID },
    inLanguage: ['ja', 'zh-Hans', 'zh-Hant', 'en'],
  }

  return { organizationJsonLd, localBusinessJsonLd, websiteJsonLd }
}

export async function generateMetadata(): Promise<Metadata> {
  const { parsed, locale } = await resolveRequestLocale()

  const baseIcons: Metadata = {
    metadataBase: new URL(SITE_URL),
    authors: [{ name: '株式会社ボーンマーク Bourn Mark' }],
    icons: {
      icon: '/imgs/logo-icon.png',
      shortcut: '/imgs/logo-icon.png',
      apple: '/imgs/logo-icon.png',
    },
  }

  if (parsed.isHome && parsed.homeLocale) {
    return {
      ...baseIcons,
      ...buildHomeMetadata(parsed.homeLocale),
    }
  }

  return {
    ...baseIcons,
    ...buildInnerPageMetadata(parsed.innerPath, locale),
  }
}

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  maximumScale: 1,
  minimumScale: 1,
  userScalable: false,
  viewportFit: 'cover',
}

export default async function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const { locale, localeInfo } = await resolveRequestLocale()
  const { organizationJsonLd, localBusinessJsonLd, websiteJsonLd } = buildStructuredData(locale)

  return (
    <html lang={localeInfo.htmlLang} className={FONT_VARIABLES} suppressHydrationWarning>
      <head>
        <script
          type="application/ld+json"
          // eslint-disable-next-line react/no-danger
          dangerouslySetInnerHTML={{ __html: JSON.stringify(organizationJsonLd) }}
        />
        <script
          type="application/ld+json"
          // eslint-disable-next-line react/no-danger
          dangerouslySetInnerHTML={{ __html: JSON.stringify(localBusinessJsonLd) }}
        />
        <script
          type="application/ld+json"
          // eslint-disable-next-line react/no-danger
          dangerouslySetInnerHTML={{ __html: JSON.stringify(websiteJsonLd) }}
        />
      </head>
      <body
        className="antialiased font-sans"
        suppressHydrationWarning
      >
        <LanguageProvider initialLocale={locale}>
          <PerformanceMeasureGuard />
          <BreadcrumbStructuredData />
          {children}
        </LanguageProvider>
      </body>
    </html>
  )
}
