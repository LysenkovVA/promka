"use client"

import React, { memo, useCallback, useEffect, useRef, useState } from "react"
import {
  DynamicModuleLoader,
  useAppDispatch,
  useAppSelector,
} from "@/lib/redux"
import { useAuth } from "@/app/(public)/(auth)"
import { useRouter } from "next/navigation"
import { toast } from "sonner"
import { DetailsWrapper } from "@/components/details-wrapper/details-wrapper"
import {
  getStudyDetailsData,
  getStudyDetailsError,
  getStudyDetailsIsFetching,
  getStudyDetailsIsInitialized,
} from "@/Studies/model/selectors/study-details.selectors"
import { getStudyByIdThunk } from "@/Studies/model/thunks/get-study-by-id.thunk"
import { studyDetailsReducer } from "@/Studies/model/slice/study-details.slice"
import { Avatar } from "@workspace/ui/components/avatar"
import { EmployeeHelper } from "@/Employees"
import { SpecializationHelper } from "@/Specializations"
import { CertificateHelper } from "@/Certificates"
import { ProtocolHelper } from "@/Protocols"
import { Separator } from "@workspace/ui/components/separator"
import {
  IconCertificate,
  IconCheckupList,
  IconSchool,
} from "@tabler/icons-react"
import { MockFileCopies } from "@/components/mock-file-copies"

export interface StudyDetailsProps {
  studyId: string
  specializationId: string
  employeeId?: string
  certificateId?: string
}

export const StudyDetails = memo((props: StudyDetailsProps) => {
  const { studyId, specializationId, employeeId, certificateId } = props

  const [isEdit, setIsEdit] = useState(false)

  const dispatch = useAppDispatch()
  const data = useAppSelector(getStudyDetailsData)
  const error = useAppSelector(getStudyDetailsError)
  const isInitialized = useAppSelector(getStudyDetailsIsInitialized)
  const isLoading = useAppSelector(getStudyDetailsIsFetching)

  const auth = useAuth()
  const router = useRouter()

  const hiddenSubmitInputRef = useRef<HTMLInputElement | null>(null)

  useEffect(() => {
    if (studyId && !isInitialized && !isLoading) {
      dispatch(
        getStudyByIdThunk({
          studyId: studyId,
          specializationId,
          employeeId,
          certificateId,
        })
      )
    }
  }, [
    certificateId,
    dispatch,
    employeeId,
    isInitialized,
    isLoading,
    specializationId,
    studyId,
  ])

  const onDeleteCallback = useCallback(async () => {
    toast.error("OnDeleteCallback", {
      position: "top-center",
      style: { color: "tomato" },
    })
    // try {
    //   if (auth.activeWorkspace.id && employeeId) {
    //     const result = await dispatch(
    //       deleteEmployeeThunk({
    //         employeeId: employeeId,
    //         workspaceId: auth.activeWorkspace.id,
    //       })
    //     ).unwrap()
    //
    //     if (result.isOk) {
    //       toast.success(`Сотрудник '${data?.surname}' удалён`, {
    //         position: "top-center",
    //         style: {
    //           color: "green",
    //         },
    //       })
    //       router.back()
    //     }
    //   }
    // } catch (error) {
    //   toast.error((error as string) ?? "Ошибка", {
    //     position: "top-center",
    //     style: { color: "tomato" },
    //   })
    // }
  }, [])

  return (
    <DynamicModuleLoader
      reducers={{ studyDetailsSchema: studyDetailsReducer }}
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
        deleteMessage={`Вы действительно хотите удалить это обучение?`}
        onDeleteClick={onDeleteCallback}
        title={"Обучение"}
      >
        {isEdit ? (
          <div>Тут форма редактирования</div>
        ) : (
          // <EmployeeDetailsForm
          //   onSubmit={() => {
          //     setIsEdit(false)
          //   }}
          //   submitRef={hiddenSubmitInputRef}
          //   employeeId={employeeId}
          // />
          <div
            className={"flex w-full flex-col items-start justify-start gap-3"}
          >
            {/* СПЕЦИАЛИЗАЦИЯ */}
            <div className={"flex items-center justify-center gap-1"}>
              <div className={"text-2xl font-bold"}>
                {data?.specialization?.specializationDirection?.name}
              </div>
              {data?.specialization?.specializationParameter?.id && (
                <div className={"text-2xl font-bold"}>
                  {`(${SpecializationHelper.getParameter(
                    data?.specialization
                  )})`.toLowerCase()}
                </div>
              )}
              {/* СРОК ДЕЙСТВИЯ */}
              <div className={"rounded-lg border bg-muted p-1 text-xs"}>
                {SpecializationHelper.getDurationString(data?.specialization)}
              </div>
              {/* КОГДА ЗАКОНЧИТСЯ */}
              {data?.specialization?.durationAtMonths !== 0 && (
                <div
                  className={
                    "rounded-lg border p-1 text-xs text-muted-foreground"
                  }
                >
                  {SpecializationHelper.getEstimatedTimeString(
                    data?.specialization,
                    data?.certificates?.[0]?.date
                  )}
                </div>
              )}
            </div>
            {/* СОТРУДНИК */}
            {(data?.employees?.[0]?.id ||
              data?.certificates?.[0]?.employee?.id) && (
              <div
                className={"flex items-center justify-center gap-2 font-light"}
              >
                <Avatar size={"default"} />
                <div className={"text-sm"}>
                  {EmployeeHelper.getFullName(
                    data?.employees?.[0]?.id
                      ? data?.employees?.[0]
                      : data?.certificates?.[0]?.employee
                  )}
                </div>
              </div>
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
            {/* УДОСТОВЕРЕНИЕ */}
            {data?.certificates?.[0]?.id && (
              <div className={"flex flex-col items-start justify-start gap-2"}>
                <div className={"flex items-center justify-center gap-2"}>
                  <IconCertificate />
                  <div className={"text-lg text-muted-foreground"}>
                    {"Удостоверение"}
                  </div>
                </div>
                <div
                  className={"flex flex-col items-start justify-center gap-1"}
                >
                  {CertificateHelper.getNumberAndDate(data?.certificates?.[0])}
                </div>
                <MockFileCopies />
              </div>
            )}
            {/* ПРОТОКОЛ */}
            {data?.protocol?.id ? (
              <div className={"flex flex-col items-start justify-start gap-2"}>
                <div className={"flex items-center justify-center gap-2"}>
                  <IconCheckupList />
                  <div className={"text-lg text-muted-foreground"}>
                    {"Протокол"}
                  </div>
                </div>
                <div>{ProtocolHelper.getNumberAndDate(data?.protocol)}</div>
                <MockFileCopies />
              </div>
            ) : (
              <div
                className={
                  "flex items-center justify-center gap-2 text-destructive"
                }
              >
                <IconCheckupList />
                <div className={"text-lg"}>{"Протокол отсутствует"}</div>
              </div>
            )}
          </div>
        )}
      </DetailsWrapper>
    </DynamicModuleLoader>
  )
})
