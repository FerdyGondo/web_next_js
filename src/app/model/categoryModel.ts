import { redisSet, redisGet } from "@/app/lib/redis"
import CategoryDAO from "../dao/categoryDAO"
import { logger } from "@/app/lib/logger"

const PREFIX = "Category_M"
const CACHE_EXPIRED_5_MIN = 18000 //5 * 60 * 60

export default class CategoryModel {
  public async search(category_domain: string, category_id?: number) {
    let cacheName = `${PREFIX}_${category_domain}`
    if (category_id) {
      cacheName = `${PREFIX}_${category_domain}_${category_id}`
    }
    const cache = await redisGet(cacheName)
    if (cache) {
      //logger.info("CategoryModel->search->cache")
      //logger.info(cache)
      return cache
    }

    const categoryDAO = new CategoryDAO("SLAVE")
    const result = await categoryDAO.search(category_domain, category_id)
    //logger.info("CategoryModel->search")
    //logger.info(result)
    if (result && Object.keys(result).length > 0)
      redisSet(cacheName, result, CACHE_EXPIRED_5_MIN)
    return result
  }
}
