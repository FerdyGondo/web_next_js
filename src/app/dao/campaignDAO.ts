import DAO from "./dao"
import { CampaignType } from "@/types/campaign"
import { logger } from "@/app/lib/logger"

const TABLE = "vc_campaign"
export default class CampaignDAO extends DAO {
  constructor(db: string) {
    super(db, TABLE)
  }

  public async hatsunoriSearch(tester: boolean) {
    logger.info("CampaignDAO->hatsunoriSearch")

    try {
      const results = await this.query({
        sql: `select campaign_id,
        name,
        name_jp,
        description,
        points,
        start_date,
        end_date,
        campaign_url,
        campaign_image,
        campaign_type,
        campaign_on_flag,
        campaign_limit,
        jppf_on_flag,
        hd_on_flag,
        plat_on_flag,
        gold_on_flag,
        hanamaru_on_flag,
        star_on_flag,
        time_mod_on_flag,
        day_night_on_flag,
        test_only_flag,
        present_id,
        banner_text,
        pr_text,
        target_loc,
        target_usertype,
        admin_memo,
        announce_text,
        event_thumbnail_type, 
        timestampdiff(second, now(), end_date) as end_seconds,
        0 as start_seconds
        from vc_campaign where description = 'Hatsunori Bonus'
        and start_date <= now()
        and end_date > now()
        and campaign_on_flag = 1
        ${!tester ? " and test_only_flag = 0 " : " "}
        order by start_date asc limit 1`,
        values: [],
      })

      const campaigns = results as CampaignType[]
      if (campaigns.length > 0) return campaigns[0]
      return {}
    } catch (error) {
      logger.info("CampaignDAO->hatsunoriSearch->error")
      logger.error(error)
    }
  }

  public async hatsunoriSearchFuture(tester: boolean) {
    logger.info("CampaignDAO->hatsunoriSearchFuture")

    try {
      const results = await this.query({
        sql: `select campaign_id,
        name,
        name_jp,
        description,
        points,
        start_date,
        end_date,
        campaign_url,
        campaign_image,
        campaign_type,
        campaign_on_flag,
        campaign_limit,
        jppf_on_flag,
        hd_on_flag,
        plat_on_flag,
        gold_on_flag,
        hanamaru_on_flag,
        star_on_flag,
        time_mod_on_flag,
        day_night_on_flag,
        test_only_flag,
        present_id,
        banner_text,
        pr_text,
        target_loc,
        target_usertype,
        admin_memo,
        announce_text,
        event_thumbnail_type, 
        0 as end_seconds,
        timestampdiff(second, now(), start_date) as start_seconds
        from vc_campaign where description = 'Hatsunori Bonus'
        and start_date > now()
        and end_date > now()
        and campaign_on_flag = 1
        ${!tester ? " and test_only_flag = 0 " : " "}
        order by start_date asc limit 1`,
        values: [],
      })

      const campaigns = results as CampaignType[]
      if (campaigns.length > 0) return campaigns[0]
      return {}
    } catch (error) {
      logger.info("CampaignDAO->hatsunoriSearchFuture->error")
      logger.error(error)
    }
  }
}
