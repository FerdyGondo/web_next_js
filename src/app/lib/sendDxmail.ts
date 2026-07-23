"use server"

import { logger } from "./logger"
import { FETCH_TIMEOUT } from "../conf/config"

const myHeaders = new Headers()
myHeaders.append("Content-Type", "application/json")

// https://developer.mozilla.org/en-US/docs/Web/API/AbortSignal/timeout_static
// use timeout to fetch
export const sendMonthlyEvent = async (user_id: number, locale: string) => {
  logger.info("sendDxmail->sendMonthlyEvent")
  if (!user_id) return false

  try {
    const result = await fetch(
      `${process.env.SEND_DXMAIL}/monthlyEvent/${
        locale === "ja" ? "jp" : "en"
      }`,
      {
        method: "POST",
        body: JSON.stringify({ userID: user_id }),
        headers: myHeaders,
        signal: AbortSignal.timeout(FETCH_TIMEOUT), // 10sec timeout
      },
    )
    logger.info(result)
    return result
  } catch (error) {
    logger.error("sendDxmail->error")
    logger.error(error)
  }
}
