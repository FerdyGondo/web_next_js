"use client"

import { useState, memo } from "react"
import type { useTranslations } from "next-intl"
import type {
  OnlinePerformerStatusType,
  OnlinePerformerType,
} from "@/types/onlinePerformer"
import {
  OFFLINE,
  TWO_SHOT,
  LOGOUT,
  PERFECT_PRIVATE_SESSION,
} from "@/app/conf/sessionType"
import { DOUBLE_TOYS, REMOTE_TOY, TRIPLE_TOYS } from "@/app/conf/componentBit"

export default memo(function PreviewPlayerSkin({
  t,
  performerOnlineStatus,
  onlineStatus,
  isMember,
  onStartChat,
  handleReferral,
}: {
  t: ReturnType<typeof useTranslations>
  onlineStatus: string
  isMember: boolean
  onStartChat: () => void
  handleReferral: () => void
  performerOnlineStatus: OnlinePerformerStatusType
}) {
  const [comment, setComment] = useState("")

  // check if the performer is in a lovense session
  const onlinePerformer = performerOnlineStatus.performer as OnlinePerformerType
  const isLovense =
    onlinePerformer?.lovense_status && onlinePerformer?.lovense_status === 1
  console.log("== onlinePerformer ==")
  console.log(onlinePerformer)

  const isOneToy =
    onlinePerformer?.component_bit &&
    REMOTE_TOY.includes(Number(onlinePerformer?.component_bit))
  const isDoubleToy =
    onlinePerformer?.component_bit &&
    DOUBLE_TOYS.includes(Number(onlinePerformer?.component_bit))
  const isTripleToy =
    onlinePerformer?.component_bit &&
    onlinePerformer?.component_bit === TRIPLE_TOYS
  const isToy =
    isOneToy || isDoubleToy || isTripleToy || onlinePerformer?.toy_app

  const previewClickHandler = () => {
    if (
      onlineStatus === OFFLINE ||
      onlineStatus === TWO_SHOT ||
      onlineStatus === LOGOUT
    ) {
      return
    }

    if (isMember) {
      onStartChat()
    } else {
      handleReferral()
    }
  }

  if (performerOnlineStatus.status === "offline") return null

  return (
    <>
      <div className="preview-player-comment-sec">
        <div
          className={`preview-player-comment-inside ${isMember ? "is-member" : ""}`}
        >
          <input
            type="text"
            className="preview-player-comment-input-field"
            placeholder={t("enterYourComment")}
            value={comment}
            onChange={(e) => setComment(e.target.value)}
          />
          <button
            className="preview-player-comment-btn"
            onClick={previewClickHandler}
          >
            <i
              className={`fa-sharp fa-solid fa-arrow-up ${comment.length > 0 ? "is-active" : ""}`}
            ></i>
          </button>
        </div>
      </div>
      <div className="preivew-player-tool-sec">
        <button
          className="preview-tool-btn preview-tool-volume"
          onClick={previewClickHandler}
        >
          <i className="icon-mute"></i>
        </button>

        <button className="preview-tool-btn" onClick={previewClickHandler}>
          <i className="icon-heart"></i>
        </button>

        {!!isToy && (
          <button className="preview-tool-btn" onClick={previewClickHandler}>
            <i className="icon-toy"></i>
          </button>
        )}

        {!!isLovense && (
          <button className="preview-tool-btn" onClick={previewClickHandler}>
            <i className="icon-lovense"></i>
          </button>
        )}

        <button className="preview-tool-btn" onClick={previewClickHandler}>
          <i className="icon-twoshot"></i>
        </button>

        {/*
        <button className="preview-tool-btn" onClick={previewClickHandler}>
          <i className="icon-dollar"></i>
        </button>

        <button className="preview-tool-btn" onClick={previewClickHandler}>
          <i className="icon-ellipsis"></i>
        </button>
        */}
      </div>
    </>
  )
})
