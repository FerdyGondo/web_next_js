import moment from "moment"
import { redisGet } from "@/app/lib/redis"
import { UserType } from "@/types/user"
import { PerformerType } from "@/types/performer"
import PerformerDAO from "@/app/dao/performerDAO"
import UserCommentDAO from "@/app/dao/userCommentDAO"
import SessionDAO from "@/app/dao/sessionDAO"
import { logger } from "@/app/lib/logger"
import {
  MIN_SPENT_ANOTHER_POINT_FROM_LAST_COMMENT_DATE,
  MIN_SPENT_POINT_TO_WRITE_COMMENT,
} from "../conf/config"
import { validateNumber, validateString } from "../util/validation"
import TypeDAO from "../dao/typeDAO"

export default class UserCommentModel {
  public async addUserCommentModel(
    login_user_obj: UserType,
    from_nick_name: string,
    comment: string,
    pf_id: number,
  ) {
    var moment_tz = require("moment-timezone")

    let last_comment_date

    if (Object.keys(login_user_obj).length === 0)
      return { errorCode: 1, message: "error", reason: "invalid login user" }

    if (!pf_id || !validateNumber(pf_id))
      return { errorCode: 1, message: "error", reason: "invalid pf_id" }

    if (!comment || !validateString(comment)) {
      return {
        errorCode: 1,
        message: "error",
        reason: "invalid internal comment",
      }
    }

    if (comment) {
      const typeDAO = new TypeDAO("SLAVE")
      const ng_word = await typeDAO.getNgWord()
      logger.info("ng_word", ng_word)
      const split_word = ng_word.type_text.split(",")
      let word_found = ""
      for (let i = 0; i < split_word.length; i++) {
        if (comment.toLowerCase().includes(split_word[i])) {
          word_found += word_found ? "," + split_word[i] : split_word[i]
        }
      }
      if (word_found) {
        return {
          errorCode: 1,
          message: "error",
          reason: "contain ng word: " + word_found,
        }
      }
      const escapeHtml = (value: string) =>
        value.replace(/[&<>"']/g, (match) => {
          switch (match) {
            case "&":
              return "&amp;"
            case "<":
              return "&lt;"
            case ">":
              return "&gt;"
            case '"':
              return "&quot;"
            case "'":
              return "&#039;"
            default:
              return match
          }
        })

      const normalizedComment = escapeHtml(comment)
        .replace(/(\r\n|\n|\r)/g, "")
        .trim()

      if (!normalizedComment) {
        return { errorCode: 1, message: "error" }
      }

      const commentLength = Array.from(normalizedComment).length
      console.log("commentLength", commentLength)
      if (commentLength < 10) {
        return { errorCode: 1, message: "less" }
      }
      if (commentLength > 200) {
        return { errorCode: 1, message: "exceed" }
      }

      comment = normalizedComment
    } else {
      return { errorCode: 1, message: "error" }
    }

    const check_session = await this.ckSessions(pf_id, login_user_obj)

    if (check_session) {
      if (check_session !== "success") {
        if (check_session === "pointError") {
          return { errorCode: 1, message: "pointError" }
        }
        if (check_session === "timeError") {
          return { errorCode: 1, message: "timeError" }
        }
        if (check_session === "postError") {
          return { errorCode: 1, message: "postError" }
        }
        return { errorCode: 1, message: "error" }
      }

      const user_params_obj = {
        user_id: Number(pf_id), // performer id
        from_user_id: Number(login_user_obj.user_id), // viewer id
        from_nickname: from_nick_name,
        comment: comment,
      }

      const userCommentDAOMaster = new UserCommentDAO("MASTER")
      const results = await userCommentDAOMaster.addUserComment(user_params_obj)

      if (results && Object.keys(results).length > 0) {
        return { errorCode: 0, message: "success" }
      }

      return { errorCode: 1, message: "error" }
    } else {
      return { errorCode: 1, message: "error" }
    }
  }

  /* RM 6114 : Mobile: User comment improvement
       1. Change the point amount from 3 to 6 points that need to be used to write comment (6 points within one month)
          Error message : この女の子と1ヶ月以内に6ポイント以上チャット・覗きをした会員様のみご送信頂けます。（クーポンポイントは対象外となります）
       2. The user can't write any comments on the same performer again within 24 hours
          Error message: 前回の投稿からから24時間経過後、再度お試しください。
       3. If the user has already wrote a comment on the same performer, he has to spend another 6 points to write the second comment and so on
          Error message: 更に6ポイント以上チャット・覗きをした会員様のみご送信頂けます。（クーポンポイントは対象外となります）
    */
  private async ckSessions(pf_id?: number, user?: UserType) {
    if (!pf_id || !user) {
      return "error"
    }

    const userCommentDAO = new UserCommentDAO("SLAVE")
    const sessionDAO = new SessionDAO("SLAVE")

    // Restriction 1 : Change the point amount from 3 to 6 points that need to be used to write comment (6 points within one month)
    const totalPoint = await sessionDAO.getTotalSessionPoints(
      Number(user.user_id),
      Number(pf_id),
    )
    if (!totalPoint || totalPoint < MIN_SPENT_POINT_TO_WRITE_COMMENT) {
      return "pointError"
    }

    // Get last comment date by IDs
    const lastCommentDate = await userCommentDAO.getLastCommentDateByUserIDs(
      Number(user.user_id),
      Number(pf_id),
    )

    // Check follows, If the user has already wrote a comment on the same performer
    if (lastCommentDate) {
      // Restriction 2 : The user can't write any comments on the same performer again within 24 hours
      if (
        moment(lastCommentDate).isSameOrAfter(moment().subtract(24, "hours"))
      ) {
        return "timeError"
      }

      // Restriction 3 : He has to spend another 6 points from lastCommentDate to now to write the second comment and so on
      const sessionPoints = await sessionDAO.getTotalSessionPoints(
        Number(user.user_id),
        Number(pf_id),
        lastCommentDate,
      )
      if (
        !sessionPoints ||
        sessionPoints < MIN_SPENT_ANOTHER_POINT_FROM_LAST_COMMENT_DATE
      ) {
        return "postError"
      }
    }

    return "success"
  }
}
