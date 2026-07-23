import { redisSet, redisGet, redisDel } from "@/app/lib/redis"
import UserDAO from "../dao/userDAO"
import ViewerRankingDAO from "../dao/viewerRankingDAO"
import RoyalUserDAO from "../dao/royalUserDAO"
import UserSubscriptionModel from "./userSubscriptionModel"
import { getUserType, getTarget } from "../util/user"
import { UserType, SubScriptionType } from "@/types/user"
import { logger } from "@/app/lib/logger"
import {
  SUBSCRIPTION_LITE_PLAN,
  SUBSCRIPTION_PRO_PLAN,
} from "@/app/conf/config"
import { validateEmail } from "../util/validation"

const PREFIX = "User_M"
const CACHE_EXPIRED = 3600 // 1 hour 60 sec x 60 min
const CACHE_EXPIRED_5_MIN = 300 // 60 sec x 5 min
const CACHE_EXPIRED_60_SEC = 60 // 60 sec
const CACHE_EXPIRED_30_SEC = 30 // 30 sec

export default class UserModel {
  public async deleteCacheID(user_id: number) {
    const cacheName = `${PREFIX}_${user_id}`
    redisDel(cacheName)
  }

  public async get(user_id: number, no_cache?: boolean) {
    const cacheName = `${PREFIX}_${user_id}`

    if (!no_cache) {
      const data = await redisGet(cacheName)
      if (data && Object.keys(data).length > 0) {
        console.log("UserModel data", data)

        return data
      }
    }

    const user = await new UserDAO("SLAVE").select({
      user_id: user_id,
    })
    console.log("UserModel user", user)
    if (user) redisSet(cacheName, user, CACHE_EXPIRED)
    return user
  }

  public async getUser30SecCache(user_id: number, no_cache?: boolean) {
    const cacheName = `${PREFIX}_${user_id}`

    if (!no_cache) {
      const data = await redisGet(cacheName)
      if (data && Object.keys(data).length > 0) {
        console.log("UserModel data", data)

        return data
      }
    }

    const user = await new UserDAO("SLAVE").select({
      user_id: user_id,
    })
    console.log("UserModel user", user)
    if (user) redisSet(cacheName, user, CACHE_EXPIRED_30_SEC)
    return user
  }

  public async getUserInfo(user: UserType) {
    if (!user || typeof user !== "object" || Object.keys(user).length === 0) {
      return [{}, {}, {}, "", {}, {}]
    }

    logger.info("userModel->getUserInfo")
    logger.info(user)

    const points = await this.getUserPoints(user.master_user_id as number)
    logger.info("userModel->getUserPoints")
    logger.info(points)
    const ranking = await this.getVwrRankWithCache(
      user.master_user_id as number,
    )
    const royal = await this.getRoyal(user.user_id as number)

    const usertype = getUserType(
      user.user_type as number,
      royal?.user_id ? true : false,
      ranking?.is_svip === 1 ? true : false,
    )
    const targetAmount = getTarget(ranking?.amount_spent as number)

    const subscription = await this.getSubscription(
      user.master_user_id as number,
    ) // lite - 36122657 pro-36122445
    logger.info("== userModel->getSubscription")
    logger.info(subscription)

    return [points, ranking, usertype, targetAmount, subscription]
  }

  public async getUserPoints(master_user_id: number) {
    const cacheName = `${PREFIX}_points_${master_user_id}`

    const data = await redisGet(cacheName)
    if (data) {
      return data
    } else {
      const userDAO = new UserDAO("POINT_SLAVE")
      const points = await userDAO.getUserPoints(master_user_id)
      if (points) redisSet(cacheName, points, CACHE_EXPIRED_30_SEC)
      return points
    }
  }

  public async getUserByID(user_id: number, no_cache?: boolean) {
    const cacheName = `${PREFIX}_user_${user_id}`

    if (!no_cache) {
      const data = await redisGet(cacheName)
      if (data && Object.keys(data).length > 0) {
        return data
      }
    }
    const userDAO = new UserDAO("SLAVE")
    const user = await userDAO.getUserByID(user_id)
    if (user) redisSet(cacheName, user, CACHE_EXPIRED_5_MIN)
    return user
  }

