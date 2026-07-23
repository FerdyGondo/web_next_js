"use client"

import { useState, useEffect, memo, type MouseEvent } from "react"
import {
  getLocalStorage,
  setLocalStorage,
  clearLocalStorage,
  PREVIEW_PERFORMER,
  MEMBER_PREVIEW_PERFORMER,
} from "@/app/lib/storage"
import { Link } from "@/app/lib/navigation"

declare global {
  interface Window {
    performers?: {
      online: Record<string, { freechat?: string }>
      free: string[]
    }
  }
}

export type NextButtonProps = {
  performerName: string
  locale: string
  isMember: boolean
  randomPreview: any
  t: (key: string) => string
}

export default memo(function NextButton({
  performerName,
  locale,
  isMember,
  randomPreview,
  t,
}: NextButtonProps) {
  const [nextPerformer, setNextPerformer] = useState<string | null>(null)
  const [previousPerformer, setPreviousPerformer] = useState<string | null>(
    null,
  )

  const KEY = isMember ? MEMBER_PREVIEW_PERFORMER : PREVIEW_PERFORMER

  // skip button click event to call startToChat
  const handleSkipButtonClick = (event: MouseEvent<HTMLElement>) => {
    event.stopPropagation()
  }

  const navigateToPerformer = (targetPerformer: string) => {
    window.location.assign(`/${locale}/preview/${targetPerformer}`)
  }

  const saveToLocal = async (list: string[]) => {
    await setLocalStorage(KEY, list)
  }

  const loadLocalPerformers = async (): Promise<string[] | null> => {
    const raw = await getLocalStorage(KEY)
    const localPerformers = Array.isArray(raw) ? raw : []

    if (localPerformers.length > 0) {
      let currentIndex = localPerformers.indexOf(performerName)
      if (currentIndex === -1) {
        localPerformers.push(performerName)
        await saveToLocal(localPerformers)
      }
      currentIndex = localPerformers.indexOf(performerName)
      if (currentIndex !== localPerformers.length - 1) {
        return localPerformers
      }
      return null
    }
    localPerformers.push(performerName)
    await saveToLocal(localPerformers)
    return null
  }

  const filterUnwatchPerformers = async (
    performers: string[],
    onlinePerformers: Record<string, { freechat?: string }>,
  ): Promise<string[]> => {
    const raw = await getLocalStorage(KEY)
    const localPerformers = Array.isArray(raw) ? raw : []

    if (!localPerformers.length) return localPerformers

    const filterPerformers = performers.filter((performer) => {
      return isMember
        ? localPerformers.indexOf(performer) === -1 &&
            onlinePerformers[performer]?.freechat !== "1"
        : localPerformers.indexOf(performer) === -1
    })

    if (filterPerformers.length <= 0) {
      const commonItems = localPerformers.filter((item) =>
        performers.includes(item),
      )
      await saveToLocal(commonItems)
    }

    return filterPerformers
  }

  const createPerformersList = async (
    onlinePerformers: Record<string, { freechat?: string }>,
    freePerformers: string[],
  ): Promise<string[]> => {
    const filterPerformers = await filterUnwatchPerformers(
      freePerformers,
      onlinePerformers,
    )

    if (filterPerformers.length <= 0) {
      return []
    }

    if (isMember) {
      return filterPerformers.filter(
        (performer) => onlinePerformers[performer]?.freechat !== "1",
      )
    }
    return filterPerformers
  }

  const runSetPrevious = async () => {
    const raw = await getLocalStorage(KEY)
    const localPerformers = Array.isArray(raw) ? raw : []

    if (localPerformers.length > 1) {
      const currentIndex = localPerformers.indexOf(performerName)
      if (currentIndex > 0) {
        setPreviousPerformer(localPerformers[currentIndex - 1])
      }
    }
  }

  const setPerformer = async (freePerformer: string[] | null) => {
    if (!freePerformer || freePerformer.length < 1) return

    const index = freePerformer.indexOf(performerName)
    if (index > -1) {
      if (index + 1 !== freePerformer.length) {
        setNextPerformer(freePerformer[index + 1])
      } else {
        setNextPerformer(freePerformer[0])
      }
    } else {
      setNextPerformer(freePerformer[0])
    }
    await runSetPrevious()
  }

  const loadPerformers = async () => {
    const performers = randomPreview
    if (performers?.free?.length) {
      let performersList = await createPerformersList(
        performers.online || {},
        performers.free,
      )
      if (!performersList?.length) {
        const stored = await getLocalStorage(KEY)
        performersList = Array.isArray(stored) ? stored : []
      }
      await setPerformer(performersList)
    } else {
      const stored = await getLocalStorage(KEY)
      const list = Array.isArray(stored) ? stored : []
      await setPerformer(list)
      await clearLocalStorage(KEY)
    }
  }

  useEffect(() => {
    let cancelled = false
    ;(async () => {
      const local = await loadLocalPerformers()
      if (cancelled) return
      if (local) {
        await setPerformer(local)
      } else {
        loadPerformers()
      }
    })()
    return () => {
      cancelled = true
    }

    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  useEffect(() => {
    // add arrowRight/arrowLeft to navigate to next/prev buttons
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) {
        return
      }

      const target = event.target as HTMLElement | null
      const tagName = target?.tagName?.toLowerCase()
      const isTypingTarget =
        tagName === "input" ||
        tagName === "textarea" ||
        tagName === "select" ||
        !!target?.isContentEditable

      if (isTypingTarget) {
        return
      }

      if (event.key === "ArrowLeft" && previousPerformer) {
        event.preventDefault()
        navigateToPerformer(previousPerformer)
      }

      if (event.key === "ArrowRight" && nextPerformer) {
        event.preventDefault()
        navigateToPerformer(nextPerformer)
      }
    }

    window.addEventListener("keydown", handleKeyDown)
    return () => {
      window.removeEventListener("keydown", handleKeyDown)
    }

    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [nextPerformer, previousPerformer, locale])

  return (
    <>
      {previousPerformer || nextPerformer ? (
        <>
          {previousPerformer ? (
            <Link
              href={`/preview/${previousPerformer}`}
              className="skip-btn skip-btn--previous"
              onClick={handleSkipButtonClick}
            >
              <i className="fa-solid fa-angle-left" />
              {t("previous")}
            </Link>
          ) : (
            <span
              className="skip-btn skip-btn--previous skip-btn--disabled"
              aria-disabled="true"
              onClick={handleSkipButtonClick}
            >
              <i className="fa-solid fa-angle-left" />
              {t("previous")}
            </span>
          )}
          {nextPerformer && (
            <Link
              href={`/preview/${nextPerformer}`}
              className="skip-btn skip-btn--next"
              onClick={handleSkipButtonClick}
            >
              <i className="fa-solid fa-angle-right" />
              {t("next")}
            </Link>
          )}
        </>
      ) : null}
    </>
  )
})
