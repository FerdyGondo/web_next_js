/* eslint-disable @next/next/no-img-element */

import { memo, useEffect, useRef, useState } from "react"
import type { useTranslations } from "next-intl"
import FanblebeeButton from "./FanblebeeButton"
import { GetUserDataResult } from "@/app/model/fanblebeeModel"

export type LinksProps = {
  locale: string
  isWhitelabel: boolean
  favorite: number
  totalFavoriteID: number
  onFavorite: () => void
  onMailbox: () => void
  onFanblebee: () => void
  onWishlist: () => void
  t: ReturnType<typeof useTranslations>
  fanblebeeInfo: (GetUserDataResult & { is_subscribed?: boolean }) | null
}

export default memo(function Links({
  locale,
  isWhitelabel,
  favorite,
  totalFavoriteID,
  onFavorite,
  onMailbox,
  onFanblebee,
  onWishlist,
  t,
  fanblebeeInfo,
}: LinksProps) {
  const [favAction, setFavAction] = useState(false)
  const favActionTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null)

  useEffect(() => {
    return () => {
      if (favActionTimeoutRef.current) {
        clearTimeout(favActionTimeoutRef.current)
      }
    }
  }, [])

  if (isWhitelabel) return null
  return (
    <>
      <div className="subtool-sec">
        <button
          onClick={(event) => {
            event.preventDefault()
            if (favorite <= 0) {
              setFavAction(true)

              if (favActionTimeoutRef.current) {
                clearTimeout(favActionTimeoutRef.current)
              }

              favActionTimeoutRef.current = setTimeout(() => {
                setFavAction(false)
              }, 320)
            }

            onFavorite()
          }}
        >
          <i
            className={`${
              favorite > 0
                ? "fa-sharp fa-solid fa-heart fav-on"
                : "fa-light fa-heart"
            }${favAction ? " fav-action" : ""}`}
          ></i>
          <span className="favorite-count">{totalFavoriteID}</span>
          <span className={`btn-label ${locale === "ja" ? "tight-space" : ""}`}>
            {/* {favorite > 0 ? t("favoriteRemove") : t("favorite")} */}
            {t("favorite")}
          </span>
        </button>
        <button
          onClick={(event) => {
            event.preventDefault()
            onMailbox()
          }}
        >
          {/*<i className="dicon icon-msg"></i>*/}
          <i className="fa-light fa-envelope"></i>
          <span className={`btn-label ${locale === "ja" ? "tight-space" : ""}`}>
            {t("message")}
          </span>
        </button>
        <FanblebeeButton
          locale={locale}
          t={t}
          fanblebeeInfo={fanblebeeInfo}
          onFanblebee={onFanblebee}
        />
        <button
          className={locale !== "ja" ? "inactive" : undefined}
          onClick={(event) => {
            event.preventDefault()
            if (locale !== "ja") return
            onWishlist()
          }}
        >
          {/*<i className="dicon icon-gift"></i>*/}
          <i className="fa-light fa-gift"></i>
          <span className={`btn-label ${locale === "ja" ? "tight-space" : ""}`}>
            {t("gift")}
          </span>
        </button>
      </div>
    </>
  )
})
