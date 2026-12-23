"use client"

import { memo, ReactNode } from "react"
import { FieldPath, FieldValues, useFormContext } from "react-hook-form"
import { FormControl } from "@/components/form/form-control/form-control"
import { Switch } from "@workspace/ui/components/switch"

export interface FieldSwitchProps<
  TFieldValues extends FieldValues = FieldValues,
> {
  name: FieldPath<TFieldValues>
  label?: string
  required?: boolean
  description?: ReactNode
  onCheckChange?: (checked: boolean) => void
}

/**
 * Текстовое поле формы
 */
export const FieldSwitch = memo((props: FieldSwitchProps) => {
  const { name, label, required = false, description, onCheckChange } = props

  const { getFieldState } = useFormContext()

  return (
    <FormControl
      name={name}
      label={label}
      required={required}
      description={description}
      labelPosition={"left"}
    >
      {({ value, onChange, onBlur }) => (
        <Switch
          aria-invalid={getFieldState(name)?.invalid}
          checked={value ?? false}
          onCheckedChange={(checked) => {
            onChange(checked)
            onCheckChange?.(checked)
          }}
          onBlur={onBlur}
        />
      )}
    </FormControl>
  )
})
