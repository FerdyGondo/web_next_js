import { logger } from "../lib/logger"
import DAO from "./dao"

const TABLE = "vc_pwa_subscriptions"
export default class PwaSubscriptionsDAO extends DAO {
  constructor(db: string) {
    super(db, TABLE)
  }

  public async isPWAInstalled(master_user_id: number) {
    try {
      let sql = `
        SELECT pwa_subscription_id, endpoint, p256dh_key, auth_key, language, is_active, failure_count, site_id
        FROM vc_pwa_subscriptions
        WHERE master_user_id = ? AND is_active = 1
        ORDER BY date_created DESC`

      const results = await this.query({
        sql: sql,
        values: [master_user_id],
      })
      const subscriptions = results as any
      logger.info("PwaSubscriptionsDAO->isPWAInstalled")
      logger.info(subscriptions)
      if (subscriptions.length > 0) return subscriptions
      else return [] as any
    } catch (error) {
      logger.error("PwaSubscriptionsDAO->isPWAInstalled->error")
      logger.error(error)
    }
  }
}
