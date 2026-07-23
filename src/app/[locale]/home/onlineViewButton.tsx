"use client"

import { MouseEventHandler } from "react"

export default function OnlineViewButton({
  thumbnailView,
  toggleViewStyle,
}: {
  thumbnailView: boolean
  toggleViewStyle: MouseEventHandler<HTMLButtonElement>
}) {
  return (
    <div className="view-toggle-sec" role="group" aria-label="View toggle">
      <button
        aria-label="Grid View"
        className={`grid-view-icon ${thumbnailView && "active"}`}
        onClick={toggleViewStyle}
        disabled={thumbnailView}
      >
        <i className="fa-light fa-grid-2"></i>
      </button>
      <button
        aria-label="List View"
        className={`list-view-icon ${thumbnailView || "active"}`}
        onClick={toggleViewStyle}
        disabled={!thumbnailView}
      >
        <i className="fa-regular fa-list-ul"></i>
      </button>
    </div>
  )
}
