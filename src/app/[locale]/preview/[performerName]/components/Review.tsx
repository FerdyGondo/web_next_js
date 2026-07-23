/* eslint-disable @next/next/no-img-element */
"use client"

import { useTranslations } from "next-intl"
import { memo, type ReactNode } from "react"
import { dateFormat } from "@/app/util/formatter"

type PerformerComment = {
  user_comment_id: number
  from_nickname?: string
  comment?: string
  like_count?: number
  viewer_comment_vote?: number
  date_created?: string
}

export default memo(function Review({
  isMember,
  nickname,
  review,
  reviewMessage,
  comments,
  onNicknameChange,
  onReviewChange,
  onSubmitReview,
  onResetReview,
  onToggleLike,
  locale,
  t,
}: {
  isMember: boolean
  nickname: string
  review: string
  reviewMessage: string
  comments: PerformerComment[]
  onNicknameChange: (value: string) => void
  onReviewChange: (value: string) => void
  onSubmitReview: () => void
  onResetReview: () => void
  onToggleLike: (comment: PerformerComment) => void
  locale: string
  t: Function
}) {
  const rt = useTranslations("recommendation")
  const detailMessage = rt.rich("detail", {
    title: (chunks: ReactNode) => (
      <span style={{ fontSize: "16px", color: "#0000FF" }}>{chunks}</span>
    ),
    list: (chunks: ReactNode) => <ul>{chunks}</ul>,
    item: (chunks: ReactNode) => <li>{chunks}</li>,
    link: (chunks: ReactNode) => (
      <a href={rt("detailLinkUrl")} target="_blank" rel="noreferrer">
        {chunks}
      </a>
    ),
  })

  return (
    <section className="review-sec">
      <h2>{t("reviews")}</h2>

      {reviewMessage === "success" ? (
        <div className="form-control w-full">
          <span className="review-confirmed-message-box">{detailMessage}</span>
        </div>
      ) : (
        isMember && (
          <>
            <div className="form-control w-full">
              <input
                type="text"
                value={nickname}
                onChange={(event) => onNicknameChange(event.target.value)}
                placeholder={t("nicknamePlaceholder")}
              />
            </div>
            <textarea
              className="textarea textarea-bordered"
              value={review}
              onChange={(event) => onReviewChange(event.target.value)}
              placeholder={t("reviewPlaceholder")}
            ></textarea>
            {reviewMessage && (
              <span className="error-text">
                <i className="fa-solid fa-circle-exclamation"></i>
                {rt(reviewMessage)}
              </span>
            )}
            <div className="submit-Sec">
              <input
                type="button"
                value={t("submit")}
                id="submit-btn"
                className="btn-action-secondary"
                onClick={onSubmitReview}
              />
              <input
                type="reset"
                value={t("reset")}
                id="reset-btn"
                className="btn-action-secondary"
                onClick={onResetReview}
              />
            </div>
          </>
        )
      )}

      <ul>
        {comments.map((comment, index) => (
          <li key={comment.user_comment_id} className="inside-box">
            <time>{dateFormat(locale, comment.date_created as string)}</time>
            <span className="user-name">
              {comment.from_nickname || t("anonymous")}
            </span>
            <p>{comment.comment}</p>
            <div className="like-btn-sec">
              <img
                src={`https://www.dxlive.com/img/${
                  comment.viewer_comment_vote
                    ? "icon-like.png"
                    : "icon-unlike.png"
                }`}
                alt="like"
                onClick={() => onToggleLike(comment)}
              />
              <span className="likeCountOn">{comment.like_count || 0}</span>
              {!!comment.like_count &&
                comment.like_count > 0 &&
                index === 0 && (
                  <span className="label-top-review">
                    <img
                      src="https://www.dxlive.com/img/profiles/icon-topreview.gif"
                      alt="Top review"
                    />
                    {t("topReview")}
                  </span>
                )}
            </div>
          </li>
        ))}
      </ul>
    </section>
  )
})
