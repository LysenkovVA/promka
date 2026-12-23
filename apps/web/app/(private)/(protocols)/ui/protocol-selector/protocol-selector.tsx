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

import { deleteProtocolThunk } from "../../model/thunks/delete-protocol.thunk"
import { Protocol } from "../../model/types/protocol.schema"
import {
  getProtocols,
  getProtocolsIsLoading,
  getProtocolsSearch,
} from "../../model/selectors/protocols.selectors"
import { getProtocolsThunk } from "../../model/thunks/get-protocols.thunk"
import {
  protocolsActions,
  protocolsReducer,
} from "../../model/slice/protocols.slice"
import { ProtocolHelper } from "@/Protocols"
import { ProtocolSimpleEditDialog } from "@/Protocols/ui/protocol-simple-edit-dialog/protocol-simple-edit-dialog"

export interface ProtocolSelectorProps {
  value: Protocol | null
  onChange: (value: Protocol | null) => void
  placeholder?: string
  isInvalid?: boolean
}

export const ProtocolSelector = memo((props: ProtocolSelectorProps) => {
  const {
    value,
    onChange,
    placeholder = "Выберите протокол",
    isInvalid = false,
  } = props

  const [isOpen, setIsOpen] = useState(false)
  const [isEdit, setIsEdit] = useState(false)
  const [editValueId, setEditValueId] = useState<string | undefined>(undefined)

  const auth = useAuth()

  const dispatch = useAppDispatch()
  const data = useAppSelector(getProtocols.selectAll)
  const search = useAppSelector(getProtocolsSearch)
  const isLoading = useAppSelector(getProtocolsIsLoading)

  useEffect(() => {
    if (search) {
      dispatch(getProtocolsThunk({ replaceData: true }))
    }
  }, [dispatch, search])

  const onDeleteCallback = useCallback(async () => {
    try {
      if (auth?.activeWorkspace?.id && value?.id) {
        const result = await dispatch(
          deleteProtocolThunk({
            protocolId: value.id,
            workspaceId: auth.activeWorkspace.id,
          })
        ).unwrap()

        if (result.isOk) {
          onChange(null)
          toast.success(
            `Протокол '${ProtocolHelper.getNumberAndDate(value)}' удален`,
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
      reducers={{ protocolsSchema: protocolsReducer }}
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
            return <div>{ProtocolHelper.getNumberAndDate(value)}</div>
          }

          return <div>{placeholder}</div>
        }}
        onChangeSelectedValue={onChange}
        searchValue={search}
        onSearchValueChange={(searchValue: string) => {
          dispatch(protocolsActions.setSearch(searchValue))
        }}
        isSearching={isLoading}
        onRenderItem={(item: Protocol) => (
          <div
            className={"flex w-full flex-col items-start justify-center gap-0"}
          >
            <div className={"text-sm"}>
              {ProtocolHelper.getNumberAndDate(item)}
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
        deleteMessage={`Вы действительно хотите удалить протокол \"${ProtocolHelper.getNumberAndDate(value!)}\"?`}
      />
      {isEdit && (
        <ProtocolSimpleEditDialog
          isOpen={isEdit}
          onOpenChange={(isOpen) => setIsEdit(isOpen)}
          protocolId={editValueId}
          onSubmit={(data) => onChange(data)}
        />
      )}
    </DynamicModuleLoader>
  )
})
