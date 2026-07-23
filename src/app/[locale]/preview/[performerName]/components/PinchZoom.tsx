/* eslint-disable @next/next/no-img-element */
"use client"

import React, { useRef, useState, memo } from "react"
import QuickPinchZoom, { make3dTransformValue } from "react-quick-pinch-zoom"

type PinchZoomProps = {
  imageURL: string
}

export default memo(function PinchZoom({ imageURL }: PinchZoomProps) {
  const imgRef = useRef<HTMLImageElement | null>(null)
  const [scale, setScale] = useState(1)

  const onUpdate = ({
    x,
    y,
    scale,
  }: {
    x: number
    y: number
    scale: number
  }) => {
    setScale(scale)
    const { current: img } = imgRef

    if (!img) return

    const value = make3dTransformValue({
      x: img.complete ? x : 0,
      y: img.complete ? y : 0,
      scale: img.complete ? scale : 1,
    })

    img.style.setProperty("transform", value)
    img.style.opacity = img.complete ? "1" : "0"
  }

  const handleTouchMove = (event: React.TouchEvent<HTMLImageElement>) => {
    if (scale > 1) {
      event.stopPropagation()
    }
  }

  return (
    <QuickPinchZoom onUpdate={onUpdate} draggableUnZoomed={false}>
      <img
        ref={imgRef}
        alt="zoomedIn"
        src={imageURL}
        onTouchMove={handleTouchMove}
      />
    </QuickPinchZoom>
  )
})
