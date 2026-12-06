"use client"

import React, { memo, useCallback, useEffect, useRef, useState } from "react"
import {
  DynamicModuleLoader,
  useAppDispatch,
  useAppSelector,
} from "@/lib/redux"
import { employeeDetailsReducer } from "../../model/slice/employee-details.slice"
import { Avatar } from "@workspace/ui/components/avatar"
import {
  getEmployeeDetailsData,
  getEmployeeDetailsError,
  getEmployeeDetailsIsFetching,
  getEmployeeDetailsIsInitialized,
} from "../../model/selectors/employee-details.selectors"
import { deleteEmployeeThunk } from "../../model/thunks/delete-employee.thunk"
import { useAuth } from "@/app/(public)/(auth)"
import { useRouter } from "next/navigation"
import { toast } from "sonner"
import { EmployeeHelper } from "../../helpers/employee-helper"
import {
  IconBalloon,
  IconBook,
  IconCalendar,
  IconCertificate,
  IconFlag,
  IconId,
  IconMail,
  IconPhone,
} from "@tabler/icons-react"
import {
  Item,
  ItemContent,
  ItemDescription,
  ItemMedia,
} from "@workspace/ui/components/item"
import dayjs from "dayjs"
import { EmployeeDetailsForm } from "@/Employees/ui/employee-details-form/employee-details-form"
import { DetailsWrapper } from "@/components/details-wrapper/details-wrapper"
import { getEmployeeByIdThunk } from "@/Employees/model/thunks/get-employee-by-id.thunk"
import { formatPhoneNumberIntl } from "react-phone-number-input"
import { StudyCardList } from "@/Studies/ui/study-card-list/study-card-list"
import { Alert, AlertTitle } from "@workspace/ui/components/alert"
import { Study } from "@/Studies/model/types/study.schema"
import { getStudiesByEmployeeIdThunk } from "@/Employees/model/thunks/get-studies-by-employee-id.thunk"
import { ResponseData } from "@/lib/responses/ResponseData"
import { PassportHelper } from "@/Passports"
import { DiplomaHelper } from "@/Diplomas"

export interface EmployeeDetailsProps {
  employeeId?: string
}

