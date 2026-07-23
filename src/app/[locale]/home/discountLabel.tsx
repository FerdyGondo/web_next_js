/* eslint-disable @next/next/no-img-element */

import React from "react"
import { OnlinePerformerType } from "@/types/onlinePerformer"
import { DiscountRateType } from "@/types/campaign"
import {
  DISCOUNTLABEL_TEST_ONLY,
  DAYS_IN_SUPER_NEWBIE,
  DAYS_IN_NEWBIE,
} from "@/app/conf/config"

function DiscountLabel({
  onlinePerformer,
  campaigns,
  getStar,
  user_test_flag,
  user_type,
}: {
  onlinePerformer: OnlinePerformerType
  campaigns: DiscountRateType
  getStar: Function
  user_test_flag: boolean
  user_type?: number
}) {
  console.log("DiscountRate")
  console.log(campaigns)
  console.log(onlinePerformer?.session_type)

  let discountRate = 0
  let test_only =
    (onlinePerformer.test_flag && DISCOUNTLABEL_TEST_ONLY && user_test_flag) ||
    !DISCOUNTLABEL_TEST_ONLY
      ? true
      : false

  // Check if user type is in the target_usertype array
  const isUserTypeAllowed =
    !campaigns.target_usertype ||
    (Array.isArray(campaigns.target_usertype) &&
      campaigns.target_usertype.includes(user_type as number))

  if (
    ((campaigns.test_only && user_test_flag) || !campaigns.test_only) &&
    isUserTypeAllowed
  ) {
    if (campaigns?.discount_type === "stargirl") {
      if (onlinePerformer.freechat_mode !== 1 && test_only) {
        let star = ""
        star = getStar(onlinePerformer)
        if (star === "starI") {
          discountRate = 10
          onlinePerformer.hotDeals = true
        } else if (star === "starII") {
          discountRate = 15
          onlinePerformer.hotDeals = true
        } else if (star === "starIII") {
          discountRate = 20
          onlinePerformer.hotDeals = true
        }
      }
    } else if (campaigns?.discount_type === "hat") {
      if (
        onlinePerformer.session_type === 110 &&
        onlinePerformer.freechat_mode !== 1 &&
        test_only
      ) {
        discountRate = Number(campaigns.discount_rate)
        onlinePerformer.hotDeals = true
      }
    } else if (
      campaigns?.discount_type === "happyhour" &&
      campaigns?.discount_rate
    ) {
      if (onlinePerformer.freechat_mode !== 1 && test_only) {
        discountRate = Number(campaigns.discount_rate)
        onlinePerformer.hotDeals = true
      }
    } else if (
      campaigns?.discount_type === "newbie" &&
      campaigns?.discount_rate
    ) {
      if (
        onlinePerformer.freechat_mode !== 1 &&
        (onlinePerformer.active_days <= DAYS_IN_NEWBIE ||
          onlinePerformer.days_logged_in <= DAYS_IN_SUPER_NEWBIE) &&
        test_only
      ) {
        discountRate = Number(campaigns.discount_rate)
        onlinePerformer.hotDeals = true
      }
    } else if (
      campaigns?.discount_type?.startsWith("remocha") &&
      onlinePerformer.session_type >= 110 &&
      onlinePerformer.freechat_mode !== 1 &&
      !onlinePerformer?.categories?.includes("9908") &&
      !onlinePerformer?.categories?.includes("9015") &&
      test_only
    ) {
      discountRate = Number(campaigns.discount_rate)
      onlinePerformer.hotDeals = true
    } else if (
      campaigns?.discount_type === "twoshot" &&
      campaigns?.discount_rate
    ) {
      if (onlinePerformer.freechat_mode !== 1 && test_only) {
        discountRate = Number(campaigns.discount_rate)
        onlinePerformer.hotDeals = true
      }
    }
  }

  return (onlinePerformer.hidden_key === "" ||
    onlinePerformer.hidden_key === null) &&
    discountRate > 0 &&
    onlinePerformer?.session_type ? (
    <span className="campaign-labels">
      <i>
        <b>{discountRate}</b>% OFF
      </i>
    </span>
  ) : null
}

export default React.memo(DiscountLabel)