  public async getUserByMasterID(master_user_id: number, sn?: string) {
    let cacheName = `${PREFIX}_master_user_${master_user_id}`
    if (sn) {
      cacheName = `${PREFIX}_master_user_${master_user_id}_${sn}`
    }

    const data = await redisGet(cacheName)
    if (data) {
      return data
    } else {
      const userDAO = new UserDAO("SLAVE")
      const user = await userDAO.getUserByMasterID(master_user_id, sn)
      if (user) redisSet(cacheName, user, CACHE_EXPIRED)
      return user
    }
  }

  public async getVwrRankWithCache(
    master_user_id: number,
    no_cache: boolean = false,
  ) {
    if (!master_user_id) {
      return {}
    }

    const cacheName = `viewer_ranking_${master_user_id}`

    if (!no_cache) {
      const data = await redisGet(cacheName)
      if (data) {
        return data
      }
    }

    const viewerRankingDAO = new ViewerRankingDAO("SLAVE")
    const viewer = await viewerRankingDAO.getVwrRankWithCache(master_user_id)
    if (viewer) redisSet(cacheName, viewer, CACHE_EXPIRED_60_SEC)
    return viewer
  }

  public async getRoyal(user_id: number) {
    if (!user_id) {
      return {}
    }

    const cacheName = `royal_${user_id}`

    const data = await redisGet(cacheName)
    if (data) {
      return data
    } else {
      logger.info("userModel->getUserInfo")
      const royalUserDAO = new RoyalUserDAO("SLAVE")
      const royal = await royalUserDAO.isMember(user_id)
      if (royal) redisSet(cacheName, royal, CACHE_EXPIRED)
      return royal
    }
  }

  public async getSubscription(master_user_id: number) {
    if (!master_user_id) {
      return {}
    }
    let lite_sub_user = {} as SubScriptionType
    let pro_sub_user = {} as SubScriptionType

    logger.info("userModel->getSubscription")
    logger.info(master_user_id)
    const userSubscriptionModel = new UserSubscriptionModel()

    lite_sub_user = (await userSubscriptionModel.getMember(
      master_user_id,
      SUBSCRIPTION_LITE_PLAN,
    )) as SubScriptionType

    if (
      Object.keys(lite_sub_user).length === 0 ||
      lite_sub_user.is_active === 0
    ) {
      pro_sub_user = (await userSubscriptionModel.getMember(
        master_user_id,
        SUBSCRIPTION_PRO_PLAN,
      )) as SubScriptionType
    }

    if (Object.keys(pro_sub_user).length > 0) {
      pro_sub_user.subscription_type = SUBSCRIPTION_PRO_PLAN
      logger.info("== getSubscription->subscriptionProPlan")
      logger.info(pro_sub_user)
      return pro_sub_user
    } else if (Object.keys(lite_sub_user).length > 0) {
      lite_sub_user.subscription_type = SUBSCRIPTION_LITE_PLAN
      logger.info("== getSubscription->subscriptionLitePlan")
      logger.info(lite_sub_user)
      return lite_sub_user
    } else {
      return {}
    }
  }

  public async setEmailAndLoginNotice(
    user_id: number,
    notice_email: string,
    login_notice_flag: boolean,
  ) {
    const valid_email = await validateEmail(notice_email)
    logger.info(
      "user setEmailAndLoginNotice validateEmail valid_email",
      valid_email,
    )
    if (valid_email) {
      const userDAO = new UserDAO("MASTER")
      try {
        if (user_id) {
          const res = await userDAO.update(
            { user_id: user_id },
            {
              notice_email: notice_email,
              login_notice_flag: login_notice_flag,
            },
          )
          logger.info("setEmailAndLoginNotice res", res)
          return res.affectedRows
        }
      } catch (e) {
        logger.error("setEmailAndLoginNotice err")
        logger.error(e)
      }
    } else {
      return false
    }
  }

  public async getScreenNames(master_user_id: number) {
    const userDAO = new UserDAO("SLAVE")
    const screenNames = await userDAO.getScreenNames(master_user_id)

    return screenNames
  }
}
