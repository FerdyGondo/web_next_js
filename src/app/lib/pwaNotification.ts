"use server"

import { redisSet, redisGet } from "@/app/lib/redis"
import PwaSubscriptionsDAO from "@/app/dao/pwaSubscriptionsDAO"
import { logger } from "../lib/logger"

const PREFIX = "PWA_SUBSCRIPTIONS"
const CACHE_EXPIRED = 60 // 60 sec

// http://redmine.vc/issues/16430 Check if PWA is installed for the user
export async function isPWAInstalled(master_user_id: number) {
  if (!master_user_id) return false

  const cacheName = `${PREFIX}_${master_user_id}`
  const cache = await redisGet(cacheName)
  if (cache && cache.length > 0) {
    return true
  }

  const pwaSubscriptionsDAO = new PwaSubscriptionsDAO("SLAVE")
  const isPWAInstalled =
    await pwaSubscriptionsDAO.isPWAInstalled(master_user_id)
  logger.info("isPWAInstalled")
  logger.info(isPWAInstalled)
  logger.info(isPWAInstalled.length)
  if (isPWAInstalled.length > 0) {
    redisSet(cacheName, isPWAInstalled, CACHE_EXPIRED)
    return true
  }

  return false
}

// http://redmine.vc/issues/16430 Encrypt the user ID for the PWA installation
export async function pwaEncryptId(
  user_id: number,
  site_id: number,
  expiresInHours: number = 24,
) {
  // Pad userId to 8 characters with leading zeros
  const userIdStr = user_id.toString().padStart(8, "0")

  // Calculate expiration timestamp (Unix timestamp)
  const expiresAt = Math.floor(Date.now() / 1000) + expiresInHours * 3600

  // Format: userId|siteId|expiresAt
  const combinedData = `${userIdStr}|${site_id.toString()}|${expiresAt}`

  // Get secret key from environment variable
  const secretKey = process.env.PWA_SECRET_KEY as string

  // XOR encryption
  let encrypted = ""
  for (let i = 0; i < combinedData.length; i++) {
    const dataChar = combinedData.charCodeAt(i)
    const keyChar = secretKey.charCodeAt(i % secretKey.length)
    encrypted += String.fromCharCode(dataChar ^ keyChar)
  }

  // Base64 encode (browser-compatible)
  // btoa works with binary strings where each char represents a byte (0-255)
  return btoa(encrypted)
}
