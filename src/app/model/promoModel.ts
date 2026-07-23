import ViewerRankingDAO from "@/app/dao/viewerRankingDAO"
import { redisDel } from "@/app/lib/redis"
import UserModel from "@/app/model/userModel"
import { UserType } from "@/types/user"
import { PURCHASE_TIMEOUT } from "@/app/conf/config"
import { clearViewerRanking } from "@/app/util/clearDxCache"
import { logger } from "@/app/lib/logger"

export default class PromoModel {
  public async claim(loginUser: UserType) {
    logger.info("PromoModel->claim")

    if (!loginUser.master_user_id) {
      return false
    }

    const vwRank = await new UserModel().getVwrRankWithCache(
      loginUser.master_user_id as number,
      true,
    )

    if (vwRank?.coupon_count > 0) {
      logger.info("PromoModel->claim->callD2P api")
      const code_url = `${process.env.NEXT_PUBLIC_D2P_API_URL}/promocode/givePromoCode/?user_id=${loginUser.master_user_id}&site_id=${loginUser.site_id}&expires_days=30&pc_base=${process.env.PROMO_CODE_PC_BASE}`
      logger.info(code_url)
      const result = await fetch(code_url, {
        signal: AbortSignal.timeout(PURCHASE_TIMEOUT),
      })
      const response = await result.text()

      /*  response exsample
      success
        const response = `<api status="1">
                            <result promo_code="2SRDXP39" />
                          </api>`
      fail
        const response = `status=0&error=API_INVALID_USER_ID`
      */

      logger.info("PromoModel->claim->callD2P api->result")
      logger.info(response)

      const pairs = response.split("=")
      logger.info(pairs)
      logger.info(pairs[1])
      logger.info(pairs[2])

      let match
      if (pairs[0] === "<api status") {
        match = pairs[2].match(/[a-zA-Z0-9]{1,8}/)
        logger.info(match)
      }

      // there is a promo code in match[0]
      if (match && match[0]) {
        // update viewerRanking
        const coupon_count = vwRank?.coupon_count - 1
        const result = await new ViewerRankingDAO("MASTER").update(
          { master_user_id: loginUser.master_user_id },
          { coupon_count: coupon_count },
        )

        if (!result) {
          logger.error("promoModel->claim->Failed Update coupon_count")
          logger.error(`master_user_id: ${loginUser.master_user_id}`)
          logger.error(`coupon_count: ${coupon_count}`)
          return {
            error: 3,
            coupon_code: "",
            coupon_count: vwRank?.coupon_count,
          } //"ERROR:Failed Update coupon_count"
        }

        // delete cache for coupon_count
        const cacheName = `viewer_ranking_${loginUser.master_user_id}`
        redisDel(cacheName)
        clearViewerRanking(loginUser.master_user_id)

        return { error: 0, coupon_code: match[0], coupon_count: coupon_count } //`SUCCESS:${match[0]}`
      } else {
        logger.error("promoModel->claim->Failed to issue code, check api")
        logger.error(code_url)
        logger.error(response)
        return { error: 1, coupon_code: "", coupon_count: vwRank?.coupon_count } // "ERROR1:Failed to issue code, check api"
      }
    }
    return { error: 2, coupon_code: "", coupon_count: vwRank?.coupon_count } //"ERROR2:User has no unclaimed discount code"
  }
}
