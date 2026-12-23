"use client"

import { memo, useRef } from "react"
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@workspace/ui/components/dialog"
import { Button } from "@workspace/ui/components/button"
import { DynamicModuleLoader } from "@/lib/redux"
import { Protocol } from "../../model/types/protocol.schema"
import { protocolDetailsReducer } from "../../model/slice/protocol-details.slice"
import { ProtocolSimpleDetailsForm } from "../protocol-simple-details-form/protocol-simple-details-form"

export interface ProtocolSimpleEditDialogProps {
  isOpen: boolean
  onOpenChange: (open: boolean) => void
  protocolId?: string
  onSubmit?: (berth: Protocol) => void
  onClose?: () => void
}

export const ProtocolSimpleEditDialog = memo(
  (props: ProtocolSimpleEditDialogProps) => {
    const { isOpen, onOpenChange, protocolId, onClose, onSubmit } = props

    const hiddenSubmitInputRef = useRef<HTMLInputElement | null>(null)

    return (
      <DynamicModuleLoader
        reducers={{ protocolDetailsSchema: protocolDetailsReducer }}
        removeAfterUnmount={true}
      >
        <Dialog open={isOpen} onOpenChange={onOpenChange}>
          <DialogContent showCloseButton={false}>
            <DialogHeader>
              <DialogTitle>
                {protocolId ? "Изменение протокола" : "Новый протокол"}
              </DialogTitle>
            </DialogHeader>
            <ProtocolSimpleDetailsForm
              submitRef={hiddenSubmitInputRef}
              protocolId={protocolId}
              onSubmit={(data) => {
                onSubmit?.(data)
                onOpenChange(false)
              }}
            />
            <DialogFooter>
              <Button
                variant={"default"}
                type={"submit"}
                onClick={() => {
                  hiddenSubmitInputRef.current?.click()
                  // onOpenChange(false)
                }}
              >
                {"Сохранить"}
              </Button>
              <Button
                variant={"outline"}
                onClick={() => {
                  onClose?.()
                  onOpenChange(false)
                }}
              >
                {"Отмена"}
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </DynamicModuleLoader>
    )
  }
)
