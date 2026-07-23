export const CAMPAIGN_TIME_ZONE = "Asia/Tokyo"
export const CAMPAIGN_TIME_ZONE_LABEL = "JST"
export const CAMPAIGN_TIME_ZONE_OFFSET = "+09:00"
const DEFAULT_PC_SITE_URL = "https://www.dxlive.com"
const IS_PRODUCTION_ENV =
  process.env.NEXT_PUBLIC_ENV === "production" ||
  process.env.NEXT_PUBLIC_ENV === "prod"
const pcSiteUrl = (
  process.env.NEXT_PUBLIC_PC_SITE_URL || DEFAULT_PC_SITE_URL
).replace(/\/$/, "")

const CAMPAIGN_CONFIG = {
  name: "bonus-points",
  component: "bonusCampaign",
  enabled: true,
  member: true,
  assetBaseUrl: `${pcSiteUrl}/promo/2026/summer_bonus`,
  modalImageJa: "campaign_modal.png",
  modalImageEn: "campaign_modal_en.png",
  triggerImageJa: "trigger_text.png",
  triggerImageEn: "trigger_text_en.png",
  purchaseBannerImageJa: "mob-purchase.png",
  purchaseBannerImageEn: "mob-purchase-en.png",
  purchaseBonusMinPriceExclusive: 100,
  purchaseBonusMaxPriceExclusive: 10000,
  production: {
    startDate: "2026-06-17T04:30:00+09:00",
    endDate: "2026-06-26T04:30:00+09:00",
  },
  nonProduction: {
    startDate: "2025-06-07T04:30:00+09:00",
    endDate: "2026-06-26T04:30:00+09:00",
  },
  countdownStartOffsetMs: 86400000,
}

const trimTrailingSlash = (value: string): string => value.replace(/\/$/, "")
const campaignAssetBaseUrl = trimTrailingSlash(CAMPAIGN_CONFIG.assetBaseUrl)

const toCampaignAssetUrl = (asset: string): string => {
  if (/^(https?:)?\/\//.test(asset) || asset.startsWith("/")) {
    return asset
  }

  return `${campaignAssetBaseUrl}/${asset}`
}

const getLocalizedValue = <T>(
  values: { ja: T; default: T },
  locale: string,
): T => (locale === "ja" ? values.ja : values.default)

const getZonedDateParts = (date: Date, locale: string) => {
  const formatter = new Intl.DateTimeFormat(
    locale === "ja" ? "ja-JP" : "en-US",
    {
      timeZone: CAMPAIGN_TIME_ZONE,
      month: "numeric",
      day: "numeric",
      weekday: "short",
      hour: "numeric",
      minute: "2-digit",
      hour12: locale !== "ja",
    },
  )

  return formatter
    .formatToParts(date)
    .reduce<Record<string, string>>((parts, part) => {
      parts[part.type] = part.value
      return parts
    }, {})
}

const formatTime = (parts: Record<string, string>, locale: string): string => {
  const time = `${parts.hour}:${parts.minute}`

  if (locale === "ja") {
    return time
  }

  return `${time}${parts.dayPeriod ?? ""}`.replace(/\s/g, "")
}

const parseCampaignDate = (value: string): Date => {
  const normalizedValue = value.trim().replace(" ", "T")

  if (/^\d{4}-\d{2}-\d{2}$/.test(normalizedValue)) {
    return new Date(`${normalizedValue}T00:00:00${CAMPAIGN_TIME_ZONE_OFFSET}`)
  }

  if (/(Z|[+-]\d{2}:?\d{2})$/i.test(normalizedValue)) {
    return new Date(normalizedValue)
  }

  return new Date(`${normalizedValue}${CAMPAIGN_TIME_ZONE_OFFSET}`)
}

