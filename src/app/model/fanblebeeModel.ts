import { createHash } from "crypto"
import { redisSet, redisGet } from "@/app/lib/redis"
import FanblebeeDAO, {
  type GetUserDataParams,
  type GetUserDataRow,
  type GetSubscriberDataParams,
} from "../dao/fanblebeeDAO"

const PREFIX = "FanblebeeModel"
const CACHE_EXPIRE_60 = 60 // 60sec/1min

export interface GetUserDataResult extends GetUserDataRow {
  fbb_profile_jp_url?: string
  fbb_profile_en_url?: string
}

function cacheKey(method: string, params: Record<string, unknown>): string {
  const sortedKeys = Object.keys(params).sort()
  const str = sortedKeys.map((k) => String(params[k])).join("")
  const hash = createHash("md5").update(str).digest("hex")
  return `${PREFIX}_${method}_${hash}`
}

export default class FanblebeeModel {
  /**
   * Get FBB creator data. Requires user_id (performer) or dx_user_id (viewer); both must be numeric when set.
   * Adds fbb_profile_jp_url and fbb_profile_en_url when profile_id is present. Cached 60s.
   */
  public async getUserData(
    params: GetUserDataParams,
  ): Promise<GetUserDataResult | null> {
    const hasUserId =
      params.user_id != null && Number.isFinite(Number(params.user_id))
    const hasDxUserId =
      params.dx_user_id != null && Number.isFinite(Number(params.dx_user_id))
    if (!hasUserId && !hasDxUserId) {
      return null
    }

    const cacheName = cacheKey("getUserData", params as Record<string, unknown>)
    try {
      const cached = await redisGet(cacheName)
      if (cached != null && typeof cached === "object") {
        return cached as GetUserDataResult
      }
    } catch {
      // Cache miss or invalid entry; proceed to DAO
    }

    const dao = new FanblebeeDAO("FBB_SLAVE")
    const creatorDetail = await dao.getUserData(params)

    const result: GetUserDataResult | null = creatorDetail
      ? { ...creatorDetail }
      : null

    if (result && result.profile_id != null) {
      result.fbb_profile_jp_url = `${process.env.FBB_URL}/jp/content/${result.profile_id}`
      result.fbb_profile_en_url = `${process.env.FBB_URL}/en/content/${result.profile_id}`
    }

    await redisSet(cacheName, result, CACHE_EXPIRE_60)
    return result
  }

  /**
   * Whether the viewer (user_id = dx_user_id) is subscribed to the target creator (target_user_id).
   * Cached 10s. Returns false if params invalid or not subscribed.
   */
  public async isSubscribed(params: GetSubscriberDataParams): Promise<boolean> {
    if (
      params.user_id == null ||
      params.target_user_id == null ||
      !Number.isFinite(Number(params.user_id)) ||
      !Number.isFinite(Number(params.target_user_id))
    ) {
      return false
    }

    const cacheName = cacheKey(
      "isSubscribed",
      params as unknown as Record<string, unknown>,
    )
    try {
      const cached = await redisGet(cacheName)
      if (cached !== null && typeof cached === "boolean") {
        return cached
      }
    } catch {
      // Cache miss; proceed to DAO
    }

    const dao = new FanblebeeDAO("FBB_SLAVE")
    const result = await dao.getSubscriberData(params)
    const resultBool = !!result

    await redisSet(cacheName, resultBool, CACHE_EXPIRE_60)
    return resultBool
  }
}
