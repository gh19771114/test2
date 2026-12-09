'use client'

import { usePathname } from 'next/navigation'
import { useMemo } from 'react'
import { parseLocalePath } from '@/lib/locale-routing'

const SITE_URL = 'https://bournmark.com'

const SEGMENT_NAMES: Record<string, string> = {
  company: 'Company',
  overview: 'Overview',
  history: 'History',
  philosophy: 'Philosophy',
  ceo: 'CEO Message',
  sns: 'SNS',
  careers: 'Careers',
  tenant: 'Tenant Services',
  kaiyaku: 'Kaiyaku',
  preview: 'Preview',
  privacy: 'Privacy Policy',
  'customer-harassment': 'Customer Harassment Policy',
  cases: 'Cases',
  encyclopedia: 'Encyclopedia',
  news: 'News',
  maimai: 'For Sale',
  touzi: 'Investment',
  qichu: 'Market Entry',
  wuye: 'Property Management',
  shouzhi: 'Income & Expense',
  baoxian: 'Insurance',
  zengzhi: 'Value Added',
  xiushan: 'Repair',
  ruzhu: 'Move-in',
  zulin: 'Rental',
  broker: 'Broker',
  agent: 'Agent',
}

function getSegmentName(segment: string): string {
  return SEGMENT_NAMES[segment] ?? segment
}

export function BreadcrumbStructuredData() {
  const pathname = usePathname()
  const jsonLd = useMemo(() => {
    const parsed = parseLocalePath(pathname ?? '/')
    const prefix = parsed.prefix ?? ''
    const homeName = parsed.localeInfo?.homeLabel ?? 'Home'
    const homeUrl = prefix ? `${SITE_URL}${prefix}` : `${SITE_URL}/jp`

    const innerSegments =
      parsed.innerPath === '/' ? [] : parsed.innerPath.split('/').filter(Boolean)

    const itemListElement = [
      {
        '@type': 'ListItem',
        position: 1,
        name: homeName,
        item: homeUrl,
      },
      ...innerSegments.map((segment, index) => {
        const subPath = '/' + innerSegments.slice(0, index + 1).join('/')
        return {
          '@type': 'ListItem',
          position: index + 2,
          name: getSegmentName(segment),
          item: `${SITE_URL}${prefix}${subPath}`,
        }
      }),
    ]

    return {
      '@context': 'https://schema.org',
      '@type': 'BreadcrumbList',
      itemListElement,
    }
  }, [pathname])

  return (
    <script
      type="application/ld+json"
      // eslint-disable-next-line react/no-danger
      dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
    />
  )
}
