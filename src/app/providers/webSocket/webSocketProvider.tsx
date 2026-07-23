"use client"

import { createContext, useContext, useEffect, useRef, useState } from "react"
import { type Socket } from "socket.io-client"
import SocketClient from "@/app/lib/socket"
import { getUser } from "@/app/lib/auth"
import { UserType } from "@/types/user"
import OnlineNotification from "./components/onlineNotification"

type WebSocketContextType = {
  socket: Socket | null
}

const WebSocketContext = createContext<WebSocketContextType | null>({
  socket: null,
})

export function WebSocketProvider({
  children,
  locale,
}: {
  children: React.ReactNode
  locale: string
}) {
  const [socket, setSocket] = useState<Socket | null>(null)
  const socketRef = useRef<Socket | null>(null)

  const onConnect = () => {
    if (!socketRef.current) {
      return
    }

    socketRef.current.emit("authenticate")
  }

  const onAuthenticationSuccess = (event: unknown) => {
    console.log("webSocket -> authenticated", event)
  }

  const onAuthenticationError = (event: unknown) => {
    console.log("webSocket -> auth_error", event)
  }

  useEffect(() => {
    ;(async () => {
      // const user = await getUser()
      // allow guest user to connect to the socket
      if (socketRef.current) {
        // || Object.keys(user as UserType).length === 0) {
        return
      }

      const socketClient = new SocketClient()
      const socket = socketClient.initializeSocket(
        `${process.env.NEXT_PUBLIC_PWA_SOCKET_URL}`,
      )
      socketRef.current = socket
      setSocket(socket)

      socket.on("connect", onConnect)
      socket.on("authenticated", onAuthenticationSuccess)
      socket.on("auth_error", onAuthenticationError)
    })()

    return () => {
      const socket = socketRef.current
      if (!socket) return
      socket.off("connect", onConnect)
      socket.off("authenticated", onAuthenticationSuccess)
      socket.off("auth_error", onAuthenticationError)
      socketRef.current = null
    }

    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  return (
    <WebSocketContext.Provider value={{ socket }}>
      <OnlineNotification locale={locale} />
      {children}
    </WebSocketContext.Provider>
  )
}

export const useWebSocket = () => {
  return useContext(WebSocketContext)
}
