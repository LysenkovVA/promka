import { Controller, get, useFormContext } from "react-hook-form"
import { FormFieldError } from "@/components/form/form-field-error/form-field-error"
import {
  Field,
  FieldDescription,
  FieldLabel,
} from "@workspace/ui/components/field"
import { ReactNode, useMemo } from "react"

interface FormControlProps {
  name: string // Полный путь, например: "groups.0.students.1.role"
  label?: string
  required?: boolean
  description?: ReactNode
  rules?: Record<string, any>
  labelPosition?: "top" | "bottom" | "left" | "right"
  children: (fieldProps: {
    value: any
    onChange: (...event: any[]) => void
    onBlur: () => void
    error?: { message?: string }
  }) => React.ReactNode
}

/**
 * Универсальная обертка поля формы для кастомного контрола
 * @description ‼️Форма должна быть обёрнута в FormProvider
 *
 * @param name Путь в объекте
 * @param rules Правила
 * @param children
 * @param label Название поля
 * @param required Обязательное поле (значок *)
 * @param description Описание под полем
 * @constructor
 */
export function FormControl({
  name,
  rules,
  children,
  label,
  required,
  description,
  labelPosition = "top",
}: FormControlProps) {
  const { control, formState, getFieldState } = useFormContext()

  // Достаем ошибку конкретно для этого контрола
  const error = get(formState.errors, name)

  const labelContent = useMemo(() => {
    return (
      <FieldLabel
        className={`${getFieldState(name)?.invalid ? "text-destructive" : undefined}`}
        htmlFor={`${name}`}
      >
        <div className={"flex w-full items-center justify-start gap-1"}>
          {label}
          {required && label && (
            <div
              className={
                "rounded-lg border border-destructive bg-muted p-0.5 text-xs font-light text-destructive"
              }
            >
              {"обязательно"}
            </div>
          )}
        </div>
      </FieldLabel>
    )
  }, [getFieldState, label, name, required])

  const content = (fieldProps: {
    value: any
    onChange: (...event: any[]) => void
    onBlur: () => void
    error?: { message?: string }
  }) => {
    switch (labelPosition) {
      case "top":
        return (
          <div className="flex w-full flex-col gap-2">
            {labelContent}
            {children({
              value: fieldProps.value,
              onChange: fieldProps.onChange,
              onBlur: fieldProps.onBlur,
              error: fieldProps.error,
            })}
          </div>
        )
      case "bottom":
        return (
          <div className="flex w-full flex-col gap-2">
            {children({
              value: fieldProps.value,
              onChange: fieldProps.onChange,
              onBlur: fieldProps.onBlur,
              error: fieldProps.error,
            })}
            {labelContent}
          </div>
        )
      case "left":
        return (
          <div className="flex w-full flex-row gap-2">
            {labelContent}
            {children({
              value: fieldProps.value,
              onChange: fieldProps.onChange,
              onBlur: fieldProps.onBlur,
              error: fieldProps.error,
            })}
          </div>
        )
      case "right":
        return (
          <div className="flex w-full flex-row gap-2">
            {children({
              value: fieldProps.value,
              onChange: fieldProps.onChange,
              onBlur: fieldProps.onBlur,
              error: fieldProps.error,
            })}
            {labelContent}
          </div>
        )
      default:
        return <div>Something wrong at FormControl</div>
    }
  }

  return (
    <Controller
      name={name}
      control={control}
      rules={rules}
      render={({ field: { value, onChange, onBlur } }) => (
        <Field className={"w-full"}>
          {/*<FieldLabel*/}
          {/*  className={`${getFieldState(name)?.invalid ? "text-destructive" : undefined}`}*/}
          {/*  htmlFor={`${name}`}*/}
          {/*>*/}
          {/*  <div className={"flex w-full items-center justify-start gap-1"}>*/}
          {/*    {label}*/}
          {/*    {required && label && (*/}
          {/*      <div*/}
          {/*        className={*/}
          {/*          "rounded-lg border border-destructive bg-muted p-0.5 text-xs font-light text-destructive"*/}
          {/*        }*/}
          {/*      >*/}
          {/*        {"обязательно"}*/}
          {/*      </div>*/}
          {/*    )}*/}
          {/*  </div>*/}
          {/*</FieldLabel>*/}
          {/*{children({ value, onChange, onBlur, error })}*/}
          {content({ value, onChange, onBlur, error })}
          {description && (
            <FieldDescription className={"pr-1.5 pl-1.5 font-light"}>
              {description}
            </FieldDescription>
          )}
          {/* В случае если в FormControl завернут Selector, то из него прилетает не просто поле, а объект.*/}
          {/* В таком случае само поле становится невалидным, а ошибка показывается для внутреннего поля. */}
          {/* Для списков дополнительно проверяется поле id */}
          {error && (
            <FormFieldError
              message={
                error?.message || error?.id?.message
                  ? error?.message || error?.id?.message
                  : `Ошибка валидации внутри объекта '${name}'`
              }
            />
          )}
        </Field>
      )}
    />
  )
}
