import "./vw-profile.scss"
import { getUser } from "@/app/lib/auth"
import ProfileContent from "./profileContent"
import { UserType } from "@/types/user"
import UserCategoryModel from "@/app/model/userCategoryModel"
import ViewerModel from "@/app/model/viewerModel"
import { ViewerType } from "@/types/viewer"
import imageModel from "@/app/model/imageModel"
import UserModel from "@/app/model/userModel"
import ScreenNameModel from "@/app/model/screenNameModel"
import { logger } from "@/app/lib/logger"
import { updateLoginDate } from "@/app/lib/auth"
import {
  setVauthCookie,
  setLastLoginCookie,
  deleteCookieForChangeScreenName,
} from "@/app/lib/util"

export default async function Profile(props: {
  params: Promise<{ locale: string }>
}) {
  const params = await props.params

  const { locale } = params

  const loginUser = (await getUser(true)) as UserType
  const user_name = loginUser.user_name as string

  const viewer = (await new ViewerModel().getViewer(
    loginUser.user_id as number,
  )) as ViewerType
  logger.info("Profile viewer", viewer)

  const userCategories: any = await new UserCategoryModel().getUserCategories(
    loginUser.user_id as number,
  )
  logger.info("Profile userCategories", userCategories)

  const getLivingArea = () => {
    if (userCategories && Object.keys(userCategories).length > 0) {
      return userCategories.filter(
        (item: { category_domain: string }) =>
          item.category_domain === "living_area",
      )
    }
  }

  const getMarriedStatus = () => {
    if (userCategories && Object.keys(userCategories).length > 0) {
      return userCategories.filter(
        (item: { category_domain: string }) =>
          item.category_domain === "marriage_status",
      )
    }
  }

  const getIncome = () => {
    if (userCategories && Object.keys(userCategories).length > 0) {
      return userCategories.filter(
        (item: { category_domain: string }) =>
          item.category_domain === "income",
      )
    }
  }

  const getLanguage = () => {
    let temp: any = []
    if (userCategories && Object.keys(userCategories).length > 0) {
      for (let i = 0; i < userCategories.length; i++) {
        if (userCategories[i].category_domain === "language")
          temp = [...temp, userCategories[i]]
      }
      return temp
    }
  }

  const btnSaveHandle = async (
    saveParams: [],
    deleteParams: [],
    userParams: any,
  ) => {
    "use server"

    const userCategoryModel = new UserCategoryModel()
    const viewerModel = new ViewerModel()

    await userCategoryModel.delete(loginUser.user_id as number, deleteParams)
    await userCategoryModel.save(loginUser.user_id as number, saveParams)

    const updated_vw_categories: any =
      await userCategoryModel.getUserCategories(loginUser.user_id as number)
    logger.info("Profile updated_vw_categories", updated_vw_categories)

    return viewerModel.updateProfile(
      updated_vw_categories,
      loginUser.user_id as number,
      userParams,
    )
  }

  const saveImage = async (imageFile: {}) => {
    "use server"
    const res = await new imageModel().saveImage(
      loginUser.user_id as number,
      imageFile,
    )
    return res?.ok
  }

  const changeScreenName = async (screenName: string) => {
    "use server"

    await deleteCookieForChangeScreenName()

    const user = await updateLoginDate(
      screenName,
      loginUser.master_user_id as number,
    )

    if (user) {
      // bake cookies
      await setVauthCookie(user)
      await setLastLoginCookie()
    }
  }

  const addNewScreenName = async (newScreenName: string) => {
    "use server"

    logger.info("addNewScreenName")
    logger.info(newScreenName)
    const response = await new ScreenNameModel().addNewScreenName(
      newScreenName,
      loginUser.user_id as number,
    )
    logger.info("addNewScreenName response")
    logger.info(response)

    return response
  }

  return (
    <ProfileContent
      locale={locale}
      user_name={user_name}
      viewer={viewer}
      living_area={getLivingArea()}
      marriage_status={getMarriedStatus()}
      income={getIncome()}
      language={getLanguage()}
      btnSaveHandle={btnSaveHandle}
      saveImage={saveImage}
      changeScreenName={changeScreenName}
      addNewScreenName={addNewScreenName}
    />
  )
}
