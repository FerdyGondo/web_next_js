"use server"

import { getUser } from "@/app/lib/auth"
import { UserType } from "@/types/user"
import { verifyUsername, validateNumber } from "@/app/util/validation"
import DOMPurify from "isomorphic-dompurify"
import UserCommentModel from "@/app/model/userCommentModel"
import ContactModel from "@/app/model/contactModel"
import { logger } from "@/app/lib/logger"
import UserCommentLikesModel from "@/app/model/userCommentLikesModel"

export async function addUserComment(
  from_nick_name: string,
  comment: string,
  pf_id: number,
) {
  const loginUser: UserType = await getUser()

  if (Object.keys(loginUser).length === 0) {
    return "error"
  }

  // nichname is optional
  /*if (!from_nick_name) {
    return (result = {
      error: {
        errorCode: 1,
        message: "error",
        jp: "コメントに何か問題があります",
        en: "Missing nickname",
      },
    })
  }*/

  if (!comment) {
    return "noinput"
  }

  const clean_comment = DOMPurify.sanitize(comment)
  let clean_from_nick_name = ""
  if (from_nick_name) {
    const nickname = (from_nick_name ?? "").trim()
    const limitedNickname =
      nickname.length > 200 ? nickname.slice(0, 200) : nickname
    clean_from_nick_name = DOMPurify.sanitize(limitedNickname)
  }

  const { errorCode, message } =
    await new UserCommentModel().addUserCommentModel(
      loginUser,
      clean_from_nick_name,
      clean_comment,
      pf_id,
    )

  console.log("addUserComment->review")
  console.log(message)
  return message
}

export async function setUserCommentLikes(
  performer_id: number,
  comment_id: number,
  like: number,
) {
  const loginUser: UserType = await getUser()

  if (Object.keys(loginUser).length === 0) {
    return { errorCode: 1, message: "user_not_found" }
  }

  const userCommentLikesModel = new UserCommentLikesModel()
  const result = await userCommentLikesModel.setUserCommentLikesModel(
    performer_id,
    Number(loginUser.user_id),
    Number(comment_id),
    Number(like),
  )
  return result
}

export async function updateFavorite(
  performer_id: number,
  performer_name: string,
  method: string,
) {
  const loginUser: UserType = await getUser()

  if (Object.keys(loginUser).length === 0) {
    return { errorCode: 1, message: "user_not_found" }
  }

  const contactModel = new ContactModel()
  const result = await contactModel.updateFavorite(
    method,
    loginUser,
    performer_name,
    performer_id,
  )

  return result
}
