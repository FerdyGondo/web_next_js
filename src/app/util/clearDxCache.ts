import { FETCH_TIMEOUT } from "../conf/config"
import { logger } from "../lib/logger"

// https://developer.mozilla.org/en-US/docs/Web/API/AbortSignal/timeout_static
// use timeout to fetch
export const clearFavorite = async (contactIds: string) => {
  if (!contactIds) return false

  try {
    const res = await fetch(`${process.env.CLEAR_FAVORITE}/${contactIds}`, {
      signal: AbortSignal.timeout(FETCH_TIMEOUT), // 10sec timeout
    })
    logger.info("clearFavorite res")
    logger.info(res)
    return res
  } catch (e) {
    logger.error("clearFavorite err")
    logger.error(e)
  }
}

export const clearViewerRanking = async (master_user_id: number) => {
  if (!master_user_id) return false

  try {
    const res = await fetch(
      `${process.env.DX_API}/cache/clearViewerRanking/${master_user_id}`,
      { signal: AbortSignal.timeout(FETCH_TIMEOUT) }, // 10sec timeout
    )
    logger.info("clearViewerRanking")
    logger.info(res)
    return res
  } catch (e) {
    logger.error("clearViewerRanking->error")
    logger.error(e)
  }
}
