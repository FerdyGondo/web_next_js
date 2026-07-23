import { logger } from "@/app/lib/logger"
import { redisDel } from "@/app/lib/redis"
import { SITE_DETAIL_CACHE_KEY } from "@/app/conf/siteDetail"

// Validate authorization header
const validateAuth = (authHeader: string | null): boolean => {
  if (!authHeader) {
    return false
  }

  // Check if it's a Bearer token
  if (!authHeader.startsWith("Bearer ")) {
    return false
  }

  const token = authHeader.substring(7) // Remove 'Bearer ' prefix

  // Token validation options:

  // Option 1: Simple API key (recommended for internal services)
  const API_KEY =
    process.env.CLEAR_SITE_DETAIL_API_KEY ||
    "vwhitelabel-admin-clear-site-detail-cahce-key"
  if (token === API_KEY) {
    return true
  }

  // Option 2: JWT token validation (uncomment if using JWT)
  // try {
  //   const decoded = jwt.verify(token, process.env.JWT_SECRET || "your-secret-key")
  //   return !!decoded
  // } catch (error) {
  //   return false
  // }

  // Option 3: UUID-based token (uncomment if using UUID tokens)
  // const uuidRegex = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i
  // return uuidRegex.test(token)

  // Option 4: Custom token format (uncomment and modify as needed)
  // const tokenRegex = /^[A-Za-z0-9]{32,}$/ // 32+ alphanumeric characters
  // return tokenRegex.test(token) && token.length >= 32

  return false
}

const getResponseHeaders = () => {
  return {
    status: 200,
    headers: {
      "Access-Control-Allow-Credentials": "true",
      "Access-Control-Allow-Origin": "*",
      "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
      "Access-Control-Allow-Headers":
        "Content-Type, Authorization, X-CSRF-Token, X-Requested-With, Accept, Accept-Version, Content-Length, Content-MD5, Date, X-Api-Version",
      "Access-Control-Max-Age": "30",
      "Content-Type": "application/json",
    },
  }
}

export async function OPTIONS(request: Request) {
  logger.info("api->clearSiteDetail OPTIONS")

  return new Response(null, {
    status: 200,
    headers: {
      "Access-Control-Allow-Origin": "*",
      "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
      "Access-Control-Allow-Headers": "Content-Type, Authorization",
    },
  })
}

export async function POST(request: Request) {
  logger.info("api->clearSiteDetail POST")

  // Validate authorization header
  const authHeader = request.headers.get("authorization")
  if (!validateAuth(authHeader)) {
    logger.warn("api->clearSiteDetail POST: Unauthorized access attempt")
    return new Response(JSON.stringify({ error: "Unauthorized" }), {
      status: 401,
      headers: {
        "Content-Type": "application/json",
        "Access-Control-Allow-Origin": "*",
      },
    })
  }

  const body = await request.json()
  const host = body.host as string
  const cacheName = `${SITE_DETAIL_CACHE_KEY}_${host}`
  logger.info("cacheName: " + cacheName)
  await redisDel(cacheName)

  return new Response(JSON.stringify({ success: true }), getResponseHeaders())
}

export async function GET(request: Request) {
  logger.info("api->clearSiteDetail GET")

  // Validate authorization header
  const authHeader = request.headers.get("authorization")
  if (!validateAuth(authHeader)) {
    logger.warn("api->clearSiteDetail GET: Unauthorized access attempt")
    return new Response(JSON.stringify({ error: "Unauthorized" }), {
      status: 401,
      headers: {
        "Content-Type": "application/json",
        "Access-Control-Allow-Origin": "*",
      },
    })
  }

  const { searchParams } = new URL(request.url)
  const host = searchParams.get("host") as string
  const cacheName = `${SITE_DETAIL_CACHE_KEY}_${host}`
  logger.info("cacheName: " + cacheName)
  await redisDel(cacheName)

  return new Response(JSON.stringify({ success: true }), getResponseHeaders())
}