export const CAMPAIGN = {
  name: CAMPAIGN_CONFIG.name,
  component: CAMPAIGN_CONFIG.component,
  member: CAMPAIGN_CONFIG.member,
  enabled: CAMPAIGN_CONFIG.enabled,
  triggerClassName: "bonus-campaign",
  altText: {
    ja: "ボーナスSale!",
    default: "Bonus Sale!",
  },
  purchaseBonus: {
    minPriceExclusive: CAMPAIGN_CONFIG.purchaseBonusMinPriceExclusive,
    maxPriceExclusive: CAMPAIGN_CONFIG.purchaseBonusMaxPriceExclusive,
  },
  assets: {
    modal: {
      ja: toCampaignAssetUrl(CAMPAIGN_CONFIG.modalImageJa),
      default: toCampaignAssetUrl(CAMPAIGN_CONFIG.modalImageEn),
    },
    trigger: {
      ja: toCampaignAssetUrl(CAMPAIGN_CONFIG.triggerImageJa),
      default: toCampaignAssetUrl(CAMPAIGN_CONFIG.triggerImageEn),
    },
    purchaseBanner: {
      ja: toCampaignAssetUrl(CAMPAIGN_CONFIG.purchaseBannerImageJa),
      default: toCampaignAssetUrl(CAMPAIGN_CONFIG.purchaseBannerImageEn),
    },
  },
}

// Dates are authored in Japan time. Use +09:00 explicitly, or omit the timezone
// and the value will be treated as JST.
const CAMPAIGN_DATE_RANGE = IS_PRODUCTION_ENV
  ? CAMPAIGN_CONFIG.production
  : CAMPAIGN_CONFIG.nonProduction

export const START_DATE: string = CAMPAIGN_DATE_RANGE.startDate
export const END_DATE: string = CAMPAIGN_DATE_RANGE.endDate

const startDate = parseCampaignDate(START_DATE)
const endDate = parseCampaignDate(END_DATE)

export const startDateMS = startDate.getTime()
export const endDateMS = endDate.getTime()

export const COUNT_DOWN_START_OFFSET_MS = CAMPAIGN_CONFIG.countdownStartOffsetMs

export const isCampaignActiveAt = (timestampMS = Date.now()): boolean =>
  CAMPAIGN.enabled &&
  Number.isFinite(startDateMS) &&
  Number.isFinite(endDateMS) &&
  timestampMS > startDateMS &&
  timestampMS < endDateMS

export const shouldStartCampaignCountdownAt = (
  timestampMS = Date.now(),
): boolean =>
  isCampaignActiveAt(timestampMS) &&
  endDateMS - timestampMS < COUNT_DOWN_START_OFFSET_MS

export const IS_EVENT = isCampaignActiveAt()
export const START_COUNT_DOWN = shouldStartCampaignCountdownAt()

export const getCampaignModalImage = (locale: string): string =>
  getLocalizedValue(CAMPAIGN.assets.modal, locale)

export const getCampaignTriggerImage = (locale: string): string =>
  getLocalizedValue(CAMPAIGN.assets.trigger, locale)

export const getCampaignPurchaseBannerImage = (locale: string): string =>
  getLocalizedValue(CAMPAIGN.assets.purchaseBanner, locale)

export const getCampaignAltText = (locale: string): string =>
  getLocalizedValue(CAMPAIGN.altText, locale)

export const getCampaignEndDisplay = (
  locale: string,
): { date: string; time: string } => {
  const endParts = getZonedDateParts(endDate, locale)

  if (locale === "ja") {
    return {
      date: `${endParts.month}/${endParts.day} (${endParts.weekday})`,
      time: `${formatTime(endParts, locale)}まで`,
    }
  }

  return {
    date: `${endParts.month}/${endParts.day} ${endParts.weekday} (${CAMPAIGN_TIME_ZONE_LABEL})`,
    time: formatTime(endParts, locale),
  }
}

export const getCampaignPurchaseDateDisplay = (
  locale: string,
): { range: string; end: string } => {
  const startParts = getZonedDateParts(startDate, locale)
  const endParts = getZonedDateParts(endDate, locale)

  if (locale === "ja") {
    const range =
      startParts.month === endParts.month
        ? `${startParts.month}月${startParts.day}〜${endParts.day}日`
        : `${startParts.month}月${startParts.day}日〜${endParts.month}月${endParts.day}日`

    return {
      range,
      end: `${formatTime(endParts, locale)}まで`,
    }
  }

  const range =
    startParts.month === endParts.month
      ? `${startParts.month}/${startParts.day}-${endParts.day} (${CAMPAIGN_TIME_ZONE_LABEL})`
      : `${startParts.month}/${startParts.day}-${endParts.month}/${endParts.day} (${CAMPAIGN_TIME_ZONE_LABEL})`

  return {
    range,
    end: `until ${formatTime(endParts, locale)}`,
  }
}
