import DAO from "./dao"
import { ImageType } from "@/types/performer"
import { logger } from "@/app/lib/logger"

const TABLE = "vc_image"
export default class ImageDAO extends DAO {
  constructor(db: string) {
    super(db, TABLE)
  }

  public async searchByUserName(user_name: string) {
    try {
      const results = await this.query({
        sql: `SELECT image_id, user_id, image_url, image_name, date_created, date_modified
        FROM ${TABLE}
        where user_name = ?
        and access_level = 0
        order by date_created desc`,
        values: [user_name],
      })

      const images = results as ImageType[]
      if (images.length > 0) return images
      else return {}
    } catch (error) {
      logger.error("ImageDAO->searchByUserName->error")
      logger.error(error)
    }
  }
}
