"use client"

export default function rewardContentsMax205({
  t,
  amount_spent,
  monthlyEventParticipateState,
}: {
  t: { rich: Function }
  amount_spent: number
  monthlyEventParticipateState: number
}) {
  return (
    <>
      {amount_spent >= 30000 ? (
        <li>
          <span className="pt">
            <i>30,000 PT</i>
          </span>
          <span>
            {monthlyEventParticipateState != 1 && t.rich("participatecampaign")}
            {t.rich("addmilesnextmonth", { mile: "7,400" })}
          </span>
        </li>
      ) : amount_spent >= 29000 ? (
        <li>
          <span className="pt">
            <i>29,000 PT</i>
          </span>
          <span>
            {monthlyEventParticipateState != 1 && t.rich("participatecampaign")}
            {t.rich("addmilesnextmonth", { mile: "7,200" })}
          </span>
        </li>
      ) : amount_spent >= 28000 ? (
        <li>
          <span className="pt">
            <i>28,000 PT</i>
          </span>
          <span>
            {monthlyEventParticipateState != 1 && t.rich("participatecampaign")}
            {t.rich("addmilesnextmonth", { mile: "7,000" })}
          </span>
        </li>
      ) : amount_spent >= 27000 ? (
        <li>
          <span className="pt">
            <i>27,000 PT</i>
          </span>
          <span>
            {monthlyEventParticipateState != 1 && t.rich("participatecampaign")}
            {t.rich("addmilesnextmonth", { mile: "6,800" })}
          </span>
        </li>
      ) : amount_spent >= 26000 ? (
        <li>
          <span className="pt">
            <i>26,000 PT</i>
          </span>
          <span>
            {monthlyEventParticipateState != 1 && t.rich("participatecampaign")}
            {t.rich("addmilesnextmonth", { mile: "6,600" })}
          </span>
        </li>
      ) : amount_spent >= 25000 ? (
        <li>
          <span className="pt">
            <i>25000 PT</i>
          </span>
          <span>
            {monthlyEventParticipateState != 1 && t.rich("participatecampaign")}
            {t.rich("addmilesnextmonth", { mile: "6,400" })}
          </span>
        </li>
      ) : amount_spent >= 24000 ? (
        <li>
          <span className="pt">
            <i>24,000 PT</i>
          </span>
          <span>
            {monthlyEventParticipateState != 1 && t.rich("participatecampaign")}
            {t.rich("addmilesnextmonth", { mile: "6,200" })}
          </span>
        </li>
      ) : amount_spent >= 23000 ? (
        <li>
          <span className="pt">
            <i>23,000 PT</i>
          </span>
          <span>
            {monthlyEventParticipateState != 1 && t.rich("participatecampaign")}
            {t.rich("addmilesnextmonth", { mile: "6,000" })}
          </span>
        </li>
      ) : amount_spent >= 22000 ? (
        <li>
          <span className="pt">
            <i>22,000 PT</i>
          </span>
          <span>
            {monthlyEventParticipateState != 1 && t.rich("participatecampaign")}
            {t.rich("addmilesnextmonth", { mile: "5,800" })}
          </span>
        </li>
      ) : amount_spent >= 21000 ? (
        <li>
          <span className="pt">
            <i>21,000 PT</i>
          </span>
          <span>
            {monthlyEventParticipateState != 1 && t.rich("participatecampaign")}
            {t.rich("addmilesnextmonth", { mile: "5,600" })}
          </span>
        </li>
      ) : amount_spent >= 20000 ? (
        <li>
          <span className="pt">
            <i>20,000 PT</i>
          </span>
          <span>
            {monthlyEventParticipateState != 1 && t.rich("participatecampaign")}
            {t.rich("addmilesnextmonth", { mile: "5,400" })}
          </span>
        </li>
      ) : amount_spent >= 19000 ? (
        <li>
          <span className="pt">
            <i>19,000 PT</i>
          </span>
          <span>
            {monthlyEventParticipateState != 1 && t.rich("participatecampaign")}
            {t.rich("addmilesnextmonth", { mile: "5,200" })}
          </span>
        </li>
      ) : amount_spent >= 18000 ? (
        <li>
          <span className="pt">
            <i>18,000 PT</i>
          </span>
          <span>
            {monthlyEventParticipateState != 1 && t.rich("participatecampaign")}
            {t.rich("addmilesnextmonth", { mile: "5,000" })}
          </span>
        </li>
      ) : amount_spent >= 17000 ? (
        <li>
          <span className="pt">
            <i>17,000 PT</i>
          </span>
          <span>
            {monthlyEventParticipateState != 1 && t.rich("participatecampaign")}
            {t.rich("addmilesnextmonth", { mile: "4,800" })}
          </span>
        </li>
      ) : amount_spent >= 16000 ? (
        <li>
          <span className="pt">
            <i>16,000 PT</i>
          </span>
          <span>
            {monthlyEventParticipateState != 1 && t.rich("participatecampaign")}
            {t.rich("addmilesnextmonth", { mile: "4,600" })}
          </span>
        </li>
      ) : amount_spent >= 15000 ? (
        <li>
          <span className="pt">
            <i>15,000 PT</i>
          </span>
          <span>
            {monthlyEventParticipateState != 1 && t.rich("participatecampaign")}
            {t.rich("addmilesnextmonth", { mile: "4,400" })}
          </span>
        </li>
      ) : amount_spent >= 14000 ? (
        <li>
          <span className="pt">
            <i>14,000 PT</i>
          </span>
          <span>
            {monthlyEventParticipateState != 1 && t.rich("participatecampaign")}
            {t.rich("addmilesnextmonth", { mile: "4,200" })}
          </span>
        </li>
      ) : amount_spent >= 13000 ? (
        <li>
          <span className="pt">
            <i>13,000 PT</i>
          </span>
          <span>
            {monthlyEventParticipateState != 1 && t.rich("participatecampaign")}
            {t.rich("addmilesnextmonth", { mile: "4,000" })}
          </span>
        </li>
      ) : amount_spent >= 12000 ? (
        <li>
          <span className="pt">
            <i>12,000 PT</i>
          </span>
          <span>
            {monthlyEventParticipateState != 1 && t.rich("participatecampaign")}
            {t.rich("addmilesnextmonth", { mile: "3,800" })}
          </span>
        </li>
      ) : amount_spent >= 11000 ? (
        <li>
          <span className="pt">
            <i>11,000 PT</i>
          </span>
          <span>
            {monthlyEventParticipateState != 1 && t.rich("participatecampaign")}
            {t.rich("addmilesnextmonth", { mile: "3,600" })}
          </span>
        </li>
      ) : amount_spent >= 10000 ? (
        <li>
          <span className="pt">
            <i>10,000 PT</i>
          </span>
          <span>
            {monthlyEventParticipateState != 1 && t.rich("participatecampaign")}
            {t.rich("addmilesnextmonth", { mile: "3,400" })}
          </span>
        </li>
      ) : amount_spent >= 9000 ? (
        <li>
          <span className="pt">
            <i>9,000 PT</i>
          </span>
          <span>
            {monthlyEventParticipateState != 1 && t.rich("participatecampaign")}
            {t.rich("addmilesnextmonth", { mile: "3,200" })}
          </span>
        </li>
      ) : amount_spent >= 8000 ? (
        <li>
          <span className="pt">
            <i>8,000 PT</i>
          </span>
          <span>
            {monthlyEventParticipateState != 1 && t.rich("participatecampaign")}
            {t.rich("addmilesnextmonth", { mile: "3,000" })}
          </span>
        </li>
      ) : amount_spent >= 7000 ? (
        <li>
          <span className="pt">
            <i>7,000 PT</i>
          </span>
          <span>
            {monthlyEventParticipateState != 1 && t.rich("participatecampaign")}
            {t.rich("addmilesnextmonth", { mile: "2,800" })}
          </span>
        </li>
      ) : amount_spent >= 6000 ? (
        <li>
          <span className="pt">
            <i>6,000 PT</i>
          </span>
          <span>
            {monthlyEventParticipateState != 1 && t.rich("participatecampaign")}
            {t.rich("addmilesnextmonth", { mile: "2,600" })}
          </span>
        </li>
      ) : amount_spent >= 5000 ? (
        <li>
          <span className="pt">
            <i>5,000 PT</i>
          </span>
          <span>
            {monthlyEventParticipateState != 1 && t.rich("participatecampaign")}
            {t.rich("addmilesnextmonth", { mile: "2,400" })}
          </span>
        </li>
      ) : amount_spent >= 4500 ? (
        <li>
          <span className="pt">
            <i>4,500 PT</i>
          </span>
          <span>
            {monthlyEventParticipateState != 1 && t.rich("participatecampaign")}
            {t.rich("addmilesnextmonth", { mile: "2,200" })}
          </span>
        </li>
      ) : amount_spent >= 4000 ? (
        <li>
          <span className="pt">
            <i>4,000 PT</i>
          </span>
          <span>
            {monthlyEventParticipateState != 1 && t.rich("participatecampaign")}
            {t.rich("addmilesnextmonth", { mile: "2,000" })}
          </span>
        </li>
      ) : amount_spent >= 3500 ? (
        <li>
          <span className="pt">
            <i>3,500 PT</i>
          </span>
          <span>
            {monthlyEventParticipateState != 1 && t.rich("participatecampaign")}
            {t.rich("addmilesnextmonth", { mile: "1,800" })}
          </span>
        </li>
      ) : amount_spent >= 3000 ? (
        <li>
          <span className="pt">
            <i>3,000 PT</i>
          </span>
          <span>
            {monthlyEventParticipateState != 1 && t.rich("participatecampaign")}
            {t.rich("addmilesnextmonth", { mile: "1,600" })}
          </span>
        </li>
      ) : amount_spent >= 2500 ? (
        <li>
          <span className="pt">
            <i>2,500 PT</i>
          </span>
          <span>
            {monthlyEventParticipateState != 1 && t.rich("participatecampaign")}
            {t.rich("addmilesnextmonth", { mile: "1,400" })}
          </span>
        </li>
      ) : amount_spent >= 2000 ? (
        <li>
          <span className="pt">
            <i>2,000 PT</i>
          </span>
          <span>
            {monthlyEventParticipateState != 1 && t.rich("participatecampaign")}
            {t.rich("addmilesnextmonth", { mile: "1,200" })}
          </span>
        </li>
      ) : amount_spent >= 1500 ? (
        <li>
          <span className="pt">
            <i>1,500 PT</i>
          </span>
          <span>
            {monthlyEventParticipateState != 1 && t.rich("participatecampaign")}
            {t.rich("addmilesnextmonth", { mile: "1,000" })}
          </span>
        </li>
      ) : amount_spent >= 1000 ? (
        <li>
          <span className="pt">
            <i>1,000 PT</i>
          </span>
          <span>
            {monthlyEventParticipateState != 1 && t.rich("participatecampaign")}
            {t.rich("addmilesnextmonth", { mile: "800" })}
          </span>
        </li>
      ) : amount_spent >= 750 ? (
        <li>
          <span className="pt">
            <i>750 PT</i>
          </span>
          <span>
            {monthlyEventParticipateState != 1 && t.rich("participatecampaign")}
            {t.rich("addmilesnextmonth", { mile: "500" })}
          </span>
        </li>
      ) : amount_spent >= 250 ? (
        <li>
          <span className="pt">
            <i>250 PT</i>
          </span>
          <span>
            {monthlyEventParticipateState != 1 && t.rich("participatecampaign")}
            {t.rich("addmilesnextmonth", { mile: "100" })}
          </span>
        </li>
      ) : (
        <li>
          <span className="text-only">{t.rich("Earnrewardseverytime")}</span>
        </li>
      )}
    </>
  )
}
