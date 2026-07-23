import DAO from "./dao"
import { OnlinePerformerType } from "@/types/onlinePerformer"
import type { FavoriteCountColumn } from "@/types/onlinePerformer"
import { logger } from "@/app/lib/logger"

const TABLE = "vc_fav_count"

export default class FavoriteCountDAO extends DAO {
  public static readonly POPULAR_FAV_COUNT_MIN = 25

  constructor(db: string) {
    super(db, TABLE)
  }

  /**
   * Popular list derived from a chosen vc_fav_count column (>= 25).
   * Matches the provided SQL shape (joins user / performer / active session),
   * but swaps which favorites column is used for filtering + sorting.
   */
  public async getPopularFavoriteCountPerformers(
    favoriteColumn: FavoriteCountColumn = "fav_count_7day",
  ) {
    // SQL identifiers (column names) cannot be parameterized with `?`.
    // We whitelist allowed columns to avoid SQL injection.
    const safeColumn: FavoriteCountColumn = (() => {
      switch (favoriteColumn) {
        case "fav_count":
        case "fav_count_1day":
        case "fav_count_3day":
        case "fav_count_7day":
        case "fav_count_30day":
          return favoriteColumn
        default:
          return "fav_count_7day"
      }
    })()

    try {
      const results = await this.query({
        sql: `
          SELECT
            fc.contact_id AS user_id,
            fc.${safeColumn} AS fav_count_selected,
            u.user_name,
            u.test_flag,
            u.site_id,
            CEILING(TIMESTAMPDIFF(HOUR, u.date_first_login, NOW()) / 24) AS active_days,
            p.categories,
            p.days_logged_in,
            p.thumbnail_message,
            p.age,
            p.height,
            p.display_date_last_login,
            s.channel_id,
            s.hidden_key,
            s.session_type,
            s.component_bit,
            s.lovense_status,
            IF(s.lovense_expire_date >= NOW(), 1, 0) AS lovense_in_use,
            s.freechat_mode,
            s.num_viewers,
            s.free_viewer_count,
            s.rate_id,
            s.free_session_time,
            FLOOR(
              TIME_TO_SEC(
                TIMEDIFF(
                  NOW(),
                  IF(s.time_2shot_started > 0, s.time_2shot_started, NULL)
                )
              ) / 60
            ) AS two_shot_minutes
          FROM (
            SELECT contact_id, ${safeColumn}
            FROM vc_fav_count
            WHERE ${safeColumn} >= ${FavoriteCountDAO.POPULAR_FAV_COUNT_MIN}
          ) fc
          JOIN vc_user u ON fc.contact_id = u.user_id
          JOIN vc_performer p ON fc.contact_id = p.user_id
          LEFT JOIN vc_active_session s
                 ON fc.contact_id = s.user_id
                AND s.break_mode = 0
                AND (s.hidden_key IS NULL OR s.hidden_key = '')
          WHERE u.user_status = 1
            AND u.user_type = 210
            AND u.site_id = 1000048
            AND p.categories NOT LIKE '%9906%'
            AND u.date_first_login <> '0000-00-00 00:00:00'
            AND (s.session_type IS NOT NULL OR p.categories NOT LIKE '%9925%')
          ORDER BY
            CASE WHEN s.session_type IS NOT NULL THEN 1 ELSE 0 END DESC,
            fc.${safeColumn} DESC,
            user_id DESC
          LIMIT 40
        `,
        values: [],
      })

      const performers = results as OnlinePerformerType[]
      if (performers.length > 0) return performers
      return []
    } catch (error) {
      logger.error("FavoriteCountDAO->getPopularFavoriteCountPerformers->error")
      logger.error(error)
      return []
    }
  }
}
