"use client"

import { useEffect, useRef, useState } from "react"
import styles from "./csbot.module.scss"

interface CsbotProps {
  src?: string
  width?: number
  height?: number
  onLoad?: () => void
  onError?: (error: Event) => void
}

export default function Csbot({
  src = process.env.NEXT_PUBLIC_CSBOT_JA,
  width = 440,
  height = 600,
  onLoad,
  onError,
}: CsbotProps = {}) {
  const iframeRef = useRef<HTMLIFrameElement>(null)
  const [isLoading, setIsLoading] = useState(true)
  const [loadError, setLoadError] = useState<string | null>(null)
  const resizerInitialized = useRef(false)

  useEffect(() => {
    const iframe = iframeRef.current
    if (!iframe) return

    const handleLoad = () => {
      console.log("Chat iframe loaded successfully")
      setIsLoading(false)
      setLoadError(null)
      onLoad?.()
    }

    const handleError = (e: Event) => {
      console.error("Iframe failed to load:", e)
      setIsLoading(false)
      setLoadError("Failed to load chat")
      onError?.(e)
    }

    iframe.addEventListener("load", handleLoad)
    iframe.addEventListener("error", handleError)

    return () => {
      iframe.removeEventListener("load", handleLoad)
      iframe.removeEventListener("error", handleError)
    }
  }, [onLoad, onError])

  useEffect(() => {
    const initializeResizer = async () => {
      if (resizerInitialized.current || !iframeRef.current) return

      try {
        // Dynamically import the resizer library from CDN
        const resizerUrl =
          "https://cdn.jsdelivr.net/npm/@open-iframe-resizer/core@latest/dist/index.js"
        // Use Function to bypass TypeScript module resolution
        const modulePromise = new Function("return import(arguments[0])")(
          resizerUrl,
        ) as Promise<{
          initialize: (
            options: { tolerance: number; checkOrigin: boolean },
            iframe: HTMLIFrameElement,
          ) => void
        }>

        const resizerModule = await modulePromise
        const { initialize } = resizerModule

        const iframe = iframeRef.current
        if (iframe) {
          initialize(
            {
              tolerance: 10,
              checkOrigin: false,
            },
            iframe,
          )
          resizerInitialized.current = true
          console.log("Iframe resizer initialized")
        }
      } catch (error) {
        console.error("Failed to initialize iframe resizer:", error)
      }
    }

    // Initialize resizer after iframe loads
    if (!isLoading && !resizerInitialized.current) {
      initializeResizer()
    }
  }, [isLoading])

  const reload = () => {
    const iframe = iframeRef.current
    if (iframe) {
      iframe.src = iframe.src
      setIsLoading(true)
      setLoadError(null)
    }
  }

  // Expose reload method via ref (optional, for parent components)
  useEffect(() => {
    if (iframeRef.current) {
      ;(iframeRef.current as any).reload = reload
    }
  }, [])

  return (
    <>
      <div className={styles.csbotContainer}>
        <div className={styles.iframeContainer}>
          {isLoading && (
            <div className={styles.loadingIndicator}>
              {loadError || "Loading csbot..."}
            </div>
          )}
          <iframe
            ref={iframeRef}
            className={styles.chatIframe}
            src={src}
            title="Customer Support Chat Bot"
            loading="lazy"
            allow="clipboard-write"
            style={{
              width: `${width}px`,
              height: `${height}px`,
            }}
          />
        </div>
      </div>
      <style jsx global>{`
        #app-nl-gl-toPageTop {
          display: none !important;
          opacity: 0 !important;
        }
      `}</style>
    </>
  )
}
