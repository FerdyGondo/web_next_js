export default function Msbar({
  locale,
  t,
  isMember,
}: {
  locale: string
  t: Function
  isMember: boolean
}) {
  const redirectTo = () => {
    window.location.href = `/${locale}/member/purchasePoints`
  }

  return null
  return (
    <section className="promo-message-sec">
      {/* For guest, link to loginForm: onClick={() => openLoginForm(true)} */}
      <a
        onClick={isMember ? redirectTo : undefined}
        className="open-modal"
        data-modal="modalJoin"
      >
        <div className="pmc-content pmc-gold">
          <span className="font-semibold">{t("msbar.title")}</span>
          <span>
            {t("msbar.untildate")}
            <span className="underline">{t("msbar.confirm")}</span>
          </span>
        </div>
      </a>
    </section>
  )
}
