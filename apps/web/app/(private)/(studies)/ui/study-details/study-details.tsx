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
} from "../../model/selectors/study-details.selectors"
import { studyDetailsReducer } from "../../model/slice/study-details.slice"
import { EmployeeNameAndAvatar } from "@/Employees"
import { SpecializationDetails } from "@/Specializations"
import { CertificateHelper } from "@/Certificates"
import { ProtocolHelper } from "@/Protocols"
import { Separator } from "@workspace/ui/components/separator"
import {
  IconCertificate,
  IconCheckupList,
  IconSchool,
} from "@tabler/icons-react"
import { MockFileCopies } from "@/components/mock-file-copies"
import { getStudyByIdThunk } from "../../model/thunks/get-study-by-id.thunk"
import { StudyDetailsForm } from "@/Studies/ui/study-details-form/study-details-form"

export interface StudyDetailsProps {
  studyId: string
}

export const StudyDetails = memo((props: StudyDetailsProps) => {
  const { studyId } = props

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
        })
      )
    }
  }, [dispatch, isInitialized, isLoading, studyId])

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
          <StudyDetailsForm
            studyId={studyId}
            onSubmit={() => {
              setIsEdit(false)
            }}
            submitRef={hiddenSubmitInputRef}
          />
        ) : (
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
            {/* УДОСТОВЕРЕНИЕ */}
            {data?.certificate?.id && (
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
                  {CertificateHelper.getNumberAndDate(data?.certificate)}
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
