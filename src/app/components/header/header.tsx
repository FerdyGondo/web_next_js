"use client"
/* eslint-disable @next/next/no-img-element */

import { useState, useRef, useEffect } from "react"
import Script from "next/script"
import { useOnClickOutside } from "usehooks-ts"
import { useSearchParams } from "next/navigation"
import Image from "next/image"
import { usePathname } from "@/app/lib/navigation"
import { Useragent } from "@/app/lib/useragent"
import {
  clearAllLocalStorage,
  clearPreviewLocalStorage,
} from "@/app/lib/storage"
import { useTranslations } from "next-intl"
import MemberMenu from "./memberMenu"
import GuestMenu from "./guestMenu"
import PwaBanner from "./pwaBanner"
//import FilterSearch from "./filterSearch"
import { UserType } from "@/types/user"
import { DISPLAY_SETTING_ICON, NO_HEADER } from "@/app/conf/config"
import { useNotificationContext } from "@/app/providers/notificationProvider"
import { useLoginContext } from "@/app/providers/loginForm"
import { useFilterSearchContext } from "@/app/providers/filterSearch"
import { usePreviewReferral } from "@/app/providers/previewReferral"

export default function Header({
  locale,
  loginUser,
  getUserInfo,
  getUnread,
  getCount,
  getCoupon,
  timestamp,
  updateLastLogin,
  whitelabel,
  pwaURL,
}: {
  locale: string
  loginUser: UserType
  getUserInfo: Function
  getUnread: Function
  getCount: Function
  getCoupon: Function
  timestamp: number
  updateLastLogin: Function
  whitelabel: any
  pwaURL: string
}) {
  const path = usePathname()
  const [open, setOpen] = useState(false)

  const t = useTranslations("Menu")
  const searchParams = useSearchParams()
  const did_coupon = searchParams?.get("did_coupon")
  const notificationContext = useNotificationContext()
  const { openFreeJoin, openLoginForm } = useLoginContext()
  const { isOpen } = useFilterSearchContext()
  const { handleReferral: previewHandleReferral } = usePreviewReferral()
  const isOnPreviewPage = path?.includes("/preview/")
  const onFreeJoinClick =
    isOnPreviewPage && previewHandleReferral
      ? previewHandleReferral
      : () => openFreeJoin(true)

  // to fix server and client render issue
  // https://stackoverflow.com/questions/66374123/warning-text-content-did-not-match-server-im-out-client-im-in-div
  const [numUnread, setNumUnread] = useState(0)

  // RM-16767 update hight when pwa notification banner is opne
  const [pwaBannerOpen, setPwaBannerOpen] = useState(false)

  const getUnreadMail = async () => {
    const unRead = await getUnread()
    setNumUnread(unRead)
  }

  useEffect(() => {
    getUnreadMail()

    const updateCookie = async () => {
      await updateLastLogin()
    }
    updateCookie()

    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  // Clear preview performer list when navigating away from preview page
  useEffect(() => {
    if (path && !path.includes("/preview/")) {
      clearPreviewLocalStorage()
    }

    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [path])

  const ref = useRef<HTMLDivElement>(null as any)
  useOnClickOutside(ref, () => {
    setOpen(false)
    overlayVisble(false)
  })

  const setOverlay = () => {
    if (open) {
      handleClick()
    } else {
      overlayVisble(true)
      setOpen(true)
    }
  }

  const overlayVisble = (flag: boolean) => {
    if (Useragent.isMobile) {
      if (flag) document.body.classList.add("overlay-visible")
      else document.body.classList.remove("overlay-visible")
    }
  }

  const handleClick = () => {
    const elem = document.activeElement as HTMLInputElement
    if (elem) {
      setTimeout(() => elem?.blur(), 100)
    }
    setOpen(false)
    overlayVisble(false)
  }

  const clearLocalStorage = () => {
    clearAllLocalStorage()
  }

  // https://giganik.atlassian.net/browse/VCVWMR-348
  // set the newVCMobSite cookie value = “opt_in”
  const goToMailbox = async (event: Event | any) => {
    const d = new Date()
    d.setTime(d.getTime() + 604800000) // 7 days (7*24*60*60*1000)
    const expird = d.toUTCString()
    document.cookie = `newVCMobSite=opt_in;domain=${process.env.NEXT_PUBLIC_COOKIE_DOMAIN};expires=${expird};path=/;`
    //await setCookie("newVCMobSite", "opt_in")
    handleClick()
  }

  return NO_HEADER.includes(path) ? null : (
    <header
      className={`site-header ${whitelabel?.site?.whitelabel ? "is-wl" : ""}`}
    >
      {/* ExoClick Goal Tag | dxlive_Home_Visitors - guest only, DX only (not whitelabel) */}
      {Object.keys(loginUser).length === 0 && !whitelabel?.site?.whitelabel && (
        <Script
          id="exoclick-goal-dxlive-home-visitors"
          src="https://a.magsrv.com/tag_gen.js"
          data-goal="4c64c24857781d79e1daa4c367fa7c37"
          strategy="afterInteractive"
        />
      )}
      {/* http://redmine.vc/issues/16430 */}
      {Object.keys(loginUser).length > 0 && (
        <PwaBanner
          locale={locale}
          loginUser={loginUser}
          whitelabel={whitelabel}
          pwaURL={pwaURL}
          setPwaBannerOpen={setPwaBannerOpen}
        />
      )}
      <nav className={`navbar ${open || isOpen ? "is-open" : ""}`}>
        <div className="navbar-start">
          <div
            className={`dropdown ${open ? "dropdown-open" : ""}`}
            ref={ref}
            onClick={setOverlay}
          >
            <button
              type="button"
              className="btn btn-ghost btn-circle"
              aria-label="Open menu"
            >
              <svg
                xmlns="http://www.w3.org/2000/svg"
                className="h-5 w-5"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth="2"
                  d="M4 6h16M4 12h16M4 18h7"
                />
              </svg>
            </button>

            {/* Add the class "is-above-nav" in ul below when app notification open */}
            <ul
              tabIndex={0}
              className={`menu menu-compact dropdown-content p-2 bg-base-100 bg-opacity-90 rounded-box w-52 menu-list ${pwaBannerOpen ? "is-above-nav" : ""} ${
                open ? "" : "hidden"
              }`}
            >
              <li className="menu-close-icon-sec" onClick={handleClick}>
                <button
                  type="button"
                  className="menu-close-btn"
                  aria-label="Close menu"
                >
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    className="h-6 w-6 icon-close-btn"
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth="2"
                      d="M6 18L18 6M6 6l12 12"
                    />
                  </svg>
                </button>
              </li>
              {Object.keys(loginUser).length > 0 ? (
                <MemberMenu
                  loginUser={loginUser}
                  handleClick={handleClick}
                  goToMailbox={goToMailbox}
                  clearLocalStorage={clearLocalStorage}
                  locale={locale}
                  t={t}
                  open={open}
                  getUserInfo={getUserInfo}
                  numUnread={numUnread}
                  getCount={getCount}
                  getCoupon={getCoupon}
                  timestamp={timestamp}
                  path={path}
                  whitelabel={whitelabel}
                />
              ) : (
                <GuestMenu
                  handleClick={handleClick}
                  clearLocalStorage={clearLocalStorage}
                  locale={locale}
                  t={t}
                  path={path}
                  whitelabel={whitelabel}
                />
              )}
            </ul>
          </div>
        </div>
        <div className="navbar-center">
          <a
            href={`/${locale}/home`}
            className="normal-case"
            onClick={clearLocalStorage}
          >
            {whitelabel?.site?.whitelabel ? (
              whitelabel?.images?.header_image ? (
                <img
                  src={whitelabel?.images?.header_image}
                  alt={whitelabel?.site?.name}
                />
              ) : (
                whitelabel?.site?.name
              )
            ) : (
              <Image src="/img/logo.svg" alt="Dxlive" width={400} height={71} />
            )}
          </a>
        </div>
        <div className="navbar-end">
          {Object.keys(loginUser).length > 0 ? (
            <>
              {DISPLAY_SETTING_ICON.includes(path) && (
                <button
                  className="btn btn-ghost btn-circle"
                  onClick={() => {
                    notificationContext.toggleOpen()
                  }}
                >
                  <div className="indicator">
                    <i className="fa-light fa-gear"></i>
                  </div>
                </button>
              )}
              {/*  WL-83 DX only Mailbox */}
              {whitelabel?.site?.whitelabel ? null : (
                <button className="btn btn-ghost btn-circle">
                  <div className="indicator" onClick={goToMailbox}>
                    <a
                      href={
                        locale === "ja"
                          ? `${process.env.NEXT_PUBLIC_MAILBOX_URL}`
                          : `${process.env.NEXT_PUBLIC_EN_PC_SITE_URL}/mailbox`
                      }
                    >
                      <i className="fa-light fa-envelope"></i>
                      {numUnread > 0 && (
                        <span className="notice-icon">{numUnread}</span>
                      )}
                    </a>
                  </div>
                </button>
              )}
            </>
          ) : (
            <>
              <button
                onClick={onFreeJoinClick}
                className={`btn btn-freejoin animate-glow border-glow-animate ${
                  whitelabel?.branding?.custom_primary_color ? "is-primary" : ""
                }`}
              >
                <span className="freejoin-label animate-glow glow-text">
                  {t("freeJoin")}
                </span>
                <span className="freejoin-label-full animate-glow glow-text">
                  {t("freeJoin-full")}
                </span>
              </button>

              <a onClick={() => openLoginForm(true)} className="navbar-login">
                {t("login")}
              </a>
            </>
          )}
        </div>
      </nav>
    </header>
  )
}
