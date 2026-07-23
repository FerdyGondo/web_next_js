import { getUser } from "@/app/lib/auth"
import { ORIGIN } from "@/app/conf/config"
import { UserType } from "@/types/user"
import UserCommentModel from "@/app/model/userCommentModel"
import DOMPurify from "isomorphic-dompurify"
import { validateString } from "@/app/util/validation"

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
  const { from_nick_name, comment, pf_name } = await request.json()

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

  if (!comment || !validateString(comment))
    return new Response(
      JSON.stringify({
        errorCode: 1,
        message: "error",
        reason: "invalid comment",
      }),
      Header(accessOrigin),
    )

  const clean_pf_name = DOMPurify.sanitize(pf_name)
  const clean_comment = DOMPurify.sanitize(comment)
  const clean_from_nick_name = from_nick_name // from_nick_name is OPTIONAL
    ? DOMPurify.sanitize(from_nick_name)
    : ""

  const review = await new UserCommentModel().addUserCommentModel(
    login_user_obj,
    clean_from_nick_name,
    clean_comment,
    12345,
  )

  console.log("review ", review)
  return new Response(JSON.stringify(review), Header(accessOrigin))
}

// Developer Note Please Ignore:
// for GET method :
// const { searchParams } = new URL(request.url)
// const from_nick_name = searchParams.get("from_nick_name") as string
// const comment = searchParams.get("comment") as string
// const pf_name = searchParams.get("pf_name") as string
