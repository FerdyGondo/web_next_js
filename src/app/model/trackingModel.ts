import { redisSet, redisGet } from "@/app/lib/redis"
import TrackingDAO from "../dao/trackingDAO"
import { logger } from "@/app/lib/logger"

const PREFIX = "TRACKING"
const CACHE_EXPIRED_5_MIN = 300
const CACHE_EXPIRED_15_SEC = 15

export default class TrackingModel {
  public async getUserPointUsage(master_user_id: number, days: number) {
    if (!master_user_id) {
      return 0
    }

    const cacheName = `${PREFIX}_${master_user_id}_${days}`
    const cache = await redisGet(cacheName)
    if (cache) {
      logger.info("trackingModel->getUserPointUsage->cache")
      logger.info(cache)
      return cache
    }

    const trackingDAO = new TrackingDAO("SLAVE")
    const total = await trackingDAO.getUserPointUsage(master_user_id, days)
    logger.info("trackingModel->getUserPointUsage")
    logger.info(total)
    redisSet(
      cacheName,
      total,
      total > 1.2 ? CACHE_EXPIRED_5_MIN : CACHE_EXPIRED_15_SEC,
    )
    return total
  }

  public async checkRecordIn5sec(user_id: number) {
    let fiveSecRecordCount = 0
    if (!user_id) {
      return true
    }

    fiveSecRecordCount = await new TrackingDAO("SLAVE").checkRecordIn5sec(
      user_id,
    )

    if (fiveSecRecordCount === 0) {
      return false
    } else {
      return true
    }
  }
}
