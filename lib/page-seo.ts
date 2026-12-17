import type { Metadata } from 'next'
import type { AppLanguage } from '@/lib/locale-translations'
import { LOCALE_TRANSLATIONS } from '@/lib/locale-translations'
import { translateKey } from '@/lib/translate-key'
import { SITE_URL, hreflangAlternateLanguages } from '@/lib/i18n-home-seo'
import { getLocaleInfoByLanguage, normalizeRoutePath } from '@/lib/locale-routing'
import { getEncyclopediaBySlug, getNewsBySlug } from '@/lib/knowledge'
import { getJapanRealEstateNewsById } from '@/data/japanRealEstateNews'
import { maimaiAllPropertyCards } from '@/app/maimai/propertiesData'

const BRAND_SUFFIX: Record<AppLanguage, string> = {
  ja: '株式会社ボーンマーク（Bourn Mark）',
  en: 'Bourn Mark Japan',
  zh: 'Bourn Mark 川雨流痕',
  'zh-TW': 'Bourn Mark 川雨流痕',
  'zh-HK': 'Bourn Mark 川雨流痕',
}

const SITE_NAME_BY_LOCALE: Record<AppLanguage, string> = {
  ja: '株式会社ボーンマーク（Bourn Mark）',
  en: 'Bourn Mark Co., Ltd.',
  zh: 'Bourn Mark 川雨流痕｜株式会社ボーンマーク',
  'zh-TW': 'Bourn Mark 川雨流痕｜株式会社ボーンマーク',
  'zh-HK': 'Bourn Mark 川雨流痕｜株式会社ボーンマーク',
}

const DEFAULT_DESC_BY_LOCALE: Record<AppLanguage, string> = {
  ja: '株式会社ボーンマーク（Bourn Mark）は、東京を中心に日本の不動産売買仲介、投資用物件管理、資産運用および海外企業の日本進出支援を提供します。',
  en: 'Bourn Mark Co., Ltd. provides Tokyo real estate brokerage, investment property management, and Japan market-entry support.',
  zh: '川雨流痕（Bourn Mark）深耕东京不动产，提供日本买房买卖中介、投资物业管理与企业赴日落地一站式服务。',
  'zh-TW': 'Bourn Mark 川雨流痕深耕東京不動產，為台灣與海外投資人提供日本買房仲介、投資物業管理、包租代管與企業赴日落地服務。',
  'zh-HK': 'Bourn Mark 川雨流痕紮根東京地產市場，為香港及海外買家提供日本買樓代理、物業放租管理與企業進駐日本一站式支援。',
}

type StaticRouteMeta = Record<AppLanguage, { title: string; description: string }>

