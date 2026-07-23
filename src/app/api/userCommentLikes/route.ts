import { getUser } from "@/app/lib/auth"
import { ORIGIN } from "@/app/conf/config"
import { UserType } from "@/types/user"
import { logger } from "@/app/lib/logger"
import UserCommentLikesModel from "@/app/model/userCommentLikesModel"
import DOMPurify from "isomorphic-dompurify"
import { validateNumber, validateString } from "@/app/util/validation"

const Header = (origin: string) => {
  if (ORIGIN.includes(origin)) {
    return {
      status: 200,
      headers: {
        "Access-Control-Allow-Credentials": "true",
        "Access-Control-Allow-Origin": origin || "*",
        "Access-Control-Allow-Methods": "GET, POST",
        "Access-Control-Allow-Headers":
          "Content-Type, Authorization, X-CSRF-Token, X-Requested-With, Accept, Accept-Version, Content-Length, Content-MD5, Date, X-Api-Version",
        "Access-Control-Max-Age": "30", //86400
      },
    }
  } else {
    return {}
  }
}

export async function POST(request: Request) {
  const accessOrigin = request.headers.get("origin") as string
  const { pf_name, comment_id, like } = await request.json()

  const login_user_obj: UserType = await getUser()

  if (Object.keys(login_user_obj).length === 0)
    return new Response(
      JSON.stringify({
        errorCode: 1,
        message: "error",
        reason: "invalid login user",
      }),
      Header(accessOrigin),
    )

  if (!pf_name || !validateString(pf_name))
    return new Response(
      JSON.stringify({
        errorCode: 1,
        message: "error",
        reason: "invalid performer name",
      }),
      Header(accessOrigin),
    )

  if (!comment_id || !validateNumber(comment_id))
    return new Response(
      JSON.stringify({
        errorCode: 1,
        message: "error",
        reason: "invalid comment id",
      }),
      Header(accessOrigin),
    )

  if (like !== 0 && like !== 1)
    return new Response(
      JSON.stringify({
        errorCode: 1,
        message: "error",
        reason: "invalid like status",
      }),
      Header(accessOrigin),
    )

  const clean_pf_name = DOMPurify.sanitize(pf_name)

  const res = await new UserCommentLikesModel().setUserCommentLikesModel(
    Number(100),
    Number(login_user_obj.user_id),
    Number(comment_id),
    Number(like),
  )

  logger.info(res)
  return new Response(JSON.stringify(res), Header(accessOrigin))
}

// Developer Note Please Ignore:
// for GET method :
// const { searchParams } = new URL(request.url)
// const pf_name = searchParams.get("pf_name") as string
// const comment_id = Number(searchParams.get("comment_id"))
// const like = (searchParams.get("like"))
