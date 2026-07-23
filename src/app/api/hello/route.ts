import { ORIGIN } from "@/app/conf/config"
import { logger } from "@/app/lib/logger"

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
        "Access-Control-Max-Age": "86400",
      },
    }
  } else {
    return {}
  }
}

export async function POST(request: Request) {
  const accessOrigin = request.headers.get("origin") as string
  const data = await request.json()
  const performer_name = data.performerName
  const method = data.method
  const test = data.test

  logger.info("API->searchParams")
  logger.info(JSON.stringify(data))
  logger.info("API->searchParams name " + performer_name)
  logger.info("API->searchParams method " + method)
  logger.info("API->searchParams test " + test)
  return new Response(JSON.stringify(data), Header(accessOrigin))
}
