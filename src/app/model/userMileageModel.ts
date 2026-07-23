import UserMileageDAO from "../dao/userMileageDAO"
import UserPointDAO from "../dao/userPointDAO"
import TrackingDAO from "../dao/trackingDAO"
import UserDAO from "../dao/userDAO"
import UserModel from "./userModel"
import { UserType, UserMileageType } from "@/types/user"
import { mileageCalc } from "@/app/util/mileage"
import { logger } from "../lib/logger"
import { redisSet, redisGet, redisDel } from "@/app/lib/redis"
import {
  MILEAGE_RATE,
  VIEWER,
  CHARGE_TYPE,
  PROMO_VIEWER,
  POINT_TYPE,
} from "@/app/conf/config"

const PREFIX = "User_Mileage"
const CACHE_EXPIRED_1_DAY = 86400 // 24 hours
const MAX_DATE = "2038-01-01"

export default class UserMileageModel {
  public async getMileageBalance(master_user_id: number, noCache?: boolean) {
    logger.info("getMileageBalance")

    const cacheName = `${PREFIX}_${master_user_id}`

    if (!noCache) {
      const mileage = await redisGet(cacheName)
      if (mileage) {
        return mileage
      }
    }

    const result = await new UserMileageDAO("POINT_SLAVE").getMileageBalance(
      master_user_id as number,
    )
    logger.info(result)
    redisSet(cacheName, result, CACHE_EXPIRED_1_DAY)
    return result
  }

