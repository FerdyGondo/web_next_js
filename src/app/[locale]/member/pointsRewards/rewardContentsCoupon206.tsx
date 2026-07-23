"use client"

export default function rewardContentsCoupon206({
  t,
  amount_spent,
}: {
  t: { rich: Function }
  amount_spent: number
}) {
  return (
    <>
      {amount_spent >= 30000 && (
        <li>
          <span className="pt">
            <i>30,000 PT</i>
          </span>
          <span>{t.rich("10percentcoupon")}</span>
        </li>
      )}
      {amount_spent >= 20000 && (
        <li>
          <span className="pt">
            <i>20,000 PT</i>
          </span>
          <span>{t.rich("10percentcoupon")}</span>
        </li>
      )}
      {amount_spent >= 10000 && (
        <li>
          <span className="pt">
            <i>10,000 PT</i>
          </span>
          <span>{t.rich("10percentcoupon")}</span>
        </li>
      )}
      {amount_spent >= 2000 && (
        <li>
          <span className="pt">
            <i>2,000 PT</i>
          </span>
          <span>{t.rich("10percentcoupon")}</span>
        </li>
      )}
      {amount_spent >= 500 && (
        <li>
          <span className="pt">
            <i>500 PT</i>
          </span>
          <span>{t.rich("10percentcoupon")}</span>
        </li>
      )}
    </>
  )
}
