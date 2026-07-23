/* eslint-disable @next/next/no-img-element */

import {
  createContext,
  useContext,
  useState,
  useMemo,
  useCallback,
  useEffect,
  useRef,
} from "react"
import { usePathname } from "@/app/lib/navigation"
import Campaign from "@/app/components/campaign/"
import { getCampaignCookie, setCampaignCookie } from "@/app/lib/util"
import {
  CAMPAIGN,
  getCampaignAltText,
  getCampaignModalImage,
  getCampaignTriggerImage,
  isCampaignActiveAt,
} from "@/app/conf/campaign"

export type CampaignType = {
  isModalOpen: boolean
  openModal: () => void
  openIcon: () => void
  setIsModalOpen: (isModalOpen: boolean) => void
  checkCampaignCookie: () => void
}

const CampaignContext = createContext<CampaignType>({
  isModalOpen: false,
  openModal: () => {},
  openIcon: () => {},
  setIsModalOpen: (isModalOpen: boolean) => {},
  checkCampaignCookie: () => {},
})

export function CampaignProvider({
  children,
  locale,
  whitelabel,
}: {
  children: React.ReactNode
  locale: string
  whitelabel: any
}) {
  const [isModalOpen, setIsModalOpen] = useState<boolean>(false)
  const [isIconOpen, setIsIconOpen] = useState<boolean>(false)
  const [isClosing, setIsClosing] = useState<boolean>(false)
  const closeTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null)
  const pathname = usePathname()
  const isTopPage = pathname === "/" || pathname === "/home"
  const isWhitelabelSite = !!whitelabel?.site?.whitelabel
  const canShowCampaign = isTopPage && !isWhitelabelSite

  const backgroundImage = getCampaignModalImage(locale)
  const iconImage = getCampaignTriggerImage(locale)
  const shouldPreloadCampaign = canShowCampaign && isCampaignActiveAt()

  const clearCloseTimer = useCallback(() => {
    if (closeTimerRef.current) {
      clearTimeout(closeTimerRef.current)
      closeTimerRef.current = null
    }
  }, [])

  const openModal = useCallback(() => {
    if (canShowCampaign && isCampaignActiveAt()) {
      clearCloseTimer()
      setIsClosing(false)
      setIsModalOpen(true)
      setIsIconOpen(false)
      setCampaignCookie("modal")
    }
  }, [canShowCampaign, clearCloseTimer])

  const openIcon = useCallback(() => {
    if (canShowCampaign && isCampaignActiveAt()) {
      clearCloseTimer()
      setIsClosing(false)
      setIsModalOpen(false)
      setIsIconOpen(true)
      setCampaignCookie("icon")
    }
  }, [canShowCampaign, clearCloseTimer])

  const closeCampaign = useCallback(() => {
    if (!canShowCampaign || !isCampaignActiveAt()) {
      return
    }

    clearCloseTimer()
    setIsClosing(true)
    setCampaignCookie("icon")

    closeTimerRef.current = setTimeout(() => {
      setIsModalOpen(false)
      setIsIconOpen(true)
      setIsClosing(false)
      closeTimerRef.current = null
    }, 300)
  }, [canShowCampaign, clearCloseTimer])

  const setCampaignModalOpen = useCallback(
    (shouldOpen: boolean) => {
      if (shouldOpen) {
        openModal()
        return
      }

      closeCampaign()
    },
    [closeCampaign, openModal],
  )

  useEffect(() => {
    return () => {
      clearCloseTimer()
    }
  }, [clearCloseTimer])

  useEffect(() => {
    if (canShowCampaign) {
      return
    }

    clearCloseTimer()
    setIsModalOpen(false)
    setIsIconOpen(false)
    setIsClosing(false)
  }, [canShowCampaign, clearCloseTimer])

  const checkCampaignCookie = useCallback(async () => {
    const campaignCookie = await getCampaignCookie()

    // cookie is undefined or empty string or modal
    if (!campaignCookie || campaignCookie?.value === "modal") {
      openModal()
    }

    if (campaignCookie?.value === "icon") {
      openIcon()
    }
  }, [openIcon, openModal])

  // Memoize ModalCampaign to prevent remounting
  const ModalCampaign = useMemo(() => {
    return (
      <div
        className={`modal modal-open modal-big-campaign ${isClosing ? "modal-big-campaign-closing" : ""}`}
        onClick={(e) => {
          // Close only if clicking the backdrop (modal container), not the modal content
          if (e.target === e.currentTarget) {
            closeCampaign()
          }
        }}
      >
        <div className="modal-inner">
          <button onClick={() => closeCampaign()} className="btn-close">
            <i className="fa-sharp fa-light fa-circle-xmark"></i>
          </button>
          <Campaign locale={locale} />
        </div>
      </div>
    )
  }, [closeCampaign, isClosing, locale]) // Recreate when locale or close state changes

  const IconCampaign = useMemo(() => {
    return (
      <div
        className={`btn-modal-trigger ${CAMPAIGN.triggerClassName}`}
        onClick={() => openModal()}
      >
        <img src={iconImage} alt={getCampaignAltText(locale)} />
      </div>
    )
  }, [locale, iconImage, openModal])

  return (
    <CampaignContext.Provider
      value={{
        isModalOpen,
        openModal,
        openIcon,
        setIsModalOpen: setCampaignModalOpen,
        checkCampaignCookie,
      }}
    >
      {/* Preload background-image by using it in a hidden element */}
      {shouldPreloadCampaign && (
        <div
          style={{
            position: "absolute",
            width: 0,
            height: 0,
            overflow: "hidden",
            backgroundImage: `url(${backgroundImage})`,
            pointerEvents: "none",
            opacity: 0,
          }}
          aria-hidden="true"
        />
      )}
      {canShowCampaign && isModalOpen && ModalCampaign}
      {canShowCampaign && isIconOpen && IconCampaign}
      {children}
    </CampaignContext.Provider>
  )
}

export const useCampaignContext = (): CampaignType => {
  return useContext(CampaignContext)
}
