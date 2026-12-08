"use client"

import { memo } from "react"
import { Study } from "@/Studies/model/types/study.schema"
import { CertificateHelper } from "@/Certificates"
import { ProtocolHelper } from "@/Protocols"
import { StudyCard } from "../study-card/study-card"
import { useRouter } from "next/navigation"
import { useAuth } from "@/app/(public)/(auth)"

export interface StudyCardListProps {
  studies?: Study[]
  hideEmployeeInfo?: boolean
}

export const StudyCardList = memo((props: StudyCardListProps) => {
  const { studies, hideEmployeeInfo = false } = props

  const router = useRouter()
  const auth = useAuth()

  return (
    <div className="grid w-full grid-cols-3 gap-3">
      {studies?.map((study) => [
        ...(study.certificates?.map((certificate) => (
          <StudyCard
            key={certificate.id}
            certificateNumber={CertificateHelper.getNumberAndDate(certificate)}
            studyOrganization={
              study?.studyOrganization?.id
                ? study?.studyOrganization.name
                : (study?.workspace?.company?.name ?? "ХЗ")
            }
            specialization={study.specialization}
            employee={!hideEmployeeInfo ? certificate.employee : undefined}
            onClick={() => {
              router.push(
                `/workspaces/${auth.activeWorkspace.id}/studies/${study.id}?specializationId=${study.specialization.id}&certificateId=${certificate.id}`
              )
            }}
          />
        )) ?? []),
        ...(study.employees?.map((employee) => (
          <StudyCard
            key={employee.id}
            protocolNumber={ProtocolHelper.getNumberAndDate(study.protocol)}
            studyOrganization={
              study?.protocol?.studyOrganization?.id
                ? study?.protocol?.studyOrganization.name
                : (study?.workspace?.company?.name ?? "ХЗ")
            }
            specialization={study.specialization}
            employee={!hideEmployeeInfo ? employee : undefined}
            onClick={() => {
              router.push(
                `/workspaces/${auth.activeWorkspace.id}/studies/${study.id}?specializationId=${study.specialization.id}&employeeId=${employee.id}`
              )
            }}
          />
        )) ?? []),
      ])}
    </div>
  )
})
