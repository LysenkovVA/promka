"use client"

import React, { memo, useCallback, useEffect, useState } from "react"
import {
  DynamicModuleLoader,
  useAppDispatch,
  useAppSelector,
} from "@/lib/redux"
import { Selector } from "@/components/selector/selector"
import { toast } from "sonner"
import { useAuth } from "@/app/(public)/(auth)"

import { deleteCertificateThunk } from "../../model/thunks/delete-certificate.thunk"
import { Certificate } from "../../model/types/certificate.schema"
import {
  getCertificates,
  getCertificatesIsLoading,
  getCertificatesSearch,
} from "../../model/selectors/certificates.selectors"
import { getCertificatesThunk } from "../../model/thunks/get-certificates.thunk"
import {
  certificatesActions,
  certificatesReducer,
} from "../../model/slice/certificates.slice"
import { CertificateHelper } from "@/Certificates"
import { CertificateSimpleEditDialog } from "@/Certificates/ui/certificate-simple-edit-dialog/certificate-simple-edit-dialog"

export interface CertificateSelectorProps {
  value: Certificate | null
  onChange: (value: Certificate | null) => void
  placeholder?: string
  isInvalid?: boolean
}

export const CertificateSelector = memo((props: CertificateSelectorProps) => {
  const {
    value,
    onChange,
    placeholder = "Выберите удостоверение",
    isInvalid = false,
  } = props

  const [isOpen, setIsOpen] = useState(false)
  const [isEdit, setIsEdit] = useState(false)
  const [editValueId, setEditValueId] = useState<string | undefined>(undefined)

  const auth = useAuth()

  const dispatch = useAppDispatch()
  const data = useAppSelector(getCertificates.selectAll)
  const search = useAppSelector(getCertificatesSearch)
  const isLoading = useAppSelector(getCertificatesIsLoading)

  useEffect(() => {
    if (search) {
      dispatch(getCertificatesThunk({ replaceData: true }))
    }
  }, [dispatch, search])

  const onDeleteCallback = useCallback(async () => {
    try {
      if (auth?.activeWorkspace?.id && value?.id) {
        const result = await dispatch(
          deleteCertificateThunk({
            certificateId: value.id,
            workspaceId: auth.activeWorkspace.id,
          })
        ).unwrap()

        if (result.isOk) {
          onChange(null)
          toast.success(
            `Удостоверение '${CertificateHelper.getNumberAndDate(value)}' удалено`,
            {
              position: "top-center",
              style: {
                color: "green",
              },
            }
          )
        }
      }
    } catch (error) {
      toast.error((error as string) ?? "Ошибка", {
        position: "top-center",
        style: { color: "tomato" },
      })
    }
  }, [auth?.activeWorkspace?.id, dispatch, onChange, value])

  return (
    <DynamicModuleLoader
      reducers={{ certificatesSchema: certificatesReducer }}
      removeAfterUnmount={true}
    >
      <Selector
        items={data}
        isInvalid={isInvalid}
        isOpen={isOpen}
        onOpenChange={setIsOpen}
        selectedValue={value?.id ? value : null}
        onRenderSelectedValue={() => {
          if (value?.id) {
            return <div>{CertificateHelper.getNumberAndDate(value)}</div>
          }

          return <div>{placeholder}</div>
        }}
        onChangeSelectedValue={onChange}
        searchValue={search}
        onSearchValueChange={(searchValue: string) => {
          dispatch(certificatesActions.setSearch(searchValue))
        }}
        isSearching={isLoading}
        onRenderItem={(item: Certificate) => (
          <div
            className={"flex w-full flex-col items-start justify-center gap-0"}
          >
            <div className={"text-sm"}>
              {CertificateHelper.getNumberAndDate(item)}
            </div>
          </div>
        )}
        onAddClick={() => {
          setEditValueId(undefined)
          setIsEdit(true)
        }}
        onEditClick={() => {
          setEditValueId(value?.id ?? undefined)
          setIsEdit(true)
        }}
        onDeleteClick={onDeleteCallback}
        deleteMessage={`Вы действительно хотите удалить удостоверение \"${CertificateHelper.getNumberAndDate(value!)}\"?`}
      />
      {isEdit && (
        <CertificateSimpleEditDialog
          isOpen={isEdit}
          onOpenChange={(isOpen) => setIsEdit(isOpen)}
          certificateId={editValueId}
          onSubmit={(data) => onChange(data)}
        />
      )}
    </DynamicModuleLoader>
  )
})
