/* eslint-disable @next/next/no-img-element */
"use client"

import { useState, useEffect, useCallback, memo } from "react"
import { type Socket } from "socket.io-client"
import "./ChatMessage.scss"

export default memo(function ChatMessage({
  locale,
  t,
  socket,
  performerName,
  performerAvatarUrl,
}: {
  locale: string
  t: Function
  socket: Socket | null
  performerName: string
  performerAvatarUrl?: string
}) {
  const [messages, setMessages] = useState<
    { author: string; message: string; performer_name: string }[]
  >([])

  const handleReceiveMessage = useCallback((data: any) => {
    console.log("== handleReceiveMessage ==")
    console.log(data)
    if (data?.message && data?.type !== "quicktext") {
      setMessages((prevMessages) => [...prevMessages, { ...data }])
    }
  }, [])

  useEffect(() => {
    if (!socket) return

    socket.on("receive_message", handleReceiveMessage)
    socket.on("receive_notranslate_message", handleReceiveMessage)

    return () => {
      socket.off("receive_message", handleReceiveMessage)
      socket.off("receive_notranslate_message", handleReceiveMessage)
    }

    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [socket, handleReceiveMessage])

  const VISIBLE_COUNT = 3
  const FADE_COUNT = 2
  const displayedMessages = messages.slice(-(VISIBLE_COUNT + FADE_COUNT))

  const Message = ({
    message,
    index,
    opacity,
  }: {
    message: { author: string; message: string; performer_name: string }
    index: number
    opacity: number
  }) => {
    const isViewer = message.author !== message.performer_name
    const author = message.author

    return (
      <div key={index} className="chat-message__item" style={{ opacity }}>
        <div
          className={`chat-message__author ${isViewer ? "chat-message__author--viewer" : "chat-message__author--performer"}`}
        >
          {isViewer ? (
            <>{author.slice(0, 2)}</>
          ) : performerAvatarUrl ? (
            <img
              src={performerAvatarUrl}
              alt={author}
              className="chat-message__avatar"
            />
          ) : (
            <>{author.slice(0, 2)}</>
          )}
        </div>
        <span className="chat-message__comment">{message.message}</span>
      </div>
    )
  }

  if (messages.length === 0) return null

  return (
    <div className="chat-message">
      <div className="chat-message__inner">
        <div className="chat-message__list">
          {displayedMessages.map((message, i) => {
            const originalIndex = messages.length - displayedMessages.length + i
            const positionFromEnd = displayedMessages.length - 1 - i
            const opacity =
              positionFromEnd < VISIBLE_COUNT
                ? 1
                : Math.max(0, 1 - (positionFromEnd - VISIBLE_COUNT + 1) * 0.2)
            return (
              <Message
                message={message}
                index={originalIndex}
                key={originalIndex}
                opacity={opacity}
              />
            )
          })}
        </div>
      </div>
    </div>
  )
})
