import { redisSet, redisGet } from "@/app/lib/redis"
import PickupPerformerDAO from "../dao/pickupPerformerDAO"
import { logger } from "@/app/lib/logger"

const PREFIX = "PICKUP_PERFORMER"
const CACHE_EXPIRED = 3600 // 1 hour

export default class PickupPerformerModel {
  /**
   * Retrieves a list of pickup performers, using cache to improve performance.
   * If cache is available for the combination of site_id, limit, and user_type, returns cached data.
   * Otherwise, fetches from database and sets the cache.
   *
   * @param limit - Maximum number of performers to retrieve
   * @param site_id - Site identifier for filtering performers
   * @param user_type - (Optional) User type for additional filtering
   * @returns Array of performers
   */
  public async getPickupPerformers(
    limit: number,
    site_id: number,
    user_type: number | null = null,
  ) {
    const cacheName = `${PREFIX}_${site_id}_${limit}_${user_type}`

    // Try cache first
    let performers = await redisGet(cacheName)
    if (performers) {
      logger.info(
        `PickupPerformerModel->getPickupPerformer: cache hit for ${cacheName}`,
      )
      //redisDel(cacheName) // delete cache
      return performers
    }

    // Cache miss: Fetch performers from the database
    const pickupPerformerDAO = new PickupPerformerDAO("SLAVE")
    performers = await pickupPerformerDAO.getPickupPerformers(
      limit,
      site_id,
      user_type,
    )

    logger.info(
      `PickupPerformerModel->getPickupPerformer: fetched ${performers?.length ?? 0} performers`,
    )

    // Store in cache
    await redisSet(cacheName, performers, CACHE_EXPIRED)
    logger.info(
      `PickupPerformerModel->getPickupPerformer: cache set for ${cacheName}`,
    )

    return performers
  }
}
