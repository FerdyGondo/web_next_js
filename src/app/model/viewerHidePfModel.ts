import { redisSet, redisGet } from "@/app/lib/redis"
import ViewerHidePfDAO from "../dao/viewerHidePfDAO"
import { UserType } from "@/types/user"
import { logger } from "@/app/lib/logger"

const PREFIX = "VIEWERHIDEPF"
const CACHE_EXPIRED_30_SEC = 30

export default class ViewerHidePfModel {
  public async searchByUserId(loginUser: UserType, cache: boolean) {
    if (!loginUser?.user_id || loginUser?.user_type != 206) return []

    const cacheName = `${PREFIX}_search_${loginUser.user_id}`

    const data = await redisGet(cacheName)
    if (data) {
      return data
    } else {
      const viewerHidePfDAO = new ViewerHidePfDAO("SLAVE")
      const params = { user_id: loginUser.user_id, status: 1 }
      const total = await viewerHidePfDAO.search(params, true)

      logger.info("ViewerHidePfModel->searchByUserId->search")
      logger.info(total)

      let viewerHidePfs = []
      if (total > 0) {
        viewerHidePfs = await viewerHidePfDAO.search(params)
        logger.info(viewerHidePfs)
      }

      if (cache) {
        redisSet(cacheName, [total, viewerHidePfs], CACHE_EXPIRED_30_SEC)
      }

      return [total, viewerHidePfs]
    }
  }
}
