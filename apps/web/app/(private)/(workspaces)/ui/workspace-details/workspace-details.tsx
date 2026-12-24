"use client"

import React, { memo, useEffect, useRef, useState } from "react"
import {
  DynamicModuleLoader,
  useAppDispatch,
  useAppSelector,
} from "@/lib/redux"
import { useRouter } from "next/navigation"
import { DetailsWrapper } from "@/components/details-wrapper/details-wrapper"
import { Separator } from "@workspace/ui/components/separator"
import {
  getWorkspaceDetailsData,
  getWorkspaceDetailsError,
  getWorkspaceDetailsIsFetching,
  getWorkspaceDetailsIsInitialized,
} from "../../model/selectors/workspace-details-selectors"
import { getWorkspaceByIdThunk } from "../../model/thunks/get-workspace-by-id-thunk"
import { workspaceDetailsReducer } from "../../model/slice/workspace-details-slice"
import { Picture } from "@/components/picture"
import { TeamMembersList } from "@/TeamMember"
import { WorkspaceDetailsForm } from "../workspace-details-form/workspace-details-form"
import { changeActiveWorkspaceThunk } from "@/app/(public)/(auth)"

export interface WorkspaceDetailsProps {
  workspaceId: string
}

export const WorkspaceDetails = memo((props: WorkspaceDetailsProps) => {
  const { workspaceId } = props

  const [isEdit, setIsEdit] = useState(false)

  const dispatch = useAppDispatch()
  const data = useAppSelector(getWorkspaceDetailsData)
  const error = useAppSelector(getWorkspaceDetailsError)
  const isInitialized = useAppSelector(getWorkspaceDetailsIsInitialized)
  const isLoading = useAppSelector(getWorkspaceDetailsIsFetching)

  const router = useRouter()

  const hiddenSubmitInputRef = useRef<HTMLInputElement | null>(null)

  useEffect(() => {
    if (workspaceId && !isInitialized && !isLoading) {
      dispatch(changeActiveWorkspaceThunk({ workspaceId: workspaceId }))
      dispatch(getWorkspaceByIdThunk({ id: workspaceId }))
    }
  }, [dispatch, workspaceId, isInitialized, isLoading])

  // const onDeleteCallback = useCallback(async () => {
  //   try {
  //     if (workspaceId) {
  //       const result = await dispatch(
  //         deleteWorkspaceThunk({
  //           id: workspaceId,
  //         })
  //       ).unwrap()
  //
  //       if (result.isOk) {
  //         toast.success(`Компания '${data?.company.name}' удалена`, {
  //           position: "top-center",
  //           style: {
  //             color: "green",
  //           },
  //         })
  //         router.back()
  //       }
  //     }
  //   } catch (error) {
  //     toast.error((error as string) ?? "Ошибка", {
  //       position: "top-center",
  //       style: { color: "tomato" },
  //     })
  //   }
  // }, [data?.company?.name, dispatch, router, workspaceId])

  return (
    <DynamicModuleLoader
      reducers={{ workspaceDetailsSchema: workspaceDetailsReducer }}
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
        deleteMessage={`Вы действительно хотите удалить "${data?.company?.fullName}"`}
        // onDeleteClick={onDeleteCallback}
        title={"Организация"}
      >
        {isEdit ? (
          <WorkspaceDetailsForm
            onSubmit={() => {
              setIsEdit(false)
            }}
            submitRef={hiddenSubmitInputRef}
            workspaceId={workspaceId}
          />
        ) : (
          <div
            className={"flex w-full flex-col items-center justify-center gap-5"}
          >
            {/*Логотип и название компании*/}
            <div className={"flex w-full items-start justify-start gap-3"}>
              <Picture
                src={"/logo.png"}
                alt={"pic"}
                style={{ width: 200, height: 130, border: "1px solid gray" }}
              />
              <div
                className={
                  "flex w-full flex-col items-start justify-center gap-2"
                }
              >
                <div className={"text-2xl"}>{`${data?.company.fullName}`}</div>
                <Separator />
                <div
                  className={"flex flex-row items-center justify-center gap-2"}
                >
                  <div
                    className={
                      "flex flex-col items-end justify-center gap-1 text-xs text-muted-foreground"
                    }
                  >
                    <div>{"ИНН:"}</div>
                    <div>{"КПП:"}</div>
                    <div>{"ОГРН:"}</div>
                    <div>{"Юр. адрес:"}</div>
                  </div>
                  <div
                    className={
                      "flex flex-col items-start justify-center gap-1 text-xs text-muted-foreground"
                    }
                  >
                    <div>{data?.company?.inn}</div>
                    <div>{data?.company?.kpp}</div>
                    <div>{data?.company?.ogrn}</div>
                    <div>{data?.company?.registeredAddress}</div>
                  </div>
                </div>
              </div>
            </div>
            <TeamMembersList teamMembers={data?.teamMembers ?? undefined} />
          </div>
        )}
      </DetailsWrapper>
    </DynamicModuleLoader>
  )
})
