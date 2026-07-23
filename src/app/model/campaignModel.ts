import { redisSet, redisGet } from "@/app/lib/redis"
import CampaignDAO from "../dao/campaignDAO"
import { CampaignType, DiscountRateType } from "@/types/campaign"
import { UserType } from "@/types/user"
import { BannerType } from "@/types/banner"
import { BANNER_TIMEOUT, PROMO_VIEWER } from "@/app/conf/config"
import { logger } from "@/app/lib/logger"
import UserModel from "./userModel"

const campaignDAO = new CampaignDAO("SLAVE")
const DEFAULT_CACHE_TIME = 120 // 2min(120sec)

export default class CampaignModel {
  public async getBanners(user: UserType) {
    // toDo
    // PC banner: banner_new_guest.js, banner_new_205.js, banner_new_206.js, banner_new_208.js
    let cache_name = "BANNER_GUEST"
    let bannerJs = "Mob_BN_guest.js" // banner_new_guest.js
    let defaultBanner = {
      myJsonTest: [
        {
          src: "/img/banner/slider_def.webp",
        },
        {
          src: "https://www.dxlive.com/promo/2025/030325_fbbmile/smp.jpg",
          linkURL: "https://www.dxlive.com/blog/dxmilefbb/",
        },
      ],
    }

    // default banner for member
    if (user && Object.keys(user).length > 0) {
      cache_name = "BANNER_MEMBER"
      bannerJs = "Mob_BN_member.js" // banner_new_205.js, banner_new_206.js, banner_new_208.js

      if (user.user_type === PROMO_VIEWER) {
        cache_name = "BANNER_208"
        bannerJs = "Mob_BN_208.js"
      }

      defaultBanner = {
        myJsonTest: [
          {
            src: "/img/banner/slider_def.webp",
          },
          {
            src: "https://www.dxlive.com/promo/2025/030325_fbbmile/smp.jpg",
            linkURL: "https://www.dxlive.com/blog/dxmilefbb/",
          },
        ],
      }
    }

    try {
      const cached_banner = await redisGet(cache_name)
      if (cached_banner) {
        return cached_banner
      }

      const result = await fetch(`${process.env.BANNER_URL}/${bannerJs}`, {
        signal: AbortSignal.timeout(BANNER_TIMEOUT), // 30000
      })

      if (!result.ok) {
        // set default banners
        // guest
        // $arPhp[$iCount]['src'] = '/img/promo/header-sec-image3.jpg';
        // $arPhp[$iCount]['link'] = "javascript:;\" onClick=\"openD2Pshooter('20030636');";
        // member
        // $arPhp[$iCount]['src'] = '/img/promo/BN_twitter.png';
        // $arPhp[$iCount]['link'] = 'https://twitter.com/DXLIVE_INFO';
        return defaultBanner.myJsonTest
      }

      let banner = await result.json()
      banner = this.checkDiscountAdmin(banner.myJsonTest)

      await redisSet(cache_name, banner, DEFAULT_CACHE_TIME) // 2min

      return banner
    } catch (error) {
      logger.error(`fetch -> ${process.env.BANNER_URL}/${bannerJs}`)
      logger.error(error)
      return defaultBanner.myJsonTest
    }
  }

  private checkDiscountAdmin(banner: BannerType[] | any) {
    logger.info("checkDiscountAdmin")
    logger.info(banner)

    let discountAdmin = banner.map((val: any) => {
      if (val?.src.includes("discountAdmin")) {
        val = { ...val, chatDiscount: 1 }
      }
      return val
    }) as BannerType[]

    return discountAdmin
  }

