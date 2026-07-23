import DAO from "./dao"
import { logger } from "@/app/lib/logger"

const TABLE = "vc_contact"
export default class ContactDAO extends DAO {
  constructor(db: string) {
    super(db, TABLE)
  }

  public async getFavoriteCount(user_id: number, online?: boolean) {
    try {
      let sql = `
        SELECT COUNT(contact_id) fav_count
        FROM ${TABLE} c
        JOIN vc_user u
        JOIN vc_performer p
        WHERE c.user_id = ?
        AND c.favorite_score > 0
        AND c.contact_id = u.user_id
        AND u.user_status = 1
        AND u.user_type = 210
        AND c.contact_id = p.user_id
        AND (p.categories NOT LIKE '%9906%' OR p.categories IS NULL)`

      if (online) {
        sql = `
        SELECT COUNT(contact_id) fav_count
        FROM ${TABLE} c
        JOIN vc_user u
        JOIN vc_performer p
        WHERE c.user_id = ?
        AND c.favorite_score > 0
        AND c.contact_id IN (
          SELECT user_id FROM vc_active_session
          WHERE user_type = 210
          AND break_mode <> 1 AND hidden_key = '')
        AND c.contact_id = u.user_id
        AND u.user_status = 1
        AND u.user_type = 210
        AND c.contact_id = p.user_id
        AND (p.categories NOT LIKE '%9906%' OR p.categories IS NULL)`
      }

      const results = await this.query({
        sql: sql,
        values: [user_id],
      })
      const favoriteCounts = results as any
      logger.info("ContactDAO->getFavoriteCount")
      logger.info(favoriteCounts)
      if (favoriteCounts.length > 0) return favoriteCounts[0]
      else return {}
    } catch (error) {
      logger.error("ContactDAO->getFavoriteCount->error")
      logger.error(error)
    }
  }

