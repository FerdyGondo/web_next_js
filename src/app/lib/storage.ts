export const LOCAL_FILTER = "localFilter"
export const LOCAL_PF_SEARCH_TEXT = "localPfSearchText"
export const LOCAL_FAVORITE = "localFavorite"
export const PREVIEW_PERFORMER = "PREVIEW_PERFORMER"
export const MEMBER_PREVIEW_PERFORMER = "MEMBER_PREVIEW_PERFORMER"
export const LOCAL_FAVORITE_COUNT = "localFavoriteCount"

// localStorage
// https://developer.mozilla.org/en-US/docs/Web/API/Window/localStorage
export async function setLocalStorage(key: string, value: any) {
  localStorage.setItem(key, JSON.stringify(value))
}

export async function getLocalStorage(key: string) {
  const value = localStorage.getItem(key) as string
  if (value) {
    return JSON.parse(value)
  } else {
    return null
  }
}

export async function clearLocalStorage(key: string) {
  localStorage.removeItem(key)
}

export async function clearAllLocalStorage() {
  localStorage.removeItem(LOCAL_FILTER)
  localStorage.removeItem(LOCAL_PF_SEARCH_TEXT)
  localStorage.removeItem(LOCAL_FAVORITE)
  localStorage.removeItem(LOCAL_FAVORITE_COUNT)
}

export async function clearFavoriteLocalStorage() {
  localStorage.removeItem(LOCAL_FAVORITE)
}

export async function clearPreviewLocalStorage() {
  localStorage.removeItem(PREVIEW_PERFORMER)
  localStorage.removeItem(MEMBER_PREVIEW_PERFORMER)
}

export async function clearFavoriteCountLocalStorage() {
  localStorage.removeItem(LOCAL_FAVORITE_COUNT)
}

// sessionStorage
// https://developer.mozilla.org/en-US/docs/Web/API/Window/sessionStorage
export async function setSessionStorage(key: string, value: any) {
  sessionStorage.setItem(key, JSON.stringify(value))
}

export async function getSessionStorage(key: string) {
  const value = sessionStorage.getItem(key) as string
  if (value) {
    return JSON.parse(value)
  } else {
    return null
  }
}

export async function clearAllSessionStorage() {
  sessionStorage.clear()
}
