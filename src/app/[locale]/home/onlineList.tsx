"use client"

import { useState, useEffect, useRef } from "react"
import { useTranslations } from "next-intl"
import { useSearchParams } from "next/navigation"
import Thumbnail from "./thumbnail"
import Listview from "./listview"
import { UserType } from "@/types/user"
import {
  OnlinePerformerType,
  type FavoriteCountColumn,
} from "@/types/onlinePerformer"
import { DiscountRateType } from "@/types/campaign"
import { useFilterSearchContext } from "../../providers/filterSearch"
import { filterSearch, filterCheck } from "../../lib/filterSearch"
import { PROMO_VIEWER } from "@/app/conf/config"

export default function OnlineList({
  loginUser,
  locale,
  onlinePerformers,
  thumbnailView,
  setThumbnailView,
  //allPerformers,
  campaigns,
  user_test_flag,
  viewerHidePfs,
  addPickupPerformers,
  getPopularFavoriteCountPerformers,
  whitelabel,
}: {
  loginUser: UserType
  locale: string
  onlinePerformers: OnlinePerformerType[]
  thumbnailView: boolean
  setThumbnailView: Function
  //allPerformers: OnlinePerformerType[]
  campaigns: DiscountRateType
  user_test_flag: boolean
  viewerHidePfs: string
  addPickupPerformers: Function
  getPopularFavoriteCountPerformers: (
    favoriteColumn?: FavoriteCountColumn,
  ) => Promise<OnlinePerformerType[]>
  whitelabel: any
}) {
  const {
    pfSearch,
    pfSearchText,
    favorite,
    favoriteCount,
    searchLoading,
    filterState,
    setSearchLoading,
    toggleFilter,
    clearFilter,
  } = useFilterSearchContext()

  const RefpfSearchText = useRef("")
  const [filteredActiveSessions, setFilterd] = useState(onlinePerformers)
  const [isAddingPerformers, setIsAddingPerformers] = useState(false)

  const t = useTranslations("onlineList")
  const f = useTranslations("Favorite")

  const searchParams = useSearchParams()
  const coupon = searchParams?.get("coupon")

  useEffect(() => {
    if (pfSearch && pfSearchText) searchByName()
    if (coupon === "1" && !filterState.couponOk) {
      toggleFilter("couponOk")
    }

    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  useEffect(() => {
    if (pfSearch) {
      if (searchLoading) {
        console.log("PF Search")
        console.log(pfSearchText)
        // performer search by name
        searchByName()

        if (filterCheck(filterState) !== 0) {
          console.log("Tag clear")
          clearFilter()
        }
      }
    } else if (favorite && Object.keys(loginUser).length > 0) {
      if (searchLoading) {
        console.log("FAvorite Search")
        getFavorite()

        if (filterCheck(filterState) !== 0) {
          console.log("Tag clear")
          clearFilter()
        }
      }
    } else if (favoriteCount) {
      if (searchLoading) {
        console.log("Favorite Count Search")
        getFavoriteCount()

        if (filterCheck(filterState) !== 0) {
          console.log("Tag clear")
          clearFilter()
        }
      }
      //} else if (filterCheck(filterState) !== 0) {
      //  console.log("Filter Search allPerformers")
      //  console.log(filterState)
      //  const filterResult = filterSearch(filterState, allPerformers)
      //  setFilterd(filterResult)
    } else {
      console.log("Filter Search onlinePerformers")
      console.log(filterState)
      const filterResult = filterSearch(filterState, onlinePerformers)
      setFilterd(filterResult)
    }

    if (RefpfSearchText.current !== pfSearchText) {
      RefpfSearchText.current = pfSearchText
    }

    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [
    pfSearch,
    pfSearchText,
    favorite,
    favoriteCount,
    searchLoading,
    filterState,
  ])

  const searchByName = async () => {
    // http://redmine.vc/issues/16545
    // use fetch api instead of activeSessionModelSearchByName
    const response = await fetch(
      "/api/activeSession/searchByName?searchText=" + pfSearchText,
    )
    const data = await response.json()
    setFilterd(data as OnlinePerformerType[])
    setSearchLoading(false)
  }

  const getFavorite = async (noCache: boolean = false) => {
    // http://redmine.vc/issues/16545
    // use fetch api instead of contactModelGetFavorite
    let url = "/api/contact/getFavorite?noCache=false"
    if (noCache) {
      url = "/api/contact/getFavorite?noCache=true"
    }
    const response = await fetch(url)
    const data = await response.json()
    setFilterd(data as OnlinePerformerType[])
    setSearchLoading(false)
  }

  const getFavoriteCount = async () => {
    const data = await getPopularFavoriteCountPerformers()
    setFilterd(data as OnlinePerformerType[])
    setSearchLoading(false)
  }

  // Determine if there are no favorites for a promo viewer with a valid login
  const hasNoFavorites =
    favorite &&
    Object.keys(loginUser).length > 0 &&
    loginUser.user_type === PROMO_VIEWER &&
    filteredActiveSessions.length === 0

  // Handles adding pickup performers to favorites and refreshes the favorite list
  const handleAddPerformers = async () => {
    setIsAddingPerformers(true)
    try {
      await addPickupPerformers()
      await getFavorite(true)
    } catch (error) {
      console.error("Failed to add performers:", error)
    } finally {
      setIsAddingPerformers(false)
    }
  }

  return (
    <>
      {searchLoading ? (
        "Loading...."
      ) : filteredActiveSessions.length === 0 ? (
        hasNoFavorites ? (
          <div className="error-box">
            <p>{f("AddRecommendedGirls")}</p>
            <button
              className="btn-action"
              disabled={isAddingPerformers}
              onClick={handleAddPerformers}
            >
              {isAddingPerformers ? "Loading..." : f("FindPerformers")}
            </button>
          </div>
        ) : (
          <div className="error-box">{t("noperformer")}</div>
        )
      ) : thumbnailView ? (
        <ul id="online-thumbnail-sec" className="online-thumbnail-sec">
          <Thumbnail
            loginUser={loginUser}
            locale={locale}
            onlinePerformers={filteredActiveSessions}
            campaigns={campaigns}
            user_test_flag={user_test_flag}
            viewerHidePfs={viewerHidePfs}
            whitelabel={whitelabel}
          />
        </ul>
      ) : (
        <ul id="list-view-layout-sec" className="list-view-layout-sec">
          <Listview
            loginUser={loginUser}
            locale={locale}
            onlinePerformers={filteredActiveSessions}
            campaigns={campaigns}
            user_test_flag={user_test_flag}
            viewerHidePfs={viewerHidePfs}
            whitelabel={whitelabel}
          />
        </ul>
      )}
    </>
  )
}
