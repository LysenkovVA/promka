"use client"

import { memo } from "react"
import { Specialization, SpecializationHelper } from "@/Specializations"
import { Avatar } from "@workspace/ui/components/avatar"
import { Employee, EmployeeHelper } from "@/Employees"

export interface StudyCardProps {
  // type: "CERTIFICATE" | "PROTOCOL"
  // documentNumber: string
  certificateNumber?: string
  protocolNumber?: string
  studyOrganization: string
  specialization: Specialization
  employee?: Employee
  onClick?: () => void
}

export const StudyCard = memo((props: StudyCardProps) => {
  const {
    studyOrganization,
    specialization,
    employee,
    certificateNumber = undefined,
    protocolNumber = undefined,
    onClick,
  } = props

  return (
    <div
      className={`flex flex-col items-center justify-center gap-0 rounded-lg border p-2 ${SpecializationHelper.bgColor(specialization, new Date())} ${onClick ? "cursor-pointer" : "cursor-auto"}`}
      onClick={onClick}
    >
      <div className={"text-xs"}>{studyOrganization}</div>
      {(certificateNumber || protocolNumber) && (
        <div className={"flex items-center justify-center gap-1"}>
          <div className={"rounded-lg border bg-muted p-1 text-xs"}>
            {certificateNumber
              ? "Удостоверение".toLowerCase()
              : "Протокол".toLowerCase()}
          </div>
          <div className={"rounded-lg border bg-muted p-1 text-xs"}>
            {certificateNumber ?? protocolNumber}
          </div>
        </div>
      )}
      {!certificateNumber && !protocolNumber && (
        <div
          className={
            "rounded-lg border border-destructive p-1 text-xs text-destructive"
          }
        >
          {"подтверждающие документы отсутствуют"}
        </div>
      )}

      <div className={"mt-2 flex items-center justify-center gap-1"}>
        <div className={"text-lg font-bold"}>
          {specialization.specializationDirection.name}
        </div>
        {specialization.specializationParameter?.id && (
          <div className={"text-lg font-bold"}>
            {`(${SpecializationHelper.getParameter(
              specialization
            )})`.toLowerCase()}
          </div>
        )}
      </div>
      {employee?.id && (
        <div
          className={"mt-2 flex items-center justify-center gap-1 font-light"}
        >
          <Avatar size={"sm"} />
          {EmployeeHelper.getFullName(employee)}
        </div>
      )}
      <div className={"rounded-lg border bg-muted p-1 text-xs"}>
        {SpecializationHelper.getDurationString(specialization)}
      </div>
    </div>
  )
})
