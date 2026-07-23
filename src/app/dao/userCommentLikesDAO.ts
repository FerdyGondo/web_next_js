import DAO from "./dao"
import { logger } from "@/app/lib/logger"

const TABLE = "vc_user_comment_likes"

export default class UserCommentLikesDAO extends DAO {
  constructor(db: string) {
    super(db, TABLE)
  }

  public async setUserCommentLikes(
    user_id: number,
    comment_id: number,
    like_status: number,
  ) {
    try {
      const results = (await this.query({
        sql: `INSERT INTO ${TABLE}  
                (user_comment_id, user_id, like_status, date_created, date_modified)
              VALUES 
                (? ,?, ?, NOW(), NOW())
              on duplicate key
              UPDATE like_status = ?, date_modified = NOW()`,
        values: [comment_id, user_id, like_status, like_status],
      })) as any
      logger.info("results: " + results)
      if (results && results.affectedRows > 0) return results
      else return {}
    } catch (error) {
      logger.error("UserCommentLikesDAO->setUserCommentLikes->error")
      logger.error(error)
    }
  }

  public async getLikeCountByUserCommentId(userCommentId?: number) {
    if (!userCommentId) {
      logger.error(
        "UserCommentLikesDAO::getLikeCountByUserCommentId : Invalid Params",
      )
      return false
    }

    try {
      const results = (await this.query({
        sql: `SELECT count(*) AS like_count
                FROM ${TABLE}
               WHERE user_comment_id = ?
                 AND like_status = 1`,
        values: [Number(userCommentId)],
      })) as Array<{ like_count: number }>

      return results[0]
    } catch (error) {
      logger.error("UserCommentLikesDAO->getLikeCountByUserCommentId->error")
      logger.error(error)
    }
  }
}
