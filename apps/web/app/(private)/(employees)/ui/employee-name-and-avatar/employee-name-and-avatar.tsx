"use client"

import React, { memo } from "react"
import { Employee } from "../../model/types/employee.schema"
import { Avatar } from "@workspace/ui/components/avatar"
import { EmployeeHelper } from "@/Employees"

export interface EmployeeNameAndAvatarProps {
  employee: Employee
}

export const EmployeeNameAndAvatar = memo(
  (props: EmployeeNameAndAvatarProps) => {
    const { employee } = props

    return (
      <div
        className={"flex w-full items-center justify-start gap-2 font-light"}
      >
        <Avatar size={"default"} />
        <div className={"text-sm"}>{EmployeeHelper.getFullName(employee)}</div>
      </div>
    )
  }
)
