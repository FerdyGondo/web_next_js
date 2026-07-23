/* eslint-disable @next/next/no-img-element */
"use client"

export default function RewardNotice206({
  t,
  amount_spent,
}: {
  t: { rich: Function }
  amount_spent: number
}) {
  return (
    <ul className="reward-notice-sec">
      {amount_spent >= 30000 ? (
        <li className="max-points">
          <i className="fa-sharp fa-regular fa-medal"></i>
          {t.rich("30000reached")}
        </li>
      ) : amount_spent >= 29000 ? (
        <li>
          <img src="/img/icon-coupon-on.svg" alt="coupon icon" />
          {t.rich("pointotocoupon", { points: "30,000", coupon: 10 })}
        </li>
      ) : amount_spent >= 28000 ? (
        <li>
          <img src="/img/icon-mileback-on.svg" alt="mile icon" />
          {t.rich("pointtomilenextmonth", { points: "29,000", mile: 7400 })}
        </li>
      ) : amount_spent >= 27000 ? (
        <li>
          <img src="/img/icon-mileback-on.svg" alt="mile icon" />
          {t.rich("pointtomilenextmonth", { points: "28,000", mile: 7200 })}
        </li>
      ) : amount_spent >= 26000 ? (
        <li>
          <img src="/img/icon-mileback-on.svg" alt="mile icon" />
          {t.rich("pointtomilenextmonth", { points: "27,000", mile: 7000 })}
        </li>
      ) : amount_spent >= 25000 ? (
        <li>
          <img src="/img/icon-mileback-on.svg" alt="mile icon" />
          {t.rich("pointtomilenextmonth", { points: "26,000", mile: 6800 })}
        </li>
      ) : amount_spent >= 24000 ? (
        <li>
          <img src="/img/icon-mileback-on.svg" alt="mile icon" />
          {t.rich("pointtomilenextmonth", { points: "25,000", mile: 6600 })}
        </li>
      ) : amount_spent >= 23000 ? (
        <li>
          <img src="/img/icon-mileback-on.svg" alt="mile icon" />
          {t.rich("pointtomilenextmonth", { points: "24,000", mile: 6400 })}
        </li>
      ) : amount_spent >= 22000 ? (
        <li>
          <img src="/img/icon-mileback-on.svg" alt="mile icon" />
          {t.rich("pointtomilenextmonth", { points: "23,000", mile: 6200 })}
        </li>
      ) : amount_spent >= 21000 ? (
        <li>
          <img src="/img/icon-mileback-on.svg" alt="mile icon" />
          {t.rich("pointtomilenextmonth", { points: "22,000", mile: 6000 })}
        </li>
      ) : amount_spent >= 20000 ? (
        <li>
          <img src="/img/icon-mileback-on.svg" alt="mile icon" />
          {t.rich("pointtomilenextmonth", { points: "21,000", mile: 5800 })}
        </li>
      ) : amount_spent >= 19000 ? (
        <li>
          <img src="/img/icon-coupon-on.svg" alt="coupon icon" />
          {t.rich("pointotocoupon", { points: "20,000", coupon: 10 })}
        </li>
      ) : amount_spent >= 18000 ? (
        <li>
          <img src="/img/icon-mileback-on.svg" alt="mile icon" />
          {t.rich("pointtomilenextmonth", { points: "19,000", mile: 5600 })}
        </li>
      ) : amount_spent >= 17000 ? (
        <li>
          <img src="/img/icon-mileback-on.svg" alt="mile icon" />
          {t.rich("pointtomilenextmonth", { points: "18,000", mile: 5400 })}
        </li>
      ) : amount_spent >= 16000 ? (
        <li>
          <img src="/img/icon-mileback-on.svg" alt="mile icon" />
          {t.rich("pointtomilenextmonth", { points: "17,000", mile: 5200 })}
        </li>
      ) : amount_spent >= 15000 ? (
        <li>
          <img src="/img/icon-mileback-on.svg" alt="mile icon" />
          {t.rich("pointtomilenextmonth", { points: "16,000", mile: 5000 })}
        </li>
      ) : amount_spent >= 14000 ? (
        <li>
          <img src="/img/icon-mileback-on.svg" alt="mile icon" />
          {t.rich("pointtomilenextmonth", { points: "15,000", mile: 4800 })}
        </li>
      ) : amount_spent >= 13000 ? (
        <li>
          <img src="/img/icon-mileback-on.svg" alt="mile icon" />
          {t.rich("pointtomilenextmonth", { points: "14,000", mile: 4600 })}
        </li>
      ) : amount_spent >= 12000 ? (
        <li>
          <img src="/img/icon-mileback-on.svg" alt="mile icon" />
          {t.rich("pointtomilenextmonth", { points: "13,000", mile: 4400 })}
        </li>
      ) : amount_spent >= 11000 ? (
        <li>
          <img src="/img/icon-mileback-on.svg" alt="mile icon" />
          {t.rich("pointtomilenextmonth", { points: "12,000", mile: 4200 })}
        </li>
      ) : amount_spent >= 10000 ? (
        <li>
          <img src="/img/icon-mileback-on.svg" alt="mile icon" />
          {t.rich("pointtomilenextmonth", { points: "11,000", mile: 4000 })}
        </li>
      ) : amount_spent >= 9000 ? (
        <li>
          <img src="/img/icon-coupon-on.svg" alt="coupon icon" />
          {t.rich("pointotocoupon", { points: "10,000", coupon: 10 })}
        </li>
      ) : amount_spent >= 8000 ? (
        <li>
          <img src="/img/icon-mileback-on.svg" alt="mile icon" />
          {t.rich("pointtomilenextmonth", { points: "9,000", mile: 3800 })}
        </li>
      ) : amount_spent >= 7000 ? (
        <li>
          <img src="/img/icon-mileback-on.svg" alt="mile icon" />
          {t.rich("pointtomilenextmonth", { points: "8,000", mile: 3600 })}
        </li>
      ) : amount_spent >= 6000 ? (
        <li>
          <img src="/img/icon-mileback-on.svg" alt="mile icon" />
          {t.rich("pointtomilenextmonth", { points: "7,000", mile: 3400 })}
        </li>
      ) : amount_spent >= 5000 ? (
        <li>
          <img src="/img/icon-mileback-on.svg" alt="mile icon" />
          {t.rich("pointtomilenextmonth", { points: "6,000", mile: 3200 })}
        </li>
      ) : amount_spent >= 4500 ? (
        <li>
          <img src="/img/icon-mileback-on.svg" alt="mile icon" />
          {t.rich("pointtomilenextmonth", { points: "5,000", mile: 3000 })}
        </li>
      ) : amount_spent >= 4000 ? (
        <li>
          <img src="/img/icon-mileback-on.svg" alt="mile icon" />
          {t.rich("pointtomilenextmonth", { points: "4,500", mile: 2800 })}
        </li>
      ) : amount_spent >= 3500 ? (
        <li>
          <img src="/img/icon-mileback-on.svg" alt="mile icon" />
          {t.rich("pointtomilenextmonth", { points: "4,000", mile: 2600 })}
        </li>
      ) : amount_spent >= 3000 ? (
        <li>
          <img src="/img/icon-mileback-on.svg" alt="mile icon" />
          {t.rich("pointtomilenextmonth", { points: "3,500", mile: 2400 })}
        </li>
      ) : amount_spent >= 2500 ? (
        <li>
          <img src="/img/icon-mileback-on.svg" alt="mile icon" />
          {t.rich("pointtomilenextmonth", { points: "3,000", mile: 2200 })}
        </li>
      ) : amount_spent >= 2000 ? (
        <li>
          <img src="/img/icon-mileback-on.svg" alt="mile icon" />
          {t.rich("pointtomilenextmonth", { points: "2,500", mile: 2000 })}
        </li>
      ) : amount_spent >= 1500 ? (
        <li>
          <img src="/img/icon-coupon-on.svg" alt="coupon icon" />
          {t.rich("pointotocoupon", { points: "2,000", coupon: 10 })}
        </li>
      ) : amount_spent >= 1000 ? (
        <li>
          <img src="/img/icon-mileback-on.svg" alt="mile icon" />
          {t.rich("pointtomilenextmonth", { points: "1,500", mile: 1800 })}
        </li>
      ) : amount_spent >= 750 ? (
        <>
          <li>
            <img src="/img/icon-svip-on.svg" alt="svip icon" />
            {t.rich("pointtosvip", { points: "1,000" })}
          </li>
          <li>
            <img src="/img/icon-mileback-on.svg" alt="mile icon" />
            {t.rich("pointtomilenextmonth", { points: "1,000", mile: 1500 })}
          </li>
        </>
      ) : amount_spent >= 500 ? (
        <li>
          <img src="/img/icon-mileback-on.svg" alt="mile icon" />
          {t.rich("pointtomilenextmonth", { points: "750", mile: 1000 })}
        </li>
      ) : amount_spent >= 250 ? (
        <li>
          <img src="/img/icon-coupon-on.svg" alt="coupon icon" />
          {t.rich("pointotocoupon", { points: "500", coupon: 10 })}
        </li>
      ) : (
        <li>
          <img src="/img/icon-mileback-on.svg" alt="mile icon" />
          {t.rich("pointtomile", { points: "250", mile: 200 })}
        </li>
      )}
    </ul>
  )
}
