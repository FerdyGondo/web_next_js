import { OnlinePerformerType } from "@/types/onlinePerformer"

/** Sort by fav_count_3day DESC, user_id DESC (for popular filter). */
export const sortByPopular = (
  performers: OnlinePerformerType[],
): OnlinePerformerType[] => {
  if (performers.length === 0) return performers
  performers.sort((a, b) => {
    const aFav = a.fav_count_3day ?? 0
    const bFav = b.fav_count_3day ?? 0
    if (bFav !== aFav) return bFav - aFav
    const aId = a.user_id ?? 0
    const bId = b.user_id ?? 0
    return bId - aId
  })
  return performers
}
