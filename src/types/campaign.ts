export type CampaignType = {
  campaign_id?: string
  name?: string
  name_jp?: string
  description?: string
  points?: string
  start_date?: string
  end_date?: string
  campaign_url?: string
  campaign_image?: string
  campaign_type?: string
  campaign_on_flag?: string
  campaign_limit?: string
  jppf_on_flag?: string
  hd_on_flag?: string
  plat_on_flag?: string
  gold_on_flag?: string
  hanamaru_on_flag?: string
  star_on_flag?: string
  time_mod_on_flag?: string
  day_night_on_flag?: string
  test_only_flag?: string
  present_id?: string
  banner_text?: string
  pr_text?: string
  target_loc?: string
  target_usertype?: number | number[]
  admin_memo?: string
  announce_text?: string
  event_thumbnail_type?: string
  end_seconds?: number
  start_seconds?: number
}

export type DiscountRateType = {
  discount_rate: string
  discount_type: string
  test_only: number
  banner_text: string
  admin_memo: string
  pr_text: string
  campaign_url: string
  banner_type: number
  blog_url: string
  show_discount_tab: number
  hatsunori: number
  target_loc: number
  target_usertype?: number | number[]
}
