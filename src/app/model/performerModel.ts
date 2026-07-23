import { redisSet, redisGet } from "@/app/lib/redis"
import PerformerDAO from "../dao/performerDAO"
import PerformerRankingDAO from "../dao/performerRankingDAO"
import ImageDAO from "../dao/imageDAO"
import UserCommentDAO from "../dao/userCommentDAO"
import ContactDAO from "../dao/contactDAO"
import FavoriteCountDAO from "../dao/favoriteCountDAO"
import type { FavoriteCountColumn } from "@/types/onlinePerformer"
import { PerformerType, UserCommentType } from "@/types/performer"
import { UserType } from "@/types/user"
import type { OnlinePerformerType } from "@/types/onlinePerformer"
import { logger } from "@/app/lib/logger"
import { getUser } from "@/app/lib/auth"
import ReferralCodeDAO from "../dao/referralCodeDAO"
import CategoryModel from "@/app/model/categoryModel"
import { CategoryType } from "@/types/category"
import GiftWishListModel from "./giftWishListModel"

const CACHE_EXPIRED = 60 // 1 min

export default class PerformerModel {
  //get performer data
  public async getPerformerByName(performer_name: string) {
    logger.info("performerModel->getPerformerInfo")
    logger.info(performer_name)
    //const loginUser = (await getUser()) as User

    const performerDAO = new PerformerDAO("SLAVE")
    const performer = (await performerDAO.getPerformer(
      performer_name,
    )) as PerformerType

    return performer && Object.keys(performer).length > 0 ? performer : null
  }

  //get performer info
  public async getPerformerInfo(performer_name: string, viewer_id?: number) {
    logger.info("performerModel->getPerformerInfo")
    logger.info(performer_name)
    //const loginUser = (await getUser()) as User

    const cacheName = `performerInfo_${performer_name}`
    let performer = null
    const data = await redisGet(cacheName)
    if (data) {
      console.log("== performerInfo cache hit ==")
      performer = data
    } else {
      const performerDAO = new PerformerDAO("SLAVE")
      performer = (await performerDAO.getPerformer(
        performer_name,
      )) as PerformerType
      if (performer) redisSet(cacheName, performer, CACHE_EXPIRED)
    }

    if (performer && Object.keys(performer).length > 0) {
      performer["ranking"] = await this.getRanking(performer.user_id)
      performer["gallery"] = await this.getImageGallery(performer.user_name)
      performer["comments"] = await this.getUserComment(
        performer.user_id,
        viewer_id,
      )
      performer["favorite_flag"] = viewer_id
        ? await this.getFavoritesFlag(performer.user_id, viewer_id)
        : 0
      performer["referral_code"] = await this.getReferralPromoCode(
        performer.user_id,
      )
      performer["country"] = await this.getCountry(performer)
      performer["interests"] = await this.getInterests(performer)
      performer["men_types"] = await this.getMenTypes(performer)
      performer["birthday"] = await this.getBirthday(performer)
      //performer["living_area"] = await this.getLivingArea(performer) <-- this is set in normalizePerformerInfo at lib/performerInfo.ts
      performer["call2chat"] = await this.getCall2chatStatus(performer)
      performer["has_wish_list"] = await this.getGiftWishList(performer)
    }

    return performer
  }

  /**
   * Popular performers list based on favorites (vc_fav_count.*day columns).
   */
  public async getPopularFavoriteCountPerformers(
    favoriteColumn: FavoriteCountColumn = "fav_count_7day",
  ): Promise<OnlinePerformerType[]> {
    const cacheName = `popular_fav_count_${favoriteColumn}`
    const data = await redisGet(cacheName)
    if (data) {
      return data as OnlinePerformerType[]
    }

    const favoriteCountDAO = new FavoriteCountDAO("SLAVE")
    const performers =
      await favoriteCountDAO.getPopularFavoriteCountPerformers(favoriteColumn)

    if (performers) redisSet(cacheName, performers)
    return performers
  }

  private async getRanking(user_id: number) {
    if (!user_id) {
      return 0
    }

    const rankings = await this.getPFRankWithCache(user_id)

    logger.info("performerModel -> getPFRankWithCache")
    logger.info(rankings)

    if (Object.keys(rankings).length > 0) {
      const rank = rankings.filter((e: any) => {
        return e.ranking_type === 1 && e.this_week <= 30
      })
      return rank.length > 0 ? rank[0].this_week : 0
    } else {
      return 0
    }
  }

