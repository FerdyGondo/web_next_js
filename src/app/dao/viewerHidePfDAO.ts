import DAO from "./dao"
import { ViewerHidePfType } from "@/types/viewerHidePf"
import { logger } from "@/app/lib/logger"

type searchParamType = {
  user_id?: number
  viewer_hide_pf_id?: number
  performer_id?: number
  status?: number
  limit?: number
  offset?: number
}

const TABLE = "vc_viewer_hide_pf"
export default class ViewerHidePfDAO extends DAO {
  constructor(db: string) {
    super(db, TABLE)
  }

  public async search(params: searchParamType, total_row_count?: boolean) {
    try {
      let sql = `SELECT 
                  h.viewer_hide_pf_id,
                  h.performer_id,
                  h.performer_name,
                  h.user_id,
                  h.status `

      if (total_row_count) {
        sql = `SELECT count(h.viewer_hide_pf_id) as total_row `
      }

      sql += `FROM ${TABLE} h
              INNER JOIN vc_user u ON u.user_id = h.performer_id
              WHERE u.user_status = 1
              AND u.user_type = 210`

      const values = Array()
      if (params?.user_id) {
        sql += " AND h.user_id = ?"
        values.push(params?.user_id)
      }

      if (params?.viewer_hide_pf_id) {
        sql += " AND h.viewer_hide_pf_id = ?"
        values.push(params?.viewer_hide_pf_id)
      }

      if (params?.performer_id) {
        sql += " AND h.performer_id = ?"
        values.push(params?.performer_id)
      }

      if (params?.status) {
        sql += " AND h.status = ?"
        values.push(params?.status)
      }

      if (total_row_count) {
        sql += " ORDER BY h.date_modified DESC"
        if (params.limit) {
          const offset = params.offset ? params.offset : 0
          sql += ` LIMIT ${offset}, ${params.limit}`
        }
      }

      const results = await this.query({
        sql: sql,
        values: values,
      })

      const viewerHidePfs = results as ViewerHidePfType[]
      if (viewerHidePfs.length > 0)
        return total_row_count ? viewerHidePfs[0].total_row : viewerHidePfs
      else return {}
    } catch (error) {
      logger.error("ViewerHidePfDAO->search->error")
      logger.error(error)
    }
  }
}
