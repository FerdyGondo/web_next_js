import { redisSet, redisGet, redisDel } from "@/app/lib/redis"
import ContactDAO from "../dao/contactDAO"
import SessionModel from "./sessionModel"
import MileagePromoModel from "./mileagePromoModel"
import UserModel from "./userModel"
import { appendOnlineStatus } from "../lib/appendOnlineStatus"
import { UserType } from "@/types/user"
import { logger } from "@/app/lib/logger"
import { clearFavorite } from "@/app/util/clearDxCache"
import { FAVORITE_LIMIT } from "@/app/conf/config"

const PREFIX = "FAVORITE"
const CACHE_EXPIRED_60_SEC = 60

export default class ContactModel {
  public async getFavoriteCount(loginUser: UserType) {
    if (!loginUser?.user_id) return [0, 0]

    const contactDAO = new ContactDAO("SLAVE")
    const favoritePerformerOnline = await contactDAO.getFavoriteCount(
      loginUser.user_id,
      true,
    )

    const cacheName = `${PREFIX}_COUNT_${loginUser.user_id}`
    const data = await redisGet(cacheName)
    if (data) {
      return [favoritePerformerOnline.fav_count, data.fav_count]
    } else {
      const favoritePerformer = await contactDAO.getFavoriteCount(
        loginUser.user_id,
      )
      if (favoritePerformer?.fav_count > 0)
        redisSet(cacheName, favoritePerformer, CACHE_EXPIRED_60_SEC)
      return [
        favoritePerformerOnline?.fav_count | 0,
        favoritePerformer?.fav_count | 0,
      ]
    }
  }

  public async getFavorite(loginUser: UserType, noCache?: boolean) {
    if (Object.keys(loginUser).length === 0) return null

    const cacheName = `${PREFIX}_${loginUser.user_id}`
    const favorites = await redisGet(cacheName)

    if (favorites && !noCache) {
      return await appendOnlineStatus(favorites)
    } else {
      const contactDAO = new ContactDAO("SLAVE")
      const favoriteParams = {
        user_id: loginUser.user_id,
        order_by: "rm8511",
      }

      const favorites = await contactDAO.getFavorite(favoriteParams)
      logger.info("contactModel->getFavorite")
      logger.info(favorites)

      if (favorites && favorites.length)
        redisSet(cacheName, favorites, CACHE_EXPIRED_60_SEC)
      return favorites
    }
  }

  public async updateFavorite(
    method: string,
    loginUser: UserType,
    performer_name: string,
    performer_id: number,
    skipMileage: boolean = false,
  ) {
    const user = await new UserModel().getUserByID(loginUser.user_id as number)
    if (!user) {
      return { errorCode: 1, message: "user_not_found" }
    }

    let params = {
      user_id: user.user_id,
      method: method,
      performer_id,
      favorite_score: 0,
      login_notice_flag: 0,
    } as any

    if (method === "add") {
      params["favorite_score"] = 1
      params["login_notice_flag"] = 0
      const total = await this.getTotal(user.user_id as number)
      logger.info("ContactModel->getTotal : ", total)

      const user_type: number =
        user?.user_type !== undefined ? user.user_type : 208

      if (total >= FAVORITE_LIMIT[user_type]) {
        return { errorCode: 1, message: "limit_error" }
      }

      const data = await this.getFavoriteFromID(
        user?.user_id as number,
        performer_id,
      )
      logger.info("ContactModel->getContactByName : ", data)
      if (data.favorite_score > 0) {
        return { errorCode: 1, message: "already" }
      }
      // check date last session
      if (!data["date_last_session"]) {
        const session = (await new SessionModel().getLastSessionDate(
          user.user_id as number,
          performer_id,
        )) as any
        if (session) {
          params["date_last_session"] = session["date_last_session"]
        }
      }
    }

    const result = await this.save(params) //1-sucess , 2-fail
    logger.info("ContactModel->callSave : ", result)
    if (result) {
      if (method === "add" && !skipMileage) {
        const mileagePromo = await new MileagePromoModel().giveMileage(
          user?.user_id as number,
          "add_favorite",
        )
        logger.info("ContactModel->giveMileage: ", mileagePromo)
      }
      await redisDel(`getFavorites_${performer_id}_${user.user_id}`)
      await redisDel(`${PREFIX}_TOTAL_CONTACT_${performer_id}`)
      return { errorCode: 0, message: "success" }
    } else {
      return { errorCode: 1, message: "fail" }
    }
  }

