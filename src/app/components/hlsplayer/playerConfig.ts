export const PLAYER_CONFIG = {
  file: {
    attributes: {
      playsInline: true,
      preload: "metadata",
      "webkit-playsinline": "true",
      "x-webkit-airplay": "allow",
    },
    forceHLS: false, // Use native HLS on iOS for better performance
    hlsConfig: {
      // Optimize for mobile networks
      maxBufferLength: 10, // No buffering on mobile Safari
      maxMaxBufferLength: 20,
      maxBufferSize: 10 * 1000 * 1000,
      maxBufferHole: 0.5,
      highBufferWatchdogPeriod: 2,
      nudgeOffset: 0.1,
      nudgeMaxRetry: 3, // No retries on mobile Safari
      maxFragLoadingTimeOut: 4, // Very fast timeout for mobile Safari
      fragLoadingTimeOut: 3,
      manifestLoadingTimeOut: 3,
      levelLoadingTimeOut: 3,
      enableWorker: false, // Disable worker on mobile for better compatibility
      lowLatencyMode: false, // Disable low latency mode on mobile
    },
  },
}
