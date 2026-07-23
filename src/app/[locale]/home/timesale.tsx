"use client"
/* eslint-disable @next/next/no-img-element */

import { useEffect, useRef, useState } from "react"
import { useTranslations } from "next-intl"
import { getSessionStorage, setSessionStorage } from "@/app/lib/storage"
import { UserType } from "@/types/user"
import { TimesaleGoodsType, TimesaleType } from "@/types/timesale"
import TimesaleCampaign from "../member/timesale/timesale"
import "./overlay-time-sale.scss"

const TIME_SALE_MODAL_FADE_MS = 220

export default function Timesale({
  locale,
  loginUser,
  show_time_sales,
  timesale,
  timesaleGoods,
  purchasePoint,
  isDxPlusActive,
}: {
  locale: string
  loginUser: UserType
  show_time_sales: number
  timesale: TimesaleType
  timesaleGoods: TimesaleGoodsType[]
  purchasePoint: Function
  isDxPlusActive: boolean
}) {
  const t = useTranslations("timesale")
  const closeButtonRef = useRef<HTMLButtonElement | null>(null)
  const closeTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null)
  const isClosingRef = useRef(false)
  const [isMounted, setIsMounted] = useState(false)
  const [isOpen, setIsOpen] = useState(false)
  const [isClosing, setIsClosing] = useState(false)

  const POPUPTIMESALE = `popuptimesale_${show_time_sales}`

  useEffect(() => {
    const runPopupCheck = async () => {
      const open = await getSessionStorage(POPUPTIMESALE)
      const shouldOpen = open === "block" || open === null

      setIsOpen(shouldOpen)
      setIsMounted(true)
      setSessionStorage(POPUPTIMESALE, shouldOpen ? "block" : "none")
    }

    runPopupCheck()
  }, [POPUPTIMESALE])

  useEffect(() => {
    return () => {
      if (closeTimeoutRef.current) {
        clearTimeout(closeTimeoutRef.current)
      }
    }
  }, [])

  useEffect(() => {
    if (!isOpen) return

    const previousOverflow = document.body.style.overflow
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        hideTimesale()
      }
    }

    document.body.style.overflow = "hidden"
    document.addEventListener("keydown", closeOnEscape)
    closeButtonRef.current?.focus()

    return () => {
      document.body.style.overflow = previousOverflow
      document.removeEventListener("keydown", closeOnEscape)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isOpen])

  const hideTimesale = () => {
    if (isClosingRef.current) return

    isClosingRef.current = true
    setIsClosing(true)
    setSessionStorage(POPUPTIMESALE, "none")

    closeTimeoutRef.current = setTimeout(() => {
      setIsOpen(false)
      setIsClosing(false)
      isClosingRef.current = false
      closeTimeoutRef.current = null
    }, TIME_SALE_MODAL_FADE_MS)
  }

  const showTimesale = () => {
    if (closeTimeoutRef.current) {
      clearTimeout(closeTimeoutRef.current)
      closeTimeoutRef.current = null
    }

    isClosingRef.current = false
    setIsClosing(false)
    setIsOpen(true)
    setSessionStorage(POPUPTIMESALE, "block")
  }

  if (!isMounted) return null

  return (
    <>
      {isOpen && (
        <div
          className={`time-sale-modal-overlay ${
            isClosing ? "time-sale-modal-overlay--closing" : ""
          }`}
          id="popupTimeSale"
          onClick={hideTimesale}
        >
          <section
            className="time-sale-modal-window"
            role="dialog"
            aria-label={t("timesale")}
            aria-modal="true"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              ref={closeButtonRef}
              className="hide-btn-sec"
              onClick={hideTimesale}
              type="button"
              title="Close"
              aria-label="Close"
            >
              <span className="x-button-sec">
                <i className="fa-solid fa-xmark"></i>
              </span>
            </button>
            <div className="time-sale-modal-scroll">
              <TimesaleCampaign
                locale={locale}
                loginUser={loginUser}
                timesale={timesale}
                timesaleGoods={timesaleGoods}
                purchasePoint={purchasePoint}
                isDxPlusActive={isDxPlusActive}
                view="countdown"
              />
            </div>
          </section>
        </div>
      )}

      <div
        className={`time-sale-trigger-container ${
          isOpen ? "time-sale-trigger-container--hidden" : ""
        }`}
        aria-hidden={isOpen}
      >
        <button
          onClick={showTimesale}
          id="popupTimeSaleBtn"
          type="button"
          className="time-sale-trigger-button ui-btn ui-corner-all ui-shadow ui-btn-inline"
          aria-label={t("timesale")}
          tabIndex={isOpen ? -1 : undefined}
        >
          <div className="time-sale-trigger">
            <img
              src={`${process.env.NEXT_PUBLIC_OLD_MOBILE_SITE_URL}/img/countdown/clear.png`}
              alt=""
            />
            <TimesaleCampaign
              locale={locale}
              loginUser={loginUser}
              timesale={timesale}
              timesaleGoods={timesaleGoods}
              purchasePoint={purchasePoint}
              isDxPlusActive={isDxPlusActive}
              view="timer"
            />
          </div>
        </button>
      </div>
    </>
  )
}
