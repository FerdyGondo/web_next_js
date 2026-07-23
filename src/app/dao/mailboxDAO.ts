import DAO from "./dao"
import { logger } from "@/app/lib/logger"

const TABLE = "vc_mailbox"
export default class MailboxDAO extends DAO {
  constructor(db: string) {
    super(db, TABLE)
  }

  public async getInboxNewCount(user_id: number, duration?: number) {
    try {
      let values = [user_id]
      if (duration) {
        values = [user_id, duration]
      }

      const results = await this.query({
        sql: `
          SELECT sum(if(mb.mailbox_status=1,1,0)) num_unread
          FROM vc_folder f, vc_mailbox mb
          LEFT JOIN vc_mail m ON m.mail_id = mb.mail_id
          WHERE f.user_id = ?
          AND f.folder_type = 1
          AND f.folder_id = mb.folder_id
          AND m.user_id != 64701892
          ${
            duration
              ? "AND mb.date_created >= date_sub(now(), interval ? minute)"
              : ""
          }`,
        values: values,
      })
      const unread = results as any
      logger.info("MailboxDAO->getInboxNewCount")
      logger.info(unread)
      if (unread.length > 0) return unread[0]
      else return {}
    } catch (error) {
      logger.error("MailboxDAO->getInboxNewCount->error")
      logger.error(error)
    }
  }
}
