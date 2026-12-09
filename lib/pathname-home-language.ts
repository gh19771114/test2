/**
 * 语言前缀路径（首页或带语言前缀的内页） → LanguageContext 语种
 * 例：/jp、/jp/encyclopedia/... → 'ja'；/zh-tw/wuye → 'zh-TW'
 */
export function getHomeLanguageFromPathname(pathname: string): string | null {
  const raw = pathname.split('?')[0]?.split('#')[0] || '/'
  const p = raw === '/' ? '/' : raw.replace(/\/+$/, '') || '/'
  const prefixMap: Array<[string, string]> = [
    ['/jp', 'ja'],
    ['/en', 'en'],
    ['/zh-cn', 'zh'],
    ['/zh-tw', 'zh-TW'],
    ['/zh-hk', 'zh-HK'],
  ]
  for (const [prefix, lang] of prefixMap) {
    if (p === prefix || p.startsWith(`${prefix}/`)) {
      return lang
    }
  }
  return null
}
