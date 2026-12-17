import { NextResponse } from 'next/server'
import type { NextRequest } from 'next/server'
import { isNonLocalizablePath, parseLocalePath } from '@/lib/locale-routing'

/** 旧日语路径永久迁移到 /jp 或 /jp/... */
const LEGACY_JA_PREFIX = /^\/ja(\/.*)?$/
/** 仅面向日文受众的公告路径：非 /jp 前缀访问时永久重定向至 /jp/...，避免生成重复多语言页 */
const JAPANESE_ONLY_INNER_PATHS = new Set(['/news/2026-07-09-impersonation-email-alert'])

/**
 * 1. /ja 及 /ja/... 永久重定向到 /jp 及 /jp/...
 * 2. 单一语言方针页（/customer-harassment）若带语言前缀，永久重定向回 /customer-harassment
 * 3. 仅日文公告若带非 /jp 语言前缀访问，永久重定向至 /jp/...
 * 4. 带语言前缀的内页（如 /zh-tw/encyclopedia/...、/en/wuye）内部 rewrite 到实际页面路由，
 *    同时把原始公开路径写入 x-pathname，供 RootLayout / generateMetadata / LanguageProvider 保持 SSR 与 SEO 语种一致。
 * 5. 五语言首页（/jp、/en、/zh-cn、/zh-tw、/zh-hk）本身已有独立 page.tsx，不 rewrite，仅透传 x-pathname。
 */
export function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl

  const legacyMatch = pathname.match(LEGACY_JA_PREFIX)
  if (legacyMatch) {
    const url = request.nextUrl.clone()
    const rest = legacyMatch[1] || ''
    url.pathname = rest === '/' ? '/jp' : `/jp${rest}`
    return NextResponse.redirect(url, 308)
  }

  const parsed = parseLocalePath(pathname)
  if (parsed.prefix && !parsed.isHome && isNonLocalizablePath(parsed.innerPath)) {
    const url = request.nextUrl.clone()
    url.pathname = parsed.innerPath
    return NextResponse.redirect(url, 308)
  }

  if (parsed.prefix && parsed.prefix !== '/jp' && JAPANESE_ONLY_INNER_PATHS.has(parsed.innerPath)) {
    const url = request.nextUrl.clone()
    url.pathname = `/jp${parsed.innerPath}`
    return NextResponse.redirect(url, 308)
  }

  // /company 与 /[locale]/company 本身没有落地页，统一 308 永久重定向到对应的企业概要页，消灭 404
  if (parsed.innerPath === '/company') {
    const url = request.nextUrl.clone()
    const targetPrefix =
      !parsed.prefix ? '/jp' : parsed.prefix === '/zh-hk' ? '/zh-tw' : parsed.prefix
    url.pathname = `${targetPrefix}/company/overview`
    return NextResponse.redirect(url, 308)
  }

  const requestHeaders = new Headers(request.headers)
  requestHeaders.set('x-pathname', pathname)
  requestHeaders.set('x-inner-path', parsed.innerPath)

  if (parsed.prefix && !parsed.isHome && !parsed.innerPath.startsWith('/api/')) {
    const rewriteUrl = request.nextUrl.clone()
    rewriteUrl.pathname = parsed.innerPath
    return NextResponse.rewrite(rewriteUrl, { request: { headers: requestHeaders } })
  }

  return NextResponse.next({ request: { headers: requestHeaders } })
}

export const config = {
  matcher: [
    '/((?!api|_next/static|_next/image|favicon.ico|robots.txt|sitemap.xml|.*\\.(?:svg|png|jpg|jpeg|gif|webp|ico|pdf|mp4|webm|woff|woff2|ttf|otf|txt|xml)$).*)',
  ],
}
