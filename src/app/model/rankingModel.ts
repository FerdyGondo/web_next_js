import { redisSet, redisGet } from "@/app/lib/redis"
import RankingDAO from "../dao/rankingDAO"
import ActiveSessionDAO from "../dao/activeSessionDAO"
import { PerformerRankingType } from "@/types/performer"
import { appendOnlineStatus } from "@/app/lib/appendOnlineStatus"
import { logger } from "@/app/lib/logger"

const PREFIX = "RankingM"
const CACHE_EXPIRED_HOUR = 36000
const CACHE_EXPIRED_10MINS = 600
const CACHE_EXPIRED_5MINS = 300

export default class RankingModel {
  public async getOnlineRanking(
    week: string,
    limit: number,
    ranking_type: number,
    cache_flag: boolean = false,
  ) {
    let cacheName = `${PREFIX}_getOnlineRanking_${week}_${limit}_${ranking_type}`
    if (cache_flag) {
      const data = await redisGet(cacheName)
      if (data) {
        return await appendOnlineStatus(data)
      }
    }

    const ccg_show = false
    //get data from db
    const rankingDAO = new RankingDAO("SLAVE")
    const ranking = await rankingDAO.getOnlineRanking(
      week,
      limit,
      ranking_type,
      ccg_show,
    )
    logger.info("RankingModel->getOnlineRanking")
    logger.info(ranking)
    if (ranking && ranking.length > 0) {
      logger.info(ranking)

      if (cache_flag) {
        redisSet(cacheName, ranking, CACHE_EXPIRED_5MINS)
      }
      return await appendOnlineStatus(ranking)
    } else {
      return []
    }
  }

  public async getRanking(
    week: string,
    limit: number,
    ranking_type: number,
    onlineOnly: boolean = false,
    nl: boolean = false,
    online_schedule_array: boolean = true,
  ) {
    const performerRanking = await this.searchRanking(
      week,
      limit,
      ranking_type,
      nl,
      online_schedule_array,
    )
    logger.info("RankingModel->getRanking")
    logger.info(performerRanking)

    //await this.prepareRankingData(performerRanking)

    return await appendOnlineStatus(performerRanking)
  }

  private async searchRanking(
    week: string,
    limit: number,
    ranking_type: number,
    nl: boolean = false,
    online_schedule_array: boolean = true,
  ) {
    const ccg_show = false
    const kl_show = false
    let cacheTime = CACHE_EXPIRED_HOUR
    let cacheName = `${PREFIX}_searchRanking_${week}_${limit}_${ranking_type}_${ccg_show}_${kl_show}`
    if (nl) {
      cacheName = `${cacheName}_${CACHE_EXPIRED_HOUR}`
    } else {
      cacheTime = CACHE_EXPIRED_10MINS
      cacheName = `${cacheName}_${online_schedule_array}`
    }
    //get data from cache
    const data = await redisGet(cacheName)
    if (data) {
      return data
    } else {
      //get data from db
      const rankingDAO = new RankingDAO("SLAVE")
      const ranking = await rankingDAO.getRankingOnly(
        week,
        limit,
        ranking_type,
        ccg_show,
        kl_show,
      )
      logger.info("RankingModel->searchRanking")
      //set data to cache
      if (ranking && ranking.length > 0) {
        logger.info(ranking)
        redisSet(cacheName, ranking, cacheTime)
        return ranking
      } else {
        return []
      }
    }
  }

  private async getOnlinePerformers() {
    const activeSessionDAO = new ActiveSessionDAO("SLAVE")
    const data = await redisGet("active_session")
    if (data) {
      return data
    } else {
      const onlinePerformers = await activeSessionDAO.getOnlinePerformers()
      if (onlinePerformers && onlinePerformers.length > 0) {
        redisSet("active_session", onlinePerformers)
        return onlinePerformers
      }
      return []
    }
  }

  private async prepareRankingData(rankings: PerformerRankingType[]) {
    if (Object.keys(rankings).length !== 0) {
      const onlinePerformers = await this.getOnlinePerformers()

      for (var ranking of rankings) {
        for (var onlinePerformer of onlinePerformers) {
          if (ranking.user_id === onlinePerformer.user_id) {
            ranking.component_bit = onlinePerformer.component_bit
            ranking.session_type = onlinePerformer.session_type
            ranking.freechat_mode = onlinePerformer.freechat_mode
            ranking.num_viewers = onlinePerformer.num_viewers
            ranking.lovense_status = onlinePerformer.lovense_status
            ranking.lovense_in_use = onlinePerformer.lovense_in_use
            break
          }
        }
      }
    }
  }
}
