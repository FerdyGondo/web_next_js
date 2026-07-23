import DAO from "./dao"
import { UserCommentType } from "@/types/performer"
import { UserParamsType } from "@/types/userComment"
import { logger } from "@/app/lib/logger"

const TABLE = "vc_user_comment"
const USER_COMENT_STATUS_NEW = 4

export default class UserCommentDAO extends DAO {
  constructor(db: string) {
    super(db, TABLE)
  }

  /**
   * Get user comment by performer_id
   *     Used in dx, ccg AND kl profile. gonna also consoliate with getCommentbyType function
   *     user_comment_status = 0:Disapproved, 1:Approved, 2: Hide, 3: Show, 4:New
   *     RM8180 : If member, vw_id is passed then read vc_user_comment_likes
   * $pf_id
   * $vw_id is passed, if member
   *  array  user_comment info
   */

  public async getComment(performer_id: number, viewer_id?: number) {
    logger.info("getComment")
    logger.info(performer_id + ": " + viewer_id)
    const values = Array()
    try {
      let sql = `SELECT uc.user_comment_id
                     , uc.user_id
                     , uc.from_user_id
                     , uc.from_nickname
                     , uc.comment
                     , uc.user_comment_status
                     , uc.like_count
                     , date_format(uc.date_created,'%Y-%m-%d %H:%i:%s') AS date_created`
      if (viewer_id) {
        sql += `, IF((SELECT ucl.comment_like_id
                      FROM vc_user_comment_likes ucl
                      WHERE ucl.user_comment_id = uc.user_comment_id
                      AND ucl.user_id = ?
                      AND ucl.like_status = 1) > 0, 1 ,0) viewer_comment_vote`
        values.push(viewer_id)
      }

      sql += ` FROM ${TABLE} uc
               WHERE uc.user_id = ?
               AND uc.user_comment_status = 3
               ORDER BY uc.date_created DESC`
      values.push(performer_id)

      const results = await this.query({
        sql: sql,
        values: values,
      })

      logger.info(sql)

      const userComments = results as UserCommentType[]
      logger.info("====userComents===")
      logger.info(userComments)

      if (userComments.length > 0) return userComments
      else return {}
    } catch (error) {
      logger.error("UserCommentDAO->getComment->error")
      logger.error(error)
    }
  }

  public async addUserComment(params: UserParamsType) {
    try {
      const results = (await this.query({
        sql: `INSERT INTO ${TABLE} 
                (user_id, 
                from_user_id, 
                from_nickname, 
                comment, 
                user_comment_status, 
                date_created, 
                date_modified)
              VALUES 
                (? ,?, ?, ?, ?, NOW(), NOW())`,
        values: [
          params.user_id, // pf id
          params.from_user_id, //vw id
          params.from_nickname,
          params.comment,
          USER_COMENT_STATUS_NEW,
        ],
      })) as any
      logger.info("addUserComment results", results.affectedRows)
      if (results && results.affectedRows === 1) return results
      else return {}
    } catch (error) {
      logger.error("UserCommentDAO->addUserComment->error")
      logger.error(error)
    }
  }

  // Restriction 2 : The user can't write any comments on the same performer again within 24 hours
  public async getLastCommentDateByUserIDs(user_id: number, pf_id: number) {
    try {
      const date = (await this.query({
        sql: `SELECT date_created
                  FROM ${TABLE}
                  WHERE user_id = ?
                  AND from_user_id = ?
                  ORDER BY date_created DESC LIMIT 0, 1`,
        values: [
          pf_id, //pf id
          user_id, //vw id
        ],
      })) as any
      // return date
      if (date.length > 0 && date[0].date_created) return date[0].date_created
      else return 0
    } catch (error) {
      logger.error("UserCommentDAO->getLastCommentDateByUserIDs->error")
      logger.error(error)
    }
  }
}
