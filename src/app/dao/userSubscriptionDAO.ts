import DAO from "./dao"
import { SubScriptionType } from "@/types/user"
import { logger } from "@/app/lib/logger"
import {
  SUBSCRIPTION_LITE_PLAN,
  SUBSCRIPTION_PRO_PLAN,
} from "@/app/conf/config"

const SUBSCRIPTION_MONTHLY_CUTOFF = 60
const SUBSCRIPTION_MONTHLY_RECURRING = 1
const SUBSCRIPTION_ANNUAL_RECURRING = 2

const TABLE = "vc_user_subscription_lite"
const TABLE_PRO = "vc_user_subscription_pro"

export default class UserSubscriptionDAO extends DAO {
  constructor(db: string) {
    super(db, TABLE)
  }
  /**
   * is user a member of plan A or B
   * subscription_status = 0 - disabled, 1 - active, 2 - cancelled
   * NOTE :  RM 13667 is member part of subscription
   *
   * @param int $master_user_id
   * @param int $plan
   *
   * @return array $result or false on error
   */
  public async getMember(master_user_id: number, plan: number) {
    if ((plan !== 1 && plan !== 2) || !master_user_id || !plan) {
      return {} // Return an empty object if the plan is not 1 or 2
    }

    try {
      const table_name = this.getTableName(plan)
      if (table_name) {
        const sqlQuery = `SELECT
          a.master_user_id, 
          a.start_date, 
          a.expire_date, 
          a.subscription_status,
          IF((a.subscription_status > 0 AND a.start_date <= NOW() AND DATE_ADD(a.expire_date, INTERVAL 1 day) >= NOW()), 1, 0) AS is_active,
          IF(ABS(DATEDIFF(a.start_date, a.expire_date)) < ${SUBSCRIPTION_MONTHLY_CUTOFF}, '${SUBSCRIPTION_MONTHLY_RECURRING}', '${SUBSCRIPTION_ANNUAL_RECURRING}') AS plan_type
          FROM ${table_name} a
          WHERE a.master_user_id = ?`

        const results = await this.query({
          sql: sqlQuery,
          values: [master_user_id],
        })
        const subScription = results as SubScriptionType[]
        if (subScription.length > 0) {
          subScription[0].plan = plan
          return subScription[0]
        } else return {}
      } else {
        return {}
      }
    } catch (error) {
      logger.error("UserSubscriptionDAO->getMember->error")
      logger.error(error)
    }
  }

  private getTableName(plan: number) {
    if (!plan) {
      return false
    }
    if (plan === SUBSCRIPTION_LITE_PLAN) {
      return TABLE
    }
    if (plan === SUBSCRIPTION_PRO_PLAN) {
      return TABLE_PRO
    }
  }
}
