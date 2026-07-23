/* eslint-disable @next/next/no-img-element */
"use client"

import { useState } from "react"
import { useTranslations } from "next-intl"
import SessionTypeLabel from "../../home/sessionTypeLabel"
import { SessionHistoryType } from "@/types/session"
import { SESSION_HISTORY_LIMIT } from "@/app/conf/config"
import "./report.scss"

export default function Report({
  locale,
  sessionHistory,
  total,
  page,
  getSessionHistory,
}: {
  locale: string
  sessionHistory: SessionHistoryType[]
  total: number
  page: number
  getSessionHistory: Function
}) {
  const [sessionHistoryArray, setSessionHistoryArray] = useState(sessionHistory)
  const [currentPage, setCurrentPage] = useState(page)
  const [totalSessions, setTotal] = useState(total)

  const re = useTranslations("Report")
  const dow = useTranslations("daysofweek")

  const nextPage = async () => {
    await getData(currentPage + 1)
    scrollToSearchResult()
  }

  const prevPage = async () => {
    await getData(currentPage - 1)
    scrollToSearchResult()
  }

  const getData = async (newPage: number) => {
    setCurrentPage(newPage)
    const [sessionHistory, total] = await getSessionHistory(newPage)
    setSessionHistoryArray(sessionHistory)
  }

  const scrollToSearchResult = () => {
    window.scrollTo({
      top: -100,
      behavior: "smooth",
    })
  }

  const thumbnail = (val: SessionHistoryType, index: number) => {
    return (
      <li className="card" key={index}>
        <a
          href={`/${locale}/${process.env.NEXT_PUBLIC_PREVIEW_PATH}/${val.performer_name}`}
        >
          <div className="grid-item thumb-sec">
            <img
              alt={val.performer_name}
              src={`${process.env.NEXT_PUBLIC_IMAGE_URL}/WebArchive/${val.performer_name}/flash/LinkedImage.jpg`}
              loading="lazy"
            />
            <SessionTypeLabel onlinePerformer={val} locale={locale} />
          </div>

          <div className="grid-item">
            <span className="pf-name-sec">{val.performer_name}</span>

            <div className="pf-session-info card-meta">
              {/* 開始時間 */}
              <span className="card-meta-label">{re("StartDate")}</span>
              <time dateTime="2024-04-06T23:33:00">
                {/* 2024/4/6 (土) */}
                {locale === "ja" ? val.start_date_jp : val.start_date_en} (
                {dow(val.dayofweek)})
                <br />
                {/* 午後 11:33:00 */}
                {locale === "ja"
                  ? `${re(val.AMPM)} ${val.start_time}`
                  : `${val.start_time} ${re(val.AMPM)}`}
              </time>
            </div>
          </div>

          <div className="grid-item">
            <p className="pf-session-info card-meta">
              {/* 接続時間 */}
              <span className="card-meta-label">{re("Duration")}</span>
              <time>{val.duration}</time>
            </p>
          </div>

          <div className="grid-item">
            <p className="pf-session-info point-sec card-meta">
              {/* ポイント数<br/> */}
              <span className="card-meta-label">{re("Points")}</span>
              <br />
              <time>{val.total_points}</time>
              <span>PT</span>
            </p>
          </div>
        </a>
      </li>
    )
  }

  return (
    <main id="report-page">
      <div className="container-list">
        <div className="heading-sec">
          <h1>{re("PageTitle")}</h1>
        </div>
        <ul className="card-sec card-sec-horizontal">
          {sessionHistoryArray.length > 0 ? (
            sessionHistoryArray.map((val, index) => {
              return thumbnail(val, index)
            })
          ) : (
            <div className="error-box">{re("noperformer")}</div>
          )}
        </ul>

        {sessionHistoryArray.length > 0 && (
          <div className="pagination-arrow-sec">
            {/* left arrow */}
            {currentPage === 1 ? (
              <button className="btn btn-ghost disable">
                <i className="fa-solid fa-angle-left"></i>
              </button>
            ) : (
              <button className="btn btn-ghost" onClick={prevPage}>
                <i className="fa-solid fa-angle-left"></i>
              </button>
            )}

            {/* right arrow */}
            {totalSessions <= currentPage * SESSION_HISTORY_LIMIT ? (
              <button className="btn btn-ghost disable">
                <i className="fa-solid fa-angle-right"></i>
              </button>
            ) : (
              <button className="btn btn-ghost" onClick={nextPage}>
                <i className="fa-solid fa-angle-right"></i>
              </button>
            )}
          </div>
        )}
      </div>
    </main>
  )
}
