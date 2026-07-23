"use client"

import { useEffect, useState } from "react"
import { useRouter } from "@/app/lib/navigation"
import { useTranslations } from "next-intl"
import { Link } from "@/app/lib/navigation"
import { DAY_IN_SEC, HOUR_IN_SEC, MIN_IN_SEC, SEC } from "@/app/conf/time"

export default function Message({
  error,
  formatted_date_end,
  date_end,
}: {
  error: string
  formatted_date_end: string
  date_end: string
}) {
  const router = useRouter()
  const [timer, setTimer] = useState("00:00:00")

  useEffect(() => {
    // redirect to home after 15sec
    const redirectID = setTimeout(() => {
      router.push("/home?coupon=1")
    }, 15000)

    const target = new Date(formatted_date_end).getTime()

    // timer start
    const intervalID = setInterval(() => {
      const now = new Date(
        new Date().toLocaleString("ja-JP", { timeZone: "Asia/Tokyo" }),
      ).getTime()

      const difference = target - now

      const hour = Math.floor((difference % DAY_IN_SEC) / HOUR_IN_SEC)
      const min = Math.floor((difference % HOUR_IN_SEC) / MIN_IN_SEC)
      const sec = Math.floor((difference % MIN_IN_SEC) / SEC)

      setTimer(
        `${hour < 10 ? "0" + hour : hour}:${min < 10 ? "0" + min : min}:${
          sec < 10 ? "0" + sec : sec
        }`,
      )

      // expired
      if (difference < 0) {
        clearInterval(intervalID)
        setTimer(t("claimNow"))
      }
    }, SEC) as NodeJS.Timeout

    return () => {
      clearTimeout(redirectID)
    }

    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const t = useTranslations("coupon")
  const br = () => {
    return <br />
  }
  const link = (error: string, chunks: string) => {
    return error === "error1" ? (
      <Link href="/member/purchasePoints">{chunks}</Link>
    ) : (
      <Link href="/home?coupon=1">{chunks}</Link>
    )
  }

  return (
    <div className="error-box">
      <p>{t(error)}</p>

      {error === "error2" && (
        <>
          <p>
            {t("nextIssueDate")}
            <br />
            {date_end}
          </p>
          <p>
            {t("rest")} {timer}
          </p>
        </>
      )}
      {t.rich(`${error}link`, {
        br: () => br(),
        linktag: (chunks) => link(error as string, chunks as string),
      })}
    </div>
  )
}