  private async getPFRankWithCache(user_id: number) {
    if (!user_id) {
      return {}
    }

    const cacheName = `performer_ranking_${user_id}`

    const data = await redisGet(cacheName)
    if (data) {
      return data
    } else {
      const performerRankingDAO = new PerformerRankingDAO("SLAVE")
      const rankings = await performerRankingDAO.getPfRankWithCache(user_id)
      if (rankings) redisSet(cacheName, rankings, CACHE_EXPIRED)
      return rankings
    }
  }

  private async getImageGallery(user_name: string, access_level: number = 0) {
    if (!user_name) {
      return {}
    }

    const cacheName = `ImageM_${user_name}_${access_level}`

    const data = await redisGet(cacheName)
    if (data) {
      return data
    } else {
      const imageDAO = new ImageDAO("SLAVE")
      const images = await imageDAO.searchByUserName(user_name)
      if (images) redisSet(cacheName, images, CACHE_EXPIRED)
      return images
    }
  }

  private async getUserComment(performer_id: number, viewer_id?: number) {
    if (!performer_id) {
      return {}
    }
    logger.info("====login user===")
    /* logger.info(loginUser)
    const viewer_id =
      Object.keys(loginUser).length === 0 ? 0 : loginUser?.user_id */
    logger.info(viewer_id)

    const cacheName = `getCommentPreview_${performer_id}_${viewer_id}`

    const data = await redisGet(cacheName)
    if (data) {
      return data
    } else {
      const userCommentDAO = new UserCommentDAO("SLAVE")
      const userComments = (await userCommentDAO.getComment(
        performer_id,
        viewer_id,
      )) as UserCommentType[]

      if (Object.keys(userComments).length > 1) {
        const sortedComments = userComments.map((a) => {
          return { ...a }
        })
        sortedComments.sort((a, b) => b.like_count - a.like_count)

        const topLikeComment = sortedComments[0]

        const index = userComments.findIndex(
          (comment) =>
            comment.user_comment_id === topLikeComment.user_comment_id,
        )

        userComments.splice(index, 1)

        userComments.splice(0, 0, topLikeComment)
      }

      if (userComments) redisSet(cacheName, userComments, CACHE_EXPIRED)
      return userComments
    }
  }

  private async getFavoritesFlag(performer_id: number, viewer_id: number) {
    if (!performer_id || !viewer_id) return 0

    const cacheName = `getFavorites_${performer_id}_${viewer_id}`
    const data = await redisGet(cacheName)
    if (data) {
      return data
    } else {
      const favorites = await new ContactDAO("SLAVE").getFavoritesFlag(
        performer_id,
        viewer_id,
      )
      //logger.info("performerModel->getFavorites")
      //logger.info(favorites)
      if (favorites) redisSet(cacheName, favorites, CACHE_EXPIRED)
      return favorites
    }
  }

  private async getFavorites(performer_id: number) {
    if (!performer_id) return 0

    const cacheName = `getFavorites_${performer_id}`
    const data = await redisGet(cacheName)
    if (data) {
      return data
    } else {
      const favorites = await new ContactDAO("SLAVE").getFavoriteByContactID(
        performer_id,
      )
      //logger.info("performerModel->getFavorites")
      //logger.info(favorites)
      if (favorites) redisSet(cacheName, favorites, CACHE_EXPIRED)
      return favorites
    }
  }

  private async getReferralPromoCode(performer_id: number) {
    if (!performer_id) return ""

    const cacheName = `getReferralPromoCode_${performer_id}`
    const data = await redisGet(cacheName)
    if (data) {
      return data
    }

    const performerDAO = new ReferralCodeDAO("SLAVE")
    const referralPromoCode = (await performerDAO.getReferralPromoCode(
      performer_id as number,
    )) as any

    if (referralPromoCode?.referral_promo_code)
      redisSet(cacheName, referralPromoCode.referral_promo_code, CACHE_EXPIRED)

    return referralPromoCode?.referral_promo_code || ""
  }

