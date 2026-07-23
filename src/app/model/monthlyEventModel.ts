import MonthlyEventDAO from "../dao/monthlyEventDAO"
import { logger } from "@/app/lib/logger"
import { UserType } from "@/types/user"
import { PROMO_VIEWER } from "@/app/conf/config"
import { sendMonthlyEvent } from "@/app/lib/sendDxmail"

export default class MonthlyEventModel {
  public async joinEvent(user: UserType, locale: string) {
    logger.info("monthlyEventModel->joinEvent")

    if (
      user.user_type === PROMO_VIEWER ||
      !user.master_user_id ||
      !user.user_name ||
      !user.user_id
    ) {
      return false
    }

    const result = await this.checkParticipate(user.master_user_id as number)
    if (result) return 0

    const insert_params = {
      master_user_id: user.master_user_id,
      user_name: user.user_name,
      user_id: user.user_id,
      date_created: "now()",
      date_modified: "now()",
    }

    const dao = new MonthlyEventDAO("MASTER")
    const insert = await dao.insert(insert_params)
    logger.info(insert)
    if (insert && Number(insert?.affectedRows) > 0) {
      await sendMonthlyEvent(user.user_id as number, locale as string)

      return 1
    }

    logger.error("monthlyEventModel->joinEvent->insertError")
    return 0
  }

  public async checkParticipate(master_user_id: number) {
    if (!master_user_id) {
      return false
    }

    const monthlyEventDAO = new MonthlyEventDAO("SLAVE")
    const result = await monthlyEventDAO.checkParticipate(master_user_id)

    return result
  }
}
