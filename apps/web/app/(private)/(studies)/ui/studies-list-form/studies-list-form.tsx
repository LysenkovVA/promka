"use client"

import { memo, RefObject, useCallback } from "react"
import { useAuth } from "@/app/(public)/(auth)"
import { useAppDispatch } from "@/lib/redux"
import { FormProvider, useForm } from "react-hook-form"
import { z } from "zod/v4"
import { zodResolver } from "@hookform/resolvers/zod"
import { toast } from "sonner"
import { FieldInput } from "@/components/form/field-input/field-input"
import { FieldDatePicker } from "@/components/form/field-date-picker/field-date-picker"
import { FieldGroup } from "@workspace/ui/components/field"
import { FormCollectionStudies } from "@/Studies/ui/form-collection-studies/form-collection-studies"
import { StudiesListRequestSchema } from "@/Studies/model/types/studies-list-request.schema"
import { createStudiesListThunk } from "@/Studies/model/thunks/create-studies-list.thunk"
import { FieldStudyLocation } from "./field-study-location/field-study-location"
import { FieldStudyOrganization } from "@/StudyOrganizations"
import { FieldSwitch } from "@/components/form/field-switch/field-switch"
import { Study } from "@/Studies/model/types/study.schema"

export interface StudiesListFormProps {
  submitRef: RefObject<HTMLInputElement | null>
  onSubmit?: (data: Study[]) => void
}

export const StudiesListForm = memo((props: StudiesListFormProps) => {
  const { onSubmit, submitRef } = props

  const auth = useAuth()

  const dispatch = useAppDispatch()
  // const data = useAppSelector(getProtocolDetailsData)
  // const isInitialized = useAppSelector(getProtocolDetailsIsInitialized)
  // const isLoading = useAppSelector(getProtocolDetailsIsFetching)

  const methods = useForm<
    z.input<typeof StudiesListRequestSchema>,
    any,
    z.output<typeof StudiesListRequestSchema>
  >({
    resolver: zodResolver(StudiesListRequestSchema),
    // Значения по умолчанию для новой записи
    defaultValues: {
      studyLocation: "AT_COMPANY",
      number: "",
      date: new Date(),
      workspace: auth.activeWorkspace,
    },
  })

  const onSubmitForm = useCallback(
    async (formData: any) => {
      if (formData) {
        if (!auth?.activeWorkspace?.id) {
          toast.error(JSON.stringify("Не удалось определить workspaceId"))
          return false
        }

        try {
          const result = await dispatch(
            createStudiesListThunk({
              entityData: { ...formData },
              workspaceId: auth.activeWorkspace.id,
            })
          ).unwrap()

          if (result.isOk) {
            toast.success("Новое обучение добавлено", {
              position: "top-center",
              style: {
                color: "green",
              },
            })
            onSubmit?.(result.data!)
          }
        } catch (error) {
          toast.error((error as string) ?? "Ошибка", {
            position: "top-center",
            style: { color: "tomato" },
          })
        }
      }
    },
    [auth?.activeWorkspace?.id, dispatch, onSubmit]
  )

  return (
    // <DynamicModuleLoader
    //   reducers={{ protocolDetailsSchema: protocolDetailsReducer }}
    //   removeAfterUnmount={false}
    // >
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
        <FieldGroup className={"grid grid-cols-2 gap-4"}>
          <FieldStudyLocation name={"studyLocation"} label={"Место обучения"} />
          {methods.watch("studyLocation") === "AT_STUDY_ORGANIZATION" && (
            <FieldStudyOrganization
              name={"studyOrganization"}
              label={"Учебный центр"}
              placeholder={"Укажите учебный центр"}
            />
          )}
        </FieldGroup>
        <FieldGroup>
          <FieldSwitch
            name={"noProtocol"}
            label={"Протокол отсутствует"}
            description={
              "В случае отсутствия протокола, будут добавлены только списки по обучениям"
            }
          />
        </FieldGroup>
        {!methods.watch("noProtocol") && (
          <FieldGroup className={"grid grid-cols-2 gap-4"}>
            <FieldInput
              name={"number"}
              label={"Номер протокола"}
              placeholder={"Укажите номер протокола"}
              required
            />
            <FieldDatePicker
              name={"date"}
              label={"Дата протокола"}
              placeholder={"Укажите дату протокола"}
              required
            />
          </FieldGroup>
        )}
        <FieldGroup>
          <FormCollectionStudies name={"studies"} />
        </FieldGroup>
        <input type={"submit"} hidden ref={submitRef} />
      </form>
    </FormProvider>
    // </DynamicModuleLoader>
  )
})
