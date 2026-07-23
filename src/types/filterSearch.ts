export type FilterStateType = {
  newPerformer: boolean
  starPerformer: boolean
  popular: boolean
  couponOk: boolean
  hasToy: boolean
  milf: boolean
  standby: boolean
  eighteen: boolean
  twentysix: boolean
  thirtysix: boolean
  cup1: boolean
  cup2: boolean
  cup3: boolean
  voicechat: boolean
  comeback: boolean
  hotDeals: boolean
}

export type FilterContextType = {
  isOpen: boolean
  pfSearch: boolean
  pfSearchText: string
  searchLoading: boolean
  favorite: boolean
  favoriteCount: boolean
  filterState: FilterStateType
  setIsOpen: (arg: boolean) => void
  toggleFilterSearchPanel: () => void
  setPerformerSearch: () => void
  setPfSearch: (arg: boolean) => void
  setPfSearchText: (arg: string) => void
  resetPfSearchText: () => void
  setFavoriteSearch: (arg: boolean) => void
  setFavoriteCountSearch: (arg: boolean) => void
  setSearchLoading: (arg: boolean) => void
  toggleFilter: (arg: any) => void
  setVoicechatSearch: () => void
  clearFilter: () => void
}
