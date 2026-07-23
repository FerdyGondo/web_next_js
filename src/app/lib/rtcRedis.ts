"use server"

import { promisify } from "util"
import { createClient } from "redis"
import { logger } from "../lib/logger"

const REDIS_EXPIRATION = 10 // 10 sec
const url = process.env.RTC_REDIS_URL || "redis://10.22.13.18:6379"

let RTCRedisClient: any

async function connectRTCRedis() {
  RTCRedisClient = createClient({
    url,
  })

  await RTCRedisClient.connect()
}

export async function getRTCFreeServers(channelID: string) {
  if (!RTCRedisClient) {
    await connectRTCRedis()
  }

  const key = `freeServerURLs_${channelID}`
  const val = await RTCRedisClient.get(key)

  if (!val) {
    logger.info(`===== get: ${key} ==== (not found)`)
    return null
  }

  // freeServerURLs return comma separated string
  const value = val as any
  const freeServerURLarray = value.split(",")
  return freeServerURLarray
}

export async function getRTCPerformerSocketID(channelID: string) {
  if (!RTCRedisClient) {
    await connectRTCRedis()
  }

  const val = await RTCRedisClient.get(`${channelID}`)

  if (!val) {
    logger.info(`===== get: ${channelID} ==== (not found)`)
    return null
  }

  // performerSocketID return number
  const performerSocketID = val as any
  return performerSocketID
}

export async function getRTCPerformerBreakMode(channelID: string) {
  if (!RTCRedisClient) {
    await connectRTCRedis()
  }

  const key = `breakMode_${channelID}`
  const val = await RTCRedisClient.HGETALL(key)

  if (!val) {
    logger.info(`===== get: ${key} ==== (not found)`)
    return null
  }

  // breakMode return boolean
  const value =
    val?.thirtySecBreakMode === "true" || val?.breakMode === "true"
      ? true
      : false
  return value
}
