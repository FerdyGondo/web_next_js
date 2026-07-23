"use client"

import { useState, useEffect, useCallback } from "react"
import { useSearchParams } from "next/navigation"
import OnlineList from "./onlineList"
import FilterTag from "./filterTag"
import Signup from "./signup"
import Coupon from "./coupon"
import Timesale from "./timesale"
import DeployRefresh from "./deployRefresh"
import ChannelBanner from "./channelBanner"
import SubNavigation from "./subNavigation"
import { OnlinePerformerType } from "@/types/onlinePerformer"
import { UserType } from "@/types/user"
import { DiscountRateType } from "@/types/campaign"
import { BannerType } from "@/types/banner"
import { ActiveTimesaleResponse } from "@/types/timesale"
import { setAffiPromoCode } from "@/app/lib/util"
import { useCampaignContext } from "@/app/providers/campaign"
import type { FavoriteCountColumn } from "@/types/onlinePerformer"
import {
  setLocalStorage,
  getLocalStorage,
  clearFavoriteLocalStorage,
  clearFavoriteCountLocalStorage,
} from "@/app/lib/storage"
import { PROMO_VIEWER } from "@/app/conf/config"

export default function Home({
  loginUser,
  locale,
  onlinePerformers,
  user_test_flag,
  viewerHidePfs,
  addPickupPerformers,
  getPopularFavoriteCountPerformers,
  setS2SIDCookie,
  setWlTrackingCookie,
  updateLastLogin,
  banners,
  campaigns,
  whitelabel,
}: {
  loginUser: UserType
  locale: string
  onlinePerformers: OnlinePerformerType[]
  user_test_flag: boolean
  viewerHidePfs: string
  addPickupPerformers: Function
  getPopularFavoriteCountPerformers: (
    favoriteColumn?: FavoriteCountColumn,
  ) => Promise<OnlinePerformerType[]>
  setS2SIDCookie: Function
  setWlTrackingCookie: Function
  updateLastLogin: Function
  banners: BannerType[]
  campaigns: DiscountRateType
  whitelabel: any
}) {
  const searchParams = useSearchParams()
  const s2s_id = searchParams?.get("s2s_id")
  const days = searchParams?.get("days")
  const wl_click_id = searchParams?.get("wl_click_id")
  const wl_origin = searchParams?.get("origin")

  const [thumbnailView, setThumbnailView] = useState(true)
  const [activeTimesale, setActiveTimesale] =
    useState<ActiveTimesaleResponse | null>(null)

  const { checkCampaignCookie } = useCampaignContext()
  const isLoggedIn = Object.keys(loginUser).length > 0
  const isPromoViewer = isLoggedIn && loginUser.user_type === PROMO_VIEWER
  const isWhitelabelSite = !!whitelabel?.site?.whitelabel
  const loginCampaignKey = isLoggedIn
    ? `${loginUser.user_id}:${loginUser.user_type}`
    : "guest"

  const getTimesaleData = useCallback(async () => {
    const response = await fetch("/api/timesale/active", {
      cache: "no-store",
    })
    const activeTimesale = (await response.json()) as ActiveTimesaleResponse

    setActiveTimesale(activeTimesale)
  }, [])

  const purchaseTimesalePoint = async (
    point: number,
    four_digits?: number,
    expDate?: string,
  ) => {
    const response = await fetch("/api/timesale/purchase", {
      method: "POST",
      body: JSON.stringify({ point, four_digits, expDate }),
    })

    if (!response.ok) return 0

    return (await response.json()) as number
  }

  useEffect(() => {
    if (s2s_id) setS2SIDCookie(s2s_id, Number(days))
    if (whitelabel?.site?.whitelabel && wl_click_id) {
      setWlTrackingCookie({
        wl_click_id,
        ...(wl_origin && { origin: wl_origin }),
      })
    }
    // http://redmine.vc/issues/15775
    // set affiPromoCode cooie from promo cookie only for guest user
    if (!isLoggedIn) {
      setAffiPromoCode()
    }

    ;(async () => {
      const currentThumbnailview = await getLocalStorage("thumbnailview")
      if (currentThumbnailview !== null) {
        setThumbnailView(currentThumbnailview)
      }
    })()

    if (!isLoggedIn) {
      clearFavoriteLocalStorage()
    }

    updateLastLogin()

    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  useEffect(() => {
    if (!isLoggedIn || isPromoViewer || isWhitelabelSite) {
      return
    }

    checkCampaignCookie()
  }, [
    checkCampaignCookie,
    isLoggedIn,
    isPromoViewer,
    isWhitelabelSite,
    loginCampaignKey,
  ])

  const scrollToSearchResult = () => {
    // this is for Safari.
    // https://stackoverflow.com/questions/24616322/mobile-safari-why-is-window-scrollto0-0-not-scrolling-to-0-0
    setTimeout(() => {
      window.scrollTo({
        top: -100,
        left: 0,
        behavior: "smooth",
      })
    }, 100)
  }

  const toggleViewStyle = () => {
    setThumbnailView(!thumbnailView)
    setLocalStorage("thumbnailview", !thumbnailView)
  }

  return (
    <main id="home-page">
      <DeployRefresh loginUser={loginUser} />
      <Coupon locale={locale} />
      <ChannelBanner
        loginUser={loginUser}
        locale={locale}
        banners={banners}
        campaigns={campaigns}
        whitelabel={whitelabel}
      />
      {Object.keys(loginUser).length === 0 && (
        <Signup locale={locale} whitelabel={whitelabel} />
      )}
      <SubNavigation
        locale={locale}
        loginUser={loginUser}
        campaigns={campaigns}
        whitelabel={whitelabel}
        thumbnailView={thumbnailView}
        scrollToSearchResult={scrollToSearchResult}
        toggleViewStyle={toggleViewStyle}
      />
      <FilterTag />
      <OnlineList
        loginUser={loginUser}
        locale={locale}
        onlinePerformers={onlinePerformers}
        thumbnailView={thumbnailView}
        setThumbnailView={setThumbnailView}
        //allPerformers={allPerformers}
        campaigns={campaigns}
        user_test_flag={user_test_flag}
        viewerHidePfs={JSON.stringify(viewerHidePfs)}
        addPickupPerformers={addPickupPerformers}
        getPopularFavoriteCountPerformers={getPopularFavoriteCountPerformers}
        whitelabel={whitelabel}
      />
      {!!activeTimesale?.loginUser &&
        !!activeTimesale.showTimeSales &&
        !!activeTimesale.timesale &&
        activeTimesale.timesaleGoods.length > 0 && (
          <Timesale
            locale={locale}
            loginUser={activeTimesale.loginUser}
            show_time_sales={activeTimesale.showTimeSales}
            timesale={activeTimesale.timesale}
            timesaleGoods={activeTimesale.timesaleGoods}
            purchasePoint={purchaseTimesalePoint}
            isDxPlusActive={activeTimesale.isDxPlusActive}
          />
        )}
    </main>
  )
}
