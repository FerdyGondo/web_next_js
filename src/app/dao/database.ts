import mysql from "mysql2/promise"
import type Mysql from "mysql2/promise"
import { DBS } from "@/app/conf/database"
import { logger } from "@/app/lib/logger"

const connections = global as unknown as { [key: string]: Mysql.Pool }

export const getConnection = (DB: keyof typeof DBS) => {
  logger.info("database->getConnection")
  let pool = connections[DB]

  if (!pool) {
    logger.info("database->getConnection->No conn")
    const host = DBS[DB].HOST
    let id = 0
    if (host.length > 1) {
      id = Math.floor(Math.random() * host.length)
    }

    pool = mysql.createPool({
      host: host[id],
      port: 3306,
      database: DBS[DB].DATABASE,
      user: DBS[DB].USER,
      password: DBS[DB].PASS,
      waitForConnections: true,
      connectionLimit: 10,
      maxIdle: 10, // max idle connections, the default value is the same as `connectionLimit`
      idleTimeout: 60000, // idle connections timeout, in milliseconds, the default value 60000
      queueLimit: 0,
      enableKeepAlive: true,
      keepAliveInitialDelay: 0,
      dateStrings: ["DATETIME", "DATE"],
    }) as Mysql.Pool

    connections[DB] = pool
    logger.info("database->getConnection->createPool")

    let intervalID: NodeJS.Timeout
    const keepAlive = async () => {
      try {
        logger.info("keepAlive")
        const conn = await pool.getConnection()
        await conn.query("SELECT 1")
        conn.release()
      } catch (error) {
        clearInterval(intervalID)
        logger.error("keepAlive->error")
        logger.error(error)
      }
    }

    intervalID = setInterval(keepAlive, 59000) as NodeJS.Timeout // set interval 1sec less than idleTimeout
  }

  logger.info("database->getConnection->conn")
  return pool
}
