"use client"

import React, { useState, useEffect, useRef } from "react"
import { useWebSocket } from "@/app/providers/webSocket/webSocketProvider"
import { useTranslations } from "next-intl"
import { ONLINE_NOTIFICATION_CLEAR_TIMEOUT_MILISEC } from "@/app/conf/config"
import "./onlineNotification.scss"
import { getUser } from "@/app/lib/auth"
import { UserType } from "@/types/user"

const GUEST_RANKING_LIMIT = 30

function OnlineNotification({ locale }: { locale: string }) {
  const t = useTranslations("onlineNotification")

  const webSocketContext = useWebSocket()
  const socket = webSocketContext?.socket ?? null

  const [isOnline, setIsOnline] = useState(false)
  const [onlinePerformer, setOnlinePerformer] = useState<any>({})
  const [isFreechat, setIsFreechat] = useState(false)
  const [rankingStyle, setRankingStyle] = useState("")
  const [ranking, setRanking] = useState(0)
  const openTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null)
  const closeTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null)

  const clearNotificationTimers = () => {
    if (openTimerRef.current) {
      clearTimeout(openTimerRef.current)
      openTimerRef.current = null
    }

    if (closeTimerRef.current) {
      clearTimeout(closeTimerRef.current)
      closeTimerRef.current = null
    }
  }

  const openOnlineNotification = () => {
    console.log("openOnlineNotification")
    console.log(onlinePerformer)
    clearNotificationTimers()

    // open notification in 10 sec, then auto-close in 10 sec
    openTimerRef.current = setTimeout(() => {
      setIsOnline(true)
      openTimerRef.current = null

      closeTimerRef.current = setTimeout(() => {
        closeOnlineNotification()
      }, ONLINE_NOTIFICATION_CLEAR_TIMEOUT_MILISEC)
    }, ONLINE_NOTIFICATION_CLEAR_TIMEOUT_MILISEC)
  }

  const closeOnlineNotification = () => {
    clearNotificationTimers()
    setIsOnline(false)
  }

  const onPerformerOnline = async (event: unknown) => {
    console.log("webSocket -> performer_online")
    console.log(event)

    const user = (await getUser()) as UserType

    // guest and ranking is top 30
    if (user && Object.keys(user).length === 0) {
      if (
        (event as any).performer.ranking > 0 &&
        (event as any).performer.ranking <= GUEST_RANKING_LIMIT
      ) {
        setIsFreechat((event as any).performer.freechatMode === 1)
        setRanking((event as any).performer.ranking)
        setRankingStyle(
          (event as any).performer.ranking === 1
            ? "ranking-1st"
            : (event as any).performer.ranking === 2
              ? "ranking-2nd"
              : (event as any).performer.ranking === 3
                ? "ranking-3rd"
                : "",
        )
        clearNotificationTimers()
        setOnlinePerformer({ user_name: (event as any).performer.userName })
        openOnlineNotification()
      }
      return
    }

    // member: get favorite list from contact model
    const response = await fetch(
      "/api/onlineNotification?performer_name=" +
        (event as any).performer.screenName,
    )

    if (response.status !== 200) {
      return
    }

    const { isMember, performer } = (await response.json()) as any
    if (isMember && performer) {
      setIsFreechat(performer?.freechat_mode === 1)
      if (
        (event as any).performer.ranking > 0 &&
        (event as any).performer.ranking <= GUEST_RANKING_LIMIT
      ) {
        setRanking((event as any).performer.ranking)
        setRankingStyle(
          (event as any).performer.ranking === 1
            ? "ranking-1st"
            : (event as any).performer.ranking === 2
              ? "ranking-2nd"
              : (event as any).performer.ranking === 3
                ? "ranking-3rd"
                : "",
        )
      }
      clearNotificationTimers()
      setOnlinePerformer(performer)
      openOnlineNotification()
      return
    }
  }

  // set latest handler to the ref
  const handlerRef = useRef<(event: unknown) => void>(onPerformerOnline)

  useEffect(() => {
    if (!socket) return

    const listener = (event: unknown) => handlerRef.current(event)
    socket.on("performer_online", listener)

    return () => {
      clearNotificationTimers()
      socket.off("performer_online", listener)
    }

    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [socket])

  if (!isOnline) {
    return null
  }

  return (
    <div
      className="online-notification"
      onClick={(e) => {
        // Close only if clicking card container, not content.
        if (e.target === e.currentTarget) {
          closeOnlineNotification()
        }
      }}
    >
      <div className="online-notification-card">
        <button
          onClick={() => closeOnlineNotification()}
          className="online-notification-close"
          aria-label="Close notification"
        >
          <i className="fa-sharp fa-light fa-circle-xmark"></i>
        </button>

        <div className="online-notification-content">
          <a
            href={`/${locale}/preview/${onlinePerformer.user_name}`}
            className="online-notification-link"
            data-gtm-push-notice={onlinePerformer.user_name}
          >
            {/* Added: wrapper for avatar ring animation and ranking/freechat border styles */}
            <span
              className={`online-notification-avatar-wrap ${rankingStyle} ${rankingStyle === "" && isFreechat ? "freechat" : ""}`}
            >
              <img
                alt={onlinePerformer.user_name}
                src={`${process.env.NEXT_PUBLIC_IMAGE_URL}/WebArchive/${onlinePerformer.user_name}/flash/LinkedImage.jpg`}
                loading="lazy"
                className={`online-notification-avatar`}
              />
            </span>

            <div className="online-notification-body">
              <span className="online-notification-text">
                {t.rich("title", {
                  name: onlinePerformer.user_name,
                  br: () => <br />,
                })}
              </span>

              {/* Added: ranking badge displayed over the lower-right area of the avatar */}
              {!!ranking && (
                <div className="online-notification-ranking">
                  {locale === "ja" ? (
                    <>
                      <span>{ranking}</span>位
                    </>
                  ) : (
                    <span>Rank{ranking}</span>
                  )}
                </div>
              )}
            </div>
          </a>
        </div>
      </div>
    </div>
  )
}

export default React.memo(OnlineNotification)
