/* eslint-disable @next/next/no-img-element */

"use client"

import ReactModal from "react-modal"
import moment from "moment"
import "moment/locale/ja"
import "./favorite.scss"
import SessionTypeLabel from "../../home/sessionTypeLabel"
import { useTranslations } from "next-intl"
import { useEffect, useState } from "react"
import { alertStyles } from "./style"
import OnlineNotification from "./onlineNotification"
import { useNotificationContext } from "@/app/providers/notificationProvider"
import { UserType } from "@/types/user"
import { setCookie } from "@/app/lib/util"
import { PROMO_VIEWER } from "@/app/conf/config"
import { filterOnline, filterOffline } from "./action"
import { pwaEncryptId } from "@/app/lib/pwaNotification"

export default function FavoriteContent({
  locale,
  loginUser,
  onlinePerf,
  offlinePerf,
  getUserByID,
  getFavorite,
  removeFavorite,
  setLoginNoticeFlag,
  setEmailAndLoginNotice,
  addPickupPerformers,
  isWhitelabel,
  pwaURL,
  siteId,
}: {
  locale: string
  loginUser: UserType
  onlinePerf: []
  offlinePerf: []
  getUserByID: () => {}
  getFavorite: Function
  removeFavorite: (pf_id: number) => {}
  setLoginNoticeFlag: (pf_id: number, flag: boolean) => {}
  setEmailAndLoginNotice: (
    notice_email: string,
    login_notice_flag: boolean,
  ) => {}
  addPickupPerformers: () => Promise<
    { success: boolean; added: number; failed: number } | boolean
  >
  isWhitelabel: boolean
  pwaURL: string
  siteId: number
}) {
  const t = useTranslations("Favorite")
  const tNotification = useTranslations("Notification")
  const tPwaBanner = useTranslations("pwaBanner")
  const COUNT = 20
  const [alert, setAlert] = useState<boolean>(false)
  const [isAddingPerformers, setIsAddingPerformers] = useState<boolean>(false)
  const [pfId, setPfId] = useState<number>(0)
  const [pfName, setPfName] = useState<string>("")
  const [onlinePerformers, setOnlinePerformers] = useState<any>(onlinePerf)
  const [offlinePerformers, setOfflinePerformers] = useState<any>(offlinePerf)
  const [user, setUser] = useState<any>({})

  const [currentPage, setCurrentPage] = useState(0)
  const [installUrl, setInstallUrl] = useState<string | null>(null)
  const notificationContext = useNotificationContext()

  const setPerformers = async () => {
    // http://redmine.vc/issues/16545
    // use fetch api instead of getFavorite
    const response = await fetch("/api/contact/getFavorite?noCache=true")
    const favorite = await response.json()
    const onlinePerf = await filterOnline(favorite)
    const offlinePerf = await filterOffline(favorite)
    console.log("===== favoriteContent setPerformers =====")
    console.log(onlinePerf)
    console.log(offlinePerf)
    setOnlinePerformers(onlinePerf)
    setOfflinePerformers(offlinePerf)
  }

  useEffect(() => {
    ReactModal.setAppElement("#favorite-page")

    const fetchUser = async () => setUser(await getUserByID())
    fetchUser()

    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  // Redmine #16603: build Notification App install URL (same as PwaBanner)
  useEffect(() => {
    if (
      !pwaURL ||
      !siteId ||
      !loginUser?.user_id ||
      Object.keys(loginUser).length === 0
    ) {
      return
    }
    const buildUrl = async () => {
      try {
        const encrypted = await pwaEncryptId(
          loginUser.user_id as number,
          siteId,
        )
        setInstallUrl(
          `${pwaURL}?u=${encrypted}&lang=${locale === "ja" ? "ja" : "en"}`,
        )
      } catch {
        setInstallUrl(null)
      }
    }
    buildUrl()

    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pwaURL, siteId, loginUser?.user_id, locale])

  if (locale === "ja") {
    moment.locale("ja")
  } else {
    moment.locale("en")
  }

  const toggleBellIcon = async (pf_id: number, flag: boolean) => {
    const re = await setLoginNoticeFlag(pf_id, flag)
    if (re) setPerformers()
  }

  const confirmRemovePerf = async (pf_id: number) => {
    const res = await removeFavorite(pf_id)
    setAlert(false)
    if (res) setPerformers()
  }

  // https://giganik.atlassian.net/browse/VCVWMR-348
  // set the newVCMobSite cookie value = “opt_in”
  const goToMailbox = async (event: Event | any, performer_name: string) => {
    await setCookie("newVCMobSite", "opt_in")
    window.open(
      locale === "ja"
        ? `${process.env.NEXT_PUBLIC_MAILBOX_URL}/compose?toidlist=${performer_name}`
        : `${process.env.NEXT_PUBLIC_EN_PC_SITE_URL}/mailbox/compose?toidlist=${performer_name}`,
      "_self",
    )
  }

  const Alert = () => {
    return (
      <ReactModal
        //@ts-expect-error: Unreachable code error
        style={alertStyles}
        isOpen={alert}
        onRequestClose={() => setAlert(!alert)}
        className={"auto-fades-dialog-sec"}
        shouldReturnFocusAfterClose={false}
      >
        <div>{t("Remove", { pfName })}</div>
        <div style={alertStyles.dialogStyle}>
          <button
            style={alertStyles.buttonStyle}
            onClick={() => confirmRemovePerf(pfId)}
          >
            {t("Yes")}
          </button>
          <button
            style={alertStyles.buttonStyle}
            onClick={() => setAlert(false)}
          >
            {t("No")}
          </button>
        </div>
      </ReactModal>
    )
  }

  // Determine if there are no favorites for a promo viewer with a valid login
  const hasNoFavorites =
    Object.keys(loginUser).length > 0 &&
    loginUser.user_type === PROMO_VIEWER &&
    onlinePerformers.length === 0 &&
    offlinePerformers.length === 0

  // Handles adding pickup performers to favorites and refreshes the favorite list
  const handleAddPerformers = async () => {
    setIsAddingPerformers(true)
    try {
      await addPickupPerformers()
      await setPerformers()
    } catch (error) {
      console.error("Failed to add performers:", error)
    } finally {
      setIsAddingPerformers(false)
    }
  }

  return (
    <main id="favorite-page">
      <div className="container-list">
        <Alert />
        <div className="heading-sec">
          <h1>{t("MyFavorites")}</h1>
        </div>

        {/* Redmine #16603: Notification App install CTA — top section */}
        {installUrl && Object.keys(loginUser).length > 0 && (
          <div className="favorite-pwa-cta">
            <img
              src="/img/icon-bell-512.png"
              className="favorite-pwa-cta-icon"
              alt=""
            />
            <div className="favorite-pwa-cta-text">
              {tNotification("InstallCtaText")}
            </div>
            <button
              type="button"
              className="favorite-pwa-cta-btn"
              onClick={() => window.open(installUrl, "_blank")}
            >
              {tPwaBanner("install")}
            </button>
          </div>
        )}

        {hasNoFavorites ? (
          <div className="empty-favorites">
            <p className="list-empty">{t("noperformer")}</p>
            <p className="empty-favorites-desc">{t("AddRecommendedGirls")}</p>
            <button
              className="btn-action"
              disabled={isAddingPerformers}
              onClick={handleAddPerformers}
            >
              {isAddingPerformers ? "Loading..." : t("FindPerformers")}
            </button>
          </div>
        ) : (
          <>
            {currentPage === 0 && (
              <>
                <div className="label-title">{t("Live")}</div>
                {onlinePerformers.length > 0 ? (
                  <ul className="card-sec card-sec-horizontal favorite-online">
                    {onlinePerformers.map(
                      (onlinePerformer: any, index: number) => {
                        return (
                          <li className="card" key={index}>
                            <button
                              className="grid-item icon-favorite-sec btn-ghost btn-circle"
                              onClick={() => {
                                setAlert(true)
                                onlinePerformer.user_id &&
                                  setPfId(onlinePerformer.user_id)
                                onlinePerformer.user_name &&
                                  setPfName(onlinePerformer.user_name)
                              }}
                            >
                              <i className="fa-solid fa-heart"></i>
                            </button>

                            <a
                              href={`/${locale}/${process.env.NEXT_PUBLIC_PREVIEW_PATH}/${onlinePerformer.user_name}`}
                              className="grid-item thumb-sec"
                            >
                              <img
                                src={`${process.env.NEXT_PUBLIC_IMAGE_URL}/WebArchive/${onlinePerformer.user_name}/flash/LinkedImage.jpg`}
                                alt="viewer image"
                                loading="lazy"
                              />
                              <p>
                                <span className="pf-status-sec free-chat">
                                  {onlinePerformer.user_name}
                                </span>
                                <SessionTypeLabel
                                  onlinePerformer={onlinePerformer}
                                />
                              </p>
                            </a>

                            <a
                              href={`/${locale}/${process.env.NEXT_PUBLIC_PREVIEW_PATH}/${onlinePerformer.user_name}`}
                              className="grid-item pf-info-sec"
                            >
                              <span className="pf-name-sec">
                                {onlinePerformer.user_name}
                              </span>
                            </a>

                            <button
                              className="grid-item btn-ghost btn-circle"
                              onClick={() =>
                                onlinePerformer.user_id &&
                                toggleBellIcon(
                                  onlinePerformer.user_id,
                                  !onlinePerformer.login_notice_flag,
                                )
                              }
                            >
                              {onlinePerformer.login_notice_flag ? (
                                <i className="fa-solid fa-bell"></i>
                              ) : (
                                <i className="fa-regular fa-bell"></i>
                              )}
                            </button>

                            {!isWhitelabel && (
                              <a
                                className="grid-item btn-ghost btn-circle"
                                onClick={(e) =>
                                  goToMailbox(e, onlinePerformer.user_name)
                                }
                              >
                                <i className="fa-light fa-envelope"></i>
                              </a>
                            )}
                          </li>
                        )
                      },
                    )}
                  </ul>
                ) : (
                  <p className="list-empty">{t("noperformer")}</p>
                )}
              </>
            )}

            <div className="label-title">{t("Offline")}</div>
            {offlinePerformers.length > 0 ? (
              <>
                <ul className="card-sec card-sec-horizontal favorite-offline">
                  {offlinePerformers.map((offlinePerf: any, index: number) => {
                    let nextLogin = []
                    if (offlinePerf.date_next_online)
                      nextLogin.push(offlinePerf.date_next_online)
                    if (offlinePerf.date_next_online2)
                      nextLogin.push(offlinePerf.date_next_online2)
                    if (offlinePerf.date_next_online3)
                      nextLogin.push(offlinePerf.date_next_online3)

                    return (
                      <li className="card" key={index}>
                        <button
                          className="grid-item icon-favorite-sec btn-ghost btn-circle"
                          onClick={() => {
                            setAlert(true)
                            setPfId(offlinePerf.user_id)
                            setPfName(offlinePerf.user_name)
                          }}
                        >
                          <i className="fa-solid fa-heart"></i>
                        </button>

                        <a
                          href={`/${locale}/${process.env.NEXT_PUBLIC_PREVIEW_PATH}/${offlinePerf.user_name}`}
                          className="grid-item thumb-sec"
                        >
                          <img
                            src={`${process.env.NEXT_PUBLIC_IMAGE_URL}/WebArchive/${offlinePerf.user_name}/flash/LinkedImage.jpg`}
                            alt="viewer image"
                            loading="lazy"
                          />
                          {offlinePerf?.categories &&
                          offlinePerf?.categories.includes("9943") &&
                          offlinePerf.break_mode !== 1 &&
                          (offlinePerf.hidden_key === null ||
                            offlinePerf.hidden_key === "") &&
                          locale === "ja" &&
                          !isWhitelabel ? (
                            <span className="pf-status-sec callme-mode">
                              {t("Callme")}
                            </span>
                          ) : (
                            <span className="pf-status-sec offline-mode">
                              {t("Offline")}
                            </span>
                          )}
                        </a>

                        <a
                          href={`/${locale}/${process.env.NEXT_PUBLIC_PREVIEW_PATH}/${offlinePerf.user_name}`}
                          className="grid-item pf-info-sec"
                        >
                          <span className="pf-name-sec">
                            {offlinePerf.user_name}
                          </span>

                          {nextLogin.length > 0 && (
                            <article className="pf-schedule">
                              <span className="card-meta-label">
                                {t("NextBroadcast")}
                              </span>
                              <div
                                className={`slide-contents slide-item${nextLogin.length}`}
                              >
                                {nextLogin.map((date_next, index: number) => (
                                  <section id={`slide${index + 1}`} key={index}>
                                    <time>
                                      {" "}
                                      {moment(date_next).format(
                                        "M/D (ddd) HH:mm",
                                      )}{" "}
                                    </time>
                                  </section>
                                ))}
                              </div>
                            </article>
                          )}

                          {offlinePerf.date_last_session &&
                            nextLogin.length === 0 && (
                              <div className="pf-schedule pf-last-login card-meta">
                                <span className="card-meta-label">
                                  {t("SessionHistory")}
                                </span>
                                <time>
                                  {" "}
                                  {moment(offlinePerf.date_last_session)
                                    .utc()
                                    .format("M/D (ddd)")}{" "}
                                </time>
                              </div>
                            )}
                        </a>

                        <button
                          className="grid-item btn-ghost btn-circle"
                          onClick={() => {
                            if (!user.notice_email) {
                              notificationContext.toggleOpen()
                            } else {
                              toggleBellIcon(
                                offlinePerf.user_id,
                                !offlinePerf.login_notice_flag,
                              )
                            }
                          }}
                        >
                          {offlinePerf.login_notice_flag ? (
                            <i className="fa-solid fa-bell"></i>
                          ) : (
                            <i className="fa-regular fa-bell"></i>
                          )}
                        </button>

                        {!isWhitelabel && (
                          <a
                            className="grid-item btn-ghost btn-circle"
                            onClick={(e) =>
                              goToMailbox(e, offlinePerf.user_name)
                            }
                          >
                            <i className="fa-light fa-envelope"></i>
                          </a>
                        )}
                      </li>
                    )
                  })}
                </ul>
              </>
            ) : (
              <p className="list-empty">{t("noperformer")}</p>
            )}
          </>
        )}

        {notificationContext.open && (
          <OnlineNotification
            user={user}
            setUser={setUser}
            getUserByID={getUserByID}
            setEmailAndLoginNotice={setEmailAndLoginNotice}
            isWhitelabel={isWhitelabel}
            installUrl={installUrl}
          />
        )}
      </div>
    </main>
  )
}
