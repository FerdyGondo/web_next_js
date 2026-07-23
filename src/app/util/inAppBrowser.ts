import { useEffect, useState } from "react"

/**
 * Detects in-app browsers (e.g. X/Twitter, LINE) that often block or mishandle
 * target="_blank". Used to open sign-up/purchase links in same window instead.
 * List may need updates as new in-app UAs appear.
 * @see http://redmine.vc/issues/16586
 */
const IN_APP_UA = /Line|LINE|Twitter|FBAN|FBAV|Instagram/i

export function isInAppBrowser(): boolean {
  if (typeof window === "undefined") return false
  return IN_APP_UA.test(navigator.userAgent)
}

/**
 * Client-only hook. Returns false during SSR and until after mount to avoid
 * hydration mismatch, then the actual in-app browser detection result.
 */
export function useIsInAppBrowser(): boolean {
  const [value, setValue] = useState(false)

  useEffect(() => {
    setValue(isInAppBrowser())
  }, [])

  return value
}
