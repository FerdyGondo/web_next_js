import { logger } from "@/app/lib/logger"
import UserCategoryDAO from "@/app/dao/userCategoryDAO"

export default class UserCategoryModel {
  public async getUserCategories(user_id: number) {
    const userCategoryDAO = new UserCategoryDAO("SLAVE")
    const result = await userCategoryDAO.search(user_id)
    logger.info("UserCategoryModel->search")
    logger.info(result)
    return result
  }

  public async delete(user_id: number, deleteParams: any) {
    const userCategoryDAO = new UserCategoryDAO("MASTER")

    for (let i = 0; i < deleteParams.length; i++) {
      await userCategoryDAO.delete(user_id, deleteParams[i].category_id)
    }
  }

  public async save(user_id: number, saveParams: any) {
    const userCategoryDAO = new UserCategoryDAO("MASTER")
    const current_time = "now()"

    for (let i = 0; i < saveParams.length; i++) {
      const params = {
        user_id: user_id,
        category_id: saveParams[i].category_id,
        date_created: current_time,
        date_modified: current_time,
      }
      await userCategoryDAO.insert(params)
    }
  }
}
