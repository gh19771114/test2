import type { MetadataRoute } from 'next'
import { headers } from 'next/headers'

import { encyclopediaEntries, latestNews } from '@/lib/knowledge'
import { caseDates, caseIds } from '@/lib/casesData'
import { maimaiAllPropertyCards } from '@/app/maimai/propertiesData'
import { LOCALE_ROUTE_TABLE, normalizeRoutePath } from '@/lib/locale-routing'

export const dynamic = 'force-dynamic'
export const revalidate = 3600

/** 固定基准日期（对应 2026-12-08 最新发布版本），避免每次抓取都输出动态 new Date() */
const STATIC_CONTENT_LASTMOD = new Date(Date.UTC(2026, 11, 8))

async function getBaseUrl() {
  try {
    const h = await headers()
    const host = h.get('x-forwarded-host') || h.get('host')
    const proto = h.get('x-forwarded-proto') || 'https'
    if (host) return `${proto}://${host}`.replace(/\/+$/, '')
  } catch {
    // ignore
  }

  const raw =
    process.env.NEXT_PUBLIC_SITE_URL ||
    process.env.SITE_URL ||
    (process.env.VERCEL_URL ? `https://${process.env.VERCEL_URL}` : '') ||
    'https://bournmark.com'

  return raw.replace(/\/+$/, '')
}