const STATIC_ROUTE_SEO: Record<string, StaticRouteMeta> = {
  '/encyclopedia': {
    ja: {
      title: '日本不動産投資百科・購入ガイド',
      description: '日本の不動産購入手続き、固定資産税・都市計画税の計算、非居住者向けローン、管理費・修繕積立金や賃貸契約の注意点を体系的に解説します。',
    },
    en: {
      title: 'Japan Real Estate Investment Guide & Encyclopedia',
      description: 'Comprehensive guides on buying property in Japan, fixed asset tax calculation, non-resident mortgages, management fees, and lease clauses.',
    },
    zh: {
      title: '日本房产投资百科｜买房流程、税金计算与贷款攻略',
      description: '系统解读日本买房全流程、固定资产税与都市计划税计算、非居住者房贷申请、物业管理费结构及租约注意事项。',
    },
    'zh-TW': {
      title: '日本買房投資百科｜買房流程、持有稅金試算與房貸攻略',
      description: '完整整理台灣人日本買房流程、固定資產稅與都市計畫稅試算、非居住者房貸申請、管理費修繕積立金與日本租約重點。',
    },
    'zh-HK': {
      title: '日本買樓投資百科｜置業流程、稅務計算及按揭攻略',
      description: '全面解讀香港買家日本買樓流程、固定資產稅與都市計劃稅計算、非居民按揭申請、管理費修繕積立金及租約須知。',
    },
  },
  '/news': {
    ja: {
      title: '最新ニュース・日本不動産市場動向',
      description: '東京23区・首都圏のマンション価格、地価動向、海外投資家トレンドおよび株式会社ボーンマークのお知らせをお届けします。',
    },
    en: {
      title: 'Latest News & Japan Real Estate Market Updates',
      description: 'Stay updated on Tokyo property prices, land price trends, overseas buyer policies, and announcements from Bourn Mark.',
    },
    zh: {
      title: '最新资讯｜日本房地产市场动态与政策解读',
      description: '实时关注东京23区房价、日本地价走势、海外买家监管政策与川雨流痕最新公告。',
    },
    'zh-TW': {
      title: '最新資訊｜日本不動產市場動態與置產政策解讀',
      description: '即時掌握東京23區房價趨勢、日本地價漲幅、台灣買家赴日買房數據與海外購屋政策動態。',
    },
    'zh-HK': {
      title: '最新資訊｜日本樓市動態與置業政策解讀',
      description: '緊貼東京23區樓價走勢、日本地價升幅、海外買家規管動向及川雨流痕最新公告。',
    },
  },
  '/news/real-estate-market': {
    ja: {
      title: '日本不動産ニュース一覧（直近3ヶ月）',
      description: '地価・マンション価格・住宅ローン金利など、直近3ヶ月の日本不動産市場に影響する主要ニュースを厳選して掲載。',
    },
    en: {
      title: 'Japan Real Estate Market News (Past 3 Months)',
      description: 'Curated recent Japan property market news covering Tokyo prices, interest rates, land values, and regulatory updates.',
    },
    zh: {
      title: '日本房地产市场新闻精选（近3个月）',
      description: '精选近3个月影响日本房价、地价与投资回报率的核心新闻与原文解读。',
    },
    'zh-TW': {
      title: '日本不動產市場新聞精選（近 3 個月）',
      description: '精選近 3 個月影響東京房價、日本地價與投資報酬率的核心市場新聞與原文整理。',
    },
    'zh-HK': {
      title: '日本地產市場新聞精選（近 3 個月）',
      description: '精選近 3 個月影響東京樓價、日本地價及回報率的核心樓市新聞與原文整理。',
    },
  },
  '/news/real-estate-outlook': {
    ja: {
      title: '日本不動産市場の現状と見通し・今後の予測',
      description: '首都圏マンション価格、金利環境、外資流入と供給動向から日本不動産市場の今後1〜3年を分析します。',
    },
    en: {
      title: 'Japan Real Estate Market Outlook & Forecast',
      description: 'Data-driven analysis of Tokyo apartment prices, land value growth, foreign investment inflows, and 1–3 year market outlook.',
    },
    zh: {
      title: '日本房地产市场近期动向与未来预期分析',
      description: '结合东京房价、地价走势、银行融资与外资流入数据，深度解析日本不动产未来1至3年趋势。',
    },
    'zh-TW': {
      title: '日本不動產市場近期動向與未來趨勢預測',
      description: '結合東京房價、地價漲幅、銀行融資與外資動向，深度解析日本房市未來 1 至 3 年機會與風險。',
    },
    'zh-HK': {
      title: '日本樓市近期動向與未來走勢預測',
      description: '結合東京樓價、地價升幅、按揭環境及外資流入，剖析日本物業市場未來 1 至 3 年機遇與風險。',
    },
  },
  '/news/real-estate-screened': {
    ja: {
      title: '厳選日本不動産ニュース（RSSスクリーニング）',
      description: '日本の不動産投資・市場動向に関する最新ニュースを自動抽出・翻訳してお届けします。',
    },
    en: {
      title: 'Screened Japan Property News Feed',
      description: 'Curated and translated news feed covering Japanese real estate market trends and regulations.',
    },
    zh: {
      title: '精选日本房产动态资讯',
      description: '自动筛选并整理的日本房产市场、税制与政策热点资讯。',
    },
    'zh-TW': {
      title: '精選日本不動產即時新聞',
      description: '篩選整理的日本不動產市場、稅制與海外置產政策即時新聞。',
    },
    'zh-HK': {
      title: '精選日本物業即時新聞',
      description: '篩選整理的日本樓市、稅制及海外買家政策即時新聞。',
    },
  },
  '/maimai': {
    ja: {
      title: '東京・日本の不動産売買仲介・販売中物件一覧',
      description: '東京を中心に投資用マンション・一棟物件・商業店舗の売買仲介をサポート。購入フロー、諸費用一覧、利回り計算ツールも掲載。',
    },
    en: {
      title: 'Tokyo Properties for Sale & Real Estate Brokerage',
      description: 'Browse Tokyo investment apartments and commercial properties for sale, with full buying process, transaction fee guide, and calculators.',
    },
    zh: {
      title: '日本房产买卖中介｜东京在售投资房源、购房流程与费用一览',
      description: '精选东京投资公寓与商铺房源，提供一对一中文顾问、日本买房交易流程、各项税费明细与实用试算工具。',
    },
    'zh-TW': {
      title: '日本不動產買賣仲介｜東京精選物件、買房流程與交易費用',
      description: '嚴選東京投資套房、住宅與商用物件，提供一對一繁中顧問服務，完整公開日本買房流程、各項稅費一覽與試算工具。',
    },
    'zh-HK': {
      title: '日本物業買賣代理｜東京放盤筍盤、買樓流程及費用一覽',
      description: '精選東京投資住宅及商舖放盤，提供一對一置業顧問、日本買樓手續、稅項雜費明細及實用計數工具。',
    },
  },
  '/wuye': {
    ja: {
      title: '投資用不動産の賃貸管理・プロパティマネジメント',
      description: '入居者募集、家賃集金、収支・税務サポート、原状回復・修繕、家賃増額交渉によるバリューアップまで一貫対応。',
    },
    en: {
      title: 'Japan Investment Property Management & Asset Value-Up',
      description: 'End-to-end Tokyo property management covering tenant placement, rent collection, tax reporting, maintenance, and rent-increase value-up.',
    },
    zh: {
      title: '日本投资物业管理｜租务托管、收支税务与资产增值服务',
      description: '为日本房产个人与机构业主提供全流程租赁管理、租金收取、税务协作、修缮维护与租金增额交涉等一站式托管服务。',
    },
    'zh-TW': {
      title: '日本物業管理與包租代管｜租賃管理、收支稅務與資產增值',
      description: '專為台灣與海外日本屋主提供全流程物業管理與代租代管，涵蓋招租篩選、透明帳務、修繕維護、保險稅務協辦與租金調漲談判。',
    },
    'zh-HK': {
      title: '日本物業管理及放租托管｜收租管理、稅務維修與資產增值',
      description: '為香港及海外日本業主提供一站式放租及物業管理服務，涵蓋租客篩選、透明收支報表、維修保養及加租談判增值。',
    },
  },
  '/wuye/zulin': {
    ja: { title: '賃貸管理・入居者募集サービス', description: '空室対策から入居審査、賃貸契約、家賃回収まで安定した賃貸運営をサポートします。' },
    en: { title: 'Rental & Tenant Placement Management in Japan', description: 'Tenant screening, lease execution, rent collection, and vacancy minimization for Tokyo investment properties.' },
    zh: { title: '日本房产租赁管理｜招租审核、签约与租金收取', description: '专业空置对策、租客信用审核、租赁合同签订与租金收取管理，确保稳定现金流。' },
    'zh-TW': { title: '日本房產租賃管理｜招租審查、簽約與租金代收', description: '專業空置對策、嚴謹租客審查、合法租約簽訂與每月租金代收，穩定您的日本收租現金流。' },
    'zh-HK': { title: '日本物業放租管理｜租客審核、簽約與代收租金', description: '專業減少空置期、嚴格租客審核、租約簽訂及準時收租管理，助您穩定收租回報。' },
  },
  '/wuye/shouzhi': {
    ja: { title: '収支管理・税務サポート（不動産オーナー向け）', description: '毎月の収支レポート作成から確定申告・固定資産税・納税管理人連携まで透明にサポート。' },
    en: { title: 'Income, Expense & Japan Property Tax Support', description: 'Monthly transparent financial statements, tax administrator coordination, and Japanese property tax filing support.' },
    zh: { title: '日本房产收支管理与税务协办', description: '提供月度透明收支报表、固定资产税与所得税申报协作及纳税管理人对接服务。' },
    'zh-TW': { title: '日本買房收支報表與稅務協辦服務', description: '每月提供透明收支對帳單，協助對接日本納稅管理人、固定資產稅繳納與年度所得稅申報。' },
    'zh-HK': { title: '日本物業收支管理及稅務協辦', description: '提供每月清晰收支報表，協助處理日本納稅管理人、固定資產稅及租金入息稅務申報。' },
  },
  '/wuye/xiushan': {
    ja: { title: '原状回復・修繕メンテナンス管理', description: '退去立会い、原状回復工事、設備交換、定期点検で物件価値を長期維持します。' },
    en: { title: 'Property Repair, Restoration & Maintenance in Japan', description: 'Move-out inspections, restoration works, preventive maintenance, and cost-controlled repairs in Tokyo.' },
    zh: { title: '日本房产修缮维护与退租复原管理', description: '专业退房验收、原状恢复施工、设备故障应急维修与定期巡检，守住房产长期价值。' },
    'zh-TW': { title: '日本房產修繕維護與退租復原工程管理', description: '從退租點交、原狀回復工程、設備修繕到定期巡檢，透明報價把關施工品質與物件價值。' },
    'zh-HK': { title: '日本物業維修保養及退租還原管理', description: '專業退租檢查、還原翻新工程、緊急維修及定期巡查，透明報價守護物業長期價值。' },
  },
  '/wuye/zengzhi': {
    ja: { title: '不動産バリューアップ・家賃増額交渉サービス', description: '市場調査・リノベーション・家賃増額交渉により投資用物件の収益力と資産価値を高めます。' },
    en: { title: 'Real Estate Asset Value-Up & Rent Increase Negotiation', description: 'Data-backed market surveys, renovation planning, and professional rent negotiation to boost Japanese property yields.' },
    zh: { title: '日本房产资产维护与增值服务｜租金增额交涉', description: '通过市场调研、大规模修缮规划与专业租金涨价交涉，持续提升房产收益率与资产价值。' },
    'zh-TW': { title: '日本房產資產增值服務｜租金調漲談判與投報率優化', description: '透過市場行情分析、翻新改造與專業租金調漲交涉，平均有效提升收益與物件轉售價值。' },
    'zh-HK': { title: '日本物業資產增值服務｜加租談判與回報優化', description: '透過市場數據分析、翻新增值及專業加租談判，全面提升日本投資物業租金回報與市值。' },
  },
  '/wuye/ruzhu': {
    ja: { title: '入居者対応・24時間サポートサービス', description: '入居中のトラブル対応、設備修理手配、更新・解約手続きを迅速にサポートします。' },
    en: { title: 'Tenant Support & Daily Operations Management', description: 'Responsive tenant communication, maintenance coordination, lease renewals, and move-out procedures in Japan.' },
    zh: { title: '入住者服务与租户沟通管理', description: '全周期租户服务、突发报修响应、续约与退租规范办理，降低空置率与纠纷风险。' },
    'zh-TW': { title: '日本房客服務與日常管理支援', description: '完善承租戶溝通、24 小時緊急報修對接、續約與解約流程管理，提升續租率並降低糾紛。' },
    'zh-HK': { title: '日本租客支援及日常租務管理', description: '完善租客跟進、緊急維修安排、續約及退租處理，提升續租率及保障業主權益。' },
  },
  '/wuye/baoxian': {
    ja: { title: '火災保険・地震保険など不動産関連保険サポート', description: '日本の投資用不動産に必要な火災保険・地震保険・施設賠償責任保険の選定と手続きを支援。' },
    en: { title: 'Japan Property Insurance Advisory (Fire & Earthquake)', description: 'Guidance on fire, earthquake, and landlord liability insurance tailored for Japanese real estate owners.' },
    zh: { title: '日本房产火灾保险与地震保险协办', description: '协助业主评估并投保日本火灾险、地震险及设施赔偿责任险，全面管控自然灾害与租赁风险。' },
    'zh-TW': { title: '日本買房火災保險與地震保險協辦', description: '協助屋主評估投保日本火災險、地震險及房東責任險，完整分散地震災害與理賠風險。' },
    'zh-HK': { title: '日本物業火險、地震險及相關保險支援', description: '協助業主配對合適的日本火險、地震險及業主責任保險，周全保障物業資產安全。' },
  },
  '/cases': {
    ja: {
      title: '成功事例・取引および管理実績一覧',
      description: '東京・首都圏における高級マンション売買、商業施設取引、投資用物件管理の豊富な実績をご紹介します。',
    },
    en: {
      title: 'Success Cases & Managed Property Portfolio',
      description: 'Explore Bourn Mark track record across Tokyo luxury condo sales, commercial transactions, and property management.',
    },
    zh: {
      title: '成功案例｜日本房产买卖成交与物业管理实绩',
      description: '展示川雨流痕在东京高级公寓买卖、商业设施交易与投资物业托管领域的真实成交与管理案例。',
    },
    'zh-TW': {
      title: '成功案例｜東京不動產買賣成交與物業管理實績',
      description: '檢視 Bourn Mark 川雨流痕於東京高級公寓買賣、商用設施交易及投資物業代管之真實成交案例。',
    },
    'zh-HK': {
      title: '成功案例｜東京物業買賣成交及管理實績',
      description: '瀏覽 Bourn Mark 川雨流痕於東京豪宅公寓買賣、商業物業交易及投資物業管理之真實案例。',
    },
  },
  '/qichu': {
    ja: {
      title: '海外企業の日本進出・法人設立・オフィス選定支援',
      description: '日本市場への進出戦略、法人設立、商業物件・オフィス選定、パートナー連携まで一貫支援します。',
    },
    en: {
      title: 'Japan Market Entry, Company Setup & Office Relocation Support',
      description: 'Turnkey support for overseas businesses expanding to Japan: entity setup, office leasing, compliance, and local partnerships.',
    },
    zh: {
      title: '企业出海日本助力｜日本公司注册、选址与落地一站式服务',
      description: '为赴日拓展企业提供日本法人设立、办公室与商铺选址、合规办理及本地合作伙伴对接支持。',
    },
    'zh-TW': {
      title: '企業赴日落地服務｜日本公司設立、辦公室選址與商務支援',
      description: '協助台灣與海外企業進軍日本市場，提供日本公司註冊、商辦店面選址、合規手續與在地資源對接。',
    },
    'zh-HK': {
      title: '企業進駐日本支援｜日本公司註冊、寫字樓選址及落地服務',
      description: '為拓展日本市場的企業提供公司註冊、寫字樓與商舖選址、合規辦理及本地合作夥伴對接。',
    },
  },
  '/touzi': {
    ja: {
      title: '自社資産投資・保有物件ポートフォリオ',
      description: '株式会社ボーンマークが長期保有・運用する不動産および成長企業投資のポートフォリオをご紹介します。',
    },
    en: {
      title: 'Proprietary Asset Investment & Portfolio',
      description: 'Overview of Bourn Mark proprietary real estate holdings and long-term asset operation track record in Japan.',
    },
    zh: {
      title: '资产投资运营｜企业自有不动产与长期持有实绩',
      description: '展示川雨流痕长期持有的东京优质不动产与稳健资产运营实力。',
    },
    'zh-TW': {
      title: '資產投資運營｜企業自有不動產與長期持有實績',
      description: '展示 Bourn Mark 川雨流痕自有優質日本不動產與長期穩健資產運營成果。',
    },
    'zh-HK': {
      title: '資產投資營運｜企業自有日本物業及長期持有實績',
      description: '展示 Bourn Mark 川雨流痕自有優質日本物業及長期穩健營運實力。',
    },
  },
  '/company/overview': {
    ja: { title: '会社概要｜株式会社ボーンマーク（東京・日本橋人形町）', description: '2009年設立、東京都中央区日本橋人形町に本社を構える株式会社ボーンマークの会社概要、免許番号、事業内容をご案内します。' },
    en: { title: 'Company Profile | Bourn Mark Co., Ltd. (Tokyo, Japan)', description: 'Founded in 2009 in Nihonbashi Ningyocho, Tokyo. Learn about Bourn Mark license details, leadership, and real estate services.' },
    zh: { title: '企业概要｜川雨流痕股份有限公司（株式会社ボーンマーク）', description: '创立于2009年，总部位于东京都中央区日本桥人形町。了解川雨流痕公司资质、宅建执照与核心业务。' },
    'zh-TW': { title: '企業概要｜Bourn Mark 川雨流痕（株式会社ボーンマーク）', description: '成立於 2009 年，總部位於東京都中央區日本橋人形町。完整公開公司資本額、日本宅建執照與服務項目。' },
    'zh-HK': { title: '企業概要｜Bourn Mark 川雨流痕（株式会社ボーンマーク）', description: '成立於 2009 年，總部位於東京都中央區日本橋人形町。了解公司背景、日本地產牌照及核心業務。' },
  },
  '/company/history': {
    ja: { title: '企業沿革｜株式会社ボーンマーク', description: '2009年創業からの歩み、社名変更、事業拡大の歴史をご紹介します。' },
    en: { title: 'Company History | Bourn Mark Co., Ltd.', description: 'Milestones of Bourn Mark since our founding in Tokyo in 2009.' },
    zh: { title: '企业沿革｜川雨流痕发展历程', description: '回顾川雨流痕自2009年创立以来深耕日本不动产市场的发展历程。' },
    'zh-TW': { title: '企業沿革｜Bourn Mark 川雨流痕發展歷程', description: '認識 Bourn Mark 自 2009 年於東京創立以來深耕日本不動產市場的成長軌跡。' },
    'zh-HK': { title: '企業沿革｜Bourn Mark 川雨流痕發展歷程', description: '回顧 Bourn Mark 自 2009 年在東京成立以來深耕日本地產市場的發展里程碑。' },
  },
  '/company/ceo': {
    ja: { title: '代表挨拶・社長紹介（桂小川）', description: '株式会社ボーンマーク代表取締役 桂小川のメッセージと経営ビジョンをご紹介します。' },
    en: { title: 'CEO Message | Bourn Mark Co., Ltd.', description: 'Message and vision from our Representative Director on cross-border real estate services in Japan.' },
    zh: { title: '董事长致辞与介绍｜桂小川', description: '株式会社ボーンマーク代表董事桂小川的经营理念与中日跨境不动产服务愿景。' },
    'zh-TW': { title: '董事長介紹與致詞｜桂小川', description: '認識 Bourn Mark 代表董事桂小川的經營理念，以及為台灣與海外客戶打造透明日本置產服務的初心。' },
    'zh-HK': { title: '社長介紹與致辭｜桂小川', description: '了解 Bourn Mark 代表董事桂小川的經營理念及跨國日本物業服務願景。' },
  },
  '/company/philosophy': {
    ja: { title: '企業理念・ミッション', description: '透明性と長期的価値創造を重視する株式会社ボーンマークの企業理念をご紹介します。' },
    en: { title: 'Corporate Philosophy & Values', description: 'Our mission and core values driving transparent real estate brokerage and property management in Japan.' },
    zh: { title: '企业理念与核心价值观', description: '了解川雨流痕以专业、透明与长期资产增值为核心的企业理念。' },
    'zh-TW': { title: '企業理念與核心價值', description: '了解 Bourn Mark 川雨流痕秉持專業透明、長期陪伴客戶資產增值的核心理念。' },
    'zh-HK': { title: '企業理念與核心價值', description: '了解 Bourn Mark 川雨流痕以專業透明、長遠資產增值為本的企業理念。' },
  },
  '/company/sns': {
    ja: { title: '公式SNS・YouTube・LINE', description: '株式会社ボーンマークの公式YouTube、Facebook、LINEなどSNSチャンネル一覧。' },
    en: { title: 'Official Social Media & Channels', description: 'Follow Bourn Mark on YouTube, Facebook, LINE, and official channels for Tokyo property insights.' },
    zh: { title: '企业官方SNS与自媒体频道', description: '关注川雨流痕官方YouTube、小红书、抖音、Facebook与LINE频道，获取日本房产实拍与干货。' },
    'zh-TW': { title: '企業官方社群｜YouTube、Facebook、LINE 官方頻道', description: '追蹤 Bourn Mark 官方 YouTube、Facebook 與 LINE，即時掌握東京物件開箱與日本置產資訊。' },
    'zh-HK': { title: '企業官方社交頻道｜YouTube、Facebook、LINE', description: '關注 Bourn Mark 官方 YouTube、Facebook 及 LINE，緊貼東京睇樓實拍與日本置業貼士。' },
  },
  '/careers': {
    ja: { title: '採用情報・キャリア', description: '株式会社ボーンマークの求人・採用情報。多言語で活躍できる不動産プロフェッショナルを募集しています。' },
    en: { title: 'Careers at Bourn Mark Tokyo', description: 'Join our multilingual real estate and property management team in Nihonbashi, Tokyo.' },
    zh: { title: '人才招聘｜加入川雨流痕东京团队', description: '诚聘具备中日英多语言能力的日本不动产买卖、物业管理与企业服务人才。' },
    'zh-TW': { title: '人才招募｜加入東京 Bourn Mark 團隊', description: '歡迎熟悉中文、日文或英文的不動產專業人才加入我們位於東京日本橋的多語系團隊。' },
    'zh-HK': { title: '人才招聘｜加入東京 Bourn Mark 團隊', description: '誠聘熟悉多語言的日本物業買賣、租務管理及企業服務人才加入東京團隊。' },
  },
  '/privacy': {
    ja: { title: 'プライバシーポリシー（個人情報保護方針）', description: '株式会社ボーンマークの個人情報保護方針および取り扱いについてご案内します。' },
    en: { title: 'Privacy Policy', description: 'How Bourn Mark Co., Ltd. collects, protects, and manages personal information under Japanese privacy law.' },
    zh: { title: '隐私保护方针', description: '了解川雨流痕依据日本《个人信息保护法》制定的客户隐私保护政策。' },
    'zh-TW': { title: '隱私權保護方針', description: '說明 Bourn Mark 依日本《個人資訊保護法》妥善保護客戶與合作夥伴個人資料之方針。' },
    'zh-HK': { title: '私隱保護方針', description: '說明 Bourn Mark 依據日本《個人資料保護法》保護客戶個人資料的政策。' },
  },
  '/tenant': {
    ja: { title: '入居者様向けサービス・お問い合わせ', description: '管理物件にお住まいの入居者様向けサポート、解約手続き、設備故障のご連絡窓口。' },
    en: { title: 'Tenant Services & Support Portal', description: 'Support resources, maintenance contacts, and move-out notice procedures for Bourn Mark tenants.' },
    zh: { title: '租客专用服务窗口', description: '面向在管物业租客的入住支持、报修联络与退租解约申请入口。' },
    'zh-TW': { title: '租客專用服務窗口', description: '提供在管物件承租戶日常支援、設備報修聯絡及線上退租解約申請入口。' },
    'zh-HK': { title: '租客專用服務專區', description: '為在管物業租客提供日常支援、維修聯絡及退租解約申請入口。' },
  },
  '/tenant/kaiyaku': {
    ja: { title: '賃貸物件 解約通知フォーム（オンライン申請）', description: '管理物件の退去・解約通知をオンラインで提出できる入居者様向けフォームです。' },
    en: { title: 'Online Lease Termination Notice Form', description: 'Submit your rental property move-out and lease cancellation notice online.' },
    zh: { title: '在线退租解约通知表单', description: '租客在线填写并提交日本租赁物业退租解约通知书。' },
    'zh-TW': { title: '線上退租解約通知表單', description: '提供租客線上填寫並提交日本租賃物件之退租解約通知書。' },
    'zh-HK': { title: '網上退租解約通知表格', description: '供租客於網上填寫及提交日本租賃物業之退租解約通知。' },
  },
  '/broker': {
    ja: { title: '仲介業者様向け窓口', description: '不動産仲介会社様向けの空室確認・内見・申込に関するご案内窓口です。' },
    en: { title: 'Broker & Agency Partner Portal', description: 'Information and contact desk for real estate agencies and partner brokers in Japan.' },
    zh: { title: '中介同业合作专用窗口', description: '面向日本不动产中介同业伙伴的房源确认、带看与合作对接窗口。' },
    'zh-TW': { title: '不動產同業仲介專用窗口', description: '提供日本不動產仲介同業夥伴空房確認、帶看預約與業務合作對接。' },
    'zh-HK': { title: '地產代理同業專用專區', description: '供日本地產代理同業查詢空置放盤、預約睇樓及業務合作對接。' },
  },
  '/agent': {
    ja: { title: 'パートナーエージェント案内', description: '株式会社ボーンマークとの不動産紹介・代理パートナー連携のご案内。' },
    en: { title: 'Agent & Partner Program', description: 'Partner with Bourn Mark for Tokyo real estate brokerage and property management referrals.' },
    zh: { title: '合作代理与渠道伙伴', description: '了解与川雨流痕开展日本不动产买卖与物业管理合作的方式。' },
    'zh-TW': { title: '合作夥伴與代理專區', description: '了解與 Bourn Mark 合作推廣日本不動產買賣與物業管理服務之方案。' },
    'zh-HK': { title: '合作夥伴及代理專區', description: '了解與 Bourn Mark 合作日本物業買賣及放租管理之夥伴方案。' },
  },
}

