import { createNavigation } from "next-intl/navigation"
import { routing } from "../conf/routing"

export const { Link, useRouter, usePathname, redirect } =
  createNavigation(routing)
