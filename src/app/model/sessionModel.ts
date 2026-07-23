import { redisSet, redisGet } from "@/app/lib/redis"
import SessionDAO from "../dao/sessionDAO"
import { logger } from "@/app/lib/logger"
import {
  SESSION_HISTORY_LIMIT,
  SESSION_HISTORY_PERIOD,
} from "@/app/conf/config"

const PREFIX = "SESSION"
const CACHE_EXPIRED_MIN = 60
const CACHE_EXPIRED_5_MIN = 300
const CACHE_EXPIRED_30_SEC = 30

export default class SessionModel {
  public async getUserPointUsage(master_user_id: number, days: number) {
    if (!master_user_id) {
      return 0
    }

    const cacheName = `${PREFIX}_${master_user_id}_${days}`
    const cache = await redisGet(cacheName)
    if (cache) {
      logger.info("sessionModel->getUserPointUsage->cache")
      logger.info(cache)
      return cache
    }

    const sessionDAO = new SessionDAO("SLAVE")
    const total = await sessionDAO.getUserPointUsage(master_user_id, days)
    logger.info("sessionModel->getUserPointUsage")
    logger.info(total)
    redisSet(
      cacheName,
      total,
      total > 1.2 ? CACHE_EXPIRED_5_MIN : CACHE_EXPIRED_30_SEC,
    )
    return total
  }

  public async getLastSessionDate(user_id: number, performer_id: number) {
    const cacheName = `${PREFIX}_getLastSessionDate_${user_id}_${performer_id}`
    const cache = await redisGet(cacheName)
    if (cache) {
      logger.info("sessionModel->getLastSessionDate->cache")
      logger.info(cache)
      return cache
    }
    const result = await new SessionDAO("SLAVE").getLastSessionDate(
      user_id,
      performer_id,
    )

    logger.info("sessionModel->getLastSessionDate")
    logger.info(result)
    redisSet(cacheName, result, CACHE_EXPIRED_MIN)
    return result
  }

  public async getSessionHistory(
    user_id: number,
    order: string,
    page: number = 1,
  ) {
    logger.info("sessionModel->getSessionHistory")

    if (!user_id) return [[], 0]

    const sessionDAO = new SessionDAO("SLAVE")
    const sessionHistories = await sessionDAO.getSessionHistory(
      user_id,
      order,
      SESSION_HISTORY_PERIOD,
      SESSION_HISTORY_LIMIT,
      page,
    )

    logger.info("sessionModel->getSessionHistory->result")
    logger.info(sessionHistories)

    return sessionHistories
  }
}
