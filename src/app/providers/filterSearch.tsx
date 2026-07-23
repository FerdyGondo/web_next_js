"use client"

import { useState, createContext, useContext, useEffect } from "react"
import { getCookie } from "@/app/lib/util"
import { CookieType } from "@/types/cookie"
import { filterCheck } from "@/app/lib/filterSearch"
import {
  setLocalStorage,
  getLocalStorage,
  LOCAL_FILTER,
  LOCAL_PF_SEARCH_TEXT,
  LOCAL_FAVORITE,
  LOCAL_FAVORITE_COUNT,
} from "@/app/lib/storage"
import { FilterContextType } from "@/types/filterSearch"
import FilterSearch from "../components/filterSearch"

// to prevent reload this function component should be outside of Context Provider
const ModalFilterSearch = ({
  isOpen,
  closeFilterSearch,
}: {
  isOpen: boolean
  closeFilterSearch: () => void
}) => {
  return (
    <div
      className="modal modal-open"
      onClick={(e) => {
        // Close only if clicking the backdrop (modal container), not the modal content
        if (e.target === e.currentTarget && isOpen) {
          closeFilterSearch()
        }
      }}
    >
      <FilterSearch />
    </div>
  )
}

const FilterSearchContext = createContext<FilterContextType>({
  isOpen: false,
  pfSearch: false,
  pfSearchText: "",
  searchLoading: false,
  favorite: false,
  favoriteCount: false,
  filterState: {
    newPerformer: false,
    starPerformer: false,
    popular: false,
    couponOk: false,
    hasToy: false,
    milf: false,
    standby: false,
    eighteen: false,
    twentysix: false,
    thirtysix: false,
    cup1: false,
    cup2: false,
    cup3: false,
    voicechat: false,
    comeback: false,
    hotDeals: false,
  },
  setIsOpen: () => {},
  toggleFilterSearchPanel: () => {},
  setPerformerSearch: () => {},
  setPfSearch: (arg: boolean) => {},
  setPfSearchText: (arg: string) => {},
  resetPfSearchText: () => {},
  setFavoriteSearch: () => {},
  setFavoriteCountSearch: () => {},
  setSearchLoading: () => {},
  toggleFilter: () => {},
  setVoicechatSearch: () => {},
  clearFilter: () => {},
})

