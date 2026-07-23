import { getRequestConfig } from "next-intl/server"
import { LOCALES, TIMEZONE } from "@/app/conf/config"
import { routing } from "./app/conf/routing"
import { hasLocale } from "next-intl"

export default getRequestConfig(async ({ requestLocale }) => {
  const requestedLocale = await requestLocale
  //const locale =
  //  requestedLocale && LOCALES.includes(requestedLocale)
  //    ? requestedLocale
  //    : "en"

  const locale = hasLocale(routing.locales, requestedLocale)
    ? requestedLocale
    : routing.defaultLocale

  let messages: Record<string, unknown> = {}
  try {
    messages = (await import(`./messages/${locale}.json`)).default
  } catch {
    messages = (await import("./messages/en.json")).default
  }

  return {
    locale,
    messages,
    timeZone: TIMEZONE,
  }
})