  private async getInterests(
    performer?: PerformerType | null,
  ): Promise<Record<string, string>> {
    const result = { ja: "", en: "" }
    if (!performer || typeof performer !== "object") {
      return result
    }

    if (!performer.categories || typeof performer.categories !== "string") {
      return result
    }

    const categoryDomain = "interests"
    const categoryIds = [
      5400, 5401, 5402, 5403, 5404, 5405, 5406, 5407, 5408, 5409, 5410, 5411,
      5412, 5413, 5414, 5415, 5416, 5417, 5418, 5419, 5420, 5421, 5422,
    ]

    const categoryModel = new CategoryModel()
    const categoriesById: Record<number, CategoryType> = {}

    const allCategories = await categoryModel.search(categoryDomain)
    if (Array.isArray(allCategories)) {
      for (const item of allCategories) {
        categoriesById[item.category_id] = item
      }
    } else if (allCategories && typeof allCategories === "object") {
      const singleCategory = allCategories as CategoryType
      if (singleCategory.category_id) {
        categoriesById[singleCategory.category_id] = singleCategory
      }
    }

    for (const categoryId of categoryIds) {
      if (!performer.categories.includes(String(categoryId))) {
        continue
      }

      let category = categoriesById[categoryId]

      if (!category) {
        continue
      }

      if (!result.ja) {
        result.ja = category.description ?? ""
        result.en = category.category_name ?? ""
      } else {
        result.ja += `, ${category.description ?? ""}`
        result.en += `, ${category.category_name ?? ""}`
      }
    }

    return result
  }

  private async getCountry(
    performer?: PerformerType | null,
  ): Promise<Record<string, string>> {
    const result = { ja: "", en: "" }
    if (!performer || typeof performer !== "object") {
      return result
    }

    if (!performer.categories || typeof performer.categories !== "string") {
      return result
    }

    const categoryDomain = "country"
    const categoryIds = [
      5301, 5302, 5303, 5304, 5305, 5306, 5307, 5308, 5309, 5310, 5311, 5312,
      5313, 5314, 5315, 5316, 5317, 5318, 5319, 5320, 5321, 5322, 5323, 5324,
      5325, 5326, 5327, 5328, 5329, 5330, 5331, 5332, 5333, 5334, 5335, 5336,
      5337, 5338, 5339, 5340, 5341, 5342, 5343, 5344, 5345, 5346, 5347, 5348,
      5349, 5350, 5351, 5352, 5353, 5354, 5355, 5356, 5357, 5358, 5359, 5360,
      5361, 5362, 5363, 5364, 5365, 5366, 5367, 5368, 5369, 5370, 5371, 5372,
    ]

    const categoryModel = new CategoryModel()
    const categoriesById: Record<number, CategoryType> = {}

    const allCategories = await categoryModel.search(categoryDomain)
    if (Array.isArray(allCategories)) {
      for (const item of allCategories) {
        categoriesById[item.category_id] = item
      }
    } else if (allCategories && typeof allCategories === "object") {
      const singleCategory = allCategories as CategoryType
      if (singleCategory.category_id) {
        categoriesById[singleCategory.category_id] = singleCategory
      }
    }

    for (const categoryId of categoryIds) {
      if (!performer.categories.includes(String(categoryId))) {
        continue
      }

      let category = categoriesById[categoryId]

      if (!category) {
        continue
      }

      if (!result.ja) {
        result.ja = category.description ?? ""
        result.en = category.category_name ?? ""
      } else {
        result.ja += `, ${category.description ?? ""}`
        result.en += `, ${category.category_name ?? ""}`
      }

      break
    }

    return result
  }

