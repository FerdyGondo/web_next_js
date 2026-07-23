import { redisSet, redisGet } from "@/app/lib/redis"
import ActiveSessionDAO from "../dao/activeSessionDAO"
import {
  PERFORMER_VOICECHAT_MOBILE_RATE_ID,
  PERFORMER_VOICECHAT_PC_RATE_ID,
} from "../conf/rateId"
import {
  FREE_SESSION,
  FREECHAT,
  PERFECT_PRIVATE_SESSION,
  ROM,
  PUBLIC_SESSION,
  INSESSION,
  OFFLINE,
  STANDBY,
  TWO_SHOT,
} from "../conf/sessionType"

const activeSessionDAO = new ActiveSessionDAO("SLAVE")

export default class ActiveSessionModel {
  public async getAllPerformers() {
    const data = await redisGet("all_performers")
    if (data) {
      let activeAllPerformersCount = 0
      for (let val of data) {
        if (val?.num_viewers > 0) {
          ++activeAllPerformersCount
        }
      }
      return [data, activeAllPerformersCount, data.length]
    } else {
      const allPerformers = await activeSessionDAO.getAllPerformers()
      if (allPerformers && allPerformers.length > 0) {
        redisSet("all_performers", allPerformers)
        let activeAllPerformersCount = 0
        for (let val of allPerformers) {
          if (val?.num_viewers > 0) {
            ++activeAllPerformersCount
          }
        }
        return [allPerformers, activeAllPerformersCount, allPerformers.length]
      }
      return [[], 0, 0]
    }
  }
  public async getOnlinePerformers() {
    const data = await redisGet("active_session")
    if (data) {
      let activeOnlinePerformersCount = 0
      for (let val of data) {
        if (val?.num_viewers > 0) {
          ++activeOnlinePerformersCount
        }
      }
      return [data, activeOnlinePerformersCount, data.length]
    } else {
      const onlinePerformers = await activeSessionDAO.getOnlinePerformers()
      if (onlinePerformers && onlinePerformers.length > 0) {
        redisSet("active_session", onlinePerformers)
        let activeOnlinePerformersCount = 0
        for (let val of onlinePerformers) {
          if (val?.num_viewers > 0) {
            ++activeOnlinePerformersCount
          }
        }
        return [
          onlinePerformers,
          activeOnlinePerformersCount,
          onlinePerformers.length,
        ]
      }
      return [[], 0, 0]
    }
  }

  public async searchByName(searchText: string) {
    if (!searchText) return null

    const performer = await redisGet(`performer_${searchText}`)
    if (performer) {
      return performer
    } else {
      const onlinePerformers = await activeSessionDAO.searchByName(searchText)
      if (onlinePerformers && onlinePerformers.length)
        redisSet(`performer_${searchText}`, onlinePerformers, 10)
      return onlinePerformers
    }
  }

  public async getPerformerOnlineStatushByName(user_name: string) {
    if (!user_name)
      return {
        user_name: "unknown",
        status: OFFLINE,
        num_viewers: 0,
        channel_id: 0,
        rate_id: 0,
      }

    const cache = await redisGet(`performer_status_${user_name}`)
    if (cache) {
      return cache
    } else {
      const performers =
        await activeSessionDAO.getPerformerOnlineStatushByName(user_name)
      console.log("== performers ==")
      console.log(performers)
      let channel_id = 0
      let rate_id = 0
      let status = OFFLINE
      let voicechat_in_use = false
      if (performers && performers.length) {
        const performer = performers[0]
        channel_id = performer.channel_id
        rate_id = performer.rate_id
        if (performer.hidden_key !== "" && performer.hidden_key !== null) {
          status = OFFLINE
        } else if (performer.freechat_mode > 0) {
          status = FREECHAT
        } else if (performer.session_type === FREE_SESSION) {
          status = STANDBY
        } else if (
          performer.session_type === PUBLIC_SESSION ||
          performer.session_type === ROM
        ) {
          status = INSESSION
        } else if (performer.session_type === PERFECT_PRIVATE_SESSION) {
          status = TWO_SHOT
        }

        if (
          rate_id === PERFORMER_VOICECHAT_PC_RATE_ID ||
          rate_id === PERFORMER_VOICECHAT_MOBILE_RATE_ID
        ) {
          voicechat_in_use = true
        }

        const performerStatus = {
          performer: performer,
          user_name: performer.user_name,
          status: status,
          num_viewers: performer.num_viewers,
          channel_id: channel_id,
          rate_id: rate_id,
          voicechat_in_use: voicechat_in_use,
        }
        redisSet(`performer_status_${user_name}`, performerStatus, 10)
        return performerStatus
      } else {
        return {
          performer: performers && performers.length > 0 ? performers[0] : null,
          user_name: user_name,
          status: OFFLINE,
          num_viewers: 0,
          channel_id: 0,
          rate_id: 0,
          voicechat_in_use: false,
        }
      }
    }
  }
}
