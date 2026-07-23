/* eslint-disable @next/next/no-img-element */

import React from "react"
import ReactPlayer from "react-player"
import { useState, useEffect, useMemo, useRef } from "react"
import { getRTCFreeServers, getRTCPerformerBreakMode } from "@/app/lib/rtcRedis"
import { PLAYER_CONFIG } from "./playerConfig"
import { Useragent } from "@/app/lib/useragent"
import { applyShadowVideoStyles, getShadowVideoElement } from "./shadowVideo"
import "./hlsplayer.scss"

// http://redmine.vc/issues/16299
function HlsPlayer({
  channelID,
  performerName,
  playing = false,
  freeServers,
}: {
  channelID: string
  performerName: string
  playing?: boolean
  freeServers?: string[]
}) {
  const [url, setUrl] = useState<string | null>(null)
  const [isPlaying, setIsPlaying] = useState(false)
  const [isBreakMode, setIsBreakMode] = useState(false)
  const videoRef = useRef<HTMLVideoElement>(null)
  const thumbnail = `${process.env.NEXT_PUBLIC_IMAGE_URL}/WebArchive/${performerName}/flash/LinkedImage.jpg`

  // Check if browser is Safari
  const isSafari =
    Useragent.browser?.name && Useragent.browser.name.includes("Safari")

  // eslint-disable-next-line react-hooks/exhaustive-deps
  useEffect(() => {
    // Get performer break mode from RTC Redis when playing
    if (playing) {
      getFreeServers()
      getPerformerBreakMode()
      setIsPlaying(true)
    }
    if (!playing) {
      setUrl(null)
      stopVideo()
      setIsPlaying(false)
    }

    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [playing, isBreakMode])

  // Control video playback for Safari
  useEffect(() => {
    if (!isSafari || !videoRef.current) return

    const video = videoRef.current

    const shouldPlay = !isBreakMode && isPlaying && url !== null

    if (shouldPlay) {
      video
        .play()
        .then(() => {
          // Playback started successfully
        })
        .catch((error) => {
          console.warn("Failed to play video:", error)
        })
    } else {
      console.log("=== pause video ===")
      console.log(video)
      video.pause()
      video.currentTime = 0

      // Stop loading m3u8 and ts files by clearing the source
      video.src = ""
      video.removeAttribute("src")

      // Clear srcObject if present (for MediaSource/Blob URLs)
      if (video.srcObject) {
        if (video.srcObject instanceof MediaSource) {
          try {
            video.srcObject.endOfStream()
          } catch (e) {
            console.warn("Failed to end MediaSource stream:", e)
          }
        }
        video.srcObject = null
      }

      // Remove all source elements
      const sources = video.querySelectorAll("source")
      sources.forEach((source) => source.remove())

      // Call load() to reset the video element and stop all network activity
      // This stops the browser from fetching more m3u8 playlists and .ts segments
      video.load()
    }
  }, [isSafari, isPlaying, isBreakMode, url])

  useEffect(() => {
    if (isSafari) return

    const container = document.getElementById(
      `hls-player-container-${channelID}`,
    )
    if (!container) return

    const applyVideoStyles = (): boolean => {
      const videoElement = getShadowVideoElement(container)
      if (!videoElement) return false

      applyShadowVideoStyles(videoElement, {
        height: "100%",
        maxWidth: "none",
        objectFit: "cover",
      })

      return true
    }

    if (applyVideoStyles()) return

    // hls-video may mount after ReactPlayer renders, so retry briefly.
    let attempts = 0
    const maxAttempts = 10
    const intervalMs = 100
    const intervalId = window.setInterval(() => {
      attempts += 1

      if (applyVideoStyles() || attempts >= maxAttempts) {
        window.clearInterval(intervalId)
      }
    }, intervalMs)

    return () => {
      window.clearInterval(intervalId)
    }
  }, [channelID, isSafari, isPlaying, url])

  // stop video when not playing
  // remove src from video tag
  const stopVideo = () => {
    console.log("=== stopVideo ===")

    if (isSafari) return

    const container = document.getElementById(
      `hls-player-container-${channelID}`,
    )
    console.log("=== container ===")
    console.log(container)
    if (!container) return

    // Standard cleanup for non-mobile Safari browsers
    try {
      const videoElement = getShadowVideoElement(container)
      if (videoElement) {
        console.log("=== hlsVideoElement ===")
        console.log("=== videoElement ===")
        console.log(videoElement)
        videoElement.pause()
        videoElement.src = ""
        videoElement.load()

        const sourceElements = videoElement.querySelectorAll("source")
        console.log("=== sourceElements ===")
        console.log(sourceElements)
        sourceElements.forEach((sourceElement) => {
          sourceElement.src = ""
        })
      }
    } catch (error) {
      console.warn("Failed to access shadow DOM:", error)
    }
  }

  const getFreeServers = async () => {
    // Get free servers from RTC Redis
    if (freeServers && freeServers.length !== 0) {
      setUrl(
        `https://${freeServers[0]}/free-preview/${channelID}/playlist.m3u8`,
      )
      return
    }

    const rtcFreeServers = await getRTCFreeServers(channelID as string)
    if (rtcFreeServers && rtcFreeServers.length !== 0) {
      setUrl(
        `https://${rtcFreeServers[0]}/free-preview/${channelID}/playlist.m3u8`,
      )
    }
  }

  const getPerformerBreakMode = async () => {
    // Get performer break mode from RTC Redis
    const breakMode = await getRTCPerformerBreakMode(channelID as string)
    setIsBreakMode(breakMode ?? false)
  }

  // Mobile-optimized ReactPlayer config
  const playerConfig = useMemo(() => {
    return PLAYER_CONFIG
  }, [])

  // EN Performer display thumbnail
  // WL site display thumbnail
  return (
    <div
      id={`hls-player-container-${channelID}`}
      className="hls-player-container"
    >
      {isSafari ? (
        <div>
          <video
            ref={videoRef}
            id={`hls-video-${channelID}`}
            src={url ? url : undefined}
            muted={true}
            playsInline={true}
            style={{
              height: "100%",
              maxWidth: "none",
              position: "relative",
              top: "50%",
              left: "50%",
              transform: "translateX(-50%) translateY(-50%)",
              // Enable hardware acceleration on mobile
              //...(isMobile && {
              willChange: "transform",
              backfaceVisibility: "hidden",
              WebkitBackfaceVisibility: "hidden",
              //}),
            }}
          />
        </div>
      ) : (
        <ReactPlayer
          src={url ? url : undefined}
          muted={true}
          playsInline={true}
          playing={isBreakMode ? false : isPlaying}
          volume={0}
          config={playerConfig as any}
          style={{
            transform: "translateX(-50%) translateY(-50%)",
            // Enable hardware acceleration on mobile
            //...(isMobile && {
            willChange: "transform",
            backfaceVisibility: "hidden",
            WebkitBackfaceVisibility: "hidden",
            //}),
          }}
          // Optimize loading behavior
          light={false}
          pip={false}
          controls={false}
        />
      )}
      <img
        className="thumbnail-overlay"
        alt={performerName}
        src={`${thumbnail}`}
        loading="lazy"
        style={{
          display: !isBreakMode && isPlaying ? "none" : "block",
        }}
      />
    </div>
  )
}

export default React.memo(HlsPlayer)

//<img alt={onlinePerformer.user_name} src={`${thumbnail}`} loading="lazy" />
