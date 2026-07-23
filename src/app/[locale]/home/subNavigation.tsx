"use client"

import { useTranslations } from "next-intl"
import { UserType } from "@/types/user"
import { useFilterSearchContext } from "@/app/providers/filterSearch"
import { DiscountRateType } from "@/types/campaign"
import { SEARCH_FILTER_GUEST, SEARCH_FILTER_MEMBER } from "@/app/conf/config"
import { useKeenSlider } from "keen-slider/react"
import "keen-slider/keen-slider.min.css"
import { Useragent } from "@/app/lib/useragent"
import { setLocalStorage, LOCAL_PF_SEARCH_TEXT } from "@/app/lib/storage"
import { MouseEventHandler, useEffect, useRef, useState } from "react"
import OnlineViewButton from "./onlineViewButton"

export default function SubNavigation({
  locale,
  loginUser,
  campaigns,
  whitelabel,
  thumbnailView,
  scrollToSearchResult,
  toggleViewStyle,
}: {
  locale: string
  loginUser: UserType
  campaigns: DiscountRateType
  whitelabel: any
  thumbnailView: boolean
  scrollToSearchResult: Function
  toggleViewStyle: MouseEventHandler<HTMLButtonElement>
}) {
  const {
    filterState,
    pfSearch,
    favorite,
    favoriteCount,
    toggleFilter,
    toggleFilterSearchPanel,
    setPfSearch,
    setVoicechatSearch,
    setFavoriteSearch,
    setFavoriteCountSearch,
  } = useFilterSearchContext()

  const t = useTranslations("filterSearch")
  const [sliderRef, slider] = useKeenSlider({
    //loop: true,
    slides: {
      perView: Useragent.isMobile ? 2 : "auto",
      spacing: 10,
    },
    mode: "free",
  })

  // Add state and ref for sticky detection
  const [isSticky, setIsSticky] = useState(false)
  const navRef = useRef<HTMLElement>(null)

  useEffect(() => {
    const handleScroll = () => {
      if (!navRef.current) return

      const rect = navRef.current.getBoundingClientRect()
      // Calculate threshold based on screen size: 60 for >= 1024px, 44 otherwise
      const stickyThreshold = window.innerWidth >= 1024 ? 60 : 44
      const isCurrentlySticky = Math.abs(rect.top - stickyThreshold) < 1

      if (isCurrentlySticky !== isSticky) {
        setIsSticky(isCurrentlySticky)
      }
    }

    // Check initial position
    handleScroll()

    // Add scroll listener
    window.addEventListener("scroll", handleScroll, { passive: true })

    // Also listen for resize in case layout changes
    window.addEventListener("resize", handleScroll, { passive: true })

    // Cleanup
    return () => {
      window.removeEventListener("scroll", handleScroll)
      window.removeEventListener("resize", handleScroll)
    }
  }, [isSticky])

  const toggleFilterSearch = () => {
    toggleFilterSearchPanel()
  }

  const setFilter = (e: any) => {
    console.log("clicked", e)
    const elem = document.activeElement as HTMLInputElement
    console.log("elem", elem)
    toggleFilter(e.target.value)
    scrollToSearchResult()
    if (elem) {
      toggleFilter(e.target.value)
      if (pfSearch) {
        setPfSearch(false)
        setLocalStorage(LOCAL_PF_SEARCH_TEXT, "")
      }
      if (e.target.value === "voicechat") {
        setVoicechatSearch()
      }
    }
  }

  console.log(" ==== campaigns ====")
  console.log(campaigns)

  const FILTER =
    Object.keys(loginUser).length > 0
      ? SEARCH_FILTER_MEMBER
      : SEARCH_FILTER_GUEST

  return (
    <nav
      ref={navRef}
      className={`thumbnail-filters-sec ${isSticky ? "sticky-start" : ""}`}
    >
      <div ref={sliderRef} className="keen-slider">
        {campaigns?.banner_type === 1 &&
          campaigns?.discount_type &&
          !whitelabel?.site?.whitelabel && (
            <div
              className={`keen-slider__slide number-slide0 ${filterState.hotDeals ? "selected" : ""}`}
            >
              <button
                onClick={() => {
                  toggleFilter("hotDeals")
                  scrollToSearchResult()
                }}
              >
                {t("hotDeals")}
              </button>
            </div>
          )}
        {Object.keys(loginUser).length > 0 && (
          <div
            className={`keen-slider__slide number-slide1 ${favorite ? "selected" : ""}`}
          >
            <button onClick={() => setFavoriteSearch(!favorite)}>
              {t("favorite")}
            </button>
          </div>
        )}
        {FILTER.map((v: string, i: number) => {
          {
            /* popular by favorite count */
          }
          if (v === "popular") {
            return (
              <div
                key={i}
                className={`keen-slider__slide number-slide${i + 2} ${favoriteCount ? "selected" : ""}`}
              >
                <button onClick={() => setFavoriteCountSearch(!favoriteCount)}>
                  {t("popular")}
                </button>
              </div>
            )
          }

          return (
            <div
              key={i}
              className={`keen-slider__slide number-slide${i + 2} ${filterState[v as keyof typeof filterState] ? "selected" : ""}`}
            >
              <button onClick={setFilter} value={v}>
                {t(v)}
              </button>
            </div>
          )
        })}
      </div>

      <div className="filters-tools">
        {/* search button */}
        <div className="search-btn-sec">
          <button
            className="search-btn-sec"
            type="button"
            onClick={toggleFilterSearch}
            aria-label="Search"
          >
            <i className="fa-regular fa-magnifying-glass"></i>
          </button>
        </div>
        <OnlineViewButton
          thumbnailView={thumbnailView}
          toggleViewStyle={toggleViewStyle}
        />
      </div>
    </nav>
  )
}
