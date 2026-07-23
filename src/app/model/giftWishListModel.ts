import GiftWishListDAO from "@/app/dao/giftWishListDAO"
import { logger } from "@/app/lib/logger"

export default class GiftWishListModel {
  public async getGiftWish(performer_id: number) {
    if (!performer_id) return []

    const giftWishListDAO = new GiftWishListDAO("SLAVE")
    const result = await giftWishListDAO.getGiftWish(performer_id)

    if (result && result.length > 0) return result
    return []
  }
}