  // Mileage Exchange to Point Function
  public async exchangeMileageToPoint(mileage: number, loginUser: UserType) {
    logger.info("userMileageModel->exchangeMileageToPoint")

    const point_type = POINT_TYPE.REAL_POINT // 2000
    const charge_type = CHARGE_TYPE.EXCHANGE_MILEAGE // 440

    if (loginUser.user_type === PROMO_VIEWER) {
      return { result: false, errorCode: "90009" }
    }

    const mileage_balance = Number(
      await this.getMileageBalance(loginUser.master_user_id as number, true),
    )

    if (mileage_balance < 100) {
      return { result: false, errorCode: "90010" }
    }

    if (mileage < 100) {
      return { result: false, errorCode: "90004" }
    }

    let rateUserType = `toPoint${loginUser.user_type}` as keyof Object
    let rate = MILEAGE_RATE[rateUserType]
    if (!rate) {
      rate = MILEAGE_RATE.toPoint
    }

    if (!rate) {
      logger.error(
        `[exchangeMileage::Fail] failed to set a mileage rate ${loginUser.user_id}:${loginUser.user_type}`,
      )
      return { result: false, errorCode: "99999" }
    }

    // RM6037
    // RM6384
    // RM12285 Mileage exchange bonus update
    let points = mileageCalc(
      Math.floor(mileage),
      loginUser.user_type as number,
      rate as number,
    )
    logger.info("userMileageModel->exchangeMileage->points")
    logger.info(points)

    const dataCheck = UserMileageModel.checkData(mileage, mileage_balance)
    logger.info(`checkData = ${dataCheck}`)

    if (dataCheck != "00000") {
      return { result: false, errorCode: dataCheck }
    }

    // Get valid mileage data
    const [total, mileage_arr] = (await new UserMileageDAO(
      "POINT_MASTER",
    ).getValidMileage(loginUser.master_user_id as number)) as [
      number,
      UserMileageType[],
    ]
    logger.info("userMileageModel->getMileageBalance->getValidMileage")
    logger.info(total)
    logger.info(mileage)
    let remain = mileage
    const current_time = "now()"

    // Begin Transaction
    const userMileageDAO = new UserMileageDAO("POINT_MASTER")
    const userPointDAO = new UserPointDAO("POINT_MASTER")
    const trackingDAO = new TrackingDAO("MASTER")
    const userDAO = new UserDAO("MASTER")

    // make sure all three related table is in the same transaction
    // so that if one of them fails, all of them will be rolled back
    // http://redmine.vc/issues/16069
    try {
      await userMileageDAO.beginTransaction()
      await userPointDAO.beginTransaction()
      await trackingDAO.beginTransaction()

      // Update user_mileage table
      for (let i = 0; i < total; ++i) {
        let mileage_id = mileage_arr[i]["mileage_id"]
        let balance = mileage_arr[i]["balance"]
        if (remain >= balance) {
          const updateResult = await userMileageDAO.update(
            { mileage_id: mileage_id },
            { date_modified: current_time, balance: 0 },
          )
          /*if (!result) {
          await userMileageDAO.rollBack()
          await userPointDAO.rollBack()
          await trackingDAO.rollBack()
          logger.error(
            "[exchangeMileage::Fail] failed to update set balance=0 where mileage_id=" +
              mileage_id,
          )
          return { result: false, errorCode: "99999" }
        }*/
          remain = remain - balance
        } else {
          let new_balance = balance - remain
          const updateResult = await userMileageDAO.update(
            { mileage_id: mileage_id },
            { date_modified: current_time, balance: new_balance },
          )
          /*if (!result) {
          await userMileageDAO.rollBack()
          await userPointDAO.rollBack()
          await trackingDAO.rollBack()
          logger.error(
            "[exchangeMileage::Fail] failed to update set balance=" +
              balance +
              " where mileage_id=" +
              mileage_id,
          )
          return { result: false, errorCode: "99999" }
        }*/
          break
        }
      }

      // Insert Mileage
      let insert_mileage_params = {
        user_id: loginUser.user_id,
        master_user_id: loginUser.master_user_id,
        site_id: loginUser.site_id,
        points: mileage,
        balance: 0,
        charge_type: charge_type,
        admin_memo: `Converted to ${points} points`,
        date_created: current_time,
        date_modified: current_time,
        expire_date: MAX_DATE,
      }

      if (!VIEWER.includes(loginUser.user_type as number)) {
        const date = new Date()
        date.setDate(1)
        const new_date = date.setMonth(date.getMonth() + 12)
        insert_mileage_params = {
          ...insert_mileage_params,
          expire_date: new Date(new_date).toLocaleDateString(),
        }
      }

      const insertResult = await userMileageDAO.insert(insert_mileage_params)

      // Update User Point
      const updatePointsResult = await userPointDAO.updatePoints(
        loginUser.master_user_id as number,
        points as number,
        true,
      )

      // Update User Balance
      // This is weird update, but it is required to update the user balance in the cache
      new UserModel().deleteCacheID(loginUser.user_id as number)
      const updateUserResult = await userDAO.update(
        { user_id: loginUser.user_id },
        { date_modified: current_time },
      )

      // Insert Tracking
      const insert_tracking_params = {
        user_id: loginUser.user_id,
        user_name: loginUser.user_name,
        to_user_id: loginUser.user_id,
        to_user_name: loginUser.user_name,
        points: points,
        commission_rate: 0,
        charge_type: charge_type,
        admin_memo: `Converted from ${mileage} mileage`,
        date_applied: current_time,
        date_created: current_time,
        date_modified: current_time,
      }

      const insertTrackingResult = await trackingDAO.insert(
        insert_tracking_params,
      )

      await userMileageDAO.commit()
      await userPointDAO.commit()
      await trackingDAO.commit()
      this.deleteCacheMileageBalance(loginUser.master_user_id as number)
      logger.info(`[exchangeMileage::DONE] ${points}`)
    } catch (error) {
      await userMileageDAO.rollBack()
      await userPointDAO.rollBack()
      await trackingDAO.rollBack()
      logger.error("[exchangeMileage::Fail] failed")
      logger.error(error)
      return { result: false, errorCode: "99999" }
    } finally {
      await userMileageDAO.release()
      await userPointDAO.release()
      await trackingDAO.release()
      logger.info("userMileageModel->exchangeMileageToPoint->done")
      // End Transaction
    }

    return { result: true, errorCode: points }
  }

  public async deleteCacheMileageBalance(master_user_id: number) {
    const cacheName = `${PREFIX}_${master_user_id}`
    redisDel(cacheName)
  }

  private static checkData(mileage: number, mileage_balance: number) {
    if (!mileage) {
      return "90001"
    } else if (mileage > mileage_balance) {
      return "90002"
      // } else if (mileage%10 != 0) {
      // maybe typo in php side
      // } elseif ($selectPoints%10 != 0) { this alway ignored
      //  return 90003
    } else {
      return "00000"
    }
  }
}
