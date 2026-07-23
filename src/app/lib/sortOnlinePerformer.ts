"use server"

import { OnlinePerformerType } from "@/types/onlinePerformer"
import { UserType } from "@/types/user"

const en_performer_site_id = 1000050
const orderingFreechat = {
  freechat_mode1: 1,
  freechat_mode0: 0,
}

// http://redmine.vc/issues/16299
// JP freechat | JP standby | JP chat | JP 2shot | EN
const guestOrderingSessionType = {
  session_type_sort115: 2,
  session_type_sort120: 2,
  session_type_sort110: 3,
  session_type_sort125: 1,
  session_type_sort130: 0,
  session_type_sortnull: -1,
}

// JP chat | JP freechat | JP standby | JP 2shot | EN
const memberOrderingSessionType = {
  session_type_sort115: 3,
  session_type_sort120: 3,
  session_type_sort110: 2,
  session_type_sort125: 1,
  session_type_sort130: 0,
  session_type_sortnull: -1,
}

const orderingSiteid = {
  site_id1000048: 1,
  site_id1000050: 0,
  site_id1015561: 0,
}

export const sortOnlinePerformer = async (
  onlinePerformers: OnlinePerformerType[],
  loginUser: UserType,
) => {
  if (
    (loginUser?.user_type as number) === 205 ||
    (loginUser?.user_type as number) === 206 ||
    (loginUser?.user_type as number) === 208 ||
    (loginUser?.user_type as number) >= 215
  ) {
    onlinePerformers.sort((a, b) => {
      return (
        orderingFreechat[
          `freechat_mode${b.freechat_mode}` as keyof typeof orderingFreechat
        ] -
        orderingFreechat[
          `freechat_mode${a.freechat_mode}` as keyof typeof orderingFreechat
        ]
      )
    })
  }

  const orderingSessionType =
    Object.keys(loginUser).length === 0
      ? guestOrderingSessionType
      : memberOrderingSessionType

  onlinePerformers.sort((a, b) => {
    return (
      orderingSessionType[
        `session_type_sort${b.session_type}` as keyof typeof orderingSessionType
      ] -
      orderingSessionType[
        `session_type_sort${a.session_type}` as keyof typeof orderingSessionType
      ]
    )
  })

  if (Object.keys(loginUser).length === 0) {
    onlinePerformers.sort((a, b) => {
      return (
        orderingFreechat[
          `freechat_mode${b.freechat_mode}` as keyof typeof orderingFreechat
        ] -
        orderingFreechat[
          `freechat_mode${a.freechat_mode}` as keyof typeof orderingFreechat
        ]
      )
    })
  }

  onlinePerformers.sort((a, b) => {
    return (
      orderingSiteid[`site_id${b.site_id}` as keyof typeof orderingSiteid] -
      orderingSiteid[`site_id${a.site_id}` as keyof typeof orderingSiteid]
    )
  })

  return onlinePerformers
}
