// filter onlinePerformer
export const filterOnline = async (favorite: any) => {
  const onlinePerf =
    favorite.length > 0
      ? favorite.filter((fav: any) => {
          return (
            fav.session_type !== "offline" &&
            fav.session_type !== null &&
            fav.break_mode !== 1 &&
            (fav.hidden_key === null || fav.hidden_key === "")
          )
        })
      : []

  return onlinePerf
}

// filter offlinePerformers
export const filterOffline = async (favorite: any) => {
  const offlinePerf =
    favorite.length > 0
      ? favorite.filter((fav: any) => {
          return (
            fav.session_type === "offline" ||
            fav.session_type === null ||
            fav.break_mode === 1 ||
            (fav.hidden_key !== "" && fav.hidden_key !== null)
          )
        })
      : []

  return offlinePerf
}
