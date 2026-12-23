"use client"

import React, { memo } from "react"
import { Specialization } from "../../model/types/specialization.schema"
import { SpecializationHelper } from "@/Specializations"

export interface SpecializationDetailsProps {
  specialization: Specialization
  dateForCalculateEstimation: Date
}

export const SpecializationDetails = memo(
  (props: SpecializationDetailsProps) => {
    const { specialization, dateForCalculateEstimation } = props

    return (
      <div className={"flex w-full items-center justify-start gap-1"}>
        <div className={"text-2xl font-bold"}>
          {specialization?.specializationDirection?.name}
        </div>
        {specialization?.specializationParameter?.id && (
          <div className={"text-2xl font-bold"}>
            {`(${SpecializationHelper.getParameter(
              specialization
            )})`.toLowerCase()}
          </div>
        )}
        {/* СРОК ДЕЙСТВИЯ */}
        <div className={"rounded-lg border bg-muted p-1 text-xs"}>
          {SpecializationHelper.getDurationString(specialization)}
        </div>
        {/* КОГДА ЗАКОНЧИТСЯ */}
        {specialization?.durationAtMonths !== 0 && (
          <div
            className={"rounded-lg border p-1 text-xs text-muted-foreground"}
          >
            {SpecializationHelper.getEstimatedTimeString(
              specialization,
              dateForCalculateEstimation
            )}
          </div>
        )}
      </div>
    )
  }
)