  public async getHatsunoriParams(tester: boolean | null) {
    const hatsunoriCampaign = await this.HatsunoriSearch(tester)
    logger.info("==== hatsunoriCampaign ===")
    logger.info(hatsunoriCampaign)

    // If test_only_flag is set and user is not a tester, return an empty object (don't show campaign)
    if (hatsunoriCampaign?.test_only_flag && !tester) return {}

    let hatsunoriParams = {}
    let memo_label = ""
    let show_discount_tab = 0
    if (Object.keys(hatsunoriCampaign).length !== 0) {
      // Hatsunori
      if (hatsunoriCampaign.name_jp.includes("Hatsunori")) {
        memo_label = "hat"
        show_discount_tab = 1
      } else if (hatsunoriCampaign.name_jp.includes("Happy")) {
        memo_label = "happyhour"
        show_discount_tab = 1
      } else if (hatsunoriCampaign.name_jp.includes("Newbie")) {
        memo_label = "newbie"
        show_discount_tab = 1
      } else if (hatsunoriCampaign.name_jp.includes("STARPF")) {
        memo_label = "stargirl"
        show_discount_tab = 1
      } else if (hatsunoriCampaign.name_jp.includes("Remocha")) {
        memo_label = hatsunoriCampaign.name_jp.toLowerCase()
      } else if (hatsunoriCampaign.name_jp.includes("Twoshot")) {
        memo_label = "twoshot"
        show_discount_tab = 1
        hatsunoriCampaign.discount_type = "twoshot"
      }

      let H_test_flag = 0
      let H_bonus_value = ""
      let H_Bonus = 0
      if (memo_label == "stargirl") {
        H_test_flag = hatsunoriCampaign.test_only_flag
        H_bonus_value = "stargirl"
        H_Bonus = hatsunoriCampaign.campaign_on_flag
      } else if (memo_label) {
        H_test_flag = hatsunoriCampaign.test_only_flag
        H_bonus_value = hatsunoriCampaign.points
        H_Bonus = hatsunoriCampaign.campaign_on_flag
      }

      hatsunoriParams = {
        discount_rate: H_bonus_value,
        discount_type: memo_label,
        test_only: H_test_flag,
        banner_text: hatsunoriCampaign.banner_text,
        admin_memo: hatsunoriCampaign.admin_memo,
        pr_text: hatsunoriCampaign.pr_text,
        campaign_url: hatsunoriCampaign.campaign_url,
        banner_type: hatsunoriCampaign.hanamaru_on_flag,
        blog_url: this.getBlogUrl(hatsunoriCampaign.name_jp),
        show_discount_tab: show_discount_tab,
      }
    }

    hatsunoriParams = {
      ...hatsunoriParams,
      hatsunori: 2,
      target_loc: hatsunoriCampaign.target_loc,
      target_usertype: hatsunoriCampaign.target_usertype,
    } as DiscountRateType // target_loc 0:both, 1:Mobile, 2:PC
    logger.info("campaignModel->getHatsunoriParams")
    logger.info(hatsunoriParams)

    return hatsunoriParams
  }

  private getBlogUrl(name_jp: string) {
    if (name_jp) {
      if (name_jp == "Remocha3") {
        return "remotetoy3"
      }
      if (name_jp == "Remocha2") {
        return "remotetoy23"
      }
      if (name_jp == "Remocha") {
        return "remotetoy1"
      }
      if (name_jp == "Happy Hour_Fixed") {
        return "happy"
      }
      if (name_jp == "Newbie") {
        return "newbie"
      }
      if (name_jp == "STARPF") {
        return "starpf"
      }
      if (name_jp == "Hatsunori Fixed") {
        return "hatsunorifix-2"
      }
      if (name_jp == "Twoshot") {
        return "2shot-2"
      }
    }
    return ""
  }

  private async HatsunoriSearch(tester: boolean | null) {
    const cacheKey = `hatsunori_campaigns_${tester ? "tester" : "nontester"}`
    const data = await redisGet(cacheKey)
    if (data) {
      logger.info("=== Redis ===")
      logger.info(data)
      return data
    }

    let cache_time = DEFAULT_CACHE_TIME as number
    let result = {}

    const hatsunoriCampaign = (await campaignDAO.hatsunoriSearch(
      tester ?? false,
    )) as CampaignType
    //logger.info('===== hatsunoriCampaigns ======')
    //logger.info(hatsunoriCampaign)

    if (Object.keys(hatsunoriCampaign).length === 0) {
      const futureCampaign = (await campaignDAO.hatsunoriSearchFuture(
        tester ?? false,
      )) as CampaignType
      //logger.info('===== futureCampaign ======')
      //logger.info(futureCampaign)

      if (Object.keys(futureCampaign).length > 0) {
        if ((futureCampaign?.start_seconds as number) < DEFAULT_CACHE_TIME) {
          cache_time = futureCampaign?.start_seconds as number
        }
      }
    } else {
      if ((hatsunoriCampaign?.end_seconds as number) < DEFAULT_CACHE_TIME) {
        cache_time = hatsunoriCampaign?.end_seconds as number
      }
      result = hatsunoriCampaign
    }

    // Transform target_usertype
    if (result && typeof result === "object" && "target_usertype" in result) {
      const targetUsertype = result.target_usertype as number
      if (targetUsertype === 0) {
        result.target_usertype = [205, 206, 208]
      } else if (targetUsertype === 1) {
        result.target_usertype = [205, 206]
      } else if (targetUsertype === 2) {
        result.target_usertype = [205]
      } else if (targetUsertype === 3) {
        result.target_usertype = [206]
      } else if (targetUsertype === 4) {
        result.target_usertype = [208]
      }
    }

    redisSet(cacheKey, result, cache_time)

    return result
  }
}