export const EmployeeDetails = memo((props: EmployeeDetailsProps) => {
  const { employeeId } = props

  const [isEdit, setIsEdit] = useState(false)
  const [employeeStudies, setEmployeeStudies] = useState<Study[] | undefined>(
    undefined
  )

  const dispatch = useAppDispatch()
  const data = useAppSelector(getEmployeeDetailsData)
  const error = useAppSelector(getEmployeeDetailsError)
  const isInitialized = useAppSelector(getEmployeeDetailsIsInitialized)
  const isLoading = useAppSelector(getEmployeeDetailsIsFetching)

  const auth = useAuth()
  const router = useRouter()

  const hiddenSubmitInputRef = useRef<HTMLInputElement | null>(null)

  useEffect(() => {
    if (employeeId && !isInitialized && !isLoading) {
      dispatch(getEmployeeByIdThunk({ employeeId: employeeId }))
    }
  }, [dispatch, employeeId, isInitialized, isLoading])

  useEffect(() => {
    if (employeeId) {
      dispatch(getStudiesByEmployeeIdThunk({ employeeId: employeeId })).then(
        (result) => {
          if (result.meta.requestStatus === "fulfilled") {
            const responseData = result.payload as ResponseData<Study[]>

            if (responseData.isOk) {
              setEmployeeStudies(responseData.data)
            }
          }
        }
      )
    }
  }, [dispatch, employeeId])

  const onDeleteCallback = useCallback(async () => {
    try {
      if (auth.activeWorkspace.id && employeeId) {
        const result = await dispatch(
          deleteEmployeeThunk({
            employeeId: employeeId,
            workspaceId: auth.activeWorkspace.id,
          })
        ).unwrap()

        if (result.isOk) {
          toast.success(`Сотрудник '${data?.surname}' удалён`, {
            position: "top-center",
            style: {
              color: "green",
            },
          })
          router.back()
        }
      }
    } catch (error) {
      toast.error((error as string) ?? "Ошибка", {
        position: "top-center",
        style: { color: "tomato" },
      })
    }
  }, [auth.activeWorkspace?.id, data?.surname, dispatch, employeeId, router])

  return (
    <DynamicModuleLoader
      reducers={{ employeeDetailsSchema: employeeDetailsReducer }}
      removeAfterUnmount={true}
    >
      <DetailsWrapper
        error={error}
        isEdit={isEdit}
        onEditClick={() => setIsEdit(true)}
        onSaveClick={() => {
          hiddenSubmitInputRef.current?.click()
        }}
        onBackClick={() => {
          if (isEdit) {
            setIsEdit(false)
          } else {
            router.back()
          }
        }}
        deleteMessage={`Вы действительно хотите удалить "${EmployeeHelper.getFullName(data)}"`}
        onDeleteClick={onDeleteCallback}
        title={"Сотрудник"}
      >
        {isEdit ? (
          <EmployeeDetailsForm
            onSubmit={() => {
              setIsEdit(false)
            }}
            submitRef={hiddenSubmitInputRef}
            employeeId={employeeId}
          />
        ) : (
          <div
            className={"flex w-full flex-col items-start justify-start gap-3"}
          >
            <div className={"flex w-full flex-row items-start justify-between"}>
              <div
                className={"flex flex-row items-center justify-center gap-4"}
              >
                <Avatar style={{ width: 120, height: 120 }} />
                <div
                  className={
                    "flex w-full flex-col items-start justify-center gap-1"
                  }
                >
                  <div style={{ fontSize: 26, fontWeight: "bold" }}>
                    {data?.surname}
                  </div>
                  <div style={{ fontSize: 18 }}>
                    {EmployeeHelper.getNameAndPatronymic(data)}
                  </div>
                  <div className={"flex flex-col gap-1"}>
                    <div
                      className={
                        "flex flex-row items-center justify-center gap-2"
                      }
                    >
                      {auth.activeWorkspace?.company?.id && (
                        <div
                          className={
                            "rounded-lg bg-muted p-1 text-sm font-light"
                          }
                        >
                          {auth.activeWorkspace?.company.name}
                        </div>
                      )}
                      {data?.berth?.id && (
                        <div
                          className={
                            "rounded-lg bg-muted p-1 text-sm font-light"
                          }
                        >
                          {data?.berth?.name}
                        </div>
                      )}
                      {data?.department?.id && (
                        <div
                          className={
                            "rounded-lg bg-muted p-1 text-sm font-light"
                          }
                        >
                          {data?.department?.name}
                        </div>
                      )}
                    </div>
                    {data?.hireDate && (
                      <div className={"text-xs text-muted-foreground"}>
                        {`Работает с ${dayjs(data?.hireDate).format("DD.MM.YYYY")}`}
                      </div>
                    )}
                  </div>
                </div>
              </div>
              <div className={"flex flex-col items-end justify-center gap-2"}>
                {data?.phoneNumber && (
                  <div
                    className={
                      "line-clamp-1 flex flex-row items-center justify-center gap-1"
                    }
                  >
                    <IconPhone
                      className={"size-4 fill-green-300 stroke-green-700"}
                      stroke={2}
                    />
                    <div className={"text-sm font-light"}>
                      {formatPhoneNumberIntl(data?.phoneNumber)}
                    </div>
                  </div>
                )}
                {data?.email && data.email.length > 0 && (
                  <div
                    className={
                      "flex flex-row items-center justify-center gap-1"
                    }
                  >
                    <IconMail
                      className={"size-4 fill-blue-200 stroke-blue-700"}
                      stroke={2}
                    />
                    <div className={"text-sm font-light"}>{data?.email}</div>
                  </div>
                )}
              </div>
            </div>
            <div className={"grid w-full grid-cols-3 gap-2"}>
              {data?.citizenship?.id && (
                <Item variant={"muted"}>
                  <ItemMedia variant={"icon"}>
                    <IconFlag />
                  </ItemMedia>
                  <ItemContent>
                    <ItemDescription> {"Гражданство"}</ItemDescription>
                    {data?.citizenship?.name}
                  </ItemContent>
                </Item>
              )}
              {data?.birthDate && (
                <Item variant={"muted"}>
                  <ItemMedia variant={"icon"}>
                    <IconBalloon className={"fill-yellow-100 text-red-400"} />
                  </ItemMedia>
                  <ItemContent>
                    <ItemDescription> {"Дата рождения"}</ItemDescription>
                    {dayjs(data.birthDate).format("DD.MM.YYYY")}
                  </ItemContent>
                </Item>
              )}
            </div>
            {((data?.passports && data?.passports.length > 0) ||
              (data?.snilses && data?.snilses.length > 0) ||
              (data?.diplomas && data?.diplomas.length > 0)) && (
              <div className={"text-lg text-muted-foreground"}>
                {"Документы"}
              </div>
            )}
            <div className={"grid w-full grid-cols-3 gap-2"}>
              {data?.passports && data?.passports.length > 0 && (
                <Item className={"w-full"} variant={"muted"}>
                  <ItemMedia variant={"icon"}>
                    <IconBook />
                  </ItemMedia>
                  <ItemContent>
                    <ItemDescription> {"Паспорт"}</ItemDescription>
                    {PassportHelper.getSeriesAndNumber(data?.passports[0])}
                  </ItemContent>
                </Item>
              )}
              {data?.snilses && data?.snilses.length > 0 && (
                <Item className={"w-full"} variant={"muted"}>
                  <ItemMedia variant={"icon"}>
                    <IconId />
                  </ItemMedia>
                  <ItemContent>
                    <ItemDescription> {"СНИЛС"}</ItemDescription>
                    {data?.snilses[0].number}
                  </ItemContent>
                </Item>
              )}
              {data?.diplomas && data?.diplomas.length > 0 && (
                <Item className={"w-full"} variant={"muted"}>
                  <ItemMedia variant={"icon"}>
                    <IconCertificate />
                  </ItemMedia>
                  <ItemContent>
                    <ItemDescription> {"Диплом"}</ItemDescription>
                    {DiplomaHelper.getSeriesAndNumber(data?.diplomas[0])}
                  </ItemContent>
                </Item>
              )}
            </div>

            {data?.firedDate && (
              <Item variant={"muted"}>
                <ItemMedia variant={"icon"}>
                  <IconCalendar />
                </ItemMedia>
                <ItemContent>
                  <ItemDescription> {"Уволен"}</ItemDescription>
                  {dayjs(data?.firedDate).format("DD.MM.YYYY")}
                </ItemContent>
              </Item>
            )}
            {employeeStudies && employeeStudies?.length > 0 ? (
              <div className={"mt-2 flex w-full flex-col gap-2"}>
                <div className={"text-lg text-muted-foreground"}>
                  {"Обучение"}
                </div>
                <StudyCardList studies={employeeStudies} hideEmployeeInfo />
              </div>
            ) : (
              <Alert className={`mt-2 border-blue-300 p-2`}>
                <AlertTitle className={"text-blue-400"}>
                  {"Документы по обучениям сотрудника пока что отсутствуют"}
                </AlertTitle>
              </Alert>
            )}
          </div>
        )}
      </DetailsWrapper>
    </DynamicModuleLoader>
  )
})
