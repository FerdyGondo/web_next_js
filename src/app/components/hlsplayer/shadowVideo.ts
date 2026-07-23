export function getShadowVideoElement(
  container: HTMLElement,
): HTMLVideoElement | null {
  try {
    const hlsVideoElement = container.querySelector("hls-video") as
      | (HTMLElement & { shadowRoot: ShadowRoot | null })
      | null

    const videoElement = hlsVideoElement?.shadowRoot?.querySelector("video")
    return videoElement ? (videoElement as HTMLVideoElement) : null
  } catch {
    return null
  }
}

export function applyShadowVideoStyles(
  videoElement: HTMLVideoElement,
  styles: Partial<CSSStyleDeclaration>,
) {
  Object.assign(videoElement.style, styles)
}
