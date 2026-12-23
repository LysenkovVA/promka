"use client"

import { memo, RefObject, useCallback, useEffect } from "react"
import { FormProvider, useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { FieldInput } from "@/components/form/field-input/field-input"
import { FieldGroup } from "@workspace/ui/components/field"
import { z } from "zod/v4"
import {
  DynamicModuleLoader,
  useAppDispatch,
  useAppSelector,
} from "@/lib/redux"
import { toast } from "sonner"
import { useAuth } from "@/app/(public)/(auth)"
import {
  getProtocolDetailsData,
  getProtocolDetailsIsFetching,
  getProtocolDetailsIsInitialized,
} from "../../model/selectors/protocol-details.selectors"
import { Protocol, ProtocolSchema } from "../../model/types/protocol.schema"
import { getProtocolByIdThunk } from "../../model/thunks/get-protocol-by-id.thunk"
import { createProtocolThunk } from "../../model/thunks/create-protocol.thunk"
import { updateProtocolThunk } from "../../model/thunks/update-protocol.thunk"
import { protocolDetailsReducer } from "../../model/slice/protocol-details.slice"
import { FieldDatePicker } from "@/components/form/field-date-picker/field-date-picker"

export interface ProtocolSimpleDetailsFormProps {
  submitRef: RefObject<HTMLInputElement | null>
  protocolId?: string
  onSubmit?: (data: Protocol) => void
}

export const ProtocolSimpleDetailsForm = memo(
  (props: ProtocolSimpleDetailsFormProps) => {
    const { onSubmit, submitRef, protocolId } = props

    const auth = useAuth()

    const dispatch = useAppDispatch()
    const data = useAppSelector(getProtocolDetailsData)
    const isInitialized = useAppSelector(getProtocolDetailsIsInitialized)
    const isLoading = useAppSelector(getProtocolDetailsIsFetching)

    /**
     * If your schema uses .default(...) on a field,
     * that field becomes optional on the schema's input type (z.input)
     * but stays required on its output type (z.output/z.infer) —
     * the default only fills it in after validation. Passing a single
     * generic to useForm<T> pins both to the same type and will conflict
     * with zodResolver, which infers input and output separately.
     * Either omit the generic and let it infer from resolver, or specify all three explicitly
     */
    const methods = useForm<
      z.input<typeof ProtocolSchema>,
      any,
      z.output<typeof ProtocolSchema>
    >({
      resolver: zodResolver(ProtocolSchema),
      defaultValues: data,
    })

    useEffect(() => {
      if (protocolId && !isInitialized && !isLoading) {
        dispatch(getProtocolByIdThunk({ protocolId: protocolId }))
      }
    }, [dispatch, protocolId, isInitialized, isLoading])

    useEffect(() => {
      methods.reset(data)
    }, [data, methods])

    const onSubmitForm = useCallback(
      async (formData: Protocol) => {
        if (formData) {
          if (!auth?.activeWorkspace?.id) {
            toast.error(JSON.stringify("Не удалось определить workspaceId"))
            return false
          }

          try {
            if (!protocolId) {
              const result = await dispatch(
                createProtocolThunk({
                  entityData: formData,
                  workspaceId: auth.activeWorkspace.id,
                })
              ).unwrap()

              if (result.isOk) {
                toast.success("Новый протокол добавлен", {
                  position: "top-center",
                  style: {
                    color: "green",
                  },
                })
                onSubmit?.(result.data!)
              }
            } else {
              const result = await dispatch(
                updateProtocolThunk({
                  entityData: formData,
                  workspaceId: auth?.activeWorkspace.id,
                })
              ).unwrap()

              if (result.isOk) {
                toast.success("Изменения сохранены", {
                  position: "top-center",
                  style: {
                    color: "green",
                  },
                })
                onSubmit?.(result.data!)
              }
            }
          } catch (error) {
            toast.error((error as string) ?? "Ошибка", {
              position: "top-center",
              style: { color: "tomato" },
            })
          }
        }
      },
      [auth?.activeWorkspace?.id, dispatch, protocolId, onSubmit]
    )

    return (
      <DynamicModuleLoader
        reducers={{ protocolDetailsSchema: protocolDetailsReducer }}
        removeAfterUnmount={false}
      >
        {/*Обязательно оборачиваем всю форму в FormProvider*/}
        <FormProvider {...methods}>
          <form
            id={"protocol-details-form"}
            className={"overflow-y no-scrollbar flex w-full flex-col gap-8 p-2"}
            onSubmit={(e) => {
              e.preventDefault()
              e.stopPropagation()
              methods.handleSubmit(onSubmitForm, (errors) => {
                if (process.env.NODE_ENV === "development") {
                  toast.error(JSON.stringify(errors))
                }
              })(e)
            }}
          >
            <FieldGroup>
              <FieldInput
                required={true}
                name={"number"}
                label={"Номер"}
                placeholder={"Укажите номер протокола"}
              />
              <FieldDatePicker
                required={true}
                name={"date"}
                label={"Дата"}
                placeholder={"Укажите дату протокола"}
              />
            </FieldGroup>
            <input type={"submit"} hidden ref={submitRef} />
          </form>
        </FormProvider>
      </DynamicModuleLoader>
    )
  }
)
