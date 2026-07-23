"use client"

import { createContext, useContext, useState, useCallback } from "react"

type PreviewReferralContextType = {
  handleReferral: (() => void) | null
  setHandleReferral: (handler: (() => void) | null) => void
}

const PreviewReferralContext = createContext<PreviewReferralContextType>({
  handleReferral: null,
  setHandleReferral: () => {},
})

export function usePreviewReferral() {
  return useContext(PreviewReferralContext)
}

export function PreviewReferralProvider({
  children,
}: {
  children: React.ReactNode
}) {
  const [handleReferral, setHandleReferralState] = useState<
    (() => void) | null
  >(null)
  const setHandleReferral = useCallback((handler: (() => void) | null) => {
    setHandleReferralState(() => handler)
  }, [])

  return (
    <PreviewReferralContext.Provider
      value={{ handleReferral, setHandleReferral }}
    >
      {children}
    </PreviewReferralContext.Provider>
  )
}
