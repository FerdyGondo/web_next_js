import DAO from "./dao"
import { logger } from "@/app/lib/logger"

const TABLE = "vc_referral_code"
export default class ReferralCodeDAO extends DAO {
  constructor(db: string) {
    super(db, TABLE)
  }

  public async getReferralPromoCode(user_id: number) {
    logger.info("ReferralCodeDAO->getReferralCode")

    try {
      const results = await this.query({
        sql: `SELECT referral_promo_code FROM ${TABLE} WHERE user_id = ?`,
        values: [user_id],
      })
      const referralCode = results as any[]
      if (referralCode.length > 0) return referralCode[0]
      return {}
    } catch (error) {
      logger.info("ReferralCodeDAO->getReferralCode->error")
      logger.error(error)
    }
  }
}