  public async getFavorite(favoriteParam: any) {
    try {
      let sql = `
        SELECT SQL_CALC_FOUND_ROWS
          c.contact_id user_id
          , u.user_name
          , u.user_type
          , c.login_notice_flag
          , c.date_created date_favorite
          , IF(s.hidden_key != '', NULL, s.session_type) AS session_type_sort
          , s.session_type
          , IF(s.hidden_key != '', NULL, s.num_viewers) AS num_viewers_sort
          , IF(s.hidden_key != '', 0, s.num_viewers) AS num_viewers
          , IF(s.hidden_key != '', NULL, s.in_bandwidth) AS in_bandwidth
          , p.thumbnail_message
          , datediff(now(), p.activation_date) active_days
          , p.days_logged_in
          , p.categories
          , p.age
          , s.channel_id
          , s.component_bit
          , s.break_mode
          , s.freechat_mode
          , s.total_free_chat
          , s.hidden_key
          , s.lovense_status
          , IF (s.lovense_expire_date >= NOW(), 1, 0) AS lovense_in_use
          , p.chat_volume
          , p.display_date_last_login
          , date_format(p.display_date_last_login, '%Y-%m-%d') as date_last_login
          , s.rate_id
          , IF(NOW() < p.date_next_online, date_format(p.date_next_online,'%Y-%m-%d %H:%i:%s'), NULL) AS date_next_online
          , IF(NOW() < p.date_next_online2, date_format(p.date_next_online2,'%Y-%m-%d %H:%i:%s'), NULL) AS date_next_online2
          , IF(NOW() < p.date_next_online3, date_format(p.date_next_online3,'%Y-%m-%d %H:%i:%s'), NULL) AS date_next_online3
          , c.date_last_session
          , c.date_pin_clicked
          , floor(time_to_sec(timediff(now(), if(s.time_2shot_started > 0 ,s.time_2shot_started, null)))/60) two_shot_minutes
        FROM vc_contact c
        JOIN vc_user u ON (c.contact_id = u.user_id and u.user_status = 1)
        LEFT JOIN vc_active_session s ON (c.contact_id = s.user_id)
        INNER JOIN vc_performer p ON ( u.user_id = p.user_id)
        WHERE c.user_id = ?
        AND c.favorite_score > 0`

      if (favoriteParam.online === 1) {
        sql +=
          " AND (s.session_type IS NOT NULL AND s.break_mode <> 1 AND s.hidden_key = '') "
      }

      if (favoriteParam.offline === 1) {
        sql +=
          " AND (s.session_type IS NULL OR s.break_mode = 1 OR s.hidden_key <> '')"
      }

      if (favoriteParam.not_2shot === 1) {
        sql +=
          " AND (s.session_type < 125 || s.session_type = 135) AND s.hidden_key = '' "
      } else if (favoriteParam.not_2shot == 2) {
        sql +=
          " AND (s.session_type = 125 || s.session_type = 130) AND s.hidden_key = '' "
      }

      if (favoriteParam.hide_mobile === 1) {
        sql += " AND (s.rate_id <> 17708113 OR s.rate_id IS NULL) "
      }

      if (favoriteParam.hide_offline === 1) {
        sql +=
          " AND (s.session_type IS NOT NULL || p.categories NOT LIKE '%9925%')"
      }

      //RM8511 hide test performers
      if (favoriteParam.hide_test === 1) {
        sql += " AND u.test_flag = 0"
      }

      // Default to not show AV and NH for dx. Also Only HD performers
      if (!favoriteParam.ccg_show) {
        sql += " AND (p.categories not like '%9906%' || p.categories is null)"
      }
      if (favoriteParam.kl_show) {
        sql += " AND (p.categories not like '%9913%')"
        sql +=
          " AND (p.categories like '%3102%' OR p.categories like '%3106%' OR p.categories like '%2003%' OR p.categories like '%1506%' OR p.categories like '%1500%' "
        if (
          !favoriteParam?.age &&
          !favoriteParam?.age1 &&
          !favoriteParam?.age2
        ) {
          sql += " OR p.age >= 30 "
        }
        sql += " ) "
      }

      // RM7510 Favorite page renewal : Set lastLoginFilter
      if (favoriteParam.lastLoginFilter === "filter24H") {
        sql +=
          " AND p.display_date_last_login >= DATE_SUB(now(), INTERVAL 24 HOUR)"
      } else if (favoriteParam.lastLoginFilter === "filter1W") {
        sql +=
          " AND p.display_date_last_login >= DATE_SUB(now(), INTERVAL 1 WEEK)"
      } else if (favoriteParam.lastLoginFilter === "filter1M") {
        sql +=
          " AND p.display_date_last_login >= DATE_SUB(now(), INTERVAL 1 MONTH)"
      }

      // set sort order
      if (favoriteParam.order_by || favoriteParam.mobile_order_by) {
        let sortOrderString = "" as string
        if (favoriteParam.order_by) {
          sortOrderString = this.getFavoriteOrder(
            favoriteParam.order_by,
            favoriteParam.sort,
          )
        } else {
          sortOrderString = this.getFavoriteOrder(
            favoriteParam.mobile_order_by,
            favoriteParam.sort,
          )
        }
        if (sortOrderString) {
          sql += sortOrderString
        } else {
          logger.info("error", "Failed getFavoriteOrder")
        }
      }

      // set limit
      if (favoriteParam.limit) {
        const offset = favoriteParam?.offset ? favoriteParam.offset : 0
        sql += ` LIMIT ${offset}, ${favoriteParam.limit}`
      }

      logger.info("contactDAO->getFavorite")
      logger.info(sql)

      const results = await this.query({
        sql: sql,
        values: [favoriteParam.user_id],
      })

      const favorites = results as any
      logger.info("ContactDAO->getFavorite")
      logger.info(favorites)
      if (favorites.length > 0) return favorites
      else return []
    } catch (error) {
      logger.error("ContactDAO->getFavorite->error")
      logger.error(error)
    }
  }

