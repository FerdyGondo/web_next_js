export type OnlinePerformerType = {
  user_id: number
  channel_id: number
  user_name: string
  categories: string
  active_days: number
  session_type: number
  component_bit: number
  lovense_status: number
  lovense_in_use: number
  days_logged_in: number
  test_flag: number
  freechat_mode: number
  num_viewers: number
  free_viewer_count: number
  site_id: number
  thumbnail_message: string
  age: number
  height: number
  rate_id: number
  free_session_time: number
  two_shot_minutes: number
  hidden_key?: string
  toy_app?: number
  hotDeals?: boolean
  /** From vc_fav_count; used to derive popular list (fav_count_3day >= 25). */
  fav_count_3day?: number | null
}

export type OnlinePerformerStatusType = {
  performer: OnlinePerformerType
  user_name: string
  status?: string
  num_viewers?: number
  channel_id?: number
  rate_id?: number
  voicechat_in_use: boolean
}

/** vc_fav_count column names allowed for popular-by-favorites queries. */
export type FavoriteCountColumn =
  | "fav_count"
  | "fav_count_1day"
  | "fav_count_3day"
  | "fav_count_7day"
  | "fav_count_30day"
