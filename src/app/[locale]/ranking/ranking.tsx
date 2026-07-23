"use client"

import { useState, useEffect } from "react"
import Thumbnail from "./thumbnail"
import { PERFORMER_RANKING_TYPE } from "@/app/conf/ranking"
import { setLocalStorage, getLocalStorage } from "@/app/lib/storage"
import { useTranslations } from "next-intl"
import { useSearchParams } from "next/navigation"

export default function Ranking({
  locale,
  searchPerformerRanking,
  whitelabel,
  setWlTrackingCookie,
}: {
  locale: string
  searchPerformerRanking: Function
  whitelabel: boolean
  setWlTrackingCookie: Function
}) {
  const defaultSearchType = "daily"
  const searchParams = useSearchParams()
  const wl_click_id = searchParams?.get("wl_click_id")
  const wl_origin = searchParams?.get("origin")
  const [rankingPerformers, setRankingPerformers] = useState([])
  const [ranking, setRanking] = useState({
    searchType: defaultSearchType,
    isChecked: true,
  })
  const [loading, setLoading] = useState(true)
  const t = useTranslations("Ranking")

  const getRankingFromLocalStorage = async () => {
    const rankingSearchType = await getLocalStorage("ranking_searchType")
    const rankingIsOnline = await getLocalStorage("ranking_isOnline")

    if (rankingSearchType) {
      setRanking({
        ...ranking,
        searchType: rankingSearchType,
        isChecked: rankingIsOnline,
      })
      const searchType = rankingIsOnline
        ? `On${rankingSearchType}`
        : rankingSearchType
      search(searchType, rankingIsOnline)
    } else {
      search(defaultSearchType, true)
    }
  }

  const storeLocalStorage = (searchType: string, isOnline: boolean) => {
    setLocalStorage("ranking_searchType", searchType)
    setLocalStorage("ranking_isOnline", isOnline)
  }

  useEffect(() => {
    if (whitelabel && wl_click_id) {
      setWlTrackingCookie({
        wl_click_id,
        ...(wl_origin && { origin: wl_origin }),
      })
    }

    getRankingFromLocalStorage()

    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const onSelectOption = (e: any) => {
    console.log("== onSelectOption ==")
    console.log(e.target.value)
    setRanking({ ...ranking, searchType: e.target.value })
    const searchType = ranking.isChecked
      ? `On${e.target.value}`
      : e.target.value
    console.log(searchType)
    search(searchType, ranking.isChecked)

    storeLocalStorage(e.target.value, ranking.isChecked)
  }

  const handleChange = (e: any) => {
    console.log("== handleChange ==")
    console.log(e.target.checked)
    setRanking({ ...ranking, isChecked: e.target.checked })
    const searchType = e.target.checked
      ? `On${ranking.searchType}`
      : ranking.searchType
    console.log(searchType)
    search(searchType, e.target.checked)

    storeLocalStorage(ranking.searchType, e.target.checked)
  }

  const search = async (type: string, isOnline: boolean) => {
    const ranking = await searchPerformerRanking(type, isOnline)
    setRankingPerformers(ranking)
    setLoading(false)
    console.log("Ranking Search Done", ranking)
  }

  return (
    <main id="ranking-page">
      <div className="container-list">
        <div className="heading-sec">
          <div className="heading-sec-select-wrapper">
            <select
              name="ranking_option"
              value={ranking.searchType}
              onChange={onSelectOption}
            >
              {PERFORMER_RANKING_TYPE.map((type) => {
                return (
                  <option value={type} key={type}>
                    {t(type)}
                  </option>
                )
              })}
            </select>
            <i className="fa-regular fa-angle-down"></i>
          </div>
        </div>

        <div
          className="form-control"
          data-theme="dark"
          style={{ backgroundColor: "unset" }}
        >
          <label className="label cursor-pointer">
            <span className="label-text">
              {ranking.isChecked ? t("online") : t("offline")}
            </span>
            <input
              type="checkbox"
              className="toggle"
              onChange={handleChange}
              checked={ranking.isChecked}
            />
          </label>
        </div>

        {/* Each ranking is displayed from 1st to 30th. */}

        <ul className="card-sec card-sec-counter">
          {loading ? (
            "Loading...."
          ) : rankingPerformers.length === 0 ? (
            <div className="error-box">{t("noperformer")}</div>
          ) : (
            <Thumbnail locale={locale} rankingPerformers={rankingPerformers} />
          )}
        </ul>
      </div>
    </main>
  )
}
