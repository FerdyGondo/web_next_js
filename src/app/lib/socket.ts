import io, { type Socket } from "socket.io-client"

const DISCONNECT_TYPE = {
  IO_SERVER_DISCONNECT: 5601,
  IO_CLIENT_DISCONNECT: 5602,
  PING_TIMEOUT: 5603,
  TRANSPORT_CLOSE: 5604,
  TRANSPORT_ERROR: 5605,
} as const

export type DisconnectTypeCode =
  (typeof DISCONNECT_TYPE)[keyof typeof DISCONNECT_TYPE]

interface DisconnectConfig {
  reason: string
  type: DisconnectTypeCode
  reconnect: boolean
  displayError: boolean
}

const MAX_RECONNECT = 3
const SOCKET_LIFETIME_MS = 7200000 // 2 * 60 * 60 * 1000 // 2 hours

const disconnects: DisconnectConfig[] = [
  {
    reason: "io server disconnect",
    type: DISCONNECT_TYPE.IO_SERVER_DISCONNECT,
    reconnect: false,
    displayError: false,
  },
  {
    reason: "io client disconnect",
    type: DISCONNECT_TYPE.IO_CLIENT_DISCONNECT,
    reconnect: false,
    displayError: false,
  },
  {
    reason: "ping timeout",
    type: DISCONNECT_TYPE.PING_TIMEOUT,
    reconnect: true,
    displayError: true,
  },
  {
    reason: "transport close",
    type: DISCONNECT_TYPE.TRANSPORT_CLOSE,
    reconnect: false,
    displayError: true,
  },
  {
    reason: "transport error",
    type: DISCONNECT_TYPE.TRANSPORT_ERROR,
    reconnect: false,
    displayError: true,
  },
]

export default class SocketClient {
  private socket: Socket | null
  private socketID: string

  constructor() {
    this.socket = null
    this.socketID = ""
  }

  initializeSocket = (socketURL: string = ""): Socket => {
    const url = socketURL
      ? socketURL
      : (process.env.NEXT_PUBLIC_FREE_NODE_URL ?? "")
    const baseOption = {
      closeOnBeforeunload: false,
      reconnection: true,
      reconnectionAttempts: MAX_RECONNECT,
      timeout: SOCKET_LIFETIME_MS,
    }
    const option = socketURL
      ? {
          ...baseOption,
          transports: ["websocket", "polling"],
          withCredentials: true,
          path: "/ws/notifications",
        }
      : {
          ...baseOption,
          transports: ["websocket"],
        }

    this.socket = io(url, option)

    console.log("=== Socket ===")
    console.log(this.socket)

    this.listener()

    // Force disconnect after 2 hour to prevent the socket from being stuck.
    setTimeout(() => {
      if (this.socket && this.socket.connected) {
        this.socket?.disconnect() // Manually close the connection
        console.log("Socket connection lifetime reached.")
      }
    }, SOCKET_LIFETIME_MS)

    return this.socket
  }

  connect = (): void => {
    console.log("=== CONNECT ===")
    if (this.socket) {
      console.log(this.socket.id)
      this.socketID = this.socket.id ?? ""
    }
  }

  disconnect = (error?: unknown, _event?: string): void => {
    console.log("=== DISCONNECT ====")
    console.log(typeof error)
    console.log(error)

    const errorStr =
      error !== undefined && typeof error === "object" && error !== null
        ? JSON.stringify(error)
        : String(error ?? "")

    const disconnectReason = disconnects.filter((disconnect) =>
      errorStr.includes(disconnect.reason),
    )

    if (disconnectReason[0]?.displayError) {
      console.log("=== DISCONNECT REASON ===")
      console.log(disconnectReason[0].type)
    }
  }

  connect_error = (error?: unknown): void => {
    console.log("=== CONNECT ERROR ====")
    console.log(typeof error)
    console.log(error)
  }

  reconnect_attempt = (attempt: number): void => {
    console.log("=== RECONNECT ATTEMPT ===")
    console.log(attempt)
  }

  reconnect_error = (error: unknown): void => {
    console.log("=== RECONNECT ERROR ===")
    console.log(error)
  }

  reconnect_failed = (): void => {
    console.log("=== RECONNECT FAILED ===")
    if (!this.socket) {
      return
    }

    // Explicitly disable additional reconnect loops once retries are exhausted.
    this.socket.io.opts.reconnection = false
  }

  listener = (): void => {
    if (this.socket) {
      this.socket.on("connect", () => this.connect())
      this.socket.on("disconnect", (error: unknown) =>
        this.disconnect(error, "disconnect"),
      )
      this.socket.on("connect_error", (error: unknown) =>
        this.disconnect(error, "connect_error"),
      )
      this.socket.io.on("reconnect_attempt", (attempt: number) =>
        this.reconnect_attempt(attempt),
      )
      this.socket.io.on("reconnect_error", (error: unknown) =>
        this.reconnect_error(error),
      )
      this.socket.io.on("reconnect_failed", () => this.reconnect_failed())
    }
  }
}
