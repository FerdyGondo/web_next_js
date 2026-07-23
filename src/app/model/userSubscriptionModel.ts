import { redisSet, redisGet, redisDel } from "@/app/lib/redis"
import UserSubscriptionDAO from "../dao/userSubscriptionDAO"
import { logger } from "@/app/lib/logger"

const PREFIX = "SubscriptionM"
const CACHE_EXPIRED = 30

export default class UserSubscriptionModel {
  /**
   * isMember of subscription.
   * @param int $master_user_id
   * @param int $plan - 1=lite, 2=pro
   *
   * @return array member row if exists along with is_active 1=yes 0=no
   */
  public async getMember(master_user_id: number, plan: number) {
    if (!master_user_id || !plan) {
      return false
    }
    const cacheName = `${PREFIX}_${plan}_${master_user_id}`
    const cache = await redisGet(cacheName)
    if (cache) {
      logger.info("UserSubscriptionModel->getMember->cache")
      logger.info(cache)
      return cache
    }
    const userSubscriptionDAO = new UserSubscriptionDAO("SLAVE")
    const result = await userSubscriptionDAO.getMember(master_user_id, plan)
    logger.info("UserSubscriptionModel->getMember")
    logger.info(result)
    redisSet(cacheName, result, CACHE_EXPIRED)
    return result
  }

  // clear cache when open dxplus purchase page
  public async clearCache(master_user_id: number, plan: number) {
    logger.info("UserSubscriptionModel->clearCache")

    if (!master_user_id || !plan) {
      return false
    }

    const cacheName = `${PREFIX}_${plan}_${master_user_id}`
    redisDel(cacheName)
  }
}
