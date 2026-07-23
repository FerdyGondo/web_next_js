/* eslint-disable @next/next/no-img-element */
"use client"

import { openFreeJoinForm } from "@/app/util/purchase"
import { Useragent } from "@/app/lib/useragent"
import { memo } from "react"

export default memo(function Referral({
  locale,
  t,
  referralPromoCode,
  performerName,
  performerImage,
  setReferral,
  onLogin,
}: {
  locale: string
  t: any
  referralPromoCode: string
  performerName: string
  performerImage: string
  setReferral: Function
  onLogin: () => void
}) {
  return (
    <div
      id="modalFreejoin"
      className="modal modal-open modal-freejoin freejoin-ref"
      onClick={(e) => {
        // Close only if clicking the backdrop (modal container), not the modal content
        if (e.target === e.currentTarget) {
          setReferral(false)
        }
      }}
    >
      <div className="modal-inner">
        <button className="btn-close close" onClick={() => setReferral(false)}>
          <i className="fa-sharp fa-light fa-circle-xmark"></i>
        </button>
        <div id="modalJoin" className="preview-modal modal-freejoin">
          <div className="modal-content">
            <div className="modal-content-container">
              <h2>{t("referral.header")}</h2>
              <div className="figure-wrap">
                <img src={`${performerImage}`} alt={performerName} />
              </div>
              {referralPromoCode && (
                <div className="comment">
                  <p>
                    <span>
                      {t.rich("referral.description", {
                        br: () => <br />,
                      })}
                    </span>
                    <span className="emph">{t("referral.description2")}</span>{" "}
                    {t("referral.description3")}
                  </p>
                  <p className="sub">
                    {t.rich("referral.subDescription", {
                      br: () => <br />,
                    })}
                  </p>
                </div>
              )}
              <a
                onClick={() => {
                  const newWindow = Useragent.isMobile
                    ? window
                    : window.open("about:blank", "_blank")
                  openFreeJoinForm(
                    locale,
                    newWindow,
                    referralPromoCode,
                    performerName,
                  )
                }}
                className="btn-join"
              >
                {t("referral.linktext")}
                <span className="sub"> {t("referral.subLinktext")}</span>
              </a>
              <div className="modal-footer">
                <a onClick={onLogin} className="link-text">
                  {t("referral.signIn")}
                </a>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
})
