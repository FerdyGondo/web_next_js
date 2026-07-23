import { useTranslations } from "next-intl"

const Plans = () => {
  const t = useTranslations("Dxplus")

  return {
    pro: {
      title: t("protitle"),
      chat: 5,
      point: 2,
      bonus: 25,
      option: 2,
      viponly: t("VipOnly"),
    },
    lite: {
      title: t("litetitle"),
      chat: 5,
      point: 2,
      bonus: 5,
      option: 2,
      viponly: "",
    },
    regular: {
      title: t("regulartitle"),
      chat: 3,
      point: 1,
      bonus: 0,
      option: 1,
      viponly: "",
    },
  }
}

export default Plans
