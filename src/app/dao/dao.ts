import type Mysql from "mysql2/promise"
import { getConnection } from "./database"
import { DBS } from "@/app/conf/database"
import { logger } from "@/app/lib/logger"

type INSERTTYPE = {
  fieldCount?: number
  affectedRows?: number
  insertId?: number
  info?: string
  serverStatus?: number
  warningStatus?: number
  changedRows?: number
}

class DAO {
  protected table: string
  protected pool: Mysql.Pool
  protected conn: any

  public constructor(db: string = "SLAVE", table: string) {
    this.pool = getConnection(db as keyof typeof DBS)
    this.table = table

    /*this.pool.on('connection', connection => {
      connection.query("select now()", (err: any, result: any) => {
        logger.info('display now() from DB')
        logger.info(result)
      })
    })*/
  }

  public async query({ sql, values }: { sql: string; values: Array<any> }) {
    try {
      logger.info("dao->query")
      const connection = this.conn ? this.conn : await this.pool.getConnection()
      logger.info("dao->query->getConnection")
      const results = await connection.execute(sql, values)
      logger.info("dao->query->getConnection->execute")
      if (this.conn) {
        this.pool.releaseConnection(connection)
      } else {
        connection.release()
      }
      return results[0]
    } catch (error) {
      return { error }
    }
  }

  /**
   *
   * @param keies: {}
   * @param params: {}
   * @returns
   */
  public async update(keies: {}, params: {}) {
    const values = Array()
    const updateString = Object.entries(params)
      .reduce((str, [p, val]) => {
        if (val === "now()") {
          return `${str}${p} = now(), `
        } else {
          values.push(val)
          return `${str}${p} = ?, `
        }
      }, "")
      .slice(0, -2)

    const whereString = Object.entries(keies)
      .reduce((str, [p, val]) => {
        values.push(val)
        return `${str}${p} = ? AND `
      }, "")
      .slice(0, -4)

    const sql = `UPDATE ${this.table}
                 SET ${updateString}
                 WHERE ${whereString}`
    try {
      const results = this.conn
        ? await this.conn.query(sql, values)
        : await this.query({
            sql: sql,
            values: values,
          })
      logger.info(`DAO->update`)
      logger.info(results)
      return this.conn ? (results[0] as any) : (results as any)
    } catch (error) {
      logger.error(`DAO->update->error`)
      logger.error(sql)
      logger.error(values)
      logger.error(error)
      return false
    }
  }

  /**
   *
   * @param params: {}
   * @returns
   */
  public async insert(params: {}) {
    const values = Array()
    const keyString = Object.entries(params)
      .reduce((str, [p, val]) => {
        return `${str}${p}, `
      }, "")
      .slice(0, -2)

    const valueString = Object.entries(params)
      .reduce((str, [p, val]) => {
        if (
          val === "now()" ||
          (typeof val === "string" && val.substr(0, 3) === "now")
        ) {
          return `${str}${val}, `
        } else {
          values.push(val)
          return `${str}?, `
        }
      }, "")
      .slice(0, -2)

    logger.info("DAO->insert")
    logger.info(keyString)
    logger.info(valueString)
    logger.info(values)

    const sql = `INSERT INTO ${this.table}
                 (${keyString})
                 VALUES (${valueString})`
    try {
      const results = this.conn
        ? await this.conn.query(sql, values)
        : await this.query({
            sql: sql,
            values: values,
          })
      logger.info(`DAO->insert`)
      logger.info(results)
      return this.conn ? (results[0] as INSERTTYPE) : (results as INSERTTYPE)
    } catch (error) {
      logger.error(`DAO->insert`)
      logger.error(sql)
      logger.error(values)
      logger.error(error)
      return false
    }
  }

  /**
   *
   * @param keies: {}
   * @param fields: []
   * @returns
   */
  public async select(keies: {}, fields?: Array<any> | any) {
    let selectString = " * "
    if (fields?.length > 0) {
      selectString = fields
        .reduce((str: any, v: any) => {
          return `${str}${v}, `
        }, "")
        .slice(0, -2)
    }

    const values = Array()
    const whereString = Object.entries(keies)
      .reduce((str, [p, val]) => {
        values.push(val)
        return `${str}${p} = ? AND `
      }, "")
      .slice(0, -4)

    const sql = `SELECT ${selectString}
                 FROM ${this.table}
                 WHERE ${whereString}`

    try {
      const results = await this.query({
        sql: sql,
        values: values,
      })
      const user = results as {} | any
      return user[0]
    } catch (error) {
      logger.error(`DAO->select->error`)
      logger.error(sql)
      logger.error(values)
      logger.error(error)
    }
  }

  public async getFoundRow() {
    try {
      const results = await this.query({
        sql: "select FOUND_ROWS() as total",
        values: [],
      })
      const foundRow = results as {} | any
      return foundRow[0]
    } catch (error) {
      return { error }
    }
  }

  public async transactionQuery(sql: string, values: []) {
    try {
      const results = await this.conn.query(sql, values)
      logger.info(`DAO->transactionQuery`)
      logger.info(results)
      return results
    } catch (error) {
      logger.error(`DAO->transactionQuery->error`)
      logger.error(error)
    }
  }

  public async beginTransaction() {
    logger.info("DAO->beginTransaction")
    const conn = this.conn ? this.conn : await this.pool.getConnection()
    try {
      await conn.beginTransaction()
      this.conn = conn
    } catch (error) {
      logger.error(`DAO->beginTransaction->error`)
      logger.error(error)
      return { error }
    }
  }

  public async rollBack() {
    logger.info("DAO->rollback")
    try {
      await this.conn.rollback()
    } catch (error) {
      logger.error(`DAO->rollback->error`)
      logger.error(error)
      return { error }
    } finally {
      this.conn.release()
    }
  }

  public async commit() {
    logger.info("DAO->commit")
    try {
      await this.conn.commit()
    } catch (error) {
      logger.error(`DAO->commit->error`)
      logger.error(error)
      return { error }
    } finally {
      this.conn.release()
    }
  }

  public async release() {
    logger.info("DAO->release")
    try {
      await this.conn.release()
    } catch (error) {
      logger.error(`DAO->release->error`)
      logger.error(error)
      return { error }
    } finally {
      this.conn.release()
    }
  }
}

export default DAO
