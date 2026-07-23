/* eslint-disable @next/next/no-img-element */
"use client"

import type { useTranslations } from "next-intl"
import { Fragment, type ReactNode, memo, useEffect, useState } from "react"
import { dateFormat } from "@/app/util/formatter"

export default memo(function Profile({
  locale,
  performerImage,
  performerName,
  starRating,
  isMember,
  favorite,
  profileRows,
  scheduleTimes,
  onFavorite,
  onLogin,
  t,
}: {
  locale: string
  performerImage: string
  performerName: string
  starRating: number
  isMember: boolean
  favorite: number
  profileRows: { label: string; value: ReactNode }[]
  scheduleTimes: string[]
  onFavorite: () => void
  onLogin: () => void
  t: ReturnType<typeof useTranslations>
}) {
  return (
    <section className="profile-sec">
      <h2>{t("profile")}</h2>
      <div className="performer-info">
        <div className="performer-image-sec">
          <div className="performer-image-sec-inner">
            <img src={performerImage} alt={performerName} />
            {starRating > 0 && (
              <div
                className={`starI${starRating > 1 ? "I" : ""}${
                  starRating > 2 ? "I" : ""
                }`}
              ></div>
            )}
          </div>

          <div className="performer-info-meta">
            <h3>{performerName}</h3>
            {isMember ? (
              <div className="favorite-button-sec">
                <button
                  id="favoriteButton"
                  className={favorite > 0 ? "favorite-on" : "favorite-off"}
                  onClick={onFavorite}
                >
                  <i
                    id="favoriteOnProfileIcon"
                    className={
                      favorite > 0
                        ? "fa-sharp fa-solid fa-heart"
                        : "fa-thin fa-heart"
                    }
                  ></i>
                  <span id="favoriteOnProfile">
                    {favorite > 0 ? t("favoriteRemove") : t("favoriteAdd")}
                  </span>
                </button>
              </div>
            ) : (
              <div className="favorite-button-sec">
                <button className="favorite-off" onClick={onFavorite}>
                  <i className="fa-thin fa-heart"></i>
                  {t("favorite")}
                </button>
              </div>
            )}
          </div>
        </div>

        <div className="performer-data-sec">
          {profileRows.map(
            (row) =>
              row.value && (
                <Fragment key={row.label}>
                  <div className="performer-data-row">
                    <div className="performer-data-label">{row.label}</div>
                    <div className="performer-data-value">{row.value}</div>
                  </div>
                </Fragment>
              ),
          )}
          {scheduleTimes.length > 0 && (
            <div className="performer-data-row">
              <div className="performer-data-label">{t("schedule")}</div>
              <div className="performer-data-value">
                {scheduleTimes.map((time, index) => {
                  return (
                    time &&
                    time !== "" && (
                      <Fragment key={index}>
                        {time}
                        {/* && dateFormat(locale, time, true) */}
                        <br />
                      </Fragment>
                    )
                  )
                })}
              </div>
            </div>
          )}
        </div>
      </div>
    </section>
  )
})
