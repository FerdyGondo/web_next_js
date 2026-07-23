import { getUser } from "@/app/lib/auth"
import TimesaleDAO from "../dao/timesaleDAO"
import { redisSet, redisGet } from "@/app/lib/redis"
import { logger } from "@/app/lib/logger"
import {
  getS2SIDCookie,
  getUserIP,
  isIPV4,
  isIPV6,
  IPV6to4,
} from "@/app/lib/util"
import { TimesaleGoodsType } from "@/types/timesale"
import { UserType } from "@/types/user"
import { GOODS_DTI } from "@/app/conf/goods"
import { TIMESALE_PURCHASE_TIMEOUT } from "@/app/conf/config"

const PREFIX = "TIMESALE"
const CACHE_EXPIRED_30_SEC = 30

export default class TimesaleModel {
  public async checkTimeSale(master_user_id: number) {
    if (!master_user_id) {
      return 0
    }

    const timesaleDAO = new TimesaleDAO("SLAVE")
    return await timesaleDAO.checkTimeSale(master_user_id)

    /*
     {
  "user_id": 36110889,
  "seen_date": "2023-12-09T11:52:10.000Z",
  "duration": 60,
  "goods_set_id": 40,
  "goods_id": null,
  "timesale_id": 154,
  "end_date": "2023-12-10T08:00:00.000Z",
  "cutoff_time": "2023-12-10T07:00:00.000Z",
  "before_cutoff": 0,
  "expire_date": "2023-12-09T11:52:10.000Z",
  "curr_date": "2023-12-09T11:57:36.000Z",
  "target_loc": 0
}
*/
  }

  public async purchaseTimesalePoint(
    point: number,
    four_digits?: any,
    expDate?: string,
  ) {
    const loginUser = (await getUser()) as UserType

    let response_code = 0
    if (Object.keys(loginUser).length === 0) {
      return response_code
    }

    if (!point) {
      return response_code
    }

    let isD2PassUser = false
    if ((loginUser?.site_id as number) > 20000000) {
      isD2PassUser = true
    }

    if (point) {
      const timesaleGoods =
        (await this.getTimeSaleGoods()) as TimesaleGoodsType[]

      let goods = (await this.findGoods(
        timesaleGoods as [],
        point as number,
      )) as TimesaleGoodsType
      let goods_id = goods.goods_id
      const timesales = 1
      if (!isD2PassUser) {
        goods_id = GOODS_DTI[point][loginUser.user_type as number]
      }

      //RM7384
      //block duplicate purchase for 10 seconds.
      const cache_label = `purchasePoint_${loginUser.user_id}_${goods_id}`
      const cache_time = 10
      const duplicate_purchase = await redisGet(cache_label)
      if (duplicate_purchase) {
        response_code = 1400
        return response_code
      }
      await redisSet(cache_label, cache_time)

      // RM16081
      // check if timesale goods is already purchased
      const timesale = await this.checkTimeSale(
        loginUser.master_user_id as number,
      )
      if (timesale && timesale?.used === 1) {
        response_code = 1500
        return response_code
      }

      let url = process.env.NEXT_PUBLIC_D2P_JOIN_PURCHASE as string
      //$purchase_url = 'http://join.ent.joinstg.d2p/cgi-bin/addition.fcgi';

      const user_name = loginUser.user_name
      const ip_address = (await getUserIP()) as string
      const customer_ip = (await isIPV4(ip_address))
        ? ip_address
        : (await isIPV6(ip_address))
          ? await IPV6to4(ip_address)
          : loginUser.ip_address

      url += `?goods_id=${goods_id}&username=${user_name}&customer_ip=${customer_ip}&no_isp_check=1`
      //RM#7139

      const s2s_id = await getS2SIDCookie()
      if (s2s_id?.value) {
        url += `&s2s_id=${s2s_id.value}`
      }

      if (expDate) {
        url += `&new_exp=${expDate}`
      }

      if (four_digits) {
        url += `&four_digits=${four_digits}`
      }

      logger.info(
        `timesale->purchasePoint -> mobile_d2join_purchase_url=${url}`,
      )

      const contents = await this.axiosPurchase(url)

      logger.info(`timesale->purchasePoint->call: ${url}`)
      logger.info(contents)

      response_code = Number(contents?.split("=")[1]) // result=1234
      if (response_code === 1) {
        //update timesale purchase good_id to db
        const update_params = {
          points: point,
          device_type: 1,
          user_id: loginUser.user_id,
        }
        const u_result = await new TimesaleModel().updateTimeSale(
          loginUser.master_user_id as number,
          update_params,
        )
      } else if (response_code === 102) {
        // https://giganik.atlassian.net/browse/VCVWMR-44?focusedCommentId=125820
        //Show different error for autocharge
        response_code = 1402 // Card not found
      } else if (response_code === 104 || response_code === 303) {
        response_code = response_code === 104 ? 1404 : 1403 // CC expired
      } else if (response_code === 105) {
        response_code = 1407 // different isp.
      } else if (response_code === 304 || response_code === 303) {
        response_code = 1406 // with another non-expired card
      } else {
        logger.error(`timesale->fetch->Response: ${response_code}`)
        response_code = 1400 // purchase points error
      }

      return response_code
    }
  }

  private async axiosPurchase(url: string) {
    try {
      //const response = await axios({
      //  method: "get",
      //  url: url,
      //  timeout: TIMESALE_PURCHASE_TIMEOUT,
      //})
      const response = await fetch(url, {
        signal: AbortSignal.timeout(TIMESALE_PURCHASE_TIMEOUT),
      })
      return await response.text()
    } catch (err) {
      // Timeouts if the request takes
      // longer than 90 seconds
      logger.error("Timesale purchase error")
      if (err instanceof Error) {
        if (err.name === "TimeoutError") {
          logger.error(
            "Timeout: It took more than 5 seconds to get the result!",
          )
        } else if (err.name === "AbortError") {
          logger.error(
            "Fetch aborted by user action (browser stop button, closing tab, etc.",
          )
        } else if (err.name === "TypeError") {
          logger.error("AbortSignal.timeout() method is not supported")
        } else {
          // A network error, or some other problem.
          logger.error(`Error: type: ${err.name}, message: ${err.message}`)
          logger.error(err)
        }
      }
      return "result=1400" //{ data: "result=1400" }
    }
  }

  public async updateTimeSale(master_user_id: number, params?: any) {
    const timesaleDAO = new TimesaleDAO("MASTER")
    return await timesaleDAO.updateTimeSale(master_user_id, params)
  }

  public async getTimeSaleGoods() {
    logger.info(`TimesaleModel -> getTimeSaleGoods`)
    const timesaleDAO = new TimesaleDAO("SLAVE")
    return await timesaleDAO.getTimeSaleGoods()
  }

  public async findGoods(goods: TimesaleGoodsType[], point: number) {
    return goods.find((v) => v.points === point)
  }
}
