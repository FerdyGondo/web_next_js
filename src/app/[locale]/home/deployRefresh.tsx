"use client"

import { useEffect, useState } from "react"
import { useTranslations } from "next-intl"
import { useRouter } from "next/navigation"
import { UserType } from "@/types/user"

const POLL_INTERVAL_MS = 30_000

// http://redmine.vc/issues/16871
export default function DeployRefresh({ loginUser }: { loginUser: UserType }) {
  const t = useTranslations("deployRefresh")
  const [needsReload, setNeedsReload] = useState(false)
  const router = useRouter()

  useEffect(() => {
    if (loginUser && Object.keys(loginUser).length === 0) {
      return
    }

    const clientBuildId = process.env.BUILD_ID
    if (!clientBuildId) return

    const checkBuildId = async () => {
      try {
        const response = await fetch("/api/build-id", { cache: "no-store" })
        if (!response.ok) return

        const { buildId: serverBuildId } = await response.json()
        if (serverBuildId && clientBuildId && serverBuildId !== clientBuildId) {
          //setNeedsReload(true)
          router.refresh()
        }
      } catch {
        // Fail silently on network errors
      }
    }

    checkBuildId()
    const intervalId = window.setInterval(checkBuildId, POLL_INTERVAL_MS)

    return () => {
      window.clearInterval(intervalId)
    }
  }, [])

  if (!needsReload) return null

  return (
    <div className="modal modal-open deploy-refresh-modal">
      <div className="modal-inner">
        <div className="dialog">
          <h2>{t("title")}</h2>
          <p>{t("description")}</p>
          <div className="dialog-button-sec">
            <button
              type="button"
              className="btn-action"
              onClick={() => window.location.reload()}
            >
              {t("reload")}
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}
