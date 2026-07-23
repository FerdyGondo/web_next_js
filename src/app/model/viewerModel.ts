import { ViewerType } from "@/types/viewer"
import ViewerDAO from "../dao/viewerDAO"
import { logger } from "../lib/logger"
import { UserType } from "@/types/user"
import MileagePromoModel from "./mileagePromoModel"
import UserCategoryModel from "@/app/model/userCategoryModel"
import { redisGet, redisSet } from "@/app/lib/redis"

const PREFIX = "Viewer_M"
const CACHE_EXPIRED_30_SEC = 30 // 30 sec

export default class ViewerModel {
  public async getViewer(user_id: number, noCache: boolean = false) {
    const cacheName = `${PREFIX}_${user_id}`
    // Get viewer data from cache first
    const data = await redisGet(cacheName)
    if (data && Object.keys(data).length > 0 && !noCache) {
      console.log("ViewerModel data from cache", data)

      return data
    }
    // Get viewer data from database
    const viewerDAO = new ViewerDAO("SLAVE")
    const result = await viewerDAO.getViewer(user_id)
    logger.info("ViewerDAO>getViewer")
    logger.info(result)
    // Set viewer data to cache
    if (result) redisSet(cacheName, result, CACHE_EXPIRED_30_SEC)
    return result
  }

  public async updateCategories(user_id: number, vw_cat_list: string) {
    logger.info("ViewerModel updateCategories user_id: " + user_id)

    const result = await new ViewerDAO("MASTER").update(
      { user_id: user_id },
      { categories: vw_cat_list },
    )
    logger.info("ViewerModel updateCategories result: ")
    logger.info(result)
    return result
  }

  public async update(user_id: number, userParams: any) {
    logger.info("ViewerModel update user_id: ", user_id)
    const viewerDAO = new ViewerDAO("MASTER")
    logger.info("ViewerModel update userParams: ")
    logger.info(userParams)
    let newUserParams = {}

    for (let i = 0; i < userParams.length; i++) {
      newUserParams = { ...newUserParams, ...userParams[i] }
    }
    const res = await viewerDAO.update({ user_id: user_id }, newUserParams)
    logger.info("ViewerModel updateCategories result: " + res)
    return res
  }

  public async insert(userParams: any) {
    logger.info("ViewerModel update userParams: ", userParams)
    const viewerDAO = new ViewerDAO("MASTER")
    const res = await viewerDAO.insert(userParams)
    logger.info("ViewerModel updateCategories result: " + res)
    const affectedRows = (res && res?.affectedRows) || 0
    return affectedRows
  }

  public async checkProfile(user_id: number) {
    let complete_profile: boolean = true
    const viewer: any = (await this.getViewer(
      user_id as number,
      true,
    )) as ViewerType
    if (
      !viewer.age ||
      !viewer.dob_month ||
      !viewer.dob_day ||
      !viewer.nicknames ||
      !viewer.image_name ||
      !viewer.message
    )
      complete_profile = false
    logger.info("viewer complete_profile")
    logger.info(complete_profile)
    if (complete_profile) {
      const userCategories: any =
        await new UserCategoryModel().getUserCategories(user_id as number)
      logger.info("ViewerModel userCategories")
      logger.info(userCategories)
      let newArray: any = []
      userCategories.forEach((item: any) => newArray.push(item.category_domain))
      complete_profile =
        newArray.includes("marriage_status") &&
        newArray.includes("living_area") &&
        newArray.includes("income") &&
        newArray.includes("language")
      logger.info("userCategories complete_profile:")
      logger.info(complete_profile)
    }

    return complete_profile
  }

  public async updateProfile(
    updated_vw_categories: any,
    user_id: number,
    userParams: any,
  ) {
    let succeed: boolean = true

    let vw_cat_list: string = ""
    if (updated_vw_categories) {
      for (let i = 0; i < updated_vw_categories.length; i++) {
        vw_cat_list = vw_cat_list + updated_vw_categories[i].category_id + ", "
      }
    }
    logger.info("ViewerModel vw_cat_list", vw_cat_list)

    const viewer = await this.getViewer(user_id, true)

    if (viewer && Object.keys(viewer).length > 0) {
      const updateCat = await this.updateCategories(user_id, vw_cat_list)
      logger.info("ViewerModel updateCat :")
      logger.info(updateCat)
      if (userParams) {
        const update = await this.update(user_id, userParams)
        logger.info("ViewerModel update", update)
        if (!update?.affectedRows) {
          logger.error("ViewerModel update failed!!!!")
          succeed = false
        }
      }
      if (!updateCat?.affectedRows) {
        logger.error("ViewerModel updateCat failed!!!")
        succeed = false
      }
    } else {
      userParams = [
        ...userParams,
        { user_id: user_id },
        { categories: vw_cat_list },
        { date_created: "now()" },
        { date_modified: "now()" },
      ]
      const userObj = Object.fromEntries(userParams.flatMap(Object.entries))
      logger.info("ViewerModel userObj", userObj)

      const update = await this.insert(userObj)
      logger.info("ViewerModel insert", update)

      if (!update) {
        logger.error("ViewerModel insert failed!!!!")
        succeed = false
      }
    }

    if (succeed) {
      const complete_profile = await this.checkProfile(user_id)
      logger.info("complete_profile:")
      logger.info(complete_profile)
      if (complete_profile)
        new MileagePromoModel().giveMileage(
          user_id as number,
          "complete_profile",
        )
    }

    return succeed
  }
}