  private getFavoriteOrder(order_by = null, sort = null) {
    if (!order_by) {
      return ""
    }

    let sortOrderString = ""
    switch (order_by) {
      case "random":
        sortOrderString = "rand()"
        break

      case "popular":
      case "vwr_2shot":
        sortOrderString = "s.num_viewers DESC"
        break

      case "date_last_login":
        sortOrderString = "p.display_date_last_login DESC"
        break

      case "popular_date_last_login":
        sortOrderString =
          "s.num_viewers DESC, s.break_mode ASC, p.display_date_last_login DESC"
        break

      case "date_modified": // This is $mobile_order_by
        sortOrderString =
          "session_type_sort > 0 DESC, p.display_date_last_login DESC"
        break

      case "datePinClicked":
        sortOrderString =
          "c.date_pin_clicked DESC, ifnull(s.session_type,0) DESC, p.display_date_last_login DESC"
        break

      case "alphabet":
        sortOrderString =
          "if(c.date_pin_clicked is null,0,1) DESC, if(c.date_pin_clicked is not null,u.user_name,0) $sort, u.user_name $sort"
        break

      case "lastLogin":
        sortOrderString =
          "if(c.date_pin_clicked is null,0,1) DESC, if(c.date_pin_clicked is not null,p.display_date_last_login,0) $sort, ifnull(session_type_sort,0) $sort, p.display_date_last_login $sort"
        break

      case "nextLogin":
        sortOrderString =
          "if(c.date_pin_clicked is null,0,1) DESC, if(c.date_pin_clicked is not null,p.date_next_online,0) $sort, p.date_next_online $sort"
        break

      case "mySession":
        sortOrderString =
          "if(c.date_pin_clicked is null,0,1) DESC, if(c.date_pin_clicked is not null,c.date_last_session,0) $sort, c.date_last_session $sort"
        break

      case "rm8511":
        //RM8511 same order by as rm2672 in performerDAO
        sortOrderString = ` CASE WHEN s.break_mode = 0 AND (s.hidden_key IS NULL OR s.hidden_key = '') AND s.session_type IN (115,120,135) THEN 1
                    WHEN s.break_mode = 0 AND (s.hidden_key IS NULL OR s.hidden_key = '') AND s.session_type IN (110) THEN 2
                    WHEN s.break_mode = 0 AND (s.hidden_key IS NULL OR s.hidden_key = '') AND s.session_type IN (125,130) THEN 3
                    ELSE 4 END ASC,
                    num_viewers_sort DESC,
                    in_bandwidth DESC,
                    p.display_date_last_login DESC`
        break

      case "session_type":
      case "num_viewers":
      case "component_bit":
      case "break_mode":
      case "freechat_mode":
      case "total_free_chat":
      case "hidden_key":
      case "rate_id":
        sortOrderString = "s.$order_by $sort"
    }

    if (!sortOrderString) {
      return ""
    }

    return " ORDER BY " + sortOrderString
  }

  public async getFavoriteByContactID(contact_id: number) {
    try {
      let sql = `SELECT u.user_id, u.user_name, c.favorite_score 
               FROM vc_user u, vc_contact c 
               WHERE u.user_status = 1 
               AND u.user_type < 210 
               AND u.user_id = c.user_id 
               AND c.contact_id = ? 
               AND c.favorite_score >= 1`

      const results = await this.query({
        sql: sql,
        values: [contact_id],
      })
      const favorites = results as any
      logger.info("ContactDAO->getFavoriteByContactID")
      logger.info(favorites)
      if (favorites.length > 0) return favorites
      else return {}
    } catch (error) {
      logger.error("ContactDAO->getFavoriteByContactID->error")
      logger.error(error)
    }
  }

  public async getTotal(user_id: number, notification_flag: number) {
    try {
      let sql = `SELECT COUNT(*) count 
                 FROM ${TABLE} c, vc_user u, vc_performer p
                 WHERE c.favorite_score >= 1
                 AND c.user_id = ?
                 AND c.contact_id = u.user_id
                 AND u.user_status = 1
                 AND u.user_id = p.user_id`

      if (notification_flag === 1) {
        sql += "AND c.login_notice_flag = 1 "
      }

      const results = (await this.query({
        sql: sql,
        values: [user_id],
      })) as any
      logger.info("ContactDAO->getTotal")
      logger.info(results)
      if (results.length > 0) return results[0]
      return {}
    } catch (error) {
      logger.error("ContactDAO->getTotal->error")
      logger.error(error)
    }
  }

