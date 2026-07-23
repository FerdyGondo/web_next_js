import { PerformerType } from "@/types/performer"
import PerformerDAO from "@/app/dao/performerDAO"
import { redisDel, redisGet } from "@/app/lib/redis"
import UserCommentLikesDAO from "@/app/dao/userCommentLikesDAO"
import UserCommentDAO from "@/app/dao/userCommentDAO"
import { validateNumber, validateString } from "../util/validation"

export default class UserCommentLikesModel {
  public async setUserCommentLikesModel(
    performer_id: number,
    viewer_id: number,
    comment_id: number,
    like: number,
  ) {
    if (!performer_id || !validateNumber(performer_id))
      return { errorCode: 1, message: "error", reason: "invalid performer_id" }

    if (!viewer_id || !validateNumber(viewer_id))
      return { errorCode: 1, message: "error", reason: "invalid viewer_id" }

    if (!comment_id || !validateNumber(comment_id))
      return { errorCode: 1, message: "error", reason: "invalid comment_id" }

    if ((like !== 0 && like !== 1) || !validateNumber(like))
      return { errorCode: 1, message: "error", reason: "invalid like" }

    const userCommentLikesDAO = new UserCommentLikesDAO("MASTER")

    const result: any = await userCommentLikesDAO.setUserCommentLikes(
      viewer_id,
      comment_id,
      like,
    )

    const userCommentLikes =
      await userCommentLikesDAO.getLikeCountByUserCommentId(comment_id)
    if (!userCommentLikes) {
      return {
        errorCode: 1,
        message: "error",
        reason: "failed get userComment info",
      }
    }

    // Set vc_user_comment new like_count
    const userCommentDAO = new UserCommentDAO("MASTER")
    const ucSaveResult = await userCommentDAO.update(
      { user_comment_id: comment_id },
      { like_count: userCommentLikes.like_count },
    )
    if (ucSaveResult === false) {
      return {
        errorCode: 1,
        message: "error",
        reason: "failed set new likeCount into vc_user_comment",
      }
    }

    if (result && Object.keys(result).length > 0) {
      redisDel(`getCommentPreview_${performer_id}_${viewer_id}`)
      return { errorCode: 0 }
    } else {
      return { errorCode: 1 }
    }
  }
}
