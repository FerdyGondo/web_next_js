import DAO from "./dao"
import { logger } from "@/app/lib/logger"

const TABLE_USER = "vc_user"
const TABLE_PROFILE = "vc_profile"
const TABLE_CREATOR = "vc_creator"
const TABLE_SUBSCRIPTION = "vc_subscription"
const TABLE_SUBSCRIPTION_PRICE = "vc_subscription_price"

export interface GetUserDataParams {
  user_id?: number
  dx_user_id?: number
  active_creator?: boolean
}

export interface GetUserDataRow {
  subscription_price_id: number | null
  id_photo_expired_date: string | null
  contract_status: number | null
  user_id: number
  user_name: string
  profile_id: number | null
  profile_name: string | null
  introduction: string | null
  sum_followers: number | null
  price: number | null
  has_subscription: number
}

export interface GetSubscriberDataParams {
  user_id: number
  target_user_id: number
  status?: number
}

export interface GetSubscriberDataRow {
  subscription_id: number
  profile_id: number
  target_profile_id: number
  status: number
  cancellation: number
  price: number
  date_expired: string
}

export default class FanblebeeDAO extends DAO {
  constructor(db: string) {
    super(db, TABLE_USER)
  }

  /**
   * Get FBB creator data (user + creator + profile + subscription price).
   * Requires user_id (performer) or dx_user_id (viewer). Returns single row or null.
   */
  public async getUserData(
    params: GetUserDataParams,
  ): Promise<GetUserDataRow | null> {
    const hasUserId =
      params.user_id != null && Number.isFinite(Number(params.user_id))
    const hasDxUserId =
      params.dx_user_id != null && Number.isFinite(Number(params.dx_user_id))
    if (!hasUserId && !hasDxUserId) {
      return null
    }

    const values: number[] = []
    let sql = `SELECT
                  sp.subscription_price_id,
                  c.id_photo_expired_date,
                  c.contract_status,
                  u.user_id,
                  u.user_name,
                  p.profile_id,
                  p.profile_name,
                  p.introduction,
                  p.sum_followers,
                  sp.price,
                  IF(sp.subscription_price_id IS NOT NULL, 1, 0) as has_subscription
                FROM ${TABLE_USER} u
                LEFT JOIN ${TABLE_CREATOR} c ON u.user_id = c.user_id
                LEFT JOIN ${TABLE_PROFILE} p ON u.user_id = p.user_id
                LEFT JOIN ${TABLE_SUBSCRIPTION_PRICE} sp ON p.profile_id = sp.profile_id AND sp.status = 1
                WHERE u.user_status = 1`

    if (hasUserId) {
      sql += " AND u.dxpf_flag = 1 AND u.user_id = ?"
      values.push(Number(params.user_id))
    }

    if (params.active_creator) {
      sql += " AND c.contract_status = 1 AND c.id_photo_expired_date > NOW()"
    }

    if (hasDxUserId) {
      sql += " AND u.dx_user_id = ?"
      values.push(Number(params.dx_user_id))
    }

    try {
      const results = await this.query({ sql, values })
      if (results && Array.isArray(results)) {
        const rows = results as GetUserDataRow[]
        return rows[0] ?? null
      }
      return null
    } catch (error) {
      logger.error("FanblebeeDAO->getUserData->error")
      logger.error(error)
      return null
    }
  }

  /**
   * Get subscriber relation: viewer (dx_user_id) subscribed to target creator (user_id).
   * Returns single row or null.
   */
  public async getSubscriberData(
    params: GetSubscriberDataParams,
  ): Promise<GetSubscriberDataRow | null> {
    if (
      params.user_id == null ||
      params.target_user_id == null ||
      !Number.isFinite(Number(params.user_id)) ||
      !Number.isFinite(Number(params.target_user_id))
    ) {
      return null
    }

    const values: number[] = [
      Number(params.user_id),
      Number(params.target_user_id),
    ]
    let sql = `SELECT su.subscription_id,
                     su.profile_id,
                     su.target_profile_id,
                     su.status,
                     su.cancellation,
                     su.price,
                     su.date_expired
                FROM ${TABLE_SUBSCRIPTION} su
                INNER JOIN ${TABLE_PROFILE} p1 ON p1.profile_id = su.profile_id
                INNER JOIN ${TABLE_USER} u1 ON u1.user_id = p1.user_id
                INNER JOIN ${TABLE_PROFILE} p2 ON p2.profile_id = su.target_profile_id
                INNER JOIN ${TABLE_USER} u2 ON u2.user_id = p2.user_id
                WHERE u1.dx_user_id = ?
                  AND u1.user_status = 1
                  AND u2.user_id = ?
                  AND u2.user_status = 1`

    if (params.status != null && Number.isFinite(Number(params.status))) {
      sql += " AND su.status = ?"
      values.push(Number(params.status))
    }

    try {
      const results = await this.query({ sql, values })
      if (results && Array.isArray(results)) {
        const rows = results as GetSubscriberDataRow[]
        return rows[0] ?? null
      }
      return null
    } catch (error) {
      logger.error("FanblebeeDAO->getSubscriberData->error")
      logger.error(error)
      return null
    }
  }
}
