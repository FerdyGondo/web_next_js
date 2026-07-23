"use client"

import { useTranslations } from "next-intl"
import { useFilterSearchContext } from "@/app/providers/filterSearch"
import { useEffect } from "react"

export default function FilterTag() {
  const {
    pfSearch,
    pfSearchText,
    favorite,
    favoriteCount,
    filterState,
    resetPfSearchText,
    toggleFilter,
    setFavoriteSearch,
    setVoicechatSearch,
    setFavoriteCountSearch,
  } = useFilterSearchContext()

  const t = useTranslations("filterSearch")

  // Clear search when pfSearchText is empty
  useEffect(() => {
    if (pfSearch && !pfSearchText) {
      resetPfSearchText()
    }
  }, [pfSearch, pfSearchText, resetPfSearchText])

  return pfSearch ||
    favorite ||
    favoriteCount ||
    !Object.values(filterState).every((v) => v === false) ? (
    <>
      <div className="search-tag-sec">
        {pfSearch && pfSearchText && (
          <a
            className="w-48"
            onClick={() => {
              resetPfSearchText()
            }}
          >
            {t("searchResultLabel")}
            {pfSearchText} <i className="fa-solid fa-circle-xmark"></i>
          </a>
        )}
        {favorite && (
          <a
            onClick={() => {
              setFavoriteSearch(!favorite)
            }}
          >
            {t("favorite")} <i className="fa-solid fa-circle-xmark"></i>
          </a>
        )}
        {favoriteCount && (
          <a
            onClick={() => {
              setFavoriteCountSearch(!favoriteCount)
            }}
          >
            {t("popular")} <i className="fa-solid fa-circle-xmark"></i>
          </a>
        )}
        {filterState.newPerformer && (
          <a
            onClick={() => {
              toggleFilter("newPerformer")
            }}
          >
            {t("newPerformer")} <i className="fa-solid fa-circle-xmark"></i>
          </a>
        )}
        {/* {filterState.starPerformer && (
          <a
            onClick={() => {
              toggleFilter("starPerformer")
            }}
          >
            {t("starPerformer")} <i className="fa-solid fa-circle-xmark"></i>
          </a>
        )} */}
        {filterState.popular && (
          <a
            onClick={() => {
              toggleFilter("popular")
            }}
          >
            {t("popular")} <i className="fa-solid fa-circle-xmark"></i>
          </a>
        )}
        {filterState.couponOk && (
          <a
            onClick={() => {
              toggleFilter("couponOk")
            }}
          >
            {t("couponOk")} <i className="fa-solid fa-circle-xmark"></i>
          </a>
        )}
        {filterState.hasToy && (
          <a
            onClick={() => {
              toggleFilter("hasToy")
            }}
          >
            {t("hasToy")} <i className="fa-solid fa-circle-xmark"></i>
          </a>
        )}
        {filterState.milf && (
          <a
            onClick={() => {
              toggleFilter("milf")
            }}
          >
            {t("milf")} <i className="fa-solid fa-circle-xmark"></i>
          </a>
        )}
        {filterState.standby && (
          <a
            onClick={() => {
              toggleFilter("standby")
            }}
          >
            {t("standby")} <i className="fa-solid fa-circle-xmark"></i>
          </a>
        )}
        {filterState.eighteen && (
          <a
            onClick={() => {
              toggleFilter("eighteen")
            }}
          >
            {t("eighteen")} <i className="fa-solid fa-circle-xmark"></i>
          </a>
        )}
        {filterState.twentysix && (
          <a
            onClick={() => {
              toggleFilter("twentysix")
            }}
          >
            {t("twentysix")} <i className="fa-solid fa-circle-xmark"></i>
          </a>
        )}
        {filterState.thirtysix && (
          <a
            onClick={() => {
              toggleFilter("thirtysix")
            }}
          >
            {t("thirtysix")} <i className="fa-solid fa-circle-xmark"></i>
          </a>
        )}
        {filterState.cup1 && (
          <a
            onClick={() => {
              toggleFilter("cup1")
            }}
          >
            {t("cup1")} <i className="fa-solid fa-circle-xmark"></i>
          </a>
        )}
        {filterState.cup2 && (
          <a
            onClick={() => {
              toggleFilter("cup2")
            }}
          >
            {t("cup2")} <i className="fa-solid fa-circle-xmark"></i>
          </a>
        )}
        {filterState.cup3 && (
          <a
            onClick={() => {
              toggleFilter("cup3")
            }}
          >
            {t("cup3")} <i className="fa-solid fa-circle-xmark"></i>
          </a>
        )}
        {filterState.voicechat && (
          <a
            onClick={() => {
              setVoicechatSearch()
            }}
          >
            {t("voicechat")} <i className="fa-solid fa-circle-xmark"></i>
          </a>
        )}
        {filterState.comeback && (
          <a
            onClick={() => {
              toggleFilter("comeback")
            }}
          >
            {t("comeback")} <i className="fa-solid fa-circle-xmark"></i>
          </a>
        )}

        {filterState.hotDeals && (
          <a
            onClick={() => {
              toggleFilter("hotDeals")
            }}
          >
            {t("hotDeals")} <i className="fa-solid fa-circle-xmark"></i>
          </a>
        )}
      </div>

      {filterState.voicechat && (
        <div className="heading-sec">
          <h1>{t("voicechat")}</h1>
          <p className="subtitle-sec">
            {t("voicechatGirl")}
            <span className="text-emphasis">{t("voicechatPrice")}</span>
          </p>
        </div>
      )}
    </>
  ) : null
}
