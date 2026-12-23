"use client"

import React, { memo } from "react"
import { Specialization } from "../../model/types/specialization.schema"

export interface SpecializationItemProps {
  item: Specialization | null
}

function monthsToText(durationAtMonths?: number) {
  switch (durationAtMonths) {
    case 0:
      return "Бессрочное"
    case 12:
      return "действует 1 год"
    case 36:
      return "действует 3 года"
    case 60:
      return "действует 5 лет"
    default:
      return `действует ${durationAtMonths} мес.`
  }
}

export const SpecializationItem = memo((props: SpecializationItemProps) => {
  const { item } = props

  return (
    <div className={"flex w-full flex-col items-start justify-center gap-2"}>
      <div className={"flex w-full flex-row items-center justify-start gap-1"}>
        <div className={"font-bold"}>{item?.specializationDirection?.name}</div>
        {item?.hasParameter ? (
          <div
            className={"text-xs text-green-400"}
          >{`${item?.specializationParameter?.name} ${item?.specializationParameterValue}`}</div>
        ) : null}
      </div>
      <div className={"flex w-fit flex-row items-start justify-start gap-2"}>
        <div
          className={
            "rounded-lg border bg-muted p-1 text-xs text-muted-foreground"
          }
        >
          {`${monthsToText(item?.durationAtMonths)}`}
        </div>
        {item?.validAtOrganizationOnly ? (
          <div
            className={"rounded-lg border bg-muted p-1 text-xs text-amber-500"}
          >{`только внутри организации`}</div>
        ) : (
          <div
            className={"rounded-lg border bg-muted p-1 text-xs text-green-500"}
          >{`во всех организациях`}</div>
        )}
      </div>
    </div>
  )
})
