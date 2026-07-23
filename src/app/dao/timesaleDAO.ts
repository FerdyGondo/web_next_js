import DAO from "./dao"
import { TimesaleType, TimesaleGoodsType } from "@/types/timesale"
import { SalesType } from "@/types/sales"
import { logger } from "@/app/lib/logger"

const TABLE = "vc_timesale"
export default class TimesaleDAO extends DAO {
  constructor(db: string) {
    super(db, TABLE)
  }

  private isQueryError(results: unknown): results is { error: unknown } {
    return (
      results !== null &&
      typeof results === "object" &&
      "error" in results &&
      (results as { error?: unknown }).error !== undefined
    )
  }

  public async checkTimeSale(master_user_id: number) {
    try {
      const results = await this.query({
        sql: `
          SELECT tsu.user_id user_id, tsu.seen_date seen_date, ts.banner_duration duration, ts.goods_set_id
            ,tsu.goods_id goods_id, tsu.timesale_id timesale_id
            , ts.end_date
            , DATE_SUB(ts.end_date, INTERVAL banner_duration MINUTE) AS cutoff_time
            , IF(tsu.seen_date IS NULL && (NOW() < (DATE_SUB(ts.end_date, INTERVAL banner_duration MINUTE))), 1, 0) AS before_cutoff
            , IF(tsu.seen_date IS NULL, DATE_ADD(NOW(), INTERVAL ts.banner_duration MINUTE), tsu.seen_date) AS expire_date
            , NOW() AS curr_date
            , IF(IF(tsu.seen_date IS NULL, DATE_ADD(NOW(), INTERVAL ts.banner_duration MINUTE), tsu.seen_date) > NOW(), 1, 0) AS expire_vs_curr
            , target_loc
          FROM ${TABLE} ts, vc_timesale_user tsu
          WHERE tsu.user_id = ?
          AND ts.timesale_id = tsu.timesale_id
          AND ts.start_date < NOW()
          AND ts.end_date > NOW()
          AND ts.timesale_status = 1
          `,
        values: [master_user_id],
      })
      if (this.isQueryError(results)) {
        logger.error("TimesaleDAO->checkTimeSale->query error", results.error)
        return {}
      }
      const timesale = results as TimesaleType[]
      logger.info("TimesaleDAO->checkTimeSale")
      logger.info(timesale)
      if (Array.isArray(timesale) && timesale.length > 0) {
        const tsmenu = await this.getTimeSaleMenuInfo(
          timesale[0]?.goods_set_id as number,
        )
        timesale[0]["tsmenu"] = tsmenu
        timesale[0]["used"] = 0
        if ((timesale[0]?.goods_id as number) > 1) {
          timesale[0]["used"] = 1
        }

        return timesale[0]
      }
      return {}
    } catch (error) {
      logger.error("TimesaleDAO->checkTimeSale->error")
      logger.error(error)
    }
  }

  public async getTimeSaleMenuInfo(goods_set_id: number) {
    if (!goods_set_id) {
      return {}
    }

    try {
      const results = await this.query({
        sql: `SELECT 
                tgs.goods_set_id, TRIM(SUBSTRING_INDEX(tgs.name, '.', -1)) name, tgs.device_type, tgs.goods_id, tgs.price price_number,
                format(tgs.price, 0) price, 
                format(vgs.points,0) points, 
                format(tgs.org_price, 0) org_price, 
                format(tgs.org_points, 0) org_points, 
                if(tgs.org_price > 0, CONCAT('$', format(tgs.org_price, 0)), CONCAT(format(tgs.org_points, 0),'ポイント')) str_crossout
              FROM vc_timesale_goods_set tgs
                LEFT JOIN vc_goods vgs ON tgs.goods_id = vgs.goods_id
              WHERE goods_set_id = ?
              ORDER BY tgs.device_type, tgs.price`,

        values: [goods_set_id],
      })

      if (this.isQueryError(results)) {
        logger.error(
          "TimesaleDAO->getTimeSaleMenuInfo->query error",
          results.error,
        )
        return {}
      }
      const timesaleMenu = results as TimesaleGoodsType[]
      logger.info("TimesaleDAO->getTimeSaleMenuInfo")
      logger.info(timesaleMenu)
      return Array.isArray(timesaleMenu) && timesaleMenu.length > 0
        ? timesaleMenu
        : []
    } catch (error) {
      logger.error("TimesaleDAO->getTimeSaleMenuInfo->error")
      logger.error(error)
    }
  }

