"use client"

import { useState, useEffect, useCallback, memo } from "react"
import type { Socket } from "socket.io-client"

export type BreakModeSiteConfig = {
  chatURL?: string
  siteID?: string | number
  isSakuralive?: boolean
  whitelabel?: boolean
}

export type BreakModeShowErrorOpts = {
  errorType: string
  errorCode?: number
  errorMsg: string
  fatal?: boolean
}

export type BreakModeProps = {
  socket: Socket | null
  performerName: string
  locale: string
  t: (key: string) => string
  onStartChat: () => void
  onStartPreview: () => void
  onShowError?: (opts: BreakModeShowErrorOpts) => void
  siteConfig?: BreakModeSiteConfig
}

export default memo(function BreakMode({
  socket,
  performerName,
  locale,
  t,
  onStartChat,
  onStartPreview,
  onShowError,
  siteConfig,
}: BreakModeProps) {
  const [countdown, setCountdown] = useState("00")
  const [break30mode, setBreak30mode] = useState(false)

  const handleReBreakMode = useCallback(
    (data: {
      isSession?: boolean
      break_mode?: boolean
      break30mode?: boolean
    }) => {
      console.log("== handleReBreakMode ==")
      console.log(data)
      if (data.isSession) {
        onShowError?.({
          errorType: "preview",
          errorCode: 999,
          errorMsg: t("breakmode.inBreakMode"),
        })
      } else if (data.break_mode) {
        onShowError?.({
          fatal: true,
          errorType: "remoting",
          errorCode: 1115,
          errorMsg: t("breakmode.error1115"),
        })
      } else if (data.break30mode) {
        setBreak30mode(true)
      } else {
        setBreak30mode(false)
        onStartPreview()
      }
    },
    [t, onShowError, onStartPreview],
  )

  const handleCountdownBreak30Mode = useCallback(
    (data: { countdown?: string }) => {
      const value = data.countdown ?? "00"
      setCountdown(value)
      if (value === "00") {
        setBreak30mode(false)
        onStartPreview()
      }
    },
    [onStartPreview],
  )

  useEffect(() => {
    if (!socket) return

    socket.on("re_break_mode", handleReBreakMode)
    socket.on("countdown_break30mode", handleCountdownBreak30Mode)

    return () => {
      socket.off("re_break_mode", handleReBreakMode)
      socket.off("countdown_break30mode", handleCountdownBreak30Mode)
    }
  }, [socket, handleReBreakMode, handleCountdownBreak30Mode])

  const openChat = useCallback(() => {
    onStartChat()

    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [performerName, locale, siteConfig])

  if (!break30mode) return null

  return (
    <div className="onplayer-msg-container">
      <div className="onplayer-msg-content">
        <strong>{t("breakmode.vText1")}</strong>
        <p className="breakMode-timer">
          <span>{countdown}</span>
          {t("breakmode.seconds")}
        </p>
        <p>{t("breakmode.vText2")}</p>
        <button type="button" className="start-button" onClick={openChat}>
          <span>{t("breakmode.watchLiveShow")}</span>
        </button>
      </div>
    </div>
  )
})
