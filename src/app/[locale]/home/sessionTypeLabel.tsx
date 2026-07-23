import React from "react"
import { useTranslations } from "next-intl"
import {
  FREE_SESSION,
  PUBLIC_SESSION,
  ROM,
  PERFECT_PRIVATE_SESSION,
} from "@/app/conf/sessionType"
import { REMOTE_TOY, DOUBLE_TOYS, TRIPLE_TOYS } from "@/app/conf/componentBit"

function SessionTypeLabel({
  onlinePerformer,
  locale,
  whitelabel,
}: {
  onlinePerformer: {
    freechat_mode?: number
    session_type?: number
    component_bit?: number
    hidden_key?: string
    lovense_status?: number
    lovense_in_use?: number
    categories?: string
    break_mode?: number
  }
  locale?: string
  whitelabel?: boolean
}) {
  const t = useTranslations("thumbnail")
  console.log("== sessionTypeLabel ==")
  console.log(onlinePerformer)
  return (
    <>
      {onlinePerformer?.hidden_key &&
      onlinePerformer?.hidden_key !== "" &&
      onlinePerformer?.hidden_key !== null ? (
        <span className="pf-status-sec offline-mode">{t("offline")}</span>
      ) : onlinePerformer?.freechat_mode &&
        onlinePerformer?.freechat_mode === 1 ? (
        <span className="pf-status-sec free-chat">{t("freechat")}</span>
      ) : onlinePerformer?.session_type &&
        onlinePerformer?.session_type === PERFECT_PRIVATE_SESSION ? (
        <span className="pf-status-sec two-shot-mode">{t("twoshot")}</span>
      ) : onlinePerformer?.component_bit &&
        REMOTE_TOY.includes(Number(onlinePerformer?.component_bit)) ? (
        <span className="pf-status-sec vibe-mode">{t("remocha")}</span>
      ) : onlinePerformer?.component_bit &&
        DOUBLE_TOYS.includes(Number(onlinePerformer?.component_bit)) ? (
        <span className="pf-status-sec w-vibe-mode">{t("wremocha")}</span>
      ) : onlinePerformer?.component_bit &&
        onlinePerformer?.component_bit === TRIPLE_TOYS ? (
        <span className="pf-status-sec t-vibe-mode">{t("triremocha")}</span>
      ) : onlinePerformer?.session_type &&
        onlinePerformer?.session_type !== PERFECT_PRIVATE_SESSION &&
        onlinePerformer?.lovense_status &&
        onlinePerformer?.lovense_status === 1 &&
        onlinePerformer?.lovense_in_use &&
        onlinePerformer?.lovense_in_use === 1 ? (
        <span className="pf-status-sec vibe-mode">{t("lovense")}</span>
      ) : (onlinePerformer?.session_type &&
          onlinePerformer?.session_type === PUBLIC_SESSION) ||
        onlinePerformer?.session_type === ROM ? (
        <span className="pf-status-sec chat-mode">{t("chat")}</span>
      ) : onlinePerformer?.session_type &&
        onlinePerformer?.session_type === FREE_SESSION ? (
        <span className="pf-status-sec standby-mode">{t("standby")}</span>
      ) : onlinePerformer?.categories &&
        onlinePerformer?.categories?.includes("9943") &&
        onlinePerformer?.break_mode &&
        onlinePerformer?.break_mode !== 1 &&
        (onlinePerformer?.hidden_key === null ||
          onlinePerformer?.hidden_key === "") &&
        locale === "ja" &&
        !whitelabel ? ( // WL-186 DX only Call2Chat
        <span className="pf-status-sec callme-mode">{t("Callme")}</span>
      ) : (
        <span className="pf-status-sec offline-mode">{t("offline")}</span>
      )}
    </>
  )
}

export default React.memo(SessionTypeLabel)
