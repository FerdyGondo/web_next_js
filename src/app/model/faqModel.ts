import { redisSet, redisGet } from "@/app/lib/redis"
import FaqDAO from "../dao/faqDAO"

const PREFIX = "Faq"
const CACHE_EXPIRED = 120

export default class FaqModel {
  public async getFaq(site: string) {
    const cacheName = `${PREFIX}_${site}`

    const data = await redisGet(cacheName)
    if (data) {
      return data
    } else {
      const faqDAO = new FaqDAO("SLAVE")
      const faq = await faqDAO.getFaq(site)
      if (faq) redisSet(cacheName, faq, CACHE_EXPIRED)
      return faq
    }
  }
}
