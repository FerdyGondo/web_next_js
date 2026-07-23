import { logger } from "../lib/logger"
import DAO from "./dao"

const TABLE = "vc_goods"
export default class GoodsDAO extends DAO {
  constructor(db: string) {
    super(db, TABLE)
  }

  public async getWhitelabelFreeJoinGoods(site_id: number) {
    try {
      let sql = `
      SELECT
      goods_id,
      package_id,
      price,
      points,
      goods_type
      FROM ${TABLE} 
      WHERE site_id = ?
      AND goods_status = 1
      AND goods_type = 8`

      const results = await this.query({
        sql: sql,
        values: [site_id],
      })
      const goods = results as any
      logger.info("GoodsDAO->getWhitelabelFreeJoinGoods")
      logger.info(goods)
      if (goods.length > 0) return goods[0]
      else return {}
    } catch (error) {
      logger.error("GoodsDAO->getWhitelabelFreeJoinGoods->error")
      logger.error(error)
    }
  }

  public async getWhitelabelJoinGoods(site_id: number) {
    try {
      let sql = `
      SELECT
      goods_id,
      package_id,
      price,
      points,
      goods_type,
      points - (price / 2) as bonus
      FROM ${TABLE} 
      WHERE site_id = ?
      AND goods_status = 1
      AND goods_type in (1, 8)`

      const results = await this.query({
        sql: sql,
        values: [site_id],
      })
      const goods = results as any
      logger.info("GoodsDAO->getWhitelabelJoinGoods")
      logger.info(goods)
      if (goods.length > 0) return goods
      else return {}
    } catch (error) {
      logger.error("GoodsDAO->getWhitelabelJoinGoods->error")
      logger.error(error)
    }
  }
}
