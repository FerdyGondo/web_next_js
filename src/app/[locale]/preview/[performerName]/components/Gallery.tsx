/* eslint-disable @next/next/no-img-element */
"use client"

import { useEffect, useMemo, useState, memo } from "react"
import Slider from "react-slick"
import type { PerformerType } from "@/types/performer"
import type { useTranslations } from "next-intl"
import PinchZoom from "./PinchZoom"
import "./Gallery.css"

type SliderArrowProps = {
  className?: string
  onClick?: () => void
  to: "angleLeft" | "angleRight"
  customClass?: string
}

type GalleryImage = NonNullable<PerformerType["gallery"]>[number]

const SliderArrow = ({
  className,
  onClick,
  to,
  customClass,
}: SliderArrowProps) => (
  <div onClick={onClick} className={`${customClass ?? ""} ${className ?? ""}`}>
    <i
      className={`fa-solid ${to === "angleLeft" ? "fa-angle-left" : "fa-angle-right"}`}
    />
  </div>
)

export default memo(function Gallery({
  performerName,
  galleryImages,
  t,
}: {
  performerName: string
  galleryImages: NonNullable<PerformerType["gallery"]>
  t: ReturnType<typeof useTranslations>
}) {
  const [fullscreenImageIndex, setFullscreenImageIndex] = useState<
    number | null
  >(null)
  const [isFullscreen, setIsFullscreen] = useState(false)
  const [imageNumber, setImageNumber] = useState(1)

  useEffect(() => {
    return () => {
      document.body.classList.remove("overlay-visible")
    }

    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const gallerySettings = useMemo(
    () => ({
      infinite: false,
      rows: 3,
      slidesPerRow: 4,
      arrows: true,
      prevArrow: <SliderArrow to="angleLeft" />,
      nextArrow: <SliderArrow to="angleRight" />,
      responsive: [
        {
          breakpoint: 1023,
          settings: {
            rows: 3,
            slidesPerRow: 4,
          },
        },
        {
          breakpoint: 767,
          settings: {
            rows: 2,
            slidesPerRow: 2,
          },
        },
      ],
    }),
    [],
  )

  const setOverlayMode = (fullscreen = false) => {
    const becomeFullScreen = fullscreen ? fullscreen : !isFullscreen

    if (becomeFullScreen) {
      document.body.classList.add("overlay-visible")
    } else {
      document.body.classList.remove("overlay-visible")
      const element = document.getElementById("galleryID")
      element?.scrollIntoView({
        behavior: "instant",
        block: "center",
      })
    }
  }

  const toggleFullscreen = (index?: number) => {
    if (typeof index === "number") {
      setFullscreenImageIndex(index)
      setImageNumber(index + 1)
    }
    setIsFullscreen((prevState) => !prevState)
    setOverlayMode()
  }

  const setBeforeChange = (_current: number, next: number) => {
    setImageNumber(next + 1)
    setOverlayMode(true)
  }

  const fullscreenSettings = useMemo(() => {
    return {
      slidesToShow: 1,
      infinite: true,
      slidesToScroll: 1,
      arrows: true,
      prevArrow: <SliderArrow to="angleLeft" customClass="fullscreen" />,
      nextArrow: <SliderArrow to="angleRight" customClass="fullscreen" />,
      beforeChange: setBeforeChange,
    }

    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const buildImageUrl = (type: "flash" | "original", image: GalleryImage) => {
    const baseUrl = process.env.NEXT_PUBLIC_IMAGE_URL ?? ""
    if (type === "flash" && image.image_url) return image.image_url
    return `${baseUrl}/WebArchive/${performerName}/${type}/${image.image_name}`
  }

  const setGalleryImage = (image: GalleryImage, index: number) => (
    <div key={`${image.image_id}-${index}`} className="image-container">
      <div className="gallery-image">
        <img
          src={buildImageUrl("flash", image)}
          onClick={() => toggleFullscreen(index)}
          alt={performerName}
        />
      </div>
    </div>
  )

  const setFullscreenImage = (image: GalleryImage, index: number) => (
    <div key={`${image.image_id}-${index}`} className="fullscreen-image">
      <PinchZoom imageURL={buildImageUrl("original", image)} />
    </div>
  )

  if (!galleryImages || galleryImages.length === 0) return null

  return (
    <>
      <section className="gallery-sec" id="galleryID">
        <h2>{t("gallery")}</h2>
        <div className="gallery-content">
          {galleryImages && galleryImages.length > 0 && (
            <Slider {...gallerySettings}>
              {galleryImages.map((image, index) =>
                setGalleryImage(image, index),
              )}
            </Slider>
          )}
        </div>
      </section>

      {isFullscreen && (
        <div className="fullscreen-container">
          <div className="inner">
            <div className="fullscreen-title">
              {imageNumber} {t("of")} {galleryImages.length}
            </div>
            <Slider
              {...fullscreenSettings}
              initialSlide={fullscreenImageIndex ?? 0}
            >
              {galleryImages.map((image, index) =>
                setFullscreenImage(image, index),
              )}
            </Slider>
          </div>
          <div className="close-button" onClick={() => toggleFullscreen()}>
            <i className="fa-solid fa-xmark icon" />
          </div>
        </div>
      )}
    </>
  )
})
