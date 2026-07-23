import { XMLParser } from "fast-xml-parser"
import { PURCHASE_TIMEOUT, TIMEZONE } from "@/app/conf/config"
import { SITE_ID } from "@/app/conf/siteId"
import { UserType } from "@/types/user"
import { logger } from "../lib/logger"
import { URLSearchParams } from "url"
import { redisGet, redisSet, redisDel } from "@/app/lib/redis"
import GoodsDAO from "@/app/dao/goodsDAO"

export default class PromoCodeModel {
  public async getPromoCodeList(
    loginUser: UserType,
    site_id: number = SITE_ID["d2"],
    no_cache: boolean = false,
  ) {
    logger.info("PromoCodeModel->getPromoCodeList")
    if (!loginUser?.master_user_id) {
      logger.error(
        "PromoCodeModel->getPromoCodeList missing master_user_id in loginUser",
      )
      return { promo_code: "error" }
    }

    const parser = new XMLParser()
    const paramData = {
      user_id: loginUser.master_user_id,
      // http://redmine.vc/issues/15994
      // site_id = 20000607 as DX D2P
      site_id: site_id,
    }
    logger.info(
      `${process.env.NEXT_PUBLIC_D2P_GET_PROMO_CODE_LIST}?${new URLSearchParams(
        paramData as any,
      ).toString()}`,
    )

    const cache_name = `getPromoCodeList_${loginUser.master_user_id}_${site_id}`

    const cache = await redisGet(cache_name)
    if (cache && !no_cache) {
      logger.info(cache_name)
      logger.info(cache)
      if (cache?.api?.result) return cache.api.result

      return cache
    }

    try {
      // axios not working on prod, use fetch
      //https://stackoverflow.com/questions/71993572/error-request-failed-with-status-code-403-problem-with-axios-possible-exchan
      //const config = {
      //  params: paramData,
      //  method: "get",
      //  url: process.env.NEXT_PUBLIC_D2P_GET_PROMO_CODE_LIST,
      //  headers: { "Content-Type": "application/xml" },
      //  timeout: PURCHASE_TIMEOUT,
      //}

      const result = await fetch(
        `${
          process.env.NEXT_PUBLIC_D2P_GET_PROMO_CODE_LIST
        }?${new URLSearchParams(paramData as any).toString()}`,
        {
          headers: { "Content-Type": "application/xml" },
          signal: AbortSignal.timeout(PURCHASE_TIMEOUT),
        },
      )

      const xmlData = await result.text()
      // status=0&error=API_
      // or
      // <api status="1">
      //   <result>
      //     <available_promo_count>0</available_promo_count>
      //   </result>
      // </api>

      if (xmlData.includes("error")) {
        logger.error("PromoCodeModel->getPromoCodeList->fetch->error")
        logger.error(xmlData)
        redisSet(cache_name, xmlData, 600)
        return xmlData
      }

      const jsonData = await parser.parse(xmlData)

      // http://redmine.vc/issues/15985
      // Sort available_promo by expire_date
      if (jsonData.api.result.available_promo) {
        const sortedPromos = Array.isArray(jsonData.api.result.available_promo)
          ? jsonData.api.result.available_promo.sort((a: any, b: any) => {
              return a.sort_time - b.sort_time
            })
          : [jsonData.api.result.available_promo].sort((a: any, b: any) => {
              return a.sort_time - b.sort_time
            })

        console.log("Sorted by expire_date (earliest first):")
        console.log(sortedPromos)
        jsonData.api.result.available_promo = sortedPromos
      }

      redisSet(cache_name, jsonData, 600)

      return jsonData.api.result
    } catch (err) {
      logger.error("PurchaseModel getPromoCodeList fetch error")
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
    return { promo_code: "error" }
  }

  public async getPromoCodeDetail(promoCode: string) {
    logger.info("PromoCodeModel->getPromoCodeDetail")
    const parser = new XMLParser()
    logger.info(
      `${process.env.NEXT_PUBLIC_D2P_GET_PROMO_CODE_DETAIL}?promo_code=${promoCode}`,
    )

    const cache_name = `getPromoCodeDetail_${promoCode}`

    const cache = await redisGet(cache_name)
    if (cache) {
      logger.info(cache_name)
      logger.info(cache)
      //if (cache?.api?.result) return cache.api.result

      //return { promo_code: cache }
    }

    try {
      //const config = {
      //  method: "get",
      //  url: `${process.env.NEXT_PUBLIC_D2P_GET_PROMO_CODE_DETAIL}?promo_code=${promoCode}`,
      //  headers: { "Content-Type": "application/xml" },
      //  timeout: PURCHASE_TIMEOUT,
      //}

      const result = await fetch(
        `${process.env.NEXT_PUBLIC_D2P_GET_PROMO_CODE_DETAIL}?promo_code=${promoCode}`,
        {
          headers: { "Content-Type": "application/xml" },
          signal: AbortSignal.timeout(PURCHASE_TIMEOUT),
        },
      )
      //const result = await axios(config)
      const xmlData = await result.text()
      if (xmlData.includes("error")) {
        logger.error("PromoCodeModel->getPromoCodeDetail->fetch->error")
        logger.error(xmlData)
        redisSet(cache_name, xmlData, 3600)
        return { promo_code: xmlData }
      }

      const jsonData = await parser.parse(xmlData)
      redisSet(cache_name, jsonData, 3600)

      return jsonData.api.result
    } catch (err) {
      logger.error("PurchaseModel getPromoCodeDetail fetch error")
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

  public async validatePromoCode(
    promo_detail: any,
    site_id: number = SITE_ID["d2"],
  ) {
    logger.info("PromoCodeModel->validPromoCode")
    logger.info(promo_detail)

    if (String(promo_detail.promo_code).includes("error")) {
      return promo_detail
    }

    let error = ""

    if (promo_detail?.promo_code?.status !== 1) {
      error = "ERROR-PROMO-STATUS"
    }

    if (promo_detail?.promo_code?.expires) {
      const expires = promo_detail["promo_code"]["expires"].substring(0, 19)
      const today = new Date().toLocaleString("ja-JP", {
        timeZone: TIMEZONE,
      })
      logger.info(expires)
      logger.info(today)
      logger.info(new Date(expires) < new Date(today))
      if (new Date(expires) < new Date(today)) {
        error = "ERROR-PROMO-EXPIRES"
      }
    }

    if (promo_detail?.site_validity?.only_sites) {
      if (typeof promo_detail["site_validity"]["only_sites"] === "object") {
        if (!promo_detail["site_validity"]["only_sites"].includes(site_id)) {
          error = "ERROR-ONLY-SITE-ARRAY"
        }
      } else {
        if (promo_detail["site_validity"]["only_sites"] !== site_id) {
          error = `ERROR-ONLY-SITE-SINGLE-${promo_detail["site_validity"]["only_sites"]}-${site_id}`
        }
      }
    }

    logger.info(typeof promo_detail?.site_validity?.all_sites)
    if (promo_detail?.site_validity?.all_sites === 1) {
      if (promo_detail?.site_validity?.exceptions) {
        if (typeof promo_detail["site_validity"]["exceptions"] === "object") {
          if (promo_detail["site_validity"]["exceptions"].includes(site_id)) {
            error = "ERROR-ONLY-EXCEPTIONS-ARRAY"
          }
        } else {
          if (promo_detail["site_validity"]["exceptions"] === site_id) {
            error = `ERROR-SITE-EXCEPTIONS-SINGLE-${promo_detail["site_validity"]["exceptions"]}-${site_id}`
          }
        }
      }
    }

    logger.info(error)
    if (error) return { promo_code: error }
    return promo_detail
  }

  // Get promo discount price
  public async checkPromoCode(
    promo_code: string,
    master_user_id: number,
    goods_id: number,
  ) {
    logger.info("PromoCodeModel->checkPromoCode")

    if (!promo_code || !master_user_id || !goods_id) return false

    const cache_name = `checkPromoCode1_${promo_code}_${master_user_id}_${goods_id}`
    const cache = await redisGet(cache_name)
    if (cache) {
      logger.info(cache_name)
      logger.info(cache)
      return cache
    }

    // Get package_id
    const package_id = await this.getPackageId(goods_id)

    //プロモコード適用時の購入額計算API
    const url = `${process.env.NEXT_PUBLIC_D2P_CHECK_PROMO_CODE}?promo_code=${promo_code}&user_id=${master_user_id}&package_id=${package_id}`
    logger.info(url)

    const parser = new XMLParser()
    const result = await fetch(url, {
      headers: { "Content-Type": "application/xml" },
      signal: AbortSignal.timeout(PURCHASE_TIMEOUT),
    })

    const xmlData = await result.text()
    if (xmlData.includes("error")) {
      redisSet(cache_name, xmlData, 3600)
      return xmlData
    }

    const jsonData = await parser.parse(xmlData)

    logger.info("PromoCodeModel->checkPromoCode->fetch")
    logger.info(xmlData)
    logger.info(jsonData)

    redisSet(cache_name, jsonData, 3600)
    return jsonData
  }

  public async getPackageId(goods_id: number) {
    if (!goods_id) return false

    const cache_name = `getPackageId_${goods_id}`

    const cache = await redisGet(cache_name)
    if (cache) {
      return cache
    }

    // Get package_id from vc_goods
    const goods_dao = new GoodsDAO("SLAVE")
    const goods = await goods_dao.select({ goods_id: goods_id }, ["package_id"])
    const package_id = goods?.package_id ?? 0

    if (package_id) {
      redisSet(cache_name, package_id, 3600)
    }

    return package_id
  }

  public async deletePromoCodeCache(loginUser: UserType, purchaseParam: any) {
    const promoCodeList = `getPromoCodeList_${loginUser.master_user_id}_${loginUser.site_id}`
    const promoCodeDetail = `getPromoCodeDetail_${purchaseParam.promoData.promo_code}`
    const checkPromoCode = `checkPromoCode1_${purchaseParam.promoData.promo_code}_${loginUser.master_user_id}_${purchaseParam.memberPurchase.goods_id}`

    await redisDel(promoCodeList)
    await redisDel(promoCodeDetail)
    await redisDel(checkPromoCode)
  }
}
