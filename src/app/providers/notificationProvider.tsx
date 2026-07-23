import { NotificationType } from "@/types/notification"
import { createContext, useContext, useState } from "react"

const NotificationContext = createContext<NotificationType>({
  open: false,
  toggleOpen: () => {},
})

export function NotificationProvider({
  children,
}: {
  children: React.ReactNode
}) {
  const [open, setOpen] = useState<boolean>(false)

  const toggleOpen = () => {
    setOpen(!open)
  }

  return (
    <NotificationContext.Provider
      value={{
        open,
        toggleOpen,
      }}
    >
      {children}
    </NotificationContext.Provider>
  )
}

export const useNotificationContext = (): NotificationType => {
  return useContext(NotificationContext)
}
