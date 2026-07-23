export function validateString(param: string) {
  if (param === undefined || typeof param !== "string") {
    return false
  } else {
    return true
  }
}
export function validateNumber(param: number) {
  if (param === undefined || typeof param !== "number") {
    return false
  } else {
    return true
  }
}

export function validateEmail(email: string) {
  console.log("validateEmail email", email)
  if (email == "") return false
  if (
    email != "" &&
    !email.match(
      /^([a-zA-Z0-9-])+([a-zA-Z0-9\._-])*@([a-zA-Z0-9_-])+([a-zA-Z0-9\._-]+)+$/,
    )
  ) {
    console.log("validateEmail err", false)
    return false
  } else {
    console.log("validateEmail err", true)
    return true
  }
}

export function verifyUsername(str: string) {
  if (str && typeof str === "string") {
    if (str.match(/^[a-zA-Z0-9]{1,200}$/)) return str
    return ""
  }
  return ""
}

export function isCursorOnFormElement() {
  const activeElement = document.activeElement as HTMLElement | null
  const tagName = activeElement?.tagName?.toLowerCase()

  return (
    tagName === "input" ||
    tagName === "textarea" ||
    tagName === "select" ||
    !!activeElement?.isContentEditable
  )
}
