import { PURCHASE_TIMEOUT } from "../conf/config"
import { PurchaseParamType } from "@/types/purchase"
import PromoCodeModel from "@/app/model/promoCodeModel"
import { logger } from "../lib/logger"
import { UserType } from "@/types/user"
import { URLSearchParams } from "url"
import { redisGet, redisSet } from "@/app/lib/redis"
import { getSiteDetail } from "@/app/lib/whitelabel"
import { WL_GUEST_PURCHASE } from "@/app/conf/wlPurchasePlan"
import GoodsDAO from "@/app/dao/goodsDAO"

export default class PurchaseModel {
  public async getWhitelabelJoinGoods(site_id: number) {
    logger.info("PurchaseModel->getWhitelabelJoinGoods")
    logger.info(site_id)

    const cache_name = `getWhitelabelJoinGoods_${site_id}`
    const cache = await redisGet(cache_name)
    if (cache) {
      return cache
    }

    try {
      const goods = await new GoodsDAO("SLAVE").getWhitelabelJoinGoods(site_id)
      redisSet(cache_name, goods, 600)
      return goods
    } catch (err) {
      logger.error("PurchaseModel->getWhitelabelJoinGoods->error")
      logger.error(err)
      return WL_GUEST_PURCHASE
    }
  }

  public async getWhitelabelFreeJoinGoods(site_id: number) {
    logger.info("PurchaseModel->getWhitelabelFreeJoinGoods")
    logger.info(site_id)

    const cache_name = `getWhitelabelFreeJoinGoods_${site_id}`
    const cache = await redisGet(cache_name)
    if (cache) {
      return cache
    }

    try {
      const goods = await new GoodsDAO("SLAVE").getWhitelabelFreeJoinGoods(
        site_id,
      )
      redisSet(cache_name, goods, 600)
      return goods
    } catch (err) {
      logger.error("PurchaseModel->getWhitelabelFreeJoinGoods->error")
      logger.error(err)
      return WL_GUEST_PURCHASE[0]
    }
  }

  public async purchasePoint(
    purchaseParam: PurchaseParamType,
    loginUser: UserType,
  ) {
    let jsonData: object = {
      goods_id: purchaseParam.memberPurchase.goods_id,
      username: purchaseParam.loginUser.user_name,
      customer_ip: loginUser.ip_address,
      no_isp_check: 1,
    }

    // make sure there are promo_code and not to pass undefined to purchase api
    if (purchaseParam?.promoData && purchaseParam?.promoData?.promo_code) {
      jsonData = {
        ...jsonData,
        promo_code: purchaseParam.promoData.promo_code,
        discount_amount:
          purchaseParam.promoData.promo_code_type === 1 ||
          purchaseParam.promoData.promo_code_type === 2 ||
          purchaseParam.promoData.discount_type === 1 ||
          purchaseParam.promoData.discount_type === 2
            ? purchaseParam.memberPurchase.price
            : purchaseParam.promoData.promo_code_type === 4 ||
                purchaseParam.promoData.discount_type === 4
              ? (purchaseParam.memberPurchase.base_pt
                  ? purchaseParam.memberPurchase.base_pt *
                    purchaseParam.promoData.discount_amount
                  : 0) / 100
              : purchaseParam.promoData.discount_amount,
      }
    }
    logger.info("PurchaseModel purchasePoint jsonData")
    logger.info(jsonData)
    logger.info(JSON.stringify(jsonData))
    logger.info(new URLSearchParams(jsonData as any).toString())

    // before purchase process, check promo_code
    if (
      purchaseParam?.promoData?.promo_code &&
      purchaseParam?.memberPurchase?.goods_id
    ) {
      const promoCheck = await new PromoCodeModel().checkPromoCode(
        purchaseParam.promoData.promo_code as string,
        loginUser.master_user_id as number,
        purchaseParam.memberPurchase.goods_id as number,
      )
      if (String(promoCheck).includes("error")) return promoCheck
    }

    try {
      const whitelabel = await getSiteDetail()
      let data: any

      // use new billing api for whitelabel
      if (whitelabel?.site?.whitelabel) {
        // Whitelabel purchase url
        const url = `${process.env.NEXT_PUBLIC_BILLING_API}?${new URLSearchParams(
          jsonData as any,
        ).toString()}`

        logger.info("purchaseModel->purchasePoint->url")
        logger.info(url)

        const result = await fetch(url, {
          signal: AbortSignal.timeout(PURCHASE_TIMEOUT),
        })

        //const data = await result.text()
        data = await result.json()

        /*
          return example
          {
            "success": true,
            "error": [],
            "errorCode": 0
          }
        */
      } else {
        // DXlive purchase url
        const url = `${process.env.NEXT_PUBLIC_D2P_JOIN_PURCHASE}?${new URLSearchParams(
          jsonData as any,
        ).toString()}`

        logger.info("purchaseModel->purchasePoint->url")
        logger.info(url)

        const result = await fetch(url, {
          signal: AbortSignal.timeout(PURCHASE_TIMEOUT),
        })

        data = await result.text()
      }

      logger.info("PurchaseModel purchasePoint data")
      logger.info(data)

      // delete cache of promoList, promoDetail, checkPromoCode
      if (purchaseParam?.promoData?.promo_code) {
        await new PromoCodeModel().deletePromoCodeCache(
          loginUser,
          purchaseParam,
        )
      }

      return data
    } catch (err) {
      logger.error("PurchaseModel purchasePoint fetch error")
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
    }
  }
}
