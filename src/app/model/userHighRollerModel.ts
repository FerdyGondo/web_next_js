import UserHighRollerDAO from "../dao/userHighRollerDAO"
import { logger } from "@/app/lib/logger"

export default class UserHighRollerModel {
  public async getUserHighRoller(master_user_id: number) {
    if (!master_user_id) {
      return 0
    }
    const userHighRollerDAO = new UserHighRollerDAO("SLAVE")
    const result = await userHighRollerDAO.getHighRoller(master_user_id)
    logger.info("result UserHighRollerModel ", result)
    return result
  }
}