  private async getMenTypes(
    performer?: PerformerType | null,
  ): Promise<Record<string, string>> {
    const result = { ja: "", en: "" }
    if (!performer || typeof performer !== "object") {
      return result
    }

    if (!performer.categories || typeof performer.categories !== "string") {
      return result
    }

    const categoryDomain = "men_types"
    const categoryIds = [
      5601, 5602, 5603, 5604, 5605, 5606, 5607, 5608, 5609, 5610, 5611, 5612,
      5613, 5614, 5615, 5616, 5617, 5618, 5619, 5620, 5621, 5622, 5623, 5624,
      5625, 5626, 5627, 5628, 5629, 5630, 5631, 5632,
    ]

    const categoryModel = new CategoryModel()
    const categoriesById: Record<number, CategoryType> = {}

    const allCategories = await categoryModel.search(categoryDomain)
    if (Array.isArray(allCategories)) {
      for (const item of allCategories) {
        categoriesById[item.category_id] = item
      }
    } else if (allCategories && typeof allCategories === "object") {
      const singleCategory = allCategories as CategoryType
      if (singleCategory.category_id) {
        categoriesById[singleCategory.category_id] = singleCategory
      }
    }

    for (const categoryId of categoryIds) {
      if (!performer.categories.includes(String(categoryId))) {
        continue
      }

      let category = categoriesById[categoryId]

      if (!category) {
        continue
      }

      if (!result.ja) {
        result.ja = category.description ?? ""
        result.en = category.category_name ?? ""
      } else {
        result.ja += `, ${category.description ?? ""}`
        result.en += `, ${category.category_name ?? ""}`
      }
    }

    return result
  }

  private async getBirthday(
    performer?: PerformerType | null,
  ): Promise<Record<string, string>> {
    const result = { ja: "", en: "" }
    if (!performer || typeof performer !== "object") {
      return result
    }

    if (!performer.categories || typeof performer.categories !== "string") {
      return result
    }

    const categoryIds = [
      2201, 2202, 2203, 2204, 2205, 2206, 2207, 2208, 2209, 2210, 2211, 2212,
    ]
    const categoryDomain = "horoscope"
    const horoscope = { ja: "", en: "" }
    const categoryModel = new CategoryModel()

    for (const categoryId of categoryIds) {
      if (!performer.categories.includes(String(categoryId))) {
        continue
      }

      const catResult = await categoryModel.search(categoryDomain, categoryId)
      if (Array.isArray(catResult) && catResult[0]) {
        horoscope.ja = catResult[0].description ?? ""
        horoscope.en = catResult[0].category_name ?? ""
        break
      }
    }

    const performerData = performer as Record<string, unknown>
    const dobMonth = performerData.dob_month
    const dobDay = performerData.dob_day
    if (dobMonth === 0 || dobDay === 0) {
      return result
    }

    const hasDobMonth =
      typeof dobMonth === "number" || typeof dobMonth === "string"
    const hasDobDay = typeof dobDay === "number" || typeof dobDay === "string"

    if (hasDobMonth && hasDobDay) {
      result.ja = `${dobMonth}月${dobDay}日 (${horoscope.ja})`
      result.en = `${dobMonth}/${dobDay} (${horoscope.en})`
    }

    return result
  }

  private async getLivingArea(
    performer?: PerformerType | null,
  ): Promise<Record<string, string>> {
    const result = { ja: "", en: "" }
    if (!performer || typeof performer !== "object") {
      return result
    }

    if (!performer.categories || typeof performer.categories !== "string") {
      return result
    }

    const categoryIds = [
      2348, 2349, 2350, 2351, 2352, 2353, 2354, 2355, 2356, 2357, 2399, 2400,
      2500, 2600, 2700,
    ]
    const categoryDomain = "living_area"
    const categoryModel = new CategoryModel()

    for (const categoryId of categoryIds) {
      if (!performer.categories.includes(String(categoryId))) {
        continue
      }

      const catResult = await categoryModel.search(categoryDomain, categoryId)
      if (Array.isArray(catResult) && catResult[0]) {
        result.ja = catResult[0].description ?? ""
        result.en = catResult[0].category_name ?? ""
        break
      }
    }

    return result
  }

  //RM 14061
  private async getCall2chatStatus(performer?: PerformerType | null) {
    const call2chat_category = "9943"
    if (performer?.categories?.includes(call2chat_category)) {
      return 1
    }
    return 0
  }

  private async getGiftWishList(performer?: PerformerType | null) {
    if (!performer || typeof performer !== "object") {
      return false
    }

    const giftWishListModel = new GiftWishListModel()
    const wishCount = await giftWishListModel.getGiftWish(performer.user_id)
    if (wishCount.length > 0) {
      return true
    }
    return false
  }
}
