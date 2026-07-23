"use client"

import { memo } from "react"
import { FREECHAT, INSESSION, STANDBY } from "@/app/conf/sessionType"
import { OnlinePerformerStatusType } from "@/types/onlinePerformer"

export default memo(function ChatButton({
  locale,
  t,
  isOnline,
  onlineStatus,
  allowCall2Chat,
  onStartChat,
  onCall2Chat,
}: {
  locale: string
  t: Function
  isOnline: boolean
  onlineStatus: string
  allowCall2Chat: boolean
  onStartChat: () => void
  onCall2Chat: () => void
}) {
  // offline
  if (!isOnline) {
    if (allowCall2Chat) {
      return (
        <div className="preview-video-chat-button">
          <button
            className="start-button start-call"
            onClick={(event) => {
              event.preventDefault()
              event.stopPropagation()
              onCall2Chat()
            }}
          >
            <span className="btn-label">{t("call2chat.start")}</span>
          </button>
        </div>
      )
    }
  }

  // online
  if (
    isOnline &&
    (onlineStatus === STANDBY ||
      onlineStatus === INSESSION ||
      onlineStatus === FREECHAT)
  ) {
    return (
      <div className="preview-video-chat-button">
        <button
          className="start-button"
          onClick={(event) => {
            event.preventDefault()
            event.stopPropagation()
            onStartChat()
          }}
        >
          <span className="btn-label">
            {t(
              onlineStatus === STANDBY
                ? "startToChat.enterChat"
                : "startToChat.startChat",
            )}
          </span>
        </button>
      </div>
    )
  }

  // default no button
  return null
})
