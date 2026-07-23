"use client"

export default function rewardContentsCoupon205({
  t,
  amount_spent,
}: {
  t: { rich: Function }
  amount_spent: number
}) {
  return (
    <>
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
