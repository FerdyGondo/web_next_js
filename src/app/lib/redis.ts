"use server"

import { createClient } from "redis"
import { logger } from "../lib/logger"

const REDIS_EXPIRATION = 10 // 10 sec
const url = process.env.REDIS_URL || "redis://redis:6379"

let redisClient: any

async function connectRedis() {
  redisClient = createClient({
    url,
  })

  redisClient.connect()
}

export async function redisSet(key: string, value: any, expire?: number) {
  logger.info(`====  set: ${key} =====`)
  logger.info(value)
  if (!redisClient) {
    await connectRedis()
  }

  redisClient.set(key, JSON.stringify(value), {
    EX: expire ? expire : REDIS_EXPIRATION,
  })
}

export async function redisGet(key: string) {
  if (!redisClient) {
    await connectRedis()
  }

  const val = await redisClient.get(key)
  const value = val as any

  logger.info(`===== get: ${key} ====`)
  logger.info(value)
  return JSON.parse(value)
}

/** Acquire a lock: sets key only if it doesn't exist. Returns true if acquired. */
export async function redisSetNx(
  key: string,
  value: any,
  expireSeconds?: number,
): Promise<boolean> {
  if (!redisClient) {
    await connectRedis()
  }
  const result = await redisClient.set(key, JSON.stringify(value), {
    NX: true,
    EX: expireSeconds ?? REDIS_EXPIRATION,
  })
  return result === "OK"
}

export async function redisDel(key: string) {
  if (!redisClient) {
    await connectRedis()
  }
  logger.info(`===== delete: ${key} ====`)
  redisClient.del(key)
}
