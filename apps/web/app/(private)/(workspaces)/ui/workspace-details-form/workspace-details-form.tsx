"use client"

import { memo, RefObject, useCallback, useEffect } from "react"
import { FormProvider, useForm } from "react-hook-form"
import { Workspace } from "../../model/types/workspace.schema"
import { zodResolver } from "@hookform/resolvers/zod"
import { FieldInput } from "@/components/form/field-input/field-input"
import { FieldDescription, FieldGroup } from "@workspace/ui/components/field"
import { z } from "zod/v4"
import {
  DynamicModuleLoader,
  useAppDispatch,
  useAppSelector,
} from "@/lib/redux"

import { toast } from "sonner"
import { WorkspaceRequestSchema } from "../../model/types/workspace-request.schema"
import {
  getWorkspaceDetailsData,
  getWorkspaceDetailsIsFetching,
  getWorkspaceDetailsIsInitialized,
} from "../../model/selectors/workspace-details-selectors"
import { updateWorkspaceThunk } from "../../model/thunks/update-workspace.thunk"
import { workspaceDetailsReducer } from "../../model/slice/workspace-details-slice"
import { getWorkspaceByIdThunk } from "../../model/thunks/get-workspace-by-id-thunk"
import { createWorkspaceThunk } from "../../model/thunks/create-workspace.thunk"
import { FieldTextArea } from "@/components/form/field-text-area/field-text-area"
import { FieldCompanyType } from "@/Workspaces/ui/workspace-details-form/field-company-type/field-company-type"

export interface WorkspaceDetailsFormProps {
  submitRef: RefObject<HTMLInputElement | null>
  workspaceId?: string
  onSubmit?: (data: Workspace) => void
}

export const WorkspaceDetailsForm = memo((props: WorkspaceDetailsFormProps) => {
  const { onSubmit, submitRef, workspaceId } = props

  const dispatch = useAppDispatch()
  const data = useAppSelector(getWorkspaceDetailsData)
  const isInitialized = useAppSelector(getWorkspaceDetailsIsInitialized)
  const isLoading = useAppSelector(getWorkspaceDetailsIsFetching)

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
    z.input<typeof WorkspaceRequestSchema>,
    any,
    z.output<typeof WorkspaceRequestSchema>
  >({
    resolver: zodResolver(WorkspaceRequestSchema),
  })

  useEffect(() => {
    if (workspaceId && !isInitialized && !isLoading) {
      dispatch(getWorkspaceByIdThunk({ id: workspaceId }))
    }
  }, [dispatch, workspaceId, isInitialized, isLoading])

  useEffect(() => {
    methods.reset({
      company: {
        id: data?.company.id,
        companyType: data?.company?.companyType,
        fullName: data?.company?.fullName,
        shortName: data?.company?.shortName,
        inn: data?.company?.inn,
        kpp: data?.company?.kpp,
        ogrn: data?.company?.ogrn,
        registeredAddress: data?.company?.registeredAddress,
        actualAddress: data?.company?.actualAddress,
        mailingAddress: data?.company?.mailingAddress,
        bankName: data?.company?.bankName,
        bik: data?.company?.bik,
        currentAccount: data?.company?.currentAccount,
        correspondentAccount: data?.company?.correspondentAccount,
      },
    })
  }, [data, methods])

  const onSubmitForm = useCallback(
    async (formData: Workspace) => {
      if (formData) {
        try {
          if (!data?.company?.id) {
            const result = await dispatch(
              createWorkspaceThunk({
                entityData: { ...formData },
              })
            ).unwrap()

            if (result.isOk) {
              toast.success("Новая организация добавлена", {
                position: "top-center",
                style: {
                  color: "green",
                },
              })
              onSubmit?.(result.data!)
            }
          } else {
            const result = await dispatch(
              updateWorkspaceThunk({
                entityData: { ...formData },
                workspaceId: workspaceId!,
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
    [data?.company?.id, dispatch, onSubmit, workspaceId]
  )

  return (
    <DynamicModuleLoader
      reducers={{ workspaceDetailsSchema: workspaceDetailsReducer }}
      removeAfterUnmount={false}
    >
      {/*Обязательно оборачиваем всю форму в FormProvider*/}
      <FormProvider {...methods}>
        <form
          id={"workspace-details-form"}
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
            {/* Переключалка работает, но пока что она неактивна в связи с отсутствием функционала для УЦ */}
            <FieldCompanyType name={"company.companyType"} disabled={true} />
          </FieldGroup>
          <FieldGroup className={"grid grid-cols-2 gap-2"}>
            <FieldTextArea
              required={true}
              name={"company.fullName"}
              label={"Полное название"}
              placeholder={"Укажите полное название"}
            />
            <FieldTextArea
              required={true}
              name={"company.shortName"}
              label={"Сокращенное название"}
              placeholder={"Укажите сокращенное название"}
            />
          </FieldGroup>
          <FieldDescription>{"Учётные реквизиты"}</FieldDescription>
          <FieldGroup className={"grid grid-cols-3 gap-2"}>
            <FieldInput
              name={"company.inn"}
              label={"ИНН"}
              placeholder={"Укажите ИНН"}
            />
            <FieldInput
              name={"company.kpp"}
              label={"КПП"}
              placeholder={"Укажите КПП"}
            />
            <FieldInput
              name={"company.ogrn"}
              label={"ОГРН"}
              placeholder={"Укажите ОГРН"}
            />
            <FieldTextArea
              name={"company.registeredAddress"}
              label={"Юридический адрес"}
              placeholder={"Укажите юридический адрес"}
            />
            <FieldTextArea
              name={"company.actualAddress"}
              label={"Фактический адрес"}
              placeholder={"Укажите фактический адрес"}
            />
            <FieldTextArea
              name={"company.mailingAddress"}
              label={"Почтовый адрес"}
              placeholder={"Укажите почтовый адрес"}
            />
          </FieldGroup>
          <FieldDescription>{"Банковские реквизиты"}</FieldDescription>
          <FieldGroup className={"grid grid-cols-2 gap-2"}>
            <FieldInput
              name={"company.bankName"}
              label={"Название банка"}
              placeholder={"Укажите название банка"}
            />
            <FieldInput
              name={"company.currentAccount"}
              label={"Расчётный счёт"}
              placeholder={"Укажите расчётный счёт"}
            />
            <FieldInput
              name={"company.bik"}
              label={"БИК"}
              placeholder={"Укажите БИК"}
            />
            <FieldInput
              name={"company.correspondentAccount"}
              label={"Корреспондентский счёт"}
              placeholder={"Укажите корреспондентский счёт"}
            />
          </FieldGroup>
          <input type={"submit"} hidden ref={submitRef} />
        </form>
      </FormProvider>
    </DynamicModuleLoader>
  )
})
