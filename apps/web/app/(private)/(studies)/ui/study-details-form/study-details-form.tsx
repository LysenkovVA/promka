"use client"

import React, { memo, RefObject, useCallback, useEffect } from "react"
import { useAuth } from "@/app/(public)/(auth)"
import {
  DynamicModuleLoader,
  useAppDispatch,
  useAppSelector,
} from "@/lib/redux"
import { FormProvider, useForm } from "react-hook-form"
import { z } from "zod/v4"
import { zodResolver } from "@hookform/resolvers/zod"
import { toast } from "sonner"
import {
  getStudyDetailsData,
  getStudyDetailsIsFetching,
  getStudyDetailsIsInitialized,
} from "@/Studies/model/selectors/study-details.selectors"
import { Study } from "@/Studies/model/types/study.schema"
import { StudyRequestSchema } from "@/Studies/model/types/study-request.schema"
import { getStudyByIdThunk } from "@/Studies/model/thunks/get-study-by-id.thunk"
import { updateStudyThunk } from "@/Studies/model/thunks/update-study.thunk"
import { studyDetailsReducer } from "@/Studies/model/slice/study-details.slice"
import { SpecializationDetails } from "@/Specializations"
import { EmployeeNameAndAvatar } from "@/Employees"
import { Separator } from "@workspace/ui/components/separator"
import { IconPlus, IconSchool, IconTrash } from "@tabler/icons-react"
import { FieldProtocol } from "@/Protocols"
import { Button } from "@workspace/ui/components/button"
import { FieldInput } from "@/components/form/field-input/field-input"
import { FieldDatePicker } from "@/components/form/field-date-picker/field-date-picker"
import { FieldGroup } from "@workspace/ui/components/field"
import { FieldSwitch } from "@/components/form/field-switch/field-switch"

export interface StudyDetailsFormProps {
  submitRef: RefObject<HTMLInputElement | null>
  studyId: string
  onSubmit?: (data: Study) => void
}

/**
 * Эта форма используется только для обновления (добавления протокола или удостоверения)
 */
export const StudyDetailsForm = memo((props: StudyDetailsFormProps) => {
  const { onSubmit, submitRef, studyId } = props

  const auth = useAuth()

  const dispatch = useAppDispatch()
  const data = useAppSelector(getStudyDetailsData)
  const isInitialized = useAppSelector(getStudyDetailsIsInitialized)
  const isLoading = useAppSelector(getStudyDetailsIsFetching)

  const [isNewCertificateAdding, setIsNewCertificateAdding] =
    React.useState(false)

  const methods = useForm<
    z.input<typeof StudyRequestSchema>,
    any,
    z.output<typeof StudyRequestSchema>
  >({
    resolver: zodResolver(StudyRequestSchema),
    // Значения по умолчанию для новой записи
    defaultValues: {
      // certificate: {},
      // workspace: auth.activeWorkspace,
    },
  })

  useEffect(() => {
    if (studyId && !isInitialized && !isLoading) {
      dispatch(
        getStudyByIdThunk({
          studyId,
        })
      )
    }
  }, [dispatch, isInitialized, isLoading, studyId])

  useEffect(() => {
    // Инициализируем поля формы только когда загружаются существующие данные
    if (studyId && isInitialized) {
      methods.reset({
        id: data!.id!,
        specialization: data?.specialization,
        employee: data?.employee,
        hasCertificate: data?.certificate?.id,
        certificate: data?.certificate,
        noProtocol: !data?.protocol?.id,
        protocol: data?.protocol,
      })
    }
  }, [data, isInitialized, methods, studyId])

  const onSubmitForm = useCallback(
    async (formData: any) => {
      if (formData) {
        if (!auth?.activeWorkspace?.id) {
          toast.error(JSON.stringify("Не удалось определить workspaceId"))
          return false
        }

        try {
          if (studyId) {
            const result = await dispatch(
              updateStudyThunk({
                entityData: { ...formData },
                workspaceId: auth.activeWorkspace.id,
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
    [auth?.activeWorkspace?.id, dispatch, studyId, onSubmit]
  )

  return (
    <DynamicModuleLoader
      reducers={{ studyDetailsSchema: studyDetailsReducer }}
      removeAfterUnmount={false}
    >
      <FormProvider {...methods}>
        <form
          id={"study-details-form"}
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
          <div
            className={"flex w-full flex-col items-start justify-start gap-3"}
          >
            {/* СПЕЦИАЛИЗАЦИЯ */}
            {data?.specialization?.id && (
              <SpecializationDetails
                specialization={data?.specialization}
                dateForCalculateEstimation={data?.certificate?.date}
              />
            )}
            {/* СОТРУДНИК */}
            {data?.employee?.id && (
              <EmployeeNameAndAvatar employee={data?.employee} />
            )}
            <Separator />
            {/* МЕСТО ОБУЧЕНИЯ */}
            <div className={"flex items-center justify-center gap-2"}>
              <IconSchool />
              <div className={"text-lg text-accent-foreground"}>
                {data?.studyOrganization?.id
                  ? data?.studyOrganization.name
                  : data?.workspace?.company?.name}
              </div>
            </div>
          </div>
          {/* УДОСТОВЕРЕНИЕ */}
          {methods.watch("hasCertificate") ? (
            <div
              className={"flex w-full flex-row items-end justify-start gap-2"}
            >
              <Button
                type={"button"}
                size={"icon"}
                variant={"destructive"}
                onClick={() => {
                  methods.setValue("certificate", undefined)
                  methods.setValue("hasCertificate", false)
                }}
              >
                <IconTrash className={"text-destructive"} />
              </Button>
              <div
                className={
                  "flex w-full flex-row items-end justify-center gap-2"
                }
              >
                <FieldInput
                  name={"certificate.number"}
                  label={"Удостоверение"}
                  placeholder={"Номер"}
                />
                <FieldDatePicker
                  name={"certificate.date"}
                  // label={"Дата удостоверения"}
                  placeholder={"Дата"}
                />
              </div>
            </div>
          ) : (
            <Button
              className={"w-fit"}
              variant={"outline"}
              type={"button"}
              onClick={() => {
                methods.setValue("hasCertificate", true)
                // Добавляем дату протокола по умолчанию
                // methods.setValue(
                //   "certificate.date",
                //   watch("date")
                // )
              }}
            >
              <IconPlus />
              {"Удостоверение"}
            </Button>
          )}
          {/* ПРОТОКОЛ */}
          <FieldGroup>
            <FieldSwitch
              name={"noProtocol"}
              label={"Протокол отсутствует"}
              onCheckChange={(checked) => {
                if (checked) {
                  methods.setValue("protocol", null)
                }
              }}
            />
            {!methods.watch("noProtocol") && (
              <FieldProtocol name={"protocol"} label={"Протокол"} />
            )}
          </FieldGroup>

          <input type={"submit"} hidden ref={submitRef} />
        </form>
      </FormProvider>
    </DynamicModuleLoader>
  )
})