function tLocale(locale: AppLanguage, key: string): string {
  const dict = LOCALE_TRANSLATIONS[locale] ?? LOCALE_TRANSLATIONS.zh
  const val = translateKey(dict, key)
  if (typeof val !== 'string' || !val || val === key) return ''
  return val.trim()
}

function cleanExcerpt(raw: string | undefined, maxLen = 148): string {
  if (!raw) return ''
  const plain = raw
    .replace(/```[\s\S]*?```/g, ' ')
    .replace(/[#>*_`|\[\]]+/g, ' ')
    .replace(/https?:\/\/\S+/g, '')
    .replace(/\s+/g, ' ')
    .trim()
  if (plain.length <= maxLen) return plain
  return `${plain.slice(0, maxLen).trim()}…`
}

function formatPriceForLocale(rawPrice: string, locale: AppLanguage): string {
  const s = rawPrice.trim()
  if (locale === 'zh') return s
  if (locale === 'zh-TW' || locale === 'zh-HK') {
    return s.replace(/亿日元/g, '億日圓').replace(/万日元/g, '萬日圓').replace(/万円/g, '萬日圓').replace(/億円/g, '億日圓').replace(/约/g, '約')
  }
  if (locale === 'ja') {
    return s.replace(/亿日元/g, '億円').replace(/万日元/g, '万円').replace(/约/g, '約')
  }
  // English
  const okuMatch = s.match(/([0-9.,]+)\s*(?:亿日元|億円)/)
  if (okuMatch) {
    const oku = parseFloat(okuMatch[1].replace(/,/g, ''))
    if (Number.isFinite(oku)) {
      return `JPY ${Math.round(oku * 100_000_000).toLocaleString('en-US')}`
    }
  }
  const manMatch = s.match(/([0-9.,]+)\s*(?:万日元|万円)/)
  if (manMatch) {
    const man = parseFloat(manMatch[1].replace(/,/g, ''))
    if (Number.isFinite(man)) {
      const yen = Math.round(man * 10000).toLocaleString('en-US')
      return `JPY ${yen}`
    }
  }
  return s
}

function resolveInnerPageSeo(
  innerPath: string,
  locale: AppLanguage
): { title: string; description: string; noindex?: boolean; singleCanonical?: string; ogImage?: string } {
  const clean = normalizeRoutePath(innerPath)

  if (clean === '/tenant/kaiyaku/preview') {
    return {
      title: 'Kaiyaku Preview',
      description: DEFAULT_DESC_BY_LOCALE[locale],
      noindex: true,
    }
  }

  if (clean === '/customer-harassment') {
    return {
      title: 'カスタマーハラスメントに対する基本方針｜株式会社ボーンマーク（Bourn Mark）',
      description: '株式会社ボーンマークのカスタマーハラスメントに対する基本方針、対応および電話通話の録音について。',
      singleCanonical: `${SITE_URL}/customer-harassment`,
    }
  }

  // 1. Static route map
  if (clean in STATIC_ROUTE_SEO) {
    return STATIC_ROUTE_SEO[clean][locale]
  }

  // 2. Encyclopedia detail: /encyclopedia/[slug]
  if (clean.startsWith('/encyclopedia/')) {
    const slug = decodeURIComponent(clean.slice('/encyclopedia/'.length))
    const entry = getEncyclopediaBySlug(slug)
    if (entry) {
      const title = tLocale(locale, `encyclopedia.items.${slug}.title`) || entry.title
      const localizedContent = (entry as any)?.i18n?.[locale]?.content as string | undefined
      const desc = cleanExcerpt(localizedContent || entry.content) || DEFAULT_DESC_BY_LOCALE[locale]
      return { title, description: desc }
    }
  }

  // 3. News detail: /news/[slug]（兼容 inline title/detailTitle/content 如冒充邮件通知）
  if (clean.startsWith('/news/') && !clean.startsWith('/news/rss/')) {
    const slug = decodeURIComponent(clean.slice('/news/'.length))
    const item = getNewsBySlug(slug)
    if (item) {
      if (item.realEstateId) {
        const reItem = getJapanRealEstateNewsById(item.realEstateId)
        const title = tLocale(locale, `news.realEstate.${item.realEstateId}.title`) || reItem?.title || slug
        const summary = tLocale(locale, `news.realEstate.${item.realEstateId}.summary`) || reItem?.body
        return { title, description: cleanExcerpt(summary) || DEFAULT_DESC_BY_LOCALE[locale] }
      }
      const title =
        tLocale(locale, `news.items.${slug}.title`) ||
        item.detailTitle ||
        item.title ||
        slug
      const content = tLocale(locale, `news.items.${slug}.content`) || item.content
      const isJaOnly = item.displayLocales?.length === 1 && item.displayLocales[0] === 'ja'
      return {
        title,
        description: cleanExcerpt(content) || DEFAULT_DESC_BY_LOCALE[locale],
        ...(isJaOnly ? { singleCanonical: `${SITE_URL}/jp/news/${slug}` } : {}),
      }
    }
  }

  // 4. Cases detail: /cases/[slug]
  if (clean.startsWith('/cases/')) {
    const slug = decodeURIComponent(clean.slice('/cases/'.length))
    const title = tLocale(locale, `cases.details.${slug}.title`) || slug
    const desc = tLocale(locale, `cases.details.${slug}.description`)
    const prefix = locale === 'ja' ? '成功事例：' : locale === 'en' ? 'Case Study: ' : '成功案例：'
    return {
      title: `${prefix}${title}`,
      description: cleanExcerpt(desc) || DEFAULT_DESC_BY_LOCALE[locale],
    }
  }

  // 5. Maimai property detail: /maimai/[slug]（覆盖最新全部 19 套在售物件）
  if (clean.startsWith('/maimai/')) {
    const card = maimaiAllPropertyCards.find((p) => normalizeRoutePath(p.href) === clean)
    if (card) {
      const buildingName = tLocale(locale, card.titleKey) || card.title
      const loc = tLocale(locale, card.locationKey) || card.location
      const propType = tLocale(locale, card.typeKey) || card.type
      const priceText = formatPriceForLocale(card.price, locale)
      const areaText = locale === 'en' ? card.area.replace(/约/g, 'approx. ') : locale === 'zh' ? card.area : card.area.replace(/约/g, '約')
      if (locale === 'ja') {
        return {
          title: `${buildingName}（${loc}）販売物件情報`,
          description: `${loc}の${propType}「${buildingName}」（面積${areaText}・価格${priceText}）。株式会社ボーンマークが売買仲介・投資相談を承ります。`,
          ogImage: card.image,
        }
      }
      if (locale === 'en') {
        return {
          title: `${buildingName} (${loc}) — Tokyo Property for Sale`,
          description: `${buildingName} in ${loc} (${propType}, ${areaText}, ${priceText}). Bilingual brokerage and investment advisory by Bourn Mark Tokyo.`,
          ogImage: card.image,
        }
      }
      if (locale === 'zh-TW') {
        return {
          title: `${buildingName}（${loc}）東京精選出售物件`,
          description: `位於${loc}的日本出售物件「${buildingName}」（房型 ${propType}、面積 ${areaText}、售價 ${priceText}），Bourn Mark 提供一對一日本買房仲介與代管服務。`,
          ogImage: card.image,
        }
      }
      if (locale === 'zh-HK') {
        return {
          title: `${buildingName}（${loc}）東京精選放盤物業`,
          description: `位於${loc}的日本出售物業「${buildingName}」（戶型 ${propType}、面積 ${areaText}、售價 ${priceText}），Bourn Mark 提供一對一買樓代理及放租管理。`,
          ogImage: card.image,
        }
      }
      return {
        title: `${buildingName}（${loc}）东京在售房产`,
        description: `位于${loc}的日本在售房产「${buildingName}」（户型 ${propType}、面积 ${areaText}、售价 ${priceText}），川雨流痕提供一对一买卖中介与物业托管服务。`,
        ogImage: card.image,
      }
    }
  }

  return {
    title: SITE_NAME_BY_LOCALE[locale],
    description: DEFAULT_DESC_BY_LOCALE[locale],
  }
}

export function buildInnerPageMetadata(innerPath: string, locale: AppLanguage): Metadata {
  const cleanInner = normalizeRoutePath(innerPath)
  const localeInfo = getLocaleInfoByLanguage(locale)
  const resolved = resolveInnerPageSeo(cleanInner, locale)

  const brand = BRAND_SUFFIX[locale]
  const fullTitle =
    resolved.title.includes('Bourn Mark') || resolved.title.includes('ボーンマーク')
      ? resolved.title
      : locale === 'en'
        ? `${resolved.title} | ${brand}`
        : `${resolved.title}｜${brand}`

  // 繁中内页统一以 /zh-tw 为规范网址（/zh-hk 保留独立首页，但内页 canonical 归口至 /zh-tw 防止港台内页判重）
  const canonicalPrefix = locale === 'zh-HK' && cleanInner !== '/' ? '/zh-tw' : localeInfo.prefix
  const canonical =
    resolved.singleCanonical ||
    `${SITE_URL}${canonicalPrefix}${cleanInner === '/' ? '' : cleanInner}`

  const ogImages = resolved.ogImage
    ? [{ url: resolved.ogImage, alt: fullTitle }]
    : [
        {
          url: '/imgs/og-share.png',
          width: 1200,
          height: 630,
          alt: SITE_NAME_BY_LOCALE[locale],
        },
      ]

  return {
    metadataBase: new URL(SITE_URL),
    title: { absolute: fullTitle },
    description: resolved.description,
    alternates: resolved.noindex
      ? undefined
      : resolved.singleCanonical
        ? { canonical: resolved.singleCanonical }
        : {
            canonical,
            languages: hreflangAlternateLanguages(cleanInner),
          },
    openGraph: {
      type: 'website',
      title: fullTitle,
      description: resolved.description,
      url: canonical,
      locale: localeInfo.ogLocale,
      siteName: SITE_NAME_BY_LOCALE[locale],
      images: ogImages,
    },
    twitter: {
      card: 'summary_large_image',
      title: fullTitle,
      description: resolved.description,
      images: [resolved.ogImage || '/imgs/og-share.png'],
    },
    robots: resolved.noindex
      ? { index: false, follow: false }
      : { index: true, follow: true },
  }
}

export function getLocalizedOrganizationDescription(locale: AppLanguage): string {
  return DEFAULT_DESC_BY_LOCALE[locale]
}
