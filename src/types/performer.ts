export type PerformerType = {
  user_id: number
  user_name: string
  categories: string
  age: number
  dob_month: number
  dob_day: number
  weight: number
  breast_size: any
  waist_size: number
  hip_size: number
  breast_cup: string
  languages?: any
  living_area?: any
  occupation?: any
  interests?: Record<string, string>
  sexual_habits?: Record<string, string>
  men_types?: Record<string, string>
  introduction: string
  ideal_sex: string
  days_logged_in: number
  active_days: number
  date_next_online?: string
  date_next_online2?: string
  date_next_online3?: string
  site_id: number
  chat_lang: string
  star_rating?: number
  newbie?: number
  super_newbie?: number
  ranking?: number
  gallery?: ImageType[]
  comments?: UserCommentType[]
  favorite_flag?: number
  x_url?: string
  referral_code?: string
  birthday?: Record<string, string>
  country?: Record<string, string>
  has_wish_list?: boolean
  call2chat?: number
  place_of_origin?: string
  what_do_you_do?: string
}

export type RankingType = {
  user_id: number
  this_week: number
  last_week: number
  ranking_type: number
  date_created: string
  date_modified: string
}

export type ImageType = {
  image_id: number
  user_id: number
  image_url: string
  image_name: string
  date_created: string
  date_modified: string
}

export type UserCommentType = {
  user_comment_id: number
  user_id: number
  from_user_id: number
  from_nickname: string
  comment: string
  user_comment_status: number
  like_count: number
  date_created: string
  viewer_comment_vote?: number
}

export type PerformerRankingType = {
  user_id: number
  user_name: string
  this_week: number
  last_week: number
  ranking_type: number
  session_type?: number
  freechat_mode?: number
  component_bit?: number
  lovense_status?: number
  lovense_in_use?: number
  num_viewers?: number
  free_viewer_count?: number
  two_shot_minutes?: number
  thumbnail_message?: string
  date_next_online?: string
  date_next_online2?: string
  date_next_online3?: string
  categories: string
  date_created: string
  date_modified: string
}