  public async getTotalContactID(user_id: number) {
    if (!user_id) return 0

    try {
      const sql = `SELECT count(*) count
                FROM vc_contact c, vc_user u 
                WHERE u.user_id = c.user_id 
                AND u.user_status = 1 
                AND c.favorite_score >= 1 
                AND c.contact_id = ?`
      const results = (await this.query({
        sql: sql,
        values: [user_id],
      })) as any
      logger.info("ContactDAO->getTotalContactID")
      logger.info(results)
      if (results.length > 0) return results[0].count
      return 0
    } catch (error) {
      logger.error("ContactDAO->getTotalContactID->error")
      logger.error(error)
    }
  }

  public async getFavoriteFromID(user_id: number, contact_id: number) {
    try {
      let sql = `SELECT contact_id, favorite_score, date_last_session
                 FROM ${TABLE}
                 WHERE user_id = ?
                 AND contact_id = ?`

      const results = (await this.query({
        sql: sql,
        values: [user_id, contact_id],
      })) as any

      logger.info("ContactDAO->getFavoriteFromID")
      logger.info(results)
      if (results.length > 0) return results[0]
      return {}
    } catch (error) {
      logger.error("ContactDAO->getFavoriteFromID->error")
      logger.error(error)
    }
  }

  public async removeFavorite(user_id: number, contact_id: number) {
    try {
      const result = (await this.query({
        sql: `UPDATE ${TABLE} SET favorite_score = 0 WHERE user_id = ? AND contact_id = ? `,
        values: [user_id, contact_id],
      })) as any
      logger.info("ContactDAO removeFavorite result")
      logger.info(result)
      if (result.affectedRows) return result.affectedRows
    } catch (e) {
      logger.error("ContactDAO removeFavorite DAO err")
      logger.error(e)
    }
  }

  public async setLoginNoticeFlag(
    user_id: number,
    contact_id: number,
    flag: boolean,
  ) {
    try {
      const result = (await this.query({
        sql: `UPDATE ${TABLE} SET login_notice_flag = ? WHERE user_id = ? AND contact_id = ?`,
        values: [flag, user_id, contact_id],
      })) as any
      logger.info("ContactDAO setLoginNoticeFlag result")
      logger.info(result)
      if (result.affectedRows) return result.affectedRows
    } catch (e) {
      logger.error("ContactDAO setLoginNoticeFlag DAO err")
      logger.error(e)
    }
  }

  public async getFavoritesFlag(performer_id: number, viewer_id: number) {
    try {
      const result = (await this.query({
        sql: `SELECT IF (favorite_score > 0, 1, 0) AS favorite_flag
                FROM ${TABLE} c
                WHERE c.user_id = ?
                AND c.contact_id = ?`,
        values: [viewer_id, performer_id],
      })) as any
      logger.info("ContactDAO->getFavoritesFlag")
      logger.info(result)
      if (result.length > 0) return result[0]["favorite_flag"] as number
      else return 0
    } catch (error) {
      logger.error("ContactDAO->getFavoritesFlag->error")
      logger.error(error)
    }
  }

  public async getChannelID(user_id: number, performer_name: string) {
    try {
      const sql = `SELECT
          c.contact_id user_id
          , u.user_name
          , u.user_type
          , c.login_notice_flag
          , s.session_type
          , s.channel_id
          , s.component_bit
          , s.break_mode
          , s.freechat_mode
          , s.total_free_chat
          , s.hidden_key
          , s.lovense_status
        FROM vc_contact c
        JOIN vc_user u ON (c.contact_id = u.user_id and u.user_status = 1)
        LEFT JOIN vc_active_session s ON (c.contact_id = s.user_id)
        WHERE c.user_id = ?
        AND u.user_name = ?
        AND c.favorite_score > 0
        AND (s.hidden_key IS NULL OR s.hidden_key = '')`

      const results = (await this.query({
        sql: sql,
        values: [user_id, performer_name],
      })) as any
      logger.info("ContactDAO->getChannelID")
      logger.info(results)
      if (results.length > 0) return results[0] as any
      return {}
    } catch (error) {
      logger.error("ContactDAO->getChannelID->error")
      logger.error(error)
    }
  }
}
