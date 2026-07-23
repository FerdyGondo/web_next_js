import React from "react"
import ReactPlayer from "react-player"
import { Oval } from "react-loader-spinner"
import { useState, useEffect, useRef } from "react"
import { PLAYER_CONFIG } from "./playerConfig"
import { getRTCPerformerBreakMode } from "@/app/lib/rtcRedis"
import { usePathname } from "@/app/lib/navigation"
import { OnlinePerformerStatusType } from "@/types/onlinePerformer"
import { applyShadowVideoStyles, getShadowVideoElement } from "./shadowVideo"

function PreviewPlayer({
  channelID,
  performerOnlineStatus,
  freeServers,
  playing = false,
  isBlurred = false,
  onClick,
  previewPlayerWrapperRef,
  isPerformerMobile,
  hasPlaybackError,
  setHasPlaybackError,
}: {
  channelID: string
  performerOnlineStatus: OnlinePerformerStatusType
  freeServers: string[]
  playing?: boolean
  isBlurred?: boolean
  onClick: () => void
  previewPlayerWrapperRef: React.RefObject<HTMLDivElement>
  isPerformerMobile: boolean
  hasPlaybackError: boolean
  setHasPlaybackError: (hasPlaybackError: boolean) => void
}) {
  const WAITING_TIMEOUT_MS = 3000
  const MAX_WAITING_RETRIES = 3
  const pathname = usePathname()
  const [url, setUrl] = useState<string | null>(null)
  const [isPlaying, setIsPlaying] = useState(false)
  const [isBreakMode, setIsBreakMode] = useState(false)
  const [_isPerformerMobile, setIsPerformerMobile] = useState(false)
  const [isLoading, setIsLoading] = useState(true)
  const videoRef = useRef<HTMLVideoElement>(null)
  const waitingRetryCountRef = useRef(0)
  const waitingTimerRef = useRef<number | undefined>(undefined)
  const retryPlayRafRef = useRef<number | undefined>(undefined)

  const stopVideo = () => {
    const container = document.getElementById(
      `preview-player-container-${channelID}`,
    )
    if (!container) return

    try {
      const shadowVideo = getShadowVideoElement(container)
      const video =
        shadowVideo ??
        (container.querySelector("video") as HTMLVideoElement | null)
      if (!video) return

      video.pause()
      video.currentTime = 0
      video.src = ""
      video.removeAttribute("src")

      if (video.srcObject) {
        video.srcObject = null
      }

      const sources = video.querySelectorAll("source")
      sources.forEach((source) => source.remove())
      video.load()
    } catch (error) {
      console.warn("Failed to stop preview video cleanly:", error)
    }
  }

  const clearWaitingTimer = () => {
    if (waitingTimerRef.current !== undefined) {
      window.clearTimeout(waitingTimerRef.current)
      waitingTimerRef.current = undefined
    }
  }

  const resetWaitingRetry = () => {
    waitingRetryCountRef.current = 0
  }

  const restartPlayback = () => {
    if (retryPlayRafRef.current !== undefined) {
      window.cancelAnimationFrame(retryPlayRafRef.current)
      retryPlayRafRef.current = undefined
    }
    setIsPlaying(false)
    retryPlayRafRef.current = window.requestAnimationFrame(() => {
      setIsPlaying(true)
      retryPlayRafRef.current = undefined
    })
  }

  const retryWithAnotherServer = (source: "waiting" | "error") => {
    clearWaitingTimer()

    const nextCount = waitingRetryCountRef.current + 1
    if (nextCount > MAX_WAITING_RETRIES) {
      setHasPlaybackError(true)
      setIsLoading(false)
      return
    }

    waitingRetryCountRef.current = nextCount
    setHasPlaybackError(false)
    setIsLoading(true)
    console.log(`=== retryWithAnotherServer(${source}) #${nextCount} ===`)
    setFreeServers()
    restartPlayback()
  }

  useEffect(() => {
    setIsPerformerMobile(isPerformerMobile)

    let styleIntervalId: number | undefined
    if (playing) {
      setHasPlaybackError(false)
      resetWaitingRetry()
      clearWaitingTimer()
      setIsLoading(true)
      setFreeServers()
      getPerformerBreakMode()
      setIsPlaying(true)
      styleIntervalId = adjustStyle(isPerformerMobile)
    }
    if (!playing) {
      clearWaitingTimer()
      resetWaitingRetry()
      setHasPlaybackError(false)
      setIsLoading(true)
      stopVideo()
      setUrl(null)
      setIsPlaying(false)
    }

    return () => {
      clearWaitingTimer()
      stopVideo()
      if (retryPlayRafRef.current !== undefined) {
        window.cancelAnimationFrame(retryPlayRafRef.current)
        retryPlayRafRef.current = undefined
      }
      if (styleIntervalId != null) window.clearInterval(styleIntervalId)
    }

    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [playing])

  useEffect(() => {
    if (!videoRef.current) return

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
    }

    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isPlaying, isBreakMode, url])

  useEffect(() => {
    if (!playing) return

    clearWaitingTimer()
    resetWaitingRetry()
    setHasPlaybackError(false)
    setIsLoading(true)
    stopVideo()
    setUrl(null)
    setFreeServers()
    restartPlayback()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pathname, playing])

  const setFreeServers = async () => {
    // Get free servers from backend
    if (freeServers && freeServers.length !== 0) {
      const index = Math.floor(Math.random() * freeServers.length)
      const host = freeServers[index]
      console.log("=== setFreeServers ===")
      console.log(host)
      setUrl(`https://${host}/free-preview/${channelID}/playlist.m3u8`)
    }
  }

  const onPlaying = () => {
    console.log("=== onPlaying ===")
    clearWaitingTimer()
    resetWaitingRetry()
    setHasPlaybackError(false)
    setIsLoading(false)
  }
  const onWaiting = () => {
    console.log("=== onBuffer ===")
    if (hasPlaybackError) return
    setIsLoading(true)
    if (waitingTimerRef.current !== undefined) return

    waitingTimerRef.current = window.setTimeout(() => {
      waitingTimerRef.current = undefined
      retryWithAnotherServer("waiting")
    }, WAITING_TIMEOUT_MS)
  }
  const onSeeking = () => {
    console.log("=== onSeeking ===")
    setIsLoading(true)
  }
  const onSeeked = () => {
    console.log("=== onSeeked ===")
    setIsLoading(true)
  }

  const onError = (error: Error, data: any) => {
    console.log("=== onError ===")
    console.log(error)
    console.log(data)
    if (hasPlaybackError) return
    retryWithAnotherServer("error")
  }

  const getPerformerBreakMode = async () => {
    // Get performer break mode from RTC Redis
    const breakMode = await getRTCPerformerBreakMode(channelID as string)
    setIsBreakMode(breakMode ?? false)
  }

  const applyVideoStyles = (
    videoElement: HTMLVideoElement,
    mobile: boolean,
  ) => {
    if (mobile) {
      applyShadowVideoStyles(videoElement, {
        objectFit: "auto",
      })
    } else {
      applyShadowVideoStyles(videoElement, {
        objectFit: "cover",
        maxWidth: "none",
      })
    }
  }

  const adjustStyle = (isMobile: boolean): number | undefined => {
    const container = document.getElementById(
      `preview-player-container-${channelID}`,
    )
    if (!container) return undefined

    const tryAccessShadowVideo = (): boolean => {
      const videoElement = getShadowVideoElement(container)
      if (videoElement) {
        applyVideoStyles(videoElement, isMobile)
        return true
      }
      return false
    }

    if (tryAccessShadowVideo()) return undefined

    // hls-video may mount asynchronously (e.g. after ReactPlayer sets src); retry a few times
    let attempts = 0
    const maxAttempts = 10
    const intervalMs = 100
    const id = window.setInterval(() => {
      attempts += 1
      if (tryAccessShadowVideo() || attempts >= maxAttempts) {
        window.clearInterval(id)
      }
    }, intervalMs)
    return id
  }

  return (
    <div
      ref={previewPlayerWrapperRef}
      className={`preview-video-inner${isBlurred ? " is-cooldown" : ""}`}
      id={`preview-player-container-${channelID}`}
      style={{ position: "relative" }}
    >
      <div
        className="preview-video-loading"
        style={{
          position: "absolute",
          inset: 0,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          zIndex: 0,
        }}
        aria-label="loading"
      >
        <Oval
          visible={isLoading}
          height="50"
          width="50"
          color="#3061b4"
          secondaryColor="#4698eb"
          strokeWidth={6}
          ariaLabel="oval-loading"
          wrapperStyle={{}}
          wrapperClass=""
        />
        {/*} <Image
          src="/img/loading.svg"
          alt="Loading"
          width={50}
          height={50}
          unoptimized
        />*/}
      </div>
      <ReactPlayer
        src={url ? url : undefined}
        muted={true}
        playsInline={true}
        playing={isBreakMode ? false : isPlaying}
        volume={0}
        onPlaying={onPlaying}
        onWaiting={onWaiting}
        onSeeking={onSeeking}
        onSeeked={onSeeked}
        onError={(event: any, ...rest: any[]) => onError(event, rest[0])}
        config={PLAYER_CONFIG as any}
        className="preview-video-inner-player"
        style={{}}
        // Optimize loading behavior
        light={false}
        pip={false} // Controls PiP mode programmatically
        controls={false}
      />

      {onClick && (
        <div
          style={{
            position: "absolute",
            inset: 0,
            zIndex: 1,
            cursor: "pointer",
          }}
          onClick={onClick}
        />
      )}
    </div>
  )
}

export default React.memo(PreviewPlayer)
