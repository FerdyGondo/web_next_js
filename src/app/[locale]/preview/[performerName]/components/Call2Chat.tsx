/* eslint-disable @next/next/no-img-element */
"use client"

import { useEffect, useRef, useState, memo } from "react"
import {
  cancelCall,
  placeCall,
  queryCall,
  timeoutCall,
  vwrAnswerCall,
} from "@/app/lib/call2chat"
import { useTranslations } from "next-intl"

type Call2ChatProps = {
  performerName: string
  performerImage: string
  viewerName: string
  viewerPoints: number
  onCallStatusChange?: (status: string) => void
  call2chat: boolean
  setCall2Chat: (next: boolean) => void
  t: ReturnType<typeof useTranslations>
}

const MINIMUM_POINTS = 2.2
const declineStatus = ["decline1", "decline2", "decline3"]

export default memo(function Call2Chat({
  performerName,
  performerImage,
  viewerName,
  viewerPoints,
  onCallStatusChange,
  call2chat,
  setCall2Chat,
  t,
}: Call2ChatProps) {
  const [callStatus, setCallStatus] = useState("idle")
  const [error, setError] = useState<string | null>(null)
  const [isModalOpen, setIsModalOpen] = useState(false)
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null)
  const queryAttemptsRef = useRef(0)
  const extendAttemptsRef = useRef(0)

  useEffect(() => {
    const modal = document.getElementById("modalCall2Chat")
    if (modal) {
      if (isModalOpen) {
        modal.classList.add("modal-open")
      } else {
        modal.classList.remove("modal-open")
      }
    }

    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isModalOpen])

  useEffect(() => {
    return () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current)
        intervalRef.current = null
      }
      handleEndCall()
      setIsModalOpen(false)
    }

    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  useEffect(() => {
    if (call2chat) {
      setIsModalOpen(true)
      if (viewerPoints < MINIMUM_POINTS) {
        setCallStatus("outofpoints")
      } else if (callStatus === "idle") {
        startCall()
      }
    }

    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [call2chat, viewerPoints, callStatus])

  const handleModalClick = (event: React.MouseEvent<HTMLDivElement>) => {
    const target = event.target as HTMLElement
    if (
      target.id === "modalCall2Chat" ||
      target.id === "closeModalCall2Chat" ||
      target.id === "cancelCallButton"
    ) {
      setIsModalOpen(false)
      if (callStatus !== "idle" && callStatus !== "ended") {
        handleEndCall()
      }
      setCall2Chat(false)
    }
  }

  const startCall = async () => {
    await handleStartCall()
  }

  const startQueryingCallStatus = () => {
    queryAttemptsRef.current = 0
    if (intervalRef.current) {
      clearInterval(intervalRef.current)
    }
    console.log("== startQueryingCallStatus ==")
    const interval = setInterval(async () => {
      const MAX_ATTEMPTS = 6
      try {
        queryAttemptsRef.current += 1
        const currentAttempts = queryAttemptsRef.current

        const response = await queryCall(performerName, viewerName)
        console.log("== startQueryingCallStatus ==")
        console.log(response)
        if (response.success) {
          const status = response.data || "waiting"
          setCallStatus(status)
          onCallStatusChange?.(status)

          if (status === "ended" || status === "error") {
            if (intervalRef.current) {
              clearInterval(intervalRef.current)
              intervalRef.current = null
            }
          } else if (declineStatus.includes(status)) {
            processDecline()
          } else if (status === "timeout") {
            processTimeout()
          } else if (status === "extend") {
            processExtend()
          } else {
            openChatLink(status)
          }
        } else if (currentAttempts > MAX_ATTEMPTS) {
          setError("No response after 3 attempts")
          queryAttemptsRef.current = 0
          processTimeout()
        }
      } catch (error) {
        queryAttemptsRef.current += 1
        const currentAttempts = queryAttemptsRef.current
        if (currentAttempts > MAX_ATTEMPTS) {
          setError("Connection failed after 3 attempts")
          processTimeout()
        }
      }
    }, 10000)

    intervalRef.current = interval
  }

  const openChatLink = async (chatURL: string) => {
    if (
      chatURL.includes(`/hiddenvoicechat/${performerName}/`) ||
      chatURL.includes(`/hchat/${performerName}/`)
    ) {
      const response = await vwrAnswerCall(performerName, viewerName)
      if (response.success) {
        setCallStatus("startchat")
        onCallStatusChange?.("startchat")
        if (intervalRef.current) {
          clearInterval(intervalRef.current)
          intervalRef.current = null
        }
      }
      let lang = t("currentSiteLang")
      if (lang === "ja") {
        lang = "jp"
      }
      const host = `${process.env.NEXT_PUBLIC_CALL2CHAT_CHAT_URL}` as string
      const chatPath = `${host}${chatURL}${lang}`
      window.open(chatPath, "_self")
    }
  }

  const processTimeout = async () => {
    try {
      setCallStatus("timeout")
      onCallStatusChange?.("timeout")
      const response = await timeoutCall(performerName, viewerName)
      if (response.success) {
        if (intervalRef.current) {
          clearInterval(intervalRef.current)
          intervalRef.current = null
        }
      } else {
        setError(response.error || "Failed to process timeout")
      }
    } catch (error) {
      const err = error as Error
      setError(err.message)
    }
  }

  const processDecline = () => {
    if (intervalRef.current) {
      clearInterval(intervalRef.current)
      intervalRef.current = null
    }
  }

  const processExtend = () => {
    const MAX_ATTEMPTS = 6
    extendAttemptsRef.current += 1
    const extendAttempts = extendAttemptsRef.current
    if (extendAttempts > MAX_ATTEMPTS) {
      setCallStatus("timeout")
      setError("Max extend attempts reached")
      onCallStatusChange?.("timeout")
      if (intervalRef.current) {
        clearInterval(intervalRef.current)
        intervalRef.current = null
        extendAttemptsRef.current = 0
      }
    } else {
      setCallStatus("extend")
      onCallStatusChange?.("extend")
    }
  }

  const handleStartCall = async () => {
    try {
      setCallStatus("calling")
      setError(null)
      const response = await placeCall(performerName, viewerName)
      console.log("== response ==")
      console.log(response)
      if (response.success) {
        // if the response is "success" or "", it means the call is connected
        // { "success": true, "data": "" }
        if (response.data === "success" || response.data === "") {
          setCallStatus("connected")
          onCallStatusChange?.("connected")
          startQueryingCallStatus()
        } else if (response.data === "timeout") {
          processTimeout()
        }
      } else {
        setCallStatus("error")
        setError(response.error || "Request failed")
        onCallStatusChange?.("error")
      }
    } catch (error) {
      const err = error as Error
      setCallStatus("error")
      setError(err.message)
      onCallStatusChange?.("error")
    }
  }

  const handleEndCall = async () => {
    if (callStatus === "idle" || callStatus === "ended") {
      return
    }
    try {
      if (intervalRef.current) {
        clearInterval(intervalRef.current)
        intervalRef.current = null
      }
      const response = await cancelCall(performerName, viewerName)
      if (response.success) {
        setCallStatus("ended")
        onCallStatusChange?.("ended")
      } else {
        setCallStatus("error")
        setError(response.error || "Request failed")
        onCallStatusChange?.("error")
      }
    } catch (error) {
      const err = error as Error
      setCallStatus("error")
      setError(err.message)
      onCallStatusChange?.("error")
    }
  }

  const renderCallButton = () => {
    switch (callStatus) {
      case "idle":
        return (
          <button onClick={handleStartCall} className="call-button start-call">
            {t("call2chat.start")}
          </button>
        )
      case "outofpoints":
        return (
          <button
            onClick={() => {
              const lang = t("currentSiteLang")
              if (process.env.NEXT_PUBLIC_VIEWER_MOBILE_URL) {
                window.location.href = `${process.env.NEXT_PUBLIC_VIEWER_MOBILE_URL}/${lang}/member/purchasePoints`
              }
            }}
            className="call-button cancel-call"
          >
            {t("call2chat.purchaseBtn")}
          </button>
        )
      case "calling":
      case "connected":
      case "waiting":
      case "extend":
      case "ended":
      case "timeout":
      case "declined":
      case "startchat":
      default:
        return (
          <button
            onClick={handleEndCall}
            id="cancelCallButton"
            className="call-button cancel-call"
          >
            {t("call2chat.cancel")}
          </button>
        )
    }
  }

  const renderCallStatus = () => {
    switch (callStatus) {
      case "idle":
        return <span className="call-status idle">{t("call2chat.idle")}</span>
      case "calling":
      case "connected":
      case "waiting":
        return (
          <span className="call-status calling">
            <i className="fa-solid fa-phone fa-beat-fade"></i>
            {t("call2chat.calling")}
          </span>
        )
      case "extend":
        return (
          <span className="call-status extend">{t("call2chat.extend")}</span>
        )
      case "ended":
      case "timeout":
        return (
          <span className="call-status timeout">{t("call2chat.timeout")}</span>
        )
      case "decline1":
      case "decline2":
      case "decline3":
        return (
          <span className="call-status declined">
            {t.rich("call2chat.decline", { username: performerName })}
          </span>
        )
      case "outofpoints":
        return (
          <span className="call-status calling">
            {t("call2chat.outofpoints")}
          </span>
        )
      case "error":
        return <span className="call-status error">{t("call2chat.error")}</span>
      case "startchat":
        return (
          <span className="call-status startchat">
            {t("call2chat.startchat")}
          </span>
        )
      default:
        return <span className="call-status idle">{t("call2chat.idle")}</span>
    }
  }

  const updateBalloonMessage = () => {
    if (!declineStatus.includes(callStatus)) {
      return null
    }
    return (
      <div className="balloon-wrap" style={{ display: "block" }}>
        <div className="balloon">
          <p>{t(`call2chat.${callStatus}`)}</p>
        </div>
      </div>
    )
  }

  if (!call2chat) {
    return null
  }

  return (
    <div id="modalCall2Chat" className="modal modal-call">
      <div className="modal-inner">
        <div className="preview-moda" onClick={handleModalClick}>
          <div className="modal-content">
            <div className="modal-content-container">
              <h2>{performerName}</h2>
              <div className="figure-wrap">
                <img src={performerImage} alt={performerName} />
              </div>
              <div className="modal-action-wrap">
                {renderCallStatus()}
                {renderCallButton()}
              </div>
              {updateBalloonMessage()}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
})
