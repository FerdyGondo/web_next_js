"use client"

import { useState, useEffect } from "react"
import { Link } from "@/app/lib/navigation"
import { PROMO_VIEWER, TIMEZONE } from "@/app/conf/config"

export default function ChatBonus({
  t,
  locale,
  mileagePromo,
  user_type,
}: {
  t: { rich: Function }
  locale: string
  mileagePromo: any
  user_type: number
}) {
  console.log("pointsRewards->chatBonus")
  console.log(mileagePromo)

  const days = [
    {
      day: 1,
      mile: 10,
    },
    {
      day: 2,
      mile: 10,
    },
    {
      day: 3,
      mile: 10,
    },
    {
      day: 4,
      mile: 10,
    },
    {
      day: 5,
      mile: 50,
    },
    {
      day: 6,
      mile: 10,
    },
    {
      day: 7,
      mile: 10,
    },
    {
      day: 8,
      mile: 10,
    },
    {
      day: 9,
      mile: 10,
    },
    {
      day: 10,
      mile: 100,
    },
  ]
  const [achivedDays, setAchivedDays] = useState(
    mileagePromo?.consecutive_count | 0,
  )
  const [currentPage, setCurrentPage] = useState(1)
  const [totalPage, setTotalPage] = useState(0)

  useEffect(() => {
    //dont show consecutive_count if they are no longer consecutive.
    let achived = mileagePromo?.consecutive_count | 0
    let page = Math.floor(achived / 10)
    if (
      mileagePromo?.date_claimed &&
      mileagePromo?.date_claimed !== "0000-00-00 00:00:00"
    ) {
      console.log(new Date(mileagePromo.date_claimed))
      console.log(new Date(mileagePromo.yesterday))
      console.log(
        new Date(mileagePromo.date_claimed) < new Date(mileagePromo.yesterday),
      )

      if (
        new Date(mileagePromo.date_claimed) < new Date(mileagePromo.yesterday)
      ) {
        achived = 0
        page = 0
      }
    }

    if (achived === 0 || achived % 10 != 0) {
      page++
    }

    console.log(achived)
    console.log(mileagePromo?.consecutive_count)
    console.log(page)

    setCurrentPage(page)
    setTotalPage(page)
    setAchivedDays(achived)

    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const preCard = () => {
    if (currentPage > 1) {
      setCurrentPage(currentPage - 1)
    }
  }

  const nextCard = () => {
    if (currentPage < totalPage) {
      setCurrentPage(currentPage + 1)
    }
  }

  return (
    <>
      {locale === "ja" && (
        // consecutive bonus is for Japanese only
        // https://giganik.atlassian.net/browse/VCVWMR-125
        <>
          <div className="heading-sec">
            <span className="heading-title">
              {t.rich("ConsecutiveChatBonus")}
            </span>
          </div>

          <div className="subheading">
            <h2 className="animate-glow glow-text">
              {t.rich("GetMileageBonusWithChat3Days", { br: () => <br /> })}
            </h2>

            {totalPage > 1 && (
              <div className="pagination">
                <i
                  className={`fa-sharp fa-solid fa-angle-left ${
                    currentPage <= 1 && "disabled"
                  }`}
                  onClick={preCard}
                ></i>
                <span className="currentPage">{currentPage}</span>{" "}
                {t.rich("of")} <span className="totalPage">{totalPage}</span>
                <i
                  className={`fa-sharp fa-solid fa-angle-right ${
                    currentPage >= totalPage && "disabled"
                  }`}
                  onClick={nextCard}
                ></i>
              </div>
            )}
          </div>

          <ul>
            {days.map((d, index) => {
              const tenthPlace = (currentPage - 1) * 10
              return (
                <li
                  key={index}
                  className={
                    achivedDays - tenthPlace > index ? "bonus-earned" : ""
                  }
                >
                  <span className="day">
                    <i>Day {d.day + tenthPlace}</i>
                  </span>
                  <i className="fa-solid fa-star"></i>
                  {d.mile > 0 && (
                    <span className="point">
                      {(currentPage !== 1 || d.day + tenthPlace > 2) && (
                        <>
                          {d.mile} {t.rich("Mile")}
                        </>
                      )}
                    </span>
                  )}
                </li>
              )
            })}
          </ul>

          {achivedDays > 0 && (
            <p>
              {achivedDays > 1
                ? t.rich("ChatConsecutiveDays", {
                    day: achivedDays,
                  })
                : achivedDays > 1
                  ? t.rich("ChatDays", { day: achivedDays })
                  : t.rich("ChatDay", { day: achivedDays })}
            </p>
          )}
        </>
      )}
      <br />
      {user_type === PROMO_VIEWER && (
        <div>
          <p>{t.rich("OnlyForRegularUser")}</p>
          <Link href="/member/purchasePoints" className="btn-link">
            {t.rich("Upgrade")}
          </Link>
        </div>
      )}
    </>
  )
}
