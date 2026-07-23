import ContactModel from "@/app/model/contactModel"
import PickupPerformerModel from "@/app/model/pickupPerformerModel"
import { PICKUP_PERFORMER_LIMIT } from "@/app/conf/config"
import { SITE_ID } from "@/app/conf/siteId"
import { UserType } from "@/types/user"
import { logger } from "@/app/lib/logger"

/**
 * Retrieves up to N pickup performers and adds them as favorites.
 * Returns summary of successes and failures.
 */
export async function addPickupPerformers(loginUser: UserType) {
  // Validate user is logged in
  if (!loginUser || Object.keys(loginUser).length === 0) {
    return {
      success: false,
      added: 0,
      failed: 0,
      error: "User not logged in",
    }
  }

  const maxLimit = PICKUP_PERFORMER_LIMIT
  const siteId = SITE_ID["jp"]

  try {
    const pickupPerformers =
      await new PickupPerformerModel().getPickupPerformers(
        maxLimit,
        siteId,
        null,
      )

    if (!pickupPerformers || pickupPerformers.length === 0) {
      return { success: true, added: 0, failed: 0 }
    }

    return await new ContactModel().batchAddFavorites(
      loginUser,
      pickupPerformers,
    )
  } catch (error) {
    logger.error("addPickupPerformers error:", error)
    return { success: false, added: 0, failed: -1, error: "Unexpected error" }
  }
}
