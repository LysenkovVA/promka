"use client"

import { memo, ReactNode } from "react"
import { FieldPath, FieldValues, useFormContext } from "react-hook-form"
import { Tabs, TabsList, TabsTrigger } from "@workspace/ui/components/tabs"
import { CompanyType } from "@workspace/database/prisma/.generated/enums"
import { FormControl } from "@/components/form/form-control/form-control"

export interface FieldStudyOrganizationProps<
  TFieldValues extends FieldValues = FieldValues,
> {
  name: FieldPath<TFieldValues>
  label?: string
  required?: boolean
  description?: ReactNode
  disabled?: boolean
}

/**
 * Поле формы Input
 * @param props
 * @constructor
 */
function FieldStudyOrganizationInner<TFieldValues extends FieldValues>(
  props: FieldStudyOrganizationProps<TFieldValues>
) {
  const { name, label, required = false, description, disabled = false } = props

  const { getFieldState } = useFormContext()

  return (
    <FormControl
      name={name}
      label={label}
      required={required}
      description={description}
    >
      {({ value, onChange, onBlur }) => (
        <Tabs
          className={"w-full"}
          aria-invalid={getFieldState(name)?.invalid}
          // defaultValue={CompanyType.ORGANIZATION}
          value={value}
          onBlur={onBlur}
        >
          <TabsList className={"w-full"}>
            <TabsTrigger
              className={"h-fit"}
              aria-invalid={getFieldState(name)?.invalid}
              disabled={disabled}
              value={CompanyType.ORGANIZATION}
              onClick={() => {
                onChange(CompanyType.ORGANIZATION)
              }}
              onBlur={onBlur}
            >
              <div
                className={
                  "flex h-fit flex-col items-start justify-center gap-2"
                }
              >
                <div className={"text-sm font-bold"}>{"Организация"}</div>
              </div>
            </TabsTrigger>
            <TabsTrigger
              className={"h-fit"}
              aria-invalid={getFieldState(name)?.invalid}
              disabled={disabled}
              value={CompanyType.STUDY_CENTER}
              onClick={() => {
                onChange(CompanyType.STUDY_CENTER)
              }}
              onBlur={onBlur}
            >
              <div
                className={
                  "flex h-fit flex-col items-start justify-center gap-2"
                }
              >
                <div className={"text-sm font-bold"}>{"Учебный центр"}</div>
              </div>
            </TabsTrigger>
          </TabsList>
        </Tabs>
      )}
    </FormControl>
  )
}

export const FieldCompanyType = memo(FieldStudyOrganizationInner) as <
  TFieldValues extends FieldValues,
>(
  props: FieldStudyOrganizationProps<TFieldValues>
) => ReturnType<React.FC<FieldStudyOrganizationProps<TFieldValues>>>
