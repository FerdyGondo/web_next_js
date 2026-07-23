/* eslint-disable @next/next/no-img-element */
"use client"

import { useState, useEffect, useRef, memo } from "react"
import type { OnlinePerformerStatusType } from "@/types/onlinePerformer"
import type { useTranslations } from "next-intl"
import PreviewPlayer from "@/app/components/hlsplayer/previewPlayer"
import NextButton from "./NextButton"
import BreakMode from "./BreakMode"
import PreviewMessage from "./PreviewMessage"
import ChatMessage from "./ChatMessage"
import ChatButton from "./ChatButton"
import PreviewPlayerSkin from "./PreviewPlayerSkin"
import PreviewStatus from "./PreviewStatus"
import PinP from "./PinP"
import SocketClient from "@/app/lib/socket"
import { type Socket } from "socket.io-client"
import {
  FREECHAT,
  INSESSION,
  LOGOUT,
  OFFLINE,
  TWO_SHOT,
} from "@/app/conf/sessionType"
import {
  PERFORMER_MOBILE_APP_RATE_ID,
  PERFORMER_WEBRTCCHAT_MOBILE_RATE_ID,
} from "@/app/conf/rateId"
import {
  PREVIEW_TOTAL_SEC,
  PREVIEW_RESET_MS,
  ONLINE_NOTIFICATION_CLEAR_TIMEOUT_MILISEC,
} from "@/app/conf/config"
import StartToChatModal from "./StartToChatModal"
import { useRouter } from "@/app/lib/navigation"
import { useWebSocket } from "@/app/providers/webSocket/webSocketProvider"
import { isCursorOnFormElement } from "@/app/util/validation"

const PREVIEW_COOLDOWN_SECONDS = "PREVIEW_COOLDOWN_SECONDS" // cooldown time
const PREVIEW_COOLDOWN_UPDATED = "PREVIEW_COOLDOWN_UPDATED" // legacy key
const PREVIEW_COOLDOWN_UNTIL = "PREVIEW_COOLDOWN_UNTIL" // cooldown end timestamp

function getCookieValue(name: string): string | null {
  if (typeof document === "undefined") return null
  const escapedName = name.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")
  const match = document.cookie.match(
    new RegExp(`(?:^|; )${escapedName}=([^;]*)`),
  )
  if (match == null) return null
  return decodeURIComponent(match[1])
}

function setCookieValue(
  name: string,
  value: string,
  maxAgeSeconds: number,
): void {
  if (typeof document === "undefined") return
  document.cookie = `${name}=${encodeURIComponent(value)}; path=/; max-age=${maxAgeSeconds}`
}

function removeCookie(name: string): void {
  if (typeof document === "undefined") return
  document.cookie = `${name}=; path=/; max-age=0`
}

function clearPreviewCooldown(): void {
  removeCookie(PREVIEW_COOLDOWN_SECONDS)
  removeCookie(PREVIEW_COOLDOWN_UPDATED)
  removeCookie(PREVIEW_COOLDOWN_UNTIL)
}

function getPreviewCooldownRemainingMs(): number | null {
  const untilRaw = getCookieValue(PREVIEW_COOLDOWN_UNTIL)
  if (untilRaw == null) return null
  const cooldownUntil = Number(untilRaw)
  if (Number.isNaN(cooldownUntil)) {
    removeCookie(PREVIEW_COOLDOWN_UNTIL)
    return null
  }

  const remaining = cooldownUntil - Date.now()
  if (remaining <= 0) {
    clearPreviewCooldown()
    return null
  }
  return remaining
}

function getUsedSeconds(): number {
  const raw = getCookieValue(PREVIEW_COOLDOWN_SECONDS)
  if (raw == null) return 0
  const n = Number(raw)
  return Number.isNaN(n) || n < 0 ? 0 : n
}

function getRemainingSeconds(): number {
  return Math.max(0, PREVIEW_TOTAL_SEC - getUsedSeconds())
}

function addUsedSeconds(seconds: number): void {
  if (seconds <= 0) return
  const prev = getUsedSeconds()
  const total = Math.min(PREVIEW_TOTAL_SEC, prev + seconds)
  const maxAgeSeconds = Math.ceil(PREVIEW_RESET_MS / 1000)
  setCookieValue(PREVIEW_COOLDOWN_SECONDS, String(total), maxAgeSeconds)
}

function touchUsedSeconds(): void {
  const used = Math.min(PREVIEW_TOTAL_SEC, getUsedSeconds())
  const maxAgeSeconds = Math.ceil(PREVIEW_RESET_MS / 1000)
  setCookieValue(PREVIEW_COOLDOWN_SECONDS, String(used), maxAgeSeconds)
}