export function FilterSearchProvider({
  children,
}: {
  children: React.ReactNode
}) {
  useEffect(() => {
    ;(async () => {
      console.log("provider -> filterSearch")
      const vauthCookie = (await getCookie("vauth")) as CookieType | any
      if (vauthCookie) {
        const localPfsearchText = await getLocalStorage(LOCAL_PF_SEARCH_TEXT)
        if (localPfsearchText && localPfsearchText !== "") {
          setPfSearchText(localPfsearchText as string)
          setPerformerSearch()
          clearFilter()
        }

        const localFilter = await getLocalStorage(LOCAL_FILTER)
        if (localFilter) {
          if (filterCheck(localFilter) > 0) {
            updateFilter(localFilter)
          }
        }

        const localFavorite = await getLocalStorage(LOCAL_FAVORITE)
        if (localFavorite) {
          setFavoriteSearch(true)
        }

        const localFavoriteCount = await getLocalStorage(LOCAL_FAVORITE_COUNT)
        if (localFavoriteCount) {
          setFavoriteCountSearch(true)
        }
      }
    })()

    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  // open/close filter panel
  const [isOpen, setIsOpen] = useState(false)

  const toggleFilterSearchPanel = () => {
    setIsOpen(!isOpen)
  }

  // performer search by performer name
  const [pfSearch, setPfSearch] = useState(false)
  const [pfSearchText, setPfSearchText] = useState("")
  const [searchLoading, setSearchLoading] = useState(false)

  const setPerformerSearch = () => {
    setPfSearch(true)
    setSearchLoading(true)
    setFavorite(false)
    setFavoriteCount(false)
  }

  const resetPfSearchText = () => {
    setPfSearch(false)
    setPfSearchText("")
    setLocalStorage(LOCAL_PF_SEARCH_TEXT, "")
  }

  // favorite search
  const [favorite, setFavorite] = useState(false)

  const setFavoriteSearch = (flag: boolean) => {
    setFavorite(flag)
    setLocalStorage(LOCAL_FAVORITE, flag)

    if (flag) {
      setSearchLoading(true)
      clearFilter()
      resetPfSearchText()
      // Clear sibling without toggling searchLoading (avoid nested setter).
      setFavoriteCount(false)
      setLocalStorage(LOCAL_FAVORITE_COUNT, "")
      setLocalStorage(LOCAL_PF_SEARCH_TEXT, "")
    } else {
      setSearchLoading(false)
    }
  }

  // favorite count search
  const [favoriteCount, setFavoriteCount] = useState(false)

  const setFavoriteCountSearch = (flag: boolean) => {
    setFavoriteCount(flag)
    setLocalStorage(LOCAL_FAVORITE_COUNT, flag)

    if (flag) {
      setSearchLoading(true)
      clearFilter()
      resetPfSearchText()
      // Clear sibling without toggling searchLoading (avoid nested setter).
      setFavorite(false)
      setLocalStorage(LOCAL_FAVORITE, "")
      setLocalStorage(LOCAL_PF_SEARCH_TEXT, "")
    } else {
      setSearchLoading(false)
    }
  }

  // add/remove filter tag at home page
  const initialFilterState = {
    newPerformer: false,
    starPerformer: false,
    popular: false,
    couponOk: false,
    hasToy: false,
    milf: false,
    standby: false,
    eighteen: false,
    twentysix: false,
    thirtysix: false,
    cup1: false,
    cup2: false,
    cup3: false,
    voicechat: false,
    comeback: false,
    hotDeals: false,
  }
  const [filterState, updateFilter] = useState(initialFilterState)

  const toggleFilter = (key: string) => {
    const updatedValue = {
      ...filterState,
      [key]: !filterState[key as keyof typeof filterState],
      voicechat: false,
    }
    updateFilter(updatedValue)
    setLocalStorage(LOCAL_FILTER, updatedValue)

    if (!filterState[key as keyof typeof filterState]) {
      setFavoriteSearch(false)
      setFavoriteCountSearch(false)
    }
  }

  // voicechat search
  const setVoicechatSearch = () => {
    setPfSearch(false)
    setFavorite(false)

    const voicechatFilter = {
      newPerformer: false,
      starPerformer: false,
      popular: false,
      couponOk: false,
      hasToy: false,
      milf: false,
      standby: false,
      eighteen: false,
      twentysix: false,
      thirtysix: false,
      cup1: false,
      cup2: false,
      cup3: false,
      voicechat: !filterState.voicechat,
      comeback: false,
      hotDeals: false,
    }
    updateFilter(voicechatFilter)
    setLocalStorage(LOCAL_FILTER, voicechatFilter)
  }

  const clearFilter = () => {
    updateFilter(initialFilterState)
  }

  const closeFilterSearch = () => {
    setIsOpen(false)
  }

  return (
    <FilterSearchContext.Provider
      value={{
        isOpen,
        pfSearch,
        pfSearchText,
        searchLoading,
        favorite,
        favoriteCount,
        filterState,
        setIsOpen,
        toggleFilterSearchPanel,
        setPerformerSearch,
        setPfSearch,
        setPfSearchText,
        resetPfSearchText,
        setFavoriteSearch,
        setFavoriteCountSearch,
        setSearchLoading,
        toggleFilter,
        setVoicechatSearch,
        clearFilter,
      }}
    >
      {isOpen && (
        <ModalFilterSearch
          isOpen={isOpen}
          closeFilterSearch={closeFilterSearch}
        />
      )}
      {children}
    </FilterSearchContext.Provider>
  )
}

export const useFilterSearchContext = (): FilterContextType => {
  return useContext(FilterSearchContext)
}
