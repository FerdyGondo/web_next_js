"use client"

import { useState, useEffect } from "react"
import { useTranslations } from "next-intl"
import { useCampaignContext } from "@/app/providers/campaign"
import { DAY_IN_SEC, HOUR_IN_SEC, MIN_IN_SEC, SEC } from "@/app/conf/time"
import {
  endDateMS,
  getCampaignEndDisplay,
  isCampaignActiveAt,
  shouldStartCampaignCountdownAt,
} from "@/app/conf/campaign"

export default function Countdown({ locale }: { locale: string }) {
  const { setIsModalOpen } = useCampaignContext()
  const t = useTranslations("Campaign.Bonus")

  const [timer, setTimer] = useState("")
  const [timerStart, setTimerStart] = useState(false)
  const [isEvent, setIsEvent] = useState(() => isCampaignActiveAt())
  const campaignEndDisplay = getCampaignEndDisplay(locale)
  const campaignEndDate =
    locale === "ja" || locale === "ko"
      ? campaignEndDisplay.date
      : `${t("until")} ${campaignEndDisplay.date}`
  const campaignEndTime =
    locale === "ko"
      ? `${campaignEndDisplay.time}${t("untilSuffix")}`
      : campaignEndDisplay.time

  useEffect(() => {
    if (isEvent) {
      if (shouldStartCampaignCountdownAt()) {
        const intervalID = startCountdown()
        setTimerStart(true)

        return () => clearInterval(intervalID)
      }
    }

    if (!isEvent) {
      setIsModalOpen(false)
    }

    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isEvent])

  const startCountdown = (): NodeJS.Timeout => {
    console.log("=== startCountdown ===")

    const intervalID = setInterval(() => {
      const difference = endDateMS - Date.now()

      const hour = Math.floor((difference % DAY_IN_SEC) / HOUR_IN_SEC)
      const min = Math.floor((difference % HOUR_IN_SEC) / MIN_IN_SEC)
      const sec = Math.floor((difference % MIN_IN_SEC) / SEC)

      if (difference < 0) {
        clearInterval(intervalID)
        setTimer("")
        setIsEvent(false)
        setIsModalOpen(false)
      } else if (hour <= 24 && min <= 60) {
        setTimer(
          `${hour < 10 ? "0" + hour : hour}:${min < 10 ? "0" + min : min}:${sec < 10 ? "0" + sec : sec}`,
        )
      } else {
        setTimer("")
        setIsEvent(false)
      }
    }, SEC) as NodeJS.Timeout

    return intervalID
  }

  return timerStart && timer !== "" ? (
    <span>{timer}</span>
  ) : (
    <>
      <span>{campaignEndDate}</span>
      <span>{campaignEndTime}</span>
    </>
  )
}
