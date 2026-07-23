"use client"

import React, { memo, useEffect, useState } from "react"
import Draggable, { DraggableData, DraggableEvent } from "react-draggable"
import HlsPlayer from "@/app/components/hlsplayer/hlsplayer"

const PINP_HEADER_GAP = 3
const PINP_EDGE_GAP = 3

function getViewportSize() {
  if (typeof window === "undefined") {
    return {
      width: 0,
      height: 0,
    }
  }

  const documentElement = document.documentElement

  return {
    // clientWidth/clientHeight exclude the desktop scrollbar gutter,
    // which keeps right/bottom corner snapping inside the visible viewport.
    width: documentElement?.clientWidth || window.innerWidth,
    height: documentElement?.clientHeight || window.innerHeight,
  }
}

type PinPCorner = "upper-right" | "upper-left" | "lower-right" | "lower-left"

function getPinPTopOffset() {
  if (typeof window === "undefined") {
    return 0
  }

  const header = document.querySelector("header.site-header")
  if (!(header instanceof HTMLElement)) {
    return 0
  }

  return Math.ceil(header.getBoundingClientRect().height) + PINP_HEADER_GAP
}

function getPinPSize(node: HTMLDivElement | null) {
  if (!node) {
    return {
      width: 0,
      height: 0,
    }
  }

  const { width, height } = node.getBoundingClientRect()

  return {
    width,
    height,
  }
}

function getCornerPosition(
  corner: PinPCorner,
  viewportWidth: number,
  viewportHeight: number,
  pinpWidth: number,
  pinpHeight: number,
  topOffset: number,
) {
  const maxX = Math.max(0, viewportWidth - pinpWidth)
  const maxY = Math.max(0, viewportHeight - pinpHeight)
  const topY = Math.min(topOffset, maxY)
  const leftX = Math.min(PINP_EDGE_GAP, maxX)
  const rightX = Math.max(0, maxX - PINP_EDGE_GAP)
  const bottomY = Math.max(topY, Math.max(0, maxY - PINP_EDGE_GAP))

  switch (corner) {
    case "upper-left":
      return { x: leftX, y: topY }
    case "lower-right":
      return { x: rightX, y: bottomY }
    case "lower-left":
      return { x: leftX, y: bottomY }
    case "upper-right":
    default:
      return { x: rightX, y: topY }
  }
}

export default memo(function PinP({
  channelID,
  performerName,
  freeServers,
  playing,
  isBlurred = false,
  isPerformerMobile,
  isVisible,
  onClose,
}: {
  channelID: string
  performerName: string
  freeServers: string[]
  playing: boolean
  isBlurred: boolean
  isPerformerMobile: boolean
  isVisible: boolean
  onClose: () => void
}) {
  const [{ width: windowWidth, height: windowHeight }, setViewportSize] =
    useState(getViewportSize)

  // Initial position of the PinP
  const [position, setPosition] = useState({
    x: 0,
    y: 0,
  })
  const [corner, setCorner] = useState<PinPCorner>("upper-right")
  const [pinpSize, setPinPSize] = useState({
    width: 0,
    height: 0,
  })
  const [topOffset, setTopOffset] = useState(0)
  const nodeRef = React.useRef<HTMLDivElement>(null)

  useEffect(() => {
    const handleResize = () => {
      setViewportSize(getViewportSize())
    }

    handleResize()
    window.addEventListener("resize", handleResize, { passive: true })

    return () => {
      window.removeEventListener("resize", handleResize)
    }
  }, [])

  useEffect(() => {
    const updateTopOffset = () => {
      setTopOffset(getPinPTopOffset())
    }

    updateTopOffset()

    const header = document.querySelector("header.site-header")
    if (
      typeof ResizeObserver === "undefined" ||
      !(header instanceof HTMLElement)
    ) {
      return
    }

    const resizeObserver = new ResizeObserver(() => {
      updateTopOffset()
    })

    resizeObserver.observe(header)

    return () => {
      resizeObserver.disconnect()
    }
  }, [])

  useEffect(() => {
    const updatePinPSize = () => {
      const nextSize = getPinPSize(nodeRef.current)

      setPinPSize((currentSize) => {
        if (
          currentSize.width === nextSize.width &&
          currentSize.height === nextSize.height
        ) {
          return currentSize
        }

        return nextSize
      })
    }

    updatePinPSize()

    if (typeof ResizeObserver === "undefined" || !nodeRef.current) return

    const resizeObserver = new ResizeObserver(() => {
      updatePinPSize()
    })

    resizeObserver.observe(nodeRef.current)

    return () => {
      resizeObserver.disconnect()
    }
  }, [])

  useEffect(() => {
    if (!pinpSize.width || !pinpSize.height) return

    setPosition(
      getCornerPosition(
        corner,
        windowWidth,
        windowHeight,
        pinpSize.width,
        pinpSize.height,
        topOffset,
      ),
    )
  }, [
    corner,
    pinpSize.height,
    pinpSize.width,
    topOffset,
    windowHeight,
    windowWidth,
  ])

  const handleStop = (_event: DraggableEvent, data: DraggableData) => {
    const { x, y } = data

    const topY = Math.min(
      topOffset,
      Math.max(0, windowHeight - pinpSize.height),
    )
    const maxX = Math.max(0, windowWidth - pinpSize.width)
    const maxY = Math.max(0, windowHeight - pinpSize.height)
    const leftX = Math.min(PINP_EDGE_GAP, maxX)
    const rightX = Math.max(0, maxX - PINP_EDGE_GAP)
    const bottomY = Math.max(topY, Math.max(0, maxY - PINP_EDGE_GAP))
    const distanceToLeft = Math.abs(x - leftX)
    const distanceToRight = Math.abs(x - rightX)
    const distanceToTop = Math.abs(y - topY)
    const distanceToBottom = Math.abs(y - bottomY)

    const isRight = distanceToRight < distanceToLeft
    const isBottom = distanceToBottom < distanceToTop

    if (isRight && isBottom) {
      setCorner("lower-right")
      return
    }

    if (isBottom) {
      setCorner("lower-left")
      return
    }

    if (isRight) {
      setCorner("upper-right")
      return
    }

    setCorner("upper-left")
  }

  return (
    isBlurred || (
      <Draggable
        nodeRef={nodeRef}
        position={position}
        onStop={handleStop}
        cancel=".pinp-close-button"
      >
        <div
          ref={nodeRef}
          className="pinp-container"
          style={{
            //width: defaultPinPWidth,
            //height: defaultPinPHeight,
            top: 0,
            left: 0,
          }}
        >
          <div
            className={`pinp-screen ${isVisible ? "is-entering" : "is-exiting"}`}
          >
            <button
              type="button"
              className="pinp-close-button"
              aria-label="Close picture in picture"
              onClick={onClose}
            >
              <span aria-hidden="true">
                <i className="fa-regular fa-xmark"></i>
              </span>
            </button>
            <HlsPlayer
              channelID={channelID}
              performerName={performerName}
              playing={playing}
              freeServers={freeServers}
            />
          </div>
        </div>
      </Draggable>
    )
  )
})
