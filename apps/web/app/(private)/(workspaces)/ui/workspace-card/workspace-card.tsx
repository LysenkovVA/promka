"use client"

import Link from "next/link"
import { Picture } from "@/components/picture"
import { Workspace } from "@/Workspaces"
import { memo } from "react"
import { IconUsers } from "@tabler/icons-react"
import { Separator } from "@workspace/ui/components/separator"

export interface WorkspaceCardProps {
  workspace: Workspace
}

export const WorkspaceCard = memo((props: WorkspaceCardProps) => {
  const { workspace } = props

  return (
    <Link className={"w-full"} href={`/workspaces/${workspace.id}`}>
      <div
        className={
          "flex w-full flex-col items-start justify-center gap-3 rounded-lg border bg-muted p-2"
        }
      >
        <div
          className={"flex w-full flex-row items-center justify-center gap-1"}
        >
          <Picture
            src={"/logo.png"}
            alt={"pic"}
            // size={"xs"}
            style={{ width: 130, height: 100, border: "1px solid gray" }}
          />
          <div
            className={
              "flex h-full flex-1 flex-col items-start justify-start gap-1"
            }
          >
            <div
              className={
                "w-fit rounded-lg border bg-blue-100 p-0.5 text-xs font-light"
              }
            >
              {workspace.company.companyType === "ORGANIZATION"
                ? "организация"
                : "учебный центр"}
            </div>
            <div className="block text-lg whitespace-nowrap">
              {workspace?.company.shortName ?? workspace?.company.fullName}
            </div>
          </div>
        </div>
        <Separator />
        <div
          className={
            "flex w-full flex-row items-center justify-start gap-1 rounded-lg border bg-gray-200 p-1 text-sm"
          }
        >
          <IconUsers className={"size-4"} />
          <div
            className={"font-light"}
          >{`${workspace.teamMembers?.length ?? 0} чел.`}</div>
        </div>
      </div>
    </Link>
  )
})
