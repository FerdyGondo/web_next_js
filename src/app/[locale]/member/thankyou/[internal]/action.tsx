"use server"

import { getUser } from "@/app/lib/auth"
import { UserType } from "@/types/user"
import TrackingModel from "@/app/model/trackingModel"
import SessionModel from "@/app/model/sessionModel"
import CouponModel from "@/app/model/couponModel"
import UserSubscriptionModel from "@/app/model/userSubscriptionModel"
import { getSiteDetail } from "@/app/lib/whitelabel"
import { Useragent } from "@/app/lib/useragent"
import {
  VIEWER,
  SUBSCRIPTION_LITE_PLAN,
  SUBSCRIPTION_PRO_PLAN,
  SUBSCRIPTION_THANKYOU_GOODS_MOBILE,
  SUBSCRIPTION_THANKYOU_GOODS_PC,
  THANKYOU_GOODS_MOBILE,
  THANKYOU_GOODS_PC,
  WL_THANKYOU_GOODS,
  WL_SUBSCRIPTION_THANKYOU_GOODS,
} from "@/app/conf/config"
import { logger } from "@/app/lib/logger"

export async function issueGoods() {
  //RM 13667 13671 5 points instead of 3 check.  Needs goods and put in config.
  const loginUser = (await getUser()) as UserType

  let goods_id = 0
  const userSubscriptionModel = new UserSubscriptionModel()
  const sub_lite_user = await userSubscriptionModel.getMember(
    loginUser.master_user_id as number,
    SUBSCRIPTION_LITE_PLAN,
  )
  const whitelabel = await getSiteDetail()

  const SUBSCRIPTION_THANKYOU_GOODS = Useragent.isMobile
    ? SUBSCRIPTION_THANKYOU_GOODS_MOBILE
    : SUBSCRIPTION_THANKYOU_GOODS_PC

  if (sub_lite_user) {
    if (sub_lite_user["is_active"] == 1) {
      goods_id = whitelabel?.site?.whitelabel
        ? WL_SUBSCRIPTION_THANKYOU_GOODS
        : SUBSCRIPTION_THANKYOU_GOODS
    }
  }
  if (!goods_id) {
    const sub_pro_user = await userSubscriptionModel.getMember(
      loginUser.master_user_id as number,
      SUBSCRIPTION_PRO_PLAN,
    )
    if (sub_pro_user) {
      if (sub_pro_user["is_active"] == 1) {
        goods_id = whitelabel?.site?.whitelabel
          ? WL_SUBSCRIPTION_THANKYOU_GOODS
          : SUBSCRIPTION_THANKYOU_GOODS
      }
    }
  }

  if (!goods_id) {
    goods_id = whitelabel?.site?.whitelabel
      ? WL_THANKYOU_GOODS
      : Useragent.isMobile
        ? THANKYOU_GOODS_MOBILE
        : THANKYOU_GOODS_PC
  }

  return goods_id
}

export async function issueLoginPoint(internal: string) {
  let loginUser = (await getUser(true)) as UserType

  if (internal === "rm7622") {
    // VIEWER: [205, 206, 207, 208]
    if (VIEWER.includes(loginUser.user_type as number)) {
      const days = 14

      const pointUsage = await new SessionModel().getUserPointUsage(
        loginUser.master_user_id as number,
        days,
      )
      const pointUsageTracking = await new TrackingModel().getUserPointUsage(
        loginUser.master_user_id as number,
        days,
      )
      logger.info("thankyou->trackingModel->getUserPointUsage")
      logger.info(pointUsage) //25
      logger.info(pointUsageTracking) //0

      const pointUsageRule = "0.6"
      if (pointUsage + pointUsageTracking < pointUsageRule) {
        return "error1"
      }

      if ((loginUser.site_id as number) > 20000000) {
        const goods_id = await issueGoods()
        loginUser = { ...loginUser, goods_id: goods_id }
      }

      logger.info("thankyou->loginUser")
      logger.info(loginUser)
    }
    // this promo is only for JP users
  } else if (internal === "mar2025thankyou") {
    // http://redmine.vc/issues/15401
    // PST 4/1 (Tue) 12:30PM - 4/30 (Wed) 10AM
    // JST 4/2 (Wed) 4:30AM - 5/1 (Thu) 2AM
    // GMT 4/1 (Tue) 19:30PM - 4/30 (Wed) 17PM
    // http://redmine.vc/issues/15401#note-19
    // end date is 5/31
    // This promo will be extended until further notice.
    // const today = new Date(
    //  new Date().toLocaleString("ja-JP", { timeZone: "Asia/Tokyo" }),
    // )
    // extrnd end date until further notice
    //const endDate = new Date(
    //  new Date("2025-05-31T17:00:00Z").toLocaleString("ja-JP", {
    //    timeZone: "Asia/Tokyo",
    //  }),
    //)
    if (
      // VIEWER: [205, 206, 207, 208]
      VIEWER.includes(loginUser.user_type as number)
      //(process.env.ENV !== "production" || today <= endDate)
    ) {
      if ((loginUser.site_id as number) > 20000000) {
        const goods_id = await issueGoods()
        loginUser = { ...loginUser, goods_id: goods_id }
      } else {
        return false
      }
    }
  } else {
    return false
  }

  // http://redmine.vc/issues/15716
  // check valid coupon from DB
  const couponModel = new CouponModel()
  const validCoupon = await couponModel.checkValidCoupon(loginUser, 0, true)

  if (Object.keys(validCoupon).length === 0 && loginUser?.goods_id) {
    // issue coupn
    const result = await couponModel.issueCoupon(loginUser)
    if (result === "exists") {
      return "exists" //redirect({ href: `/home?did_coupon=1`, locale })
    }

    if (result === true) {
      return true
    }
  }
  return false
}
