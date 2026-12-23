"use client"

import { memo } from "react"
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbList,
} from "@workspace/ui/components/breadcrumb"
import { IconLayoutDashboard } from "@tabler/icons-react"
import { HeaderMenuSeparator } from "@/components/AppHeader/components/header-menu/header-menu-separator"
import { HeaderMenuCompaniesItem } from "@/components/AppHeader/components/header-menu/header-menu-companies-item"
import { HeaderMenuWorkspaceItems } from "@/components/AppHeader/components/header-menu/header-menu-workspace-items"
import { useAuth } from "@/app/(public)/(auth)/model/hooks/useAuth"
import Link from "next/link"
import { usePathname } from "next/navigation"
import { ROUTE } from "@/config/routes"

export const HeaderMenu = memo((_) => {
  const { activeWorkspace } = useAuth()

  const path = usePathname()

  return (
    <Breadcrumb>
      <BreadcrumbList>
        <BreadcrumbItem>
          <Link href={ROUTE.DASHBOARD.href}>
            <div className={"flex flex-row items-center justify-center gap-1"}>
              <IconLayoutDashboard className={"size-5! w-fit flex-shrink-0"} />
              {path === ROUTE.DASHBOARD.href && <div>{"Мои организации"}</div>}
            </div>
          </Link>
        </BreadcrumbItem>
        {activeWorkspace?.id && path !== ROUTE.PROFILE.href && (
          <>
            <HeaderMenuSeparator />
            <HeaderMenuCompaniesItem />
            <HeaderMenuWorkspaceItems />
          </>
        )}
        {path === ROUTE.PROFILE.href && (
          <>
            <HeaderMenuSeparator />
            <div>{"Мой профиль"}</div>
          </>
        )}
      </BreadcrumbList>
    </Breadcrumb>
  )
})