  private async save(params: any) {
    const primary = {
      user_id: params["user_id"],
      contact_id: params["performer_id"],
    } as any
    const args = {
      user_id: params["user_id"],
      contact_id: params["performer_id"],
      favorite_score: params["favorite_score"],
      date_modified: "now()",
    } as any
    if (params["favorite_score"]) {
      args["favorite_score"] =
        params["favorite_score"] < 6 && params["favorite_score"] > 0
          ? params["favorite_score"]
          : "0"

      if (args["favorite_score"] == 1) {
        args["date_created"] = "now()"
      }
    }
    if (params["date_last_session"]) {
      args["date_last_session"] = params["date_last_session"]
    }
    logger.info("ContactModel->save args : ")
    logger.info(args)
    let result = null
    const contactDAO = new ContactDAO("MASTER")
    const data = await contactDAO.select(primary)
    logger.info("ContactModel->select : ", data)
    if (data) {
      result = await contactDAO.update(primary, args)
      logger.info("ContactModel->update : ", result)
    } else {
      args["date_created"] = "now()"
      result = await contactDAO.insert({ ...primary, ...args })
      logger.info("ContactModel->insert : ", result)
    }
    return result
  }

  private async getTotal(user_id: number) {
    const contactDAO = new ContactDAO("SLAVE")
    const favCount = await contactDAO.getTotal(user_id, 0)
    return favCount
  }

  public async getTotalContactID(user_id: number) {
    if (!user_id) return 0

    const cacheName = `${PREFIX}_TOTAL_CONTACT_${user_id}`
    const data = await redisGet(cacheName)
    if (data) {
      return data
    }

    const contactDAO = new ContactDAO("SLAVE")
    const total = await contactDAO.getTotalContactID(user_id)
    redisSet(cacheName, total, CACHE_EXPIRED_60_SEC)
    return total
  }

  private async getFavoriteFromID(user_id: number, performer_id: number) {
    const contactDAO = new ContactDAO("SLAVE")
    const data = await contactDAO.getFavoriteFromID(user_id, performer_id)
    return data
  }

  public async removeFavorite(user_id: number, performer_id: number) {
    const contactDAO = new ContactDAO("MASTER")
    const res = await contactDAO.removeFavorite(user_id, performer_id)
    console.log("ContactModel removeFavorite res", res)
    if (res) {
      clearFavorite(performer_id.toString())
      await redisDel(`${PREFIX}_${user_id}`)
    }
    return res
  }

  public async setLoginNoticeFlag(
    user_id: number,
    performer_id: number,
    flag: boolean,
  ) {
    const contactDAO = new ContactDAO("MASTER")
    const res = await contactDAO.setLoginNoticeFlag(user_id, performer_id, flag)
    console.log("ContactModel setLoginNoticeFlag res", res)
    return res
  }

  /**
   * Adds a batch of performers to the logged-in user's favorites.
   *
   * This method attempts to add each performer in the provided array as a favorite of the given user.
   * To avoid race conditions in parallel favorite-addition calls (which can affect the mileage promo logic),
   * mileage is NOT awarded on individual calls during the batch -- instead, if at least one favorite was
   * successfully added, the "add_favorite" mileage is given ONCE at the end of the batch process.
   *
   * @param loginUser The logged-in user for whom favorites are being added. Must be a UserType object.
   * @param performers An array of performer objects ({ user_id, user_name }) to add to favorites.
   * @returns An object with:
   *   - success {boolean} : true if all additions succeeded, false otherwise
   *   - added {number}    : number of successfully added favorites
   *   - failed {number}   : number of failed additions
   *   - error {string?}   : optional error message if an exception occurred
   *
   * Notes:
   *  - Uses Promise.allSettled to perform all favorite adds in parallel, but skips giving mileage on each to avoid data races.
   *  - After the batch, checks if any favorite was added; if so, awards mileage once.
   */
  public async batchAddFavorites(
    loginUser: UserType,
    performers: { user_name: string; user_id: number }[],
  ): Promise<{
    success: boolean
    added: number
    failed: number
    error?: string
  }> {
    try {
      // Skip mileage in individual calls to avoid race condition
      const results = await Promise.allSettled(
        performers.map((performer) =>
          this.updateFavorite(
            "add",
            loginUser,
            performer.user_name,
            performer.user_id,
            true, // skipMileage: true to avoid parallel giveMileage race condition
          ),
        ),
      )

      const added = results.filter(
        (r) => r.status === "fulfilled" && r.value.errorCode === 0,
      ).length
      const failed = results.length - added

      // Give mileage once after batch if at least one favorite was added
      if (added > 0) {
        const mileagePromo = await new MileagePromoModel().giveMileage(
          loginUser?.user_id as number,
          "add_favorite",
        )
        logger.info("batchAddFavorites->giveMileage: ", mileagePromo)
      }

      return { success: failed === 0, added, failed }
    } catch (error) {
      logger.error("batchAddFavorites error:", error)
      return { success: false, added: 0, failed: -1, error: "Unexpected error" }
    }
  }

  public async getChannelID(user_id: number, performer_name: string) {
    logger.info("getChannelID -> user_id: ")
    logger.info(user_id)
    logger.info("getChannelID -> performer_name: ")
    logger.info(performer_name)

    if (!user_id || !performer_name) return null

    try {
      const contactDAO = new ContactDAO("SLAVE")
      const data = await contactDAO.getChannelID(user_id, performer_name)
      return data
    } catch (error) {
      logger.error("getChannelID error:", error)
      return null
    }
  }
}
