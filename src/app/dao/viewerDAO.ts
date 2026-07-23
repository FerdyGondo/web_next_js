import DAO from "./dao"
import { logger } from "@/app/lib/logger"
import { ViewerType } from "@/types/viewer"

const TABLE = "vc_viewer"

export default class ViewerDAO extends DAO {
  constructor(db: string) {
    super(db, TABLE)
  }

  public async getViewer(user_id: number) {
    try {
      const results = await this.query({
        sql: `SELECT 
                  user_id, 
                  nicknames, 
                  categories, 
                  dob_year, 
                  dob_month, 
                  dob_day, 
                  age,
                  message,
                  image_name
                FROM vc_viewer
                WHERE user_id = ?`,
        values: [user_id],
      })
      const viewer = results as ViewerType[]
      console.log("ViewerDAO viewer", viewer)
      if (viewer.length > 0) return viewer[0]
      else return {}
    } catch (error) {
      logger.error("PerformerDAO->getPerformer->error")
      logger.error(error)
    }
  }
}
