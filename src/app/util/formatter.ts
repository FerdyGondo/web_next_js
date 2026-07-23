export function dateFormat(
  locale: string,
  stringDate: string,
  isNextLogin: boolean = false,
) {
  if (!stringDate) return ""
  if (!locale) locale = "en"
  const date = new Date(stringDate)

  if (date.toString() === "Invalid Date") return ""

  const toLocale = locale === "ja" ? "ja-JP" : "en-US"
  const year = date.toLocaleString(toLocale, {
    year: locale === "ja" ? "numeric" : "2-digit",
  })
  const month = date.toLocaleString(toLocale, { month: "2-digit" })
  const day = date.toLocaleString(toLocale, { day: "2-digit" })
  const weekday = date.toLocaleString(toLocale, { weekday: "short" })
  // time format
  const time = date.toLocaleString(toLocale, {
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  })

  const formattedDate =
    locale === "ja"
      ? `${!isNextLogin ? year : ""}${month}${day} (${weekday}) ${time}`
      : `${month}/${day}/${year} (${weekday}) ${time}`

  return formattedDate
}
