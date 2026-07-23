import { ORIGIN } from "@/app/conf/config"
import ActiveSessionModel from "../../../model/activeSessionModel"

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
        "Access-Control-Max-Age": "10",
      },
    }
  } else {
    return {}
  }
}

export async function GET(request: Request) {
  const accessOrigin = request.headers.get("origin") as string
  const { searchParams } = new URL(request.url)
  const userName = searchParams.get("userName") as string
  if (!userName)
    return new Response(
      JSON.stringify({
        user_name: "unknown",
        status: "offline",
        num_viewers: 0,
      }),
      Header(accessOrigin),
    )

  return new Response(
    JSON.stringify(
      await new ActiveSessionModel().getPerformerOnlineStatushByName(userName),
    ),
    Header(accessOrigin),
  )
}
