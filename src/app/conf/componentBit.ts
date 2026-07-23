// https://centralwiki.hypermediasystems.com/A/Video_Chat_Codes#Video_Chat_Component_Bits

export const TEXT_CHAT: number = 1
export const VIDEO: number = 2
export const VIDEO_CHAT: number = TEXT_CHAT + VIDEO

export const REMOTE_TOY1: number = 16 // 2^4
export const REMOTE_TOY2: number = 512 // 2^9
export const REMOTE_TOY3: number = 2048 // 2^11

export const REMOTE_TOY: Array<number> = [
  REMOTE_TOY1 + VIDEO_CHAT,
  REMOTE_TOY2 + VIDEO_CHAT,
  REMOTE_TOY3 + VIDEO_CHAT,
]
export const DOUBLE_TOYS: Array<number> = [
  REMOTE_TOY1 + REMOTE_TOY2 + VIDEO_CHAT,
  REMOTE_TOY1 + REMOTE_TOY3 + VIDEO_CHAT,
  REMOTE_TOY2 + REMOTE_TOY3 + VIDEO_CHAT,
]
export const TRIPLE_TOYS: number =
  REMOTE_TOY1 + REMOTE_TOY2 + REMOTE_TOY3 + VIDEO_CHAT
