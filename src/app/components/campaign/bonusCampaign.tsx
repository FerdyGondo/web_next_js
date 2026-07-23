"use client"

import { useState, useEffect } from "react"
import { useTranslations } from "next-intl"
import { Link } from "@/app/lib/navigation"
import Countdown from "@/app/components/countdown"
import { CAMPAIGN, getCampaignModalImage } from "@/app/conf/campaign"

export default function CurrentCampaign({ locale }: { locale: string }) {
  const t = useTranslations("Campaign.Bonus")
  const [imageReady, setImageReady] = useState(false)

  const backgroundImage = getCampaignModalImage(locale)

  useEffect(() => {
    setImageReady(false)

    let cancelled = false
    const img = new Image()
    img.onload = () => {
      if (!cancelled) {
        setImageReady(true)
      }
    }
    img.onerror = () => {
      setTimeout(() => {
        if (!cancelled) {
          setImageReady(true)
        }
      }, 100)
    }
    img.src = backgroundImage

    return () => {
      cancelled = true
    }
  }, [backgroundImage])

  // Add class to parent modal-inner via useEffect
  useEffect(() => {
    if (imageReady) {
      const modalInner = document.querySelector(
        ".modal-big-campaign .modal-inner",
      )
      if (modalInner) {
        modalInner.classList.add("image-ready")
      }
    }

    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [imageReady])

  return (
    <div className="modal-content">
      <div
        className="modal-content-container"
        style={{
          backgroundImage: `url("${backgroundImage}")`,
        }}
      >
        <div className="comment">
          <div className="date">
            <Countdown locale={locale} />
          </div>

          <Link
            id={`${CAMPAIGN.name}-modal`}
            className="link-text"
            href={`/member/purchasePoints`}
            data-gtm-big-bonus="modal"
          >
            {t("buttonText")}
          </Link>
        </div>
      </div>
    </div>
  )
}
