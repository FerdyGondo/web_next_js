import createMiddleware from "next-intl/middleware"
import { NextRequest, NextResponse, userAgent } from "next/server"
import { routing } from "./app/conf/routing"

export const config = {
  // Skip all paths that should not be internationalized
  matcher: ["/((?!api|_next|dao|model|providers|lib|.*\\..*).*)"],
}

// https://next-intl-docs-git-feat-next-13-rsc-next-intl.vercel.app/docs/routing/middleware#locale-prefix-always
// https://next-intl-docs.vercel.app/docs/routing/middleware#example-auth-js
export default async function middleware(request: NextRequest) {
  const url = new URL(request.url)
  const origin = url.origin
  const pathname = url.pathname
  const isRscRequest =
    request.headers.has("RSC") ||
    request.headers.has("Next-Router-State-Tree") ||
    request.nextUrl.searchParams.has("_rsc")

  // Skip i18n rewrite for Server Action requests. When Next.js forwards a server
  // action (e.g. after navigation or in multi-instance setups), it makes an
  // internal fetch. If middleware rewrites that request, it can cause loops or
  // wrong routing, leading to "failed to forward action response" and
  // HeadersTimeoutError (UND_ERR_HEADERS_TIMEOUT). See:
  // https://github.com/vercel/next.js/issues/84504
  // rollback as of 2/19/2026
  // check plans/fix_member_post_request.md
  const isServerAction =
    request.method === "POST" &&
    request.headers.has("Next-Action") &&
    !pathname.includes("/member/") &&
    !pathname.includes("/logout")
  if (isServerAction) {
    const response = NextResponse.next()
    if (!isRscRequest) {
      response.headers.set("x-url", request.url)
      response.headers.set("x-origin", origin)
      response.headers.set("x-pathname", pathname)
      const { device } = userAgent(request)
      response.headers.set(
        "viewport",
        device.type === "mobile" ? "mobile" : "desktop",
      )
    }
    return response
  }

  // https://nextjs.org/docs/app/api-reference/functions/userAgent
  const { device } = userAgent(request)
  const viewport = device.type === "mobile" ? "mobile" : "desktop"

  const handleI18nRouting = createMiddleware({
    ...routing,
    localeDetection: true,
  })

  const i18nResponse = handleI18nRouting(request)
  const response =
    i18nResponse && i18nResponse instanceof NextResponse
      ? i18nResponse
      : NextResponse.next()

  if (!isRscRequest) {
    response.headers.set("x-url", request.url)
    response.headers.set("x-origin", origin)
    response.headers.set("x-pathname", pathname)
    response.headers.set("viewport", viewport)
  }

  return response
}
