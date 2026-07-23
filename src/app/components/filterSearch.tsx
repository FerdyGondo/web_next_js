"use client"

import { useTranslations } from "next-intl"
import { usePathname } from "@/app/lib/navigation"
import { useFilterSearchContext } from "@/app/providers/filterSearch"
import {
  setLocalStorage,
  LOCAL_PF_SEARCH_TEXT,
  LOCAL_FAVORITE,
} from "@/app/lib/storage"
import { SEARCH_PF_NAME_MIN_LENGTH } from "@/app/conf/config"

export default function FilterSearch({}: {}) {
  const {
    isOpen,
    pfSearchText,
    setIsOpen,
    setPerformerSearch,
    setPfSearchText,
    clearFilter,
  } = useFilterSearchContext()

  const path = usePathname()
  const t = useTranslations("filterSearch")

  const changePfSearchText = (e: any) => {
    console.log("=== changePfSearchText ===")
    setPfSearchText(e.target.value)
  }

  const clearPfSearchText = () => {
    setPfSearchText("")
  }

  const handleKeyPress = (e: any) => {
    console.log("=== handleKeyPress ===")
    switch (e.key) {
      case "Enter":
        if (pfSearchText.length >= SEARCH_PF_NAME_MIN_LENGTH) {
          setLocalStorage(LOCAL_PF_SEARCH_TEXT, pfSearchText)
          setLocalStorage(LOCAL_FAVORITE, false)
          setPerformerSearch()
          clearFilter()
          e.target.blur()
          setIsOpen(false)
        }
        break
      default:
    }
  }

  const handleClick = () => {
    isOpen && setIsOpen(false)
    const elem = document.activeElement as HTMLInputElement
    if (elem) {
      elem?.blur()
    }
  }

  const handleSearchClick = () => {
    if (pfSearchText.length >= SEARCH_PF_NAME_MIN_LENGTH) {
      setLocalStorage(LOCAL_PF_SEARCH_TEXT, pfSearchText)
      setLocalStorage(LOCAL_FAVORITE, false)
      setPerformerSearch()
      clearFilter()
      setIsOpen(false)
    }
  }

  return (
    <div className={`modal-inner filter-search`}>
      {path?.includes("/home") && (
        <div className="dialog">
          <div className="btn-close">
            {" "}
            <button onClick={handleClick}>
              <i className="fa-sharp fa-light fa-circle-xmark"></i>
            </button>
          </div>

          <div className="text-search-sec">
            <label htmlFor="performer-search" className="sr-only">
              {t("placeholder")}
            </label>
            <input
              id="performer-search"
              value={pfSearchText}
              onChange={changePfSearchText}
              onKeyDown={handleKeyPress}
              type="text"
              placeholder={t("placeholder")}
              enterKeyHint="search"
            />
            {/* <i className="fa-solid fa-magnifying-glass"></i> */}
            {!!pfSearchText && (
              <>
                <i
                  className="fa-solid fa-circle-xmark search-clear"
                  onClick={clearPfSearchText}
                ></i>
              </>
            )}
          </div>
          <button className="btn-action" onClick={handleSearchClick}>
            {t("search")}
          </button>
        </div>
      )}
    </div>
  )
}
