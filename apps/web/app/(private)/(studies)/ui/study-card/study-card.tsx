"use client"

import React, { memo, useCallback } from "react"
import { SpecializationHelper } from "@/Specializations"
import { Avatar } from "@workspace/ui/components/avatar"
import { EmployeeHelper } from "@/Employees"
import { Study } from "../../model/types/study.schema"
import { CertificateHelper } from "@/Certificates"
import { ProtocolHelper } from "@/Protocols"
import { useRouter } from "next/navigation"
import { useAuth } from "@/app/(public)/(auth)"
import { IconCertificate, IconCheckupList } from "@tabler/icons-react"
import { Separator } from "@workspace/ui/components/separator"

export interface StudyCardProps {
  study: Study
  onClick?: () => void
}

export const StudyCard = memo((props: StudyCardProps) => {
  const { study, onClick } = props

  const { activeWorkspace } = useAuth()
  const router = useRouter()

  const onClickCallback = useCallback(() => {
    if (activeWorkspace?.id) {
      router.push(`/workspaces/${activeWorkspace.id}/studies/${study.id}`)
    }
    onClick?.()
  }, [activeWorkspace?.id, onClick, router, study?.id])

  return (
    <div
      className={`flex flex-col items-center justify-center gap-0 rounded-lg border p-2 ${SpecializationHelper.bgColor(study?.specialization, new Date())} cursor-pointer`}
      onClick={onClickCallback}
    >
      <div className={"text-xs"}>
        {study?.studyOrganization?.id
          ? study?.studyOrganization?.name
          : study?.workspace?.company?.shortName}
      </div>
      {(study?.certificate?.id || study?.protocol?.id) && (
        <div
          className={
            "flex flex-row items-center justify-center gap-1 rounded-lg border bg-muted p-0.5 text-xs font-light"
          }
        >
          {study?.certificate?.id ? (
            <IconCertificate className={"size-4"} />
          ) : (
            <IconCheckupList className={"size-4"} />
          )}
          {study?.certificate?.id
            ? CertificateHelper.getNumberAndDate(study?.certificate)
            : ProtocolHelper.getNumberAndDate(study?.protocol)}
        </div>
      )}
      {!study?.certificate?.id && !study?.protocol?.id && (
        <div
          className={
            "rounded-lg border border-destructive p-1 text-xs text-destructive"
          }
        >
          {"не подтверждено"}
        </div>
      )}

      <div className={"mt-2 flex items-center justify-center gap-1"}>
        <div className={"text-xl font-bold"}>
          {study?.specialization?.specializationDirection?.name}
        </div>
        {study?.specialization?.specializationParameter?.id && (
          <div className={"text-xl font-bold"}>
            {`(${SpecializationHelper.getParameter(
              study?.specialization
            )})`.toLowerCase()}
          </div>
        )}
      </div>
      <div className={"rounded-lg border bg-muted p-0.5 text-xs"}>
        {SpecializationHelper.getDurationString(study?.specialization)}
      </div>
      <Separator className={"mt-2"} />
      {study?.employee?.id && (
        <div
          className={"mt-2 flex items-center justify-center gap-1 font-light"}
        >
          <Avatar size={"sm"} />
          {EmployeeHelper.getFullName(study?.employee)}
        </div>
      )}
    </div>
  )
})