function parseLooseDate(input: string | undefined): Date | undefined {
  if (!input) return undefined
  const normalized = input.trim().replace(/\//g, '-')
  const parts = normalized.split('-').filter(Boolean)
  if (parts.length === 0) return undefined

  const y = Number(parts[0])
  const m = parts.length >= 2 ? Number(parts[1]) : 1
  const d = parts.length >= 3 ? Number(parts[2]) : 1
  if (!Number.isFinite(y) || !Number.isFinite(m) || !Number.isFinite(d)) return undefined

  const dt = new Date(Date.UTC(y, Math.max(1, m) - 1, Math.max(1, d)))
  if (Number.isNaN(dt.getTime())) return undefined
  return dt
}

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const baseUrl = await getBaseUrl()

  const items: MetadataRoute.Sitemap = []
  const seen = new Set<string>()

  const buildAlternates = (innerPath: string, allowedLanguages?: string[]) => {
    const clean = normalizeRoutePath(innerPath)
    const isHome = clean === '/'
    const suffix = isHome ? '' : clean
    const defaultLocales = isHome
      ? LOCALE_ROUTE_TABLE
      : LOCALE_ROUTE_TABLE.filter((loc) => loc.language !== 'zh-HK')
    const locales = allowedLanguages?.length
      ? defaultLocales.filter((loc) => allowedLanguages.includes(loc.language))
      : defaultLocales

    const languages: Record<string, string> = {}
    for (const loc of locales) {
      languages[loc.hreflang] = `${baseUrl}${loc.prefix}${suffix}`
    }
    if (!allowedLanguages?.length || allowedLanguages.includes('ja')) {
      languages['x-default'] = `${baseUrl}/jp${suffix}`
    }
    return { languages }
  }

  const addSingleUrl = (
    path: string,
    opts?: {
      lastModified?: Date
      changeFrequency?: MetadataRoute.Sitemap[number]['changeFrequency']
      priority?: number
    }
  ) => {
    const url = new URL(path, baseUrl).toString()
    if (seen.has(url)) return
    seen.add(url)
    items.push({
      url,
      lastModified: opts?.lastModified || STATIC_CONTENT_LASTMOD,
      changeFrequency: opts?.changeFrequency,
      priority: opts?.priority,
    })
  }

  /**
   * 为每一个可索引内容路径输出对应语种的前缀 URL（/jp、/en、/zh-cn、/zh-tw、/zh-hk），
   * 并附带多语言 alternates（若条目限定 displayLocales 如仅日文公告，则仅输出对应语种）。
   */
  const addMultilingualRoute = (
    innerPath: string,
    opts?: {
      lastModified?: Date
      changeFrequency?: MetadataRoute.Sitemap[number]['changeFrequency']
      priority?: number
      allowedLanguages?: string[]
    }
  ) => {
    const clean = normalizeRoutePath(innerPath)
    const isHome = clean === '/'
    const suffix = isHome ? '' : clean
    // 首页保留全部 5 语种（含差异化香港首页 /zh-hk）；内页仅输出 4 套主语种（jp/en/zh-cn/zh-tw），避免 /zh-hk 与 /zh-tw 内页重复竞争
    const defaultLocales = isHome
      ? LOCALE_ROUTE_TABLE
      : LOCALE_ROUTE_TABLE.filter((loc) => loc.language !== 'zh-HK')
    const locales = opts?.allowedLanguages?.length
      ? defaultLocales.filter((loc) => opts.allowedLanguages!.includes(loc.language))
      : defaultLocales
    const alternates = locales.length > 1 ? buildAlternates(clean, opts?.allowedLanguages) : undefined
    const lastModified = opts?.lastModified || STATIC_CONTENT_LASTMOD

    for (const loc of locales) {
      const url = `${baseUrl}${loc.prefix}${suffix}`
      if (seen.has(url)) continue
      seen.add(url)

      items.push({
        url,
        lastModified,
        changeFrequency: opts?.changeFrequency,
        priority: opts?.priority,
        ...(alternates ? { alternates } : {}),
      })
    }
  }

  // 1. 五语言首页（不将 307 重定向的根路径 / 列入 sitemap）
  addMultilingualRoute('/', { changeFrequency: 'weekly', priority: 1 })

  // 2. 核心业务与公司页面
  addMultilingualRoute('/encyclopedia', { changeFrequency: 'weekly', priority: 0.9 })
  addMultilingualRoute('/maimai', { changeFrequency: 'weekly', priority: 0.9 })
  addMultilingualRoute('/wuye', { changeFrequency: 'monthly', priority: 0.85 })
  addMultilingualRoute('/cases', { changeFrequency: 'weekly', priority: 0.8 })
  addMultilingualRoute('/news', { changeFrequency: 'daily', priority: 0.8 })
  addMultilingualRoute('/qichu', { changeFrequency: 'monthly', priority: 0.75 })
  addMultilingualRoute('/touzi', { changeFrequency: 'monthly', priority: 0.7 })

  addMultilingualRoute('/wuye/zengzhi', { changeFrequency: 'monthly', priority: 0.75 })
  addMultilingualRoute('/wuye/zulin', { changeFrequency: 'monthly', priority: 0.75 })
  addMultilingualRoute('/wuye/xiushan', { changeFrequency: 'monthly', priority: 0.75 })
  addMultilingualRoute('/wuye/shouzhi', { changeFrequency: 'monthly', priority: 0.75 })
  addMultilingualRoute('/wuye/ruzhu', { changeFrequency: 'monthly', priority: 0.7 })
  addMultilingualRoute('/wuye/baoxian', { changeFrequency: 'monthly', priority: 0.7 })

  addMultilingualRoute('/company/overview', { changeFrequency: 'monthly', priority: 0.65 })
  addMultilingualRoute('/company/history', { changeFrequency: 'monthly', priority: 0.6 })
  addMultilingualRoute('/company/ceo', { changeFrequency: 'yearly', priority: 0.55 })
  addMultilingualRoute('/company/philosophy', { changeFrequency: 'yearly', priority: 0.55 })
  addMultilingualRoute('/company/sns', { changeFrequency: 'yearly', priority: 0.45 })
  addMultilingualRoute('/careers', { changeFrequency: 'weekly', priority: 0.6 })
  addMultilingualRoute('/privacy', { changeFrequency: 'yearly', priority: 0.2 })
  addMultilingualRoute('/tenant', { changeFrequency: 'monthly', priority: 0.25 })
  addMultilingualRoute('/tenant/kaiyaku', { changeFrequency: 'monthly', priority: 0.25 })

  // 日文专属法定方针页：保持单一规范 URL
  addSingleUrl('/customer-harassment', {
    lastModified: new Date(Date.UTC(2026, 9, 23)),
    changeFrequency: 'yearly',
    priority: 0.25,
  })

  // 3. 日本房产投资百科（高 SEO 价值长尾文章）
  for (const e of encyclopediaEntries) {
    addMultilingualRoute(`/encyclopedia/${e.slug}`, {
      lastModified: STATIC_CONTENT_LASTMOD,
      changeFrequency: 'monthly',
      priority: 0.85,
    })
  }

  // 4. 最新资讯与公告（跳过外链/重定向跳转项如 customer-harassment；仅日文公告只列 /jp）
  for (const n of latestNews) {
    if (n.href) continue
    addMultilingualRoute(`/news/${n.slug}`, {
      lastModified: parseLooseDate(n.date) || STATIC_CONTENT_LASTMOD,
      changeFrequency: 'yearly',
      priority: 0.65,
      allowedLanguages: n.displayLocales,
    })
  }

  // 5. 成功案例
  for (const id of caseIds) {
    if (id === 'kingsoft-wps-japan') continue
    addMultilingualRoute(`/cases/${id}`, {
      lastModified: parseLooseDate(caseDates[id]) || STATIC_CONTENT_LASTMOD,
      changeFrequency: 'yearly',
      priority: 0.6,
    })
  }

  // 6. 全部 19 套在售物件详情页
  for (const p of maimaiAllPropertyCards) {
    addMultilingualRoute(p.href, {
      lastModified: STATIC_CONTENT_LASTMOD,
      changeFrequency: 'weekly',
      priority: 0.7,
    })
  }

  return items
}
