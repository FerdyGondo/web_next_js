"use client"

import { useEffect, useState } from "react"
import { HOUR_IN_SEC, MIN_IN_SEC, SEC } from "@/app/conf/time"

function getTokyoNow() {
  return new Date(
    new Date().toLocaleString("ja-JP", { timeZone: "Asia/Tokyo" }),
  )
}

function getRemainingTime(expireDate?: Date | string) {
  if (!expireDate) return 0

  const target = new Date(expireDate)
  const difference = target.getTime() - getTokyoNow().getTime()

  return Math.max(0, difference)
}

export function useTimesaleCountdown(expireDate?: Date | string) {
  const [remainingTime, setRemainingTime] = useState(() =>
    getRemainingTime(expireDate),
  )

  useEffect(() => {
    const updateRemainingTime = () => {
      setRemainingTime(getRemainingTime(expireDate))
    }

    updateRemainingTime()
    const intervalID = setInterval(updateRemainingTime, SEC)

    return () => clearInterval(intervalID)
  }, [expireDate])

  const hour = Math.floor(remainingTime / HOUR_IN_SEC)
  const min = Math.floor((remainingTime % HOUR_IN_SEC) / MIN_IN_SEC)
  const sec = Math.floor((remainingTime % MIN_IN_SEC) / SEC)

  return {
    hour,
    min,
    sec,
    remainingSeconds: Math.floor(remainingTime / SEC),
    timesaleEnd: remainingTime <= 0,
  }
}

export function useTimesaleProgress(
  expireDate?: Date | string,
  durationInMinutes?: number,
) {
  const { remainingSeconds, timesaleEnd } = useTimesaleCountdown(expireDate)
  const durationInSeconds =
    (Number(durationInMinutes) > 0 ? Number(durationInMinutes) : 1) * 60

  return {
    progress: Math.min(
      100,
      Math.max(0, remainingSeconds * (100 / durationInSeconds)),
    ),
    timesaleEnd,
  }
}