function startPreviewCooldown(): void {
  const maxAgeSeconds = Math.ceil(PREVIEW_RESET_MS / 1000)
  removeCookie(PREVIEW_COOLDOWN_SECONDS)
  removeCookie(PREVIEW_COOLDOWN_UPDATED)
  setCookieValue(
    PREVIEW_COOLDOWN_UNTIL,
    String(Date.now() + PREVIEW_RESET_MS),
    maxAgeSeconds,
  )
}

export type PreviewVideoProps = {
  isOnline: boolean
  performerOnlineStatus: OnlinePerformerStatusType
  performerImage: string
  performerName: string
  locale: string
  isMember: boolean
  onStartChat: () => void
  onCall2Chat: () => void
  handleReferral: () => void
  randomPreview: any
  NO_FREECHAT_PREVIEW: boolean
  t: ReturnType<typeof useTranslations>
  onlineStatus: string
  setOnlineStatus: (status: string) => void
  nextLoginTimes: string[]
  allowCall2Chat: boolean
  freeServers: string[]
  performerSocketID: string
  isWhitelabel: boolean
  referral: boolean
  call2Chat: boolean
}

export default memo(function PreviewVideo({
  isOnline,
  performerOnlineStatus,
  performerImage,
  performerName,
  locale,
  isMember,
  onStartChat,
  onCall2Chat,
  handleReferral,
  randomPreview,
  NO_FREECHAT_PREVIEW,
  t,
  onlineStatus,
  setOnlineStatus,
  nextLoginTimes,
  allowCall2Chat,
  freeServers,
  performerSocketID,
  isWhitelabel,
  referral,
  call2Chat,
}: PreviewVideoProps) {
  const [isConnected, setIsConnected] = useState(false)
  const [isPlaying, setIsPlaying] = useState(false)
  const [isPinPPlaying, setIsPinPPlaying] = useState(false)
  const [remainingPreviewSec, setRemainingPreviewSec] = useState<number | null>(
    null,
  )
  const [isPreviewCooldown, setIsPreviewCooldown] = useState(false)
  const [isStartToChatModalOpen, setIsStartToChatModalOpen] = useState(false)
  const [showPinP, setShowPinP] = useState(false)
  const [renderPinP, setRenderPinP] = useState(false)
  const [isPinPVisible, setIsPinPVisible] = useState(false)
  const [isPinPDismissed, setIsPinPDismissed] = useState(false)

  // for preview player
  const [hasPlaybackError, setHasPlaybackError] = useState(false)

  // Use ref to store socket so callbacks always have access to current instance
  const socketRef = useRef<Socket | null>(null)
  const previewLimitTimerRef = useRef<number | undefined>(undefined)
  const previewCooldownResetTimerRef = useRef<number | undefined>(undefined)
  const sessionStartRef = useRef<number>(0)
  const previewPlayerWrapperRef = useRef<HTMLDivElement>(null)
  const referralRef = useRef(referral)
  const call2ChatRef = useRef(call2Chat)

  const isPerformerMobile =
    performerOnlineStatus.rate_id === PERFORMER_WEBRTCCHAT_MOBILE_RATE_ID ||
    performerOnlineStatus.rate_id === PERFORMER_MOBILE_APP_RATE_ID

  // webSocket to receive online notification
  const webSocketContext = useWebSocket()
  const socket = webSocketContext?.socket ?? null
  const router = useRouter()

  // check modal is opened and update the ref
  useEffect(() => {
    // check referral modal is opened
    referralRef.current = referral

    // check call2chat modal is opened
    call2ChatRef.current = call2Chat

    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [referral, call2Chat])

  const onPerformerOnline = async (event: unknown) => {
    // if performer referral or call2chat modal is opened, not start preview video
    const currentReferral = referralRef.current
    const currentCall2chat = call2ChatRef.current
    if (currentReferral || currentCall2chat) return

    // if the user is typing in the form element, not start preview video
    const isTypingTarget = isCursorOnFormElement()
    if (isTypingTarget) return

    // if the user is in the performer page, start preview video
    const isInPerformerPage =
      (event as any).performer.screenName === performerName
    if (isInPerformerPage) {
      // Re-fetch server-rendered data without a full page reload, if the performer name is the same as the current performer name.
      setTimeout(() => {
        router.refresh()
      }, ONLINE_NOTIFICATION_CLEAR_TIMEOUT_MILISEC)
    }
  }

  // connect to webSocket only if the performer is online and the user is a member.
  useEffect(() => {
    if (!socket) return

    socket.on("performer_online", onPerformerOnline)

    return () => {
      socket.off("performer_online", onPerformerOnline)
    }

    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [socket])

  const _onConnect = () => {
    setIsConnected(true)
    if (
      performerSocketID &&
      freeServers &&
      performerOnlineStatus?.performer?.session_type === 110
    ) {
      console.log("=== break mode started ===")
      console.log(performerOnlineStatus?.channel_id)
      socketRef.current?.emit("is_break_mode", {
        room: String(performerOnlineStatus?.channel_id),
      })
    }
  }

  const _startPreview = () => {
    console.log("== _startPreview ==")
    if (performerOnlineStatus?.voicechat_in_use) {
      return
    }

    const cooldownRemainingMs = getPreviewCooldownRemainingMs()
    const remaining = getRemainingSeconds()
    if (cooldownRemainingMs != null && onlineStatus === FREECHAT) {
      setIsPreviewCooldown(true)
      sessionStartRef.current = 0
    } else if (remaining <= 0 && onlineStatus === FREECHAT) {
      startPreviewCooldown()
      setIsPreviewCooldown(true)
      sessionStartRef.current = 0
    } else {
      sessionStartRef.current = Date.now()
      setIsPreviewCooldown(false)
    }

    setIsPlaying(true)
    socketRef.current?.emit("start_viewer_preview", {
      pf_socket_id: performerSocketID,
    })
  }

  const _stopPreview = () => {
    console.log("== _stopPreview ==")
    const channelId = performerOnlineStatus?.channel_id
    if (sessionStartRef.current && onlineStatus === FREECHAT) {
      const elapsedSec = (Date.now() - sessionStartRef.current) / 1000
      addUsedSeconds(elapsedSec)
      sessionStartRef.current = 0
    } else if (onlineStatus === FREECHAT) {
      touchUsedSeconds()
    }
    setIsPlaying(false)
    emitStopViewerPreview()
  }

  // emit stop_viewer_preview to Node to reduce the number of viewers viewing
  const emitStopViewerPreview = () => {
    const channelId = performerOnlineStatus?.channel_id
    socketRef.current?.emit("stop_viewer_preview", {
      room: String(channelId),
      pf_socket_id: performerSocketID,
    })
  }

  const stopPreviewRef = useRef<() => void>(() => {})
  stopPreviewRef.current = _stopPreview

  const persistPreviewCooldownRef = useRef<() => void>(() => {})
  persistPreviewCooldownRef.current = () => {
    if (sessionStartRef.current && onlineStatus === FREECHAT) {
      const elapsedSec = (Date.now() - sessionStartRef.current) / 1000
      addUsedSeconds(elapsedSec)
      sessionStartRef.current = 0
      return
    }

    if (onlineStatus === FREECHAT) {
      touchUsedSeconds()
    }
  }

  useEffect(() => {
    let onunloadEvent = false
    window.onunload = window.onbeforeunload = () => {
      if (!onunloadEvent) {
        onunloadEvent = true
        emitStopViewerPreview()
      }
    }

    if (typeof window === "undefined") return
    const handler = () => {
      persistPreviewCooldownRef.current()
    }
    window.addEventListener("beforeunload", handler)
    window.addEventListener("pagehide", handler)
    return () => {
      window.removeEventListener("beforeunload", handler)
      window.removeEventListener("pagehide", handler)
    }

    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  // set remaining seconds
  useEffect(() => {
    if (!isPlaying || onlineStatus !== FREECHAT || isPreviewCooldown) {
      if (previewLimitTimerRef.current !== undefined) {
        window.clearTimeout(previewLimitTimerRef.current)
        previewLimitTimerRef.current = undefined
      }
      return
    }

    const remainingMs = getRemainingSeconds() * 1000
    if (remainingMs <= 0) {
      return
    }

    const timerId = window.setTimeout(() => {
      previewLimitTimerRef.current = undefined
      startPreviewCooldown()
      sessionStartRef.current = 0
      setRemainingPreviewSec(null)
      setIsPreviewCooldown(true)
    }, remainingMs)
    previewLimitTimerRef.current = timerId

    return () => {
      if (previewLimitTimerRef.current !== undefined) {
        window.clearTimeout(previewLimitTimerRef.current)
        previewLimitTimerRef.current = undefined
      }
    }

    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isPlaying, onlineStatus, isPreviewCooldown])

  // After reset duration passes, clear cooldown, restore full preview time,
  // then return to normal preview mode.
  useEffect(() => {
    if (typeof window === "undefined") return
    if (onlineStatus !== FREECHAT) {
      if (previewCooldownResetTimerRef.current !== undefined) {
        window.clearTimeout(previewCooldownResetTimerRef.current)
        previewCooldownResetTimerRef.current = undefined
      }
      return
    }

    const remainingMs = getPreviewCooldownRemainingMs()
    if (remainingMs == null) return

    if (previewCooldownResetTimerRef.current !== undefined) {
      window.clearTimeout(previewCooldownResetTimerRef.current)
      previewCooldownResetTimerRef.current = undefined
    }

    previewCooldownResetTimerRef.current = window.setTimeout(() => {
      clearPreviewCooldown()
      setRemainingPreviewSec(PREVIEW_TOTAL_SEC)
      setIsPreviewCooldown(false)
      previewCooldownResetTimerRef.current = undefined
    }, remainingMs)

    return () => {
      if (previewCooldownResetTimerRef.current !== undefined) {
        window.clearTimeout(previewCooldownResetTimerRef.current)
        previewCooldownResetTimerRef.current = undefined
      }
    }
  }, [isPlaying, onlineStatus])

  // Remaining preview seconds (of the 10min total) for this channel
  // keep chaking every second
  useEffect(() => {
    if (
      onlineStatus !== FREECHAT ||
      typeof window === "undefined" ||
      performerOnlineStatus?.channel_id == null
    ) {
      setRemainingPreviewSec(null)
      return
    }

    const update = () => {
      const remaining = getRemainingSeconds()
      const cooldownRemainingMs = getPreviewCooldownRemainingMs()
      const isCooldown = cooldownRemainingMs != null
      setIsPreviewCooldown(isCooldown)
      setRemainingPreviewSec(
        isCooldown ? null : remaining > 0 ? remaining : null,
      )
    }
    update()
    const intervalId = window.setInterval(update, 1000)

    return () => window.clearInterval(intervalId)

    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [onlineStatus, performerOnlineStatus?.channel_id, isPlaying])

  const _setPreviewToChat = (data: any) => {
    console.log("== _setPreviewToChat ==")
    console.log(data)
    setIsPlaying(false)
    setOnlineStatus(INSESSION)
  }

  const _finishPreview = () => {
    console.log("== _finishPreview ==")
    setIsPlaying(false)
    setOnlineStatus(LOGOUT)
    emitStopViewerPreview()
  }

  const _closeSession = () => {
    console.log("== _closeSession ==")
    setIsPlaying(false)
    setOnlineStatus(LOGOUT)
    emitStopViewerPreview()
  }

  const _disablePreview = () => {
    console.log("== _disablePreview ==")
    setIsPlaying(false)
    emitStopViewerPreview()
  }

  const _sendError = (data: any) => {
    console.log("== _sendError ==")
    console.log(data)
    setIsPlaying(false)
    setOnlineStatus(LOGOUT)
  }

  useEffect(() => {
    if (!isOnline || (onlineStatus === FREECHAT && NO_FREECHAT_PREVIEW)) {
      socketRef.current = null
      return
    }

    const MS = new SocketClient()
    const s = MS.initializeSocket()
    socketRef.current = s // Update ref with current socket instance

    s.on("connect", _onConnect)
    s.on("preview_to_chat", _setPreviewToChat)
    s.on("finish_preview", _finishPreview)
    s.on("close_session", _closeSession)
    s.on("disable_preview", _disablePreview)
    s.on("send_error", _sendError)

    return () => {
      s.off("connect", _onConnect)
      s.off("preview_to_chat", _setPreviewToChat)
      s.off("finish_preview", _finishPreview)
      s.off("close_session", _closeSession)
      s.off("disable_preview", _disablePreview)
      s.off("send_error", _sendError)

      socketRef.current = null
    }

    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isOnline, performerOnlineStatus?.channel_id])

  useEffect(() => {
    const target = previewPlayerWrapperRef.current
    if (!isPlaying || target == null || typeof window === "undefined") {
      setShowPinP(false)
      return
    }

    const observer = new IntersectionObserver(
      (entries) => {
        const entry = entries[0]

        if (entry.isIntersecting) {
          setShowPinP(false)
          setIsPinPDismissed(false)
          return
        }

        setShowPinP(!isPinPDismissed)
        setIsPinPPlaying(true)
      },
      {
        root: null,
        threshold: 0.1,
      },
    )

    observer.observe(target)

    return () => {
      observer.disconnect()
    }
  }, [isPinPDismissed, isPlaying])

  useEffect(() => {
    let hideTimer: ReturnType<typeof setTimeout> | undefined

    if (showPinP) {
      setRenderPinP(true)
      setIsPinPVisible(true)
      return
    }

    setIsPinPVisible(false)
    hideTimer = setTimeout(() => {
      setRenderPinP(false)
    }, 280)

    return () => {
      if (hideTimer) {
        clearTimeout(hideTimer)
      }
    }
  }, [showPinP])

  const previewClickHandler = () => {
    if (
      onlineStatus === OFFLINE ||
      onlineStatus === TWO_SHOT ||
      onlineStatus === LOGOUT
    ) {
      return
    }

    if (isMember) {
      //onStartChat()
      setIsStartToChatModalOpen(true)
    } else {
      handleReferral()
    }
  }

  const setToClose = () => {
    // Wait for animation to complete before removing from DOM
    setTimeout(() => {
      setIsStartToChatModalOpen(false)
    }, 300)
  }

  return (
    <>
      <div
        className="preview-video-container"
        style={{ backgroundImage: `url('${performerImage}')` }}
        onClick={
          isMember && onlineStatus === FREECHAT ? onStartChat : undefined
        }
      >
        <div className="performer-name-sec">
          <img src={performerImage} alt={performerName} />
          <span>{performerName}</span>
        </div>

        <PreviewStatus
          t={t}
          performerOnlineStatus={performerOnlineStatus}
          locale={locale}
          isWhitelabel={isWhitelabel}
        />

        {isPlaying && (
          <>
            <PreviewPlayer
              channelID={String(performerOnlineStatus.channel_id)}
              performerOnlineStatus={performerOnlineStatus}
              freeServers={freeServers}
              playing={isPlaying}
              isBlurred={isPreviewCooldown}
              onClick={previewClickHandler}
              previewPlayerWrapperRef={
                previewPlayerWrapperRef as React.RefObject<HTMLDivElement>
              }
              isPerformerMobile={isPerformerMobile}
              hasPlaybackError={hasPlaybackError}
              setHasPlaybackError={setHasPlaybackError}
            />

            {!isPreviewCooldown && (
              <>
                <PreviewPlayerSkin
                  t={t}
                  performerOnlineStatus={performerOnlineStatus}
                  onlineStatus={onlineStatus}
                  isMember={isMember}
                  onStartChat={onStartChat}
                  handleReferral={handleReferral}
                />

                <ChatMessage
                  locale={locale}
                  t={t}
                  socket={socketRef.current}
                  performerName={performerName}
                  performerAvatarUrl={performerImage}
                />
              </>
            )}
          </>
        )}

        {onlineStatus !== FREECHAT && (
          <StartToChatModal
            t={t}
            isStartToChatModalOpen={isStartToChatModalOpen}
            setToClose={setToClose}
            onStartChat={onStartChat}
          />
        )}

        <PreviewMessage
          t={t}
          performerName={performerName}
          performerOnlineStatus={performerOnlineStatus}
          onlineStatus={onlineStatus}
          nextLoginTimes={nextLoginTimes}
          playing={isPreviewCooldown ? false : isPlaying}
          hasPlaybackError={hasPlaybackError}
        />

        <ChatButton
          locale={locale}
          t={t}
          isOnline={isOnline}
          onlineStatus={onlineStatus}
          allowCall2Chat={allowCall2Chat}
          onStartChat={onStartChat}
          onCall2Chat={onCall2Chat}
        />

        <NextButton
          performerName={performerName}
          locale={locale}
          isMember={isMember}
          randomPreview={randomPreview}
          t={t}
        />

        {isOnline && socketRef.current && (
          <BreakMode
            socket={socketRef.current}
            performerName={performerName}
            locale={locale}
            t={t}
            onStartChat={onStartChat}
            onStartPreview={_startPreview}
            onShowError={(opts) => {
              // Optional: hook into NotificationProvider or toast
              console.warn("[BreakMode]", opts.errorType, opts.errorMsg)
            }}
          />
        )}
      </div>
      {renderPinP && (
        <PinP
          channelID={performerOnlineStatus?.channel_id?.toString() || ""}
          performerName={performerName}
          freeServers={freeServers}
          playing={isPinPPlaying}
          isBlurred={isPreviewCooldown}
          isPerformerMobile={isPerformerMobile}
          isVisible={isPinPVisible}
          onClose={() => {
            setIsPinPDismissed(true)
            setShowPinP(false)
          }}
        />
      )}
    </>
  )
})
