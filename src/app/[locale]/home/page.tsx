import Home from "./home"
import { getUser } from "@/app/lib/auth"
import UserModel from "@/app/model/userModel"
import ActiveSessionModel from "@/app/model/activeSessionModel"
import CampaignModel from "@/app/model/campaignModel"
import ViewerHidePfModel from "@/app/model/viewerHidePfModel"
import { sortOnlinePerformer } from "@/app/lib/sortOnlinePerformer"
import { UserType } from "@/types/user"
import { DiscountRateType } from "@/types/campaign"
import { logger } from "@/app/lib/logger"
import { getSiteDetail } from "@/app/lib/whitelabel"
import { addPickupPerformers } from "@/app/lib/pickupPerformerHelper"
import PerformerModel from "@/app/model/performerModel"
import type { FavoriteCountColumn } from "@/types/onlinePerformer"
import {
  getVauthCookie,
  setS2SIDCookie,
  setWlTrackingCookie,
  getLastLoginCookie,
  setLastLoginCookie,
} from "@/app/lib/util"
import "./home.scss"

export default async function Page(props: {
  params: Promise<{ locale: string }>
}) {
  const params = await props.params

  const { locale } = params

  logger.info("home")
  const loginUser = (await getUser()) as UserType

  // get all performer list
  //let [allPerformers, activeAllPerformersCount, allPerformersCount] =
  //  await new ActiveSessionModel().getAllPerformers()

  // Ensure every performer has a hidden_key property
  //allPerformers = allPerformers.map((p: any) => ({
  //  ...p,
  //  hidden_key: p.hidden_key ?? "",
  //}))

  // get online performer list
  let [onlinePerformers, activeOnlinePerformersCount, onlinePerformersCount] =
    await new ActiveSessionModel().getOnlinePerformers()
  onlinePerformers = await sortOnlinePerformer(onlinePerformers, loginUser)

  // Ensure every performer has a hidden_key property
  onlinePerformers = onlinePerformers.map((p: any) => ({
    ...p,
    hidden_key: p.hidden_key ?? "",
  }))

  // check login user has test_flag
  // this flag is used at Hatsunori and discountLabel
  let tester = false
  let user = {} as UserType
  if (Object.keys(loginUser).length > 0) {
    user = (await new UserModel().getUserByID(
      loginUser.user_id as number,
    )) as UserType
    if (user.test_flag) tester = true
  }

  // get hide performer lists
  let viewerHidePfs = []
  let total = 0
  let hidePfs = []
  if (user && user.user_type === 206) {
    ;[total, viewerHidePfs] = await new ViewerHidePfModel().searchByUserId(
      user,
      true,
    )
    logger.info("home->searchByUserId")
    logger.info(total)
    logger.info(viewerHidePfs)

    if (viewerHidePfs.length > 0) {
      for (let val of viewerHidePfs) {
        hidePfs.push(val.performer_name)
      }
    }
    logger.info(hidePfs)
  }

  // update lastLogin cookie
  const updateLastLogin = async () => {
    "use server"

    const vauthCookie = await getVauthCookie()
    if (vauthCookie) {
      const lastLoginCookie = await getLastLoginCookie()
      if (!lastLoginCookie) {
        await setLastLoginCookie()
      }
    }
  }

  const handleAddPickupPerformers = async () => {
    "use server"
    return addPickupPerformers(loginUser)
  }

  const getPopularFavoriteCountPerformers = async (
    favoriteColumn: FavoriteCountColumn = "fav_count_7day",
  ) => {
    "use server"
    const performerModel = new PerformerModel()
    return performerModel.getPopularFavoriteCountPerformers(favoriteColumn)
  }

  // get whitelabel config via api
  const whitelabel = await getSiteDetail()

  // get banners and campaign info only for Dxlive
  let banners = []
  let campaigns = {} as DiscountRateType

  if (!whitelabel?.site?.whitelabel) {
    const campaignModel = new CampaignModel()
    banners =
      locale === "ja" ? await campaignModel.getBanners(user as UserType) : []
    campaigns = (await campaignModel.getHatsunoriParams(
      tester,
    )) as DiscountRateType
  }

  return (
    <Home
      loginUser={user as UserType}
      locale={locale}
      onlinePerformers={onlinePerformers}
      //allPerformers={allPerformers}
      user_test_flag={tester}
      viewerHidePfs={JSON.stringify(hidePfs)}
      addPickupPerformers={handleAddPickupPerformers}
      getPopularFavoriteCountPerformers={getPopularFavoriteCountPerformers}
      setS2SIDCookie={setS2SIDCookie}
      setWlTrackingCookie={setWlTrackingCookie}
      updateLastLogin={updateLastLogin}
      banners={banners}
      campaigns={campaigns}
      whitelabel={whitelabel}
    />
  )
}
