import { createContext, useContext, useState } from "react"
//import { useRouter } from "@/app/lib/navigation"
import LoginForm from "@/app/components/login/loginForm"
import FreeJoinContent from "@/app/components/freeJoin/freeJoinContent"

type LoginType = {
  open: boolean
  redirectURL: string
  toggleOpen: () => void
  openLoginForm: (closeButton?: boolean, redirectURL?: string) => void
  closeLoginForm: (noRedirect?: boolean) => void
  openFreeJoin: (closeButton?: boolean, redirectURL?: string) => void
}

const LoginContext = createContext<LoginType>({
  open: false,
  redirectURL: "",
  toggleOpen: () => {},
  openLoginForm: () => {},
  closeLoginForm: () => {},
  openFreeJoin: () => {},
})

export function LoginProvider({
  children,
  locale,
  whitelabel,
}: {
  children: React.ReactNode
  locale: string
  whitelabel: any
}) {
  const [open, setOpen] = useState<boolean>(false)
  const [isClosing, setIsClosing] = useState<boolean>(false)
  const [isFreeJoin, setIsFreeJoin] = useState<boolean>(false)
  const [isCloseButton, setIsCloseButton] = useState<boolean>(false)
  const [redirectURL, setRedirectURL] = useState<string>("")

  const toggleOpen = () => {
    setOpen(!open)
  }

  const openLoginForm = (
    closeButton: boolean = false,
    redirectURL: string = "",
  ) => {
    if (closeButton) {
      setIsCloseButton(true)
    }
    if (redirectURL) {
      setRedirectURL(redirectURL)
    }
    setIsFreeJoin(false)
    setOpen(true)
  }

  const closeLoginForm = (noRedirect: boolean = true) => {
    setIsClosing(true)
    // Wait for animation to complete before removing from DOM
    setTimeout(() => {
      setOpen(false)
      setIsClosing(false)
      setIsCloseButton(false)
      // Current page reload after closing login form
      if (typeof window !== "undefined" && noRedirect) {
        //const router = useRouter()
        //router.refresh()
        //window.location.reload()
      }
      if (redirectURL) {
        window.location.href = redirectURL
      }
    }, 300) // Match animation duration
  }

  const openFreeJoin = (
    closeButton: boolean = false,
    redirectURL: string = "",
  ) => {
    if (closeButton) {
      setIsCloseButton(true)
    }
    if (redirectURL) {
      setRedirectURL(redirectURL)
    }
    setIsFreeJoin(true)
    setOpen(true)
  }

  const ModalLoginForm = () => {
    return (
      <div
        className={`modal modal-open ${isFreeJoin ? "modal-freejoin" : ""} ${isClosing ? "modal-closing" : ""}`}
        onClick={(e) => {
          // Close only if clicking the backdrop (modal container), not the modal content
          if (e.target === e.currentTarget && isCloseButton) {
            closeLoginForm(false)
          }
        }}
      >
        <div className="modal-inner">
          {isCloseButton && (
            <button onClick={() => closeLoginForm(false)} className="btn-close">
              <i className="fa-sharp fa-light fa-circle-xmark"></i>
            </button>
          )}
          {isFreeJoin ? (
            <FreeJoinContent locale={locale} whitelabel={whitelabel} />
          ) : (
            <LoginForm locale={locale} whitelabel={whitelabel} />
          )}
        </div>
      </div>
    )
  }

  return (
    <LoginContext.Provider
      value={{
        open,
        redirectURL,
        toggleOpen,
        openLoginForm,
        closeLoginForm,
        openFreeJoin,
      }}
    >
      {open && <ModalLoginForm />}
      {children}
    </LoginContext.Provider>
  )
}

export const useLoginContext = (): LoginType => {
  return useContext(LoginContext)
}