  public async updateTimeSale(master_user_id: number, params?: any) {
    //Get timesale_id from "checkTimeSale()"
    const chts = (await this.checkTimeSale(master_user_id)) as TimesaleType
    if (Object.keys(chts).length === 0) return 0

    const timesale_id = chts["timesale_id"]
    const duration = chts["duration"]
    const goods_set_id = chts["goods_set_id"]

    const values = []
    let sql = "UPDATE vc_timesale_user SET "

    if (params && params?.points > 0) {
      //現在実施中のTimesaleのgoods_set_id + points + device_type　から　goods_id を取得する

      const gdres = (await this.getTimeSaleGoodsId({
        goods_set_id: goods_set_id,
        points: params?.points,
        device_type: params?.device_type,
      })) as TimesaleGoodsType

      sql += " date_modified = now() "

      const goods_id = gdres["goods_id"]
      if (goods_id) {
        sql += ", goods_id = ?"
        values.push(goods_id)
      }

      let sales_id = params?.sales_id
      if (!params.sales_id && params.device_type === 1) {
        const sales_info = (await this.justSoldTimesale({
          user_id: params.user_id,
          goods_id: goods_id,
        })) as SalesType
        sales_id = sales_info?.sales_id
      }

      if (sales_id) {
        sql += ", sales_id = ?"
        values.push(sales_id)
      }
    } else {
      sql += " seen_date = date_add(now(), interval ? minute)"
      values.push(duration)
    }

    sql += ` WHERE user_id = ? AND timesale_id = ?`

    if (!params?.points) {
      sql += " AND seen_date is null"
    }

    values.push(master_user_id)
    values.push(timesale_id)

    try {
      const results = await this.query({
        sql: sql,
        values: values,
      })
      const updateTimesale = results as {} | any
      logger.info(`TimesaleDAO->updateTimesale`)
      logger.info(updateTimesale)
      return updateTimesale
    } catch (error) {
      logger.error("TimesaleDAO->updateTimeSale->error")
      logger.error(error)
    }
  }

  public async getTimeSaleGoodsId(params: any) {
    try {
      const results = await this.query({
        sql: `SELECT tgs.goods_set_id, tgs.goods_id, tgs.device_type, tgs.price, tgs.org_price, tgs.org_points
              FROM vc_timesale_goods_set tgs
                LEFT JOIN vc_goods gs on tgs.goods_id = gs.goods_id
              WHERE tgs.goods_set_id = ?
                AND gs.points = ?
                AND tgs.device_type = ? `,
        values: [params.goods_set_id, params.points, params.device_type],
      })

      const timesaleGoods = results as TimesaleGoodsType[]
      logger.info("TimesaleDAO->getTimeSaleGoodsId")
      logger.info(timesaleGoods)
      if (timesaleGoods.length > 0) {
        return timesaleGoods[0]
      } else {
        return {}
      }
    } catch (error) {
      logger.error("TimesaleDAO->getTimeSaleGoodsId->error")
      logger.error(error)
    }
  }

  public async justSoldTimesale(params: any) {
    try {
      const results = await this.query({
        sql: `SELECT sales_id, user_id, goods_id, points 
              FROM vc_sales
              WHERE user_id = ?
                AND goods_id = ?
                AND date_created > date_sub(now(), interval 1 minute) `,
        values: [params.user_id, params.goods_id],
      })

      const soldTimesale = results as SalesType[]
      logger.info("TimesaleDAO->justSoldTimesale")
      logger.info(soldTimesale)
      if (soldTimesale.length > 0) {
        return soldTimesale[0]
      } else {
        return {}
      }
    } catch (error) {
      logger.error("TimesaleDAO->justSoldTimesale->error")
      logger.error(error)
    }
  }

  public async getTimeSaleGoods() {
    try {
      const results = await this.query({
        sql: `SELECT ts.timesale_id, tsgs.goods_id,
                format(vcgs.points,0) points, 
                format(vcgs.price,0) price,
                format(tsgs.org_price,0) org_price,
                format(tsgs.org_points,0) org_points,
                format((tsgs.org_price-vcgs.price),0) discount,
                tsgs.goods_set_id
              FROM vc_goods vcgs, vc_timesale_goods_set tsgs
                RIGHT JOIN vc_timesale ts on ts.goods_set_id = tsgs.goods_set_id
              WHERE vcgs.goods_id = tsgs.goods_id
                AND vcgs.price = tsgs.price
                AND tsgs.goods_status = 1
                AND tsgs.device_type = 1
                AND ts.start_date < now()
                AND ts.end_date > now()
                AND ts.timesale_status = 1
              ORDER BY vcgs.points asc`,
        values: [],
      })

      if (this.isQueryError(results)) {
        logger.error(
          "TimesaleDAO->getTimeSaleGoods->query error",
          results.error,
        )
        return {}
      }
      const timesaleGoods = results as TimesaleGoodsType[]
      logger.info("TimesaleDAO->getTimeSaleGoods")
      logger.info(timesaleGoods)
      return Array.isArray(timesaleGoods) && timesaleGoods.length > 0
        ? timesaleGoods
        : []
    } catch (error) {
      logger.error("TimesaleDAO->getTimeSaleGoods->error")
      logger.error(error)
    }
  }
}
