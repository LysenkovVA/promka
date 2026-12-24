"use client"

import { memo, useEffect, useState } from "react"
import {
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
} from "@workspace/ui/components/sidebar"
import Link from "next/link"
import { IconId, IconUsers } from "@tabler/icons-react"
import { useAuth } from "@/app/(public)/(auth)/model/hooks/useAuth"
import { generateWorkspaceRoutes } from "@/config/workspace-routes"

export interface SidebarWorkspaceLinksProps {}

export const SidebarWorkspaceLinks = memo(
  (props: SidebarWorkspaceLinksProps) => {
    const { activeWorkspace } = useAuth()

    const [workspaceRoutes, setWorkspaceRoutes] = useState<Record<
      string,
      {
        href: string
        name: string
      }
    > | null>(null)

    // const workspaceRoutes = activeWorkspace
    //   ? generateWorkspaceRoutes(activeWorkspace.id)
    //   : null

    useEffect(() => {
      if (activeWorkspace?.id) {
        setWorkspaceRoutes(generateWorkspaceRoutes(activeWorkspace.id))
      } else {
        setWorkspaceRoutes(null)
      }
    }, [activeWorkspace?.id])

    return (
      <SidebarGroup className={"mt-4"}>
        <SidebarGroupLabel className={"mb-2 bg-secondary"}>
          {activeWorkspace?.company?.shortName}
        </SidebarGroupLabel>
        <SidebarGroupContent>
          <div
            className={"flex w-full flex-col items-center justify-center gap-3"}
          >
            {workspaceRoutes && (
              <>
                {workspaceRoutes?.EMPLOYEES && (
                  <Link
                    className={
                      "m-auto flex w-full flex-row items-center justify-start gap-1"
                    }
                    href={workspaceRoutes.EMPLOYEES.href}
                  >
                    <IconUsers className="size-4" />
                    <div>{workspaceRoutes.EMPLOYEES.name}</div>
                  </Link>
                )}
                {workspaceRoutes.STUDIES && (
                  <Link
                    className={
                      "m-auto flex w-full flex-row items-center justify-start gap-1"
                    }
                    href={workspaceRoutes.STUDIES.href}
                  >
                    <IconId className="size-4" />
                    <div>{workspaceRoutes.STUDIES.name}</div>
                  </Link>
                )}
              </>
            )}
          </div>
        </SidebarGroupContent>
      </SidebarGroup>
    )
  }
)
