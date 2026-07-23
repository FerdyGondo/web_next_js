import { redisSet, redisGet } from "@/app/lib/redis"
import MailboxDAO from "../dao/mailboxDAO"
import { UserType } from "@/types/user"

const PREFIX = "MAIL_UNREAD"
const CACHE_EXPIRED_30_SEC = 30

export default class MailboxModel {
  public async countNewMessages(loginUser: UserType) {
    if (!loginUser?.user_id) return 0

    const cacheName = `${PREFIX}_${loginUser.user_id}`

    const data = await redisGet(cacheName)
    if (data) {
      return data.num_unread
    } else {
      const mailboxDAO = new MailboxDAO("SLAVE")
      const numUnread = await mailboxDAO.getInboxNewCount(loginUser.user_id)
      if (numUnread?.num_unread > 0)
        redisSet(cacheName, numUnread, CACHE_EXPIRED_30_SEC)
      return numUnread?.num_unread | 0
    }
  }
}
