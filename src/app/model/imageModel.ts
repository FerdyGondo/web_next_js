import { logger } from "@/app/lib/logger"
import ViewerModel from "./viewerModel"
import MileagePromoModel from "./mileagePromoModel"
import { FETCH_TIMEOUT } from "../conf/config"

// https://developer.mozilla.org/en-US/docs/Web/API/AbortSignal/timeout_static
// use timeout to fetch
export default class imageModel {
  public async saveImage(user_id: number, bodyFormData: any) {
    bodyFormData.append("user_id", user_id.toString())

    try {
      let url = `${process.env.NEXT_PUBLIC_IMAGE_API}/saveViewer`
      logger.info("saveImage bodyFormData ")
      logger.info(bodyFormData)
      console.log("bodyFormData", bodyFormData)
      const res = await fetch(url, {
        method: "POST",
        body: bodyFormData,
        signal: AbortSignal.timeout(FETCH_TIMEOUT), // 10sec timeout
      })
      logger.info("saveImage res ", res.ok)
      logger.info(res)
      console.log(res)

      // There ia a case that viewer complete his profile first and then upload image.
      // In this case, need to checkProfile and call giveMileage
      if (res.ok) {
        const complete_profile = await new ViewerModel().checkProfile(user_id)
        logger.info("ImageModel->saveImage->res.ok->checkProfile")
        logger.info(complete_profile)
        if (complete_profile) {
          new MileagePromoModel().giveMileage(
            user_id as number,
            "complete_profile",
          )
        }
      }

      return res
    } catch (e) {
      logger.error("saveImage error: ")
      logger.error(e)
    }
  }
}

//Developer's Note please ignore:
// const imageDAO = new ImageDAO("MASTER")
// await imageDAO.deleteOldThumbnail(user_id)
// const res = await imageDAO.setAsThumbnail(image_id)
