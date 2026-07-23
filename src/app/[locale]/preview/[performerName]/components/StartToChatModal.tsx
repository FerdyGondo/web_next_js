"use client"

export default function StartToChatModal({
  t,
  isStartToChatModalOpen,
  setToClose,
  onStartChat,
}: {
  t: Function
  isStartToChatModalOpen: boolean
  setToClose: () => void
  onStartChat: () => void
}) {
  if (!isStartToChatModalOpen) {
    return null
  }

  return (
    <div
      className={`modal modal-open ${isStartToChatModalOpen ? "" : "modal-closing"}`}
      style={{ zIndex: 9999 }}
      onClick={(e) => {
        // Close only if clicking the backdrop (modal container), not the modal content
        if (e.target === e.currentTarget) {
          setToClose()
        }
      }}
    >
      <div className="modal-inner">
        <button
          onClick={() => {
            setToClose()
          }}
          className="btn-close"
        >
          <i className="fa-sharp fa-light fa-circle-xmark"></i>
        </button>
        <div className="modal-content">
          <div className="modal-content-container">
            <h2 className="text-center">{t("startToChat.title")}</h2>
            <a
              onClick={() => {
                onStartChat()
              }}
              className="btn-action"
            >
              {t("startToChat.startChat")}
            </a>
          </div>
        </div>
      </div>
    </div>
  )
}
