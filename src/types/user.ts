export type UserType = {
  vip?: number
  user_id?: number
  master_user_id?: number
  user_name?: string
  screen_name?: string
  recent_chatted_users?: string
  user_type?: number
  night_work_flag?: number
  invitation_flag?: number
  site_notice_flag?: number
  cell_site_notice_flag?: number
  site_id?: number
  points?: number
  tip_points?: number
  num_sales?: number
  sum_sales?: number
  date_first_sales?: string
  date_last_sales?: string
  email?: string
  notice_email?: string
  notice_email_to?: string
  cell_email?: string
  cell_email_to?: string
  from_email?: string
  first_site_login?: string
  date_first_login?: string
  date_last_login?: string
  date_last_points_used?: string
  time_zone?: number
  user_rank?: number
  mailbox_notification_flag?: number
  cell_mailbox_notification_flag?: number
  login_notice_flag?: number
  cell_login_notice_flag?: number
  test_flag?: number
  goods_id?: number
  ip_address?: string
  location_id?: number
  group_id?: number
  last_group_id?: number
  user_status?: number
  suspend_status?: number
  chat_lang?: string
  date_created?: string
  date_modified?: string
  old_do_id?: number
  vauth?: string
  expire_date?: string
}

export type RankingType = {
  master_user_id: number
  amount_spent: number
  is_svip: number
  expiry_date: string
  coupon_count: number
  past_svip_count: number
  date_created: string
  date_modified: string
}

export type RoyalType = {
  user_id?: number
  expird_data?: string
}

export type TargetAmountType = {
  target: number
  current: number
  remain: number
  percent: number
}

export type LoginUserContextType = {
  loginUser: UserType
  isMember: boolean
  setAuthUser: (arg1: any) => void
  deleteAuthUser: () => void
}

export type TokenUserType = {
  uid: number
  tags: []
  iat: number
  exp: number
}

export type SubScriptionType = {
  master_user_id?: number
  start_date?: string
  expire_date?: string
  subscription_type?: number
  subscription_status?: number
  is_active?: number
  plan_type?: number
  plan?: number
}

export type UserMileagePromoType = {
  user_id: number
  edit_profile: number
  complete_profile: number
  upload_avatar: number
  send_first_mail: number
  verify_notificaiton_mail: number
  add_favorite: number
  post_pf_review: number
  date_claimed: string
  consecutive_count: number
}

export type UserMileageType = {
  mileage_id: number
  balance: number
}

export type ScreenName = {
  user_id: number
  master_user_id: number
  user_name: string
  user_type: number
}
