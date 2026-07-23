import FavCountDAO from "@/app/dao/favCountDAO"
import { redisSet, redisGet } from "@/app/lib/redis"
import { logger } from "@/app/lib/logger"
import {
  CATEGORY_ID,
  DAYS_IN_NEWBIE,
  DAYS_IN_SUPER_NEWBIE,
} from "@/app/conf/config"

const CACHE_EXPIRED_60_SEC = 60

export default class FavCountModel {
  public async getActiveSessionFavList3Days(options?: {
    prime?: number
    newbieDiscount?: number
    discount?: number
    hide_pf_names?: string[]
    isMember?: boolean
  }) {
    logger.info("FavCountModel->getActiveSessionFavList3Days")

    const cache_name = "ACTIVE_SESSION_FAV_LIST_3DAYS"
    const data = await redisGet(cache_name)
    if (data) {
      return data
    }

    const favCountDAO = new FavCountDAO("SLAVE")
    const performers = (await favCountDAO.getActiveSessionFavList3Days()) ?? []

    const online: Record<string, Record<string, unknown>> = {}
    const free: string[] = []
    const busy: string[] = []
    const list: string[] = []
    const freeRtc: string[] = []

    for (const performer of performers) {
      // Active Performer setting
      let newFlag: string
      if (performer.active_days <= DAYS_IN_NEWBIE) {
        newFlag = "1"
      } else if (performer.days_logged_in <= DAYS_IN_SUPER_NEWBIE) {
        newFlag = "2"
      } else {
        newFlag = "0"
      }

      let userName = performer.user_name

      // remove performer if she has category HIDE_PF_GUEST category_id=9929 for guest
      if (
        !options?.isMember &&
        performer?.categories?.includes(CATEGORY_ID.HIDE_PF_GUEST)
      ) {
        userName = null
      }

      if (userName) {
        online[userName] = {
          user_id: performer.user_id,
          session: performer.session_type,
          component: performer.component_bit,
          num: performer.num_viewers,
          hd: 0,
          new: newFlag,
          freechat: performer.freechat_mode,
          rtc_pf_session: performer.rtc_pf_session,
        }

        if (performer.session_type === 110) {
          free.push(userName)
          if (performer.rtc_pf_session === 1) {
            // RM11709 Apply PF hide function to random preview
            freeRtc.push(userName)
          }
        } else if (
          performer.session_type === 115 ||
          performer.session_type === 120
        ) {
          busy.push(userName)
        }

        list.push(userName)
      }
    }

    const result = { online, free, busy, list, freeRtc }
    await redisSet(cache_name, result, CACHE_EXPIRED_60_SEC)
    return result
  }
}
