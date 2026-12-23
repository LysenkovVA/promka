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
  getCertificateDetailsData,
  getCertificateDetailsIsFetching,
  getCertificateDetailsIsInitialized,
} from "../../model/selectors/certificate-details.selectors"
import {
  Certificate,
  CertificateSchema,
} from "../../model/types/certificate.schema"
import { getCertificateByIdThunk } from "../../model/thunks/get-certificate-by-id.thunk"
import { createCertificateThunk } from "../../model/thunks/create-certificate.thunk"
import { updateCertificateThunk } from "../../model/thunks/update-certificate.thunk"
import { certificateDetailsReducer } from "../../model/slice/certificate-details.slice"
import { FieldDatePicker } from "@/components/form/field-date-picker/field-date-picker"

export interface CertificateSimpleDetailsFormProps {
  submitRef: RefObject<HTMLInputElement | null>
  certificateId?: string
  onSubmit?: (data: Certificate) => void
}

export const CertificateSimpleDetailsForm = memo(
  (props: CertificateSimpleDetailsFormProps) => {
    const { onSubmit, submitRef, certificateId } = props

    const auth = useAuth()

    const dispatch = useAppDispatch()
    const data = useAppSelector(getCertificateDetailsData)
    const isInitialized = useAppSelector(getCertificateDetailsIsInitialized)
    const isLoading = useAppSelector(getCertificateDetailsIsFetching)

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
      z.input<typeof CertificateSchema>,
      any,
      z.output<typeof CertificateSchema>
    >({
      resolver: zodResolver(CertificateSchema),
      defaultValues: data,
    })

    useEffect(() => {
      if (certificateId && !isInitialized && !isLoading) {
        dispatch(getCertificateByIdThunk({ certificateId: certificateId }))
      }
    }, [dispatch, certificateId, isInitialized, isLoading])

    useEffect(() => {
      methods.reset(data)
    }, [data, methods])

    const onSubmitForm = useCallback(
      async (formData: Certificate) => {
        if (formData) {
          if (!auth?.activeWorkspace?.id) {
            toast.error(JSON.stringify("Не удалось определить workspaceId"))
            return false
          }

          try {
            if (!certificateId) {
              const result = await dispatch(
                createCertificateThunk({
                  entityData: formData,
                  workspaceId: auth.activeWorkspace.id,
                })
              ).unwrap()

              if (result.isOk) {
                toast.success("Новое удостоверение добавлено", {
                  position: "top-center",
                  style: {
                    color: "green",
                  },
                })
                onSubmit?.(result.data!)
              }
            } else {
              const result = await dispatch(
                updateCertificateThunk({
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
      [auth?.activeWorkspace?.id, dispatch, certificateId, onSubmit]
    )

    return (
      <DynamicModuleLoader
        reducers={{ certificateDetailsSchema: certificateDetailsReducer }}
        removeAfterUnmount={false}
      >
        {/*Обязательно оборачиваем всю форму в FormProvider*/}
        <FormProvider {...methods}>
          <form
            id={"certificate-details-form"}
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
                placeholder={"Укажите номер удостоверения"}
              />
              <FieldDatePicker
                required={true}
                name={"date"}
                label={"Дата"}
                placeholder={"Укажите дату удостоверения"}
              />
            </FieldGroup>
            <input type={"submit"} hidden ref={submitRef} />
          </form>
        </FormProvider>
      </DynamicModuleLoader>
    )
  }
)
