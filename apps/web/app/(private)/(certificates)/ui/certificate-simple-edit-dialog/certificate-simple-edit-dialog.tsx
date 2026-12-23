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
import { Certificate } from "../../model/types/certificate.schema"
import { certificateDetailsReducer } from "../../model/slice/certificate-details.slice"
import { CertificateSimpleDetailsForm } from "../certificate-simple-details-form/certificate-simple-details-form"

export interface CertificateSimpleEditDialogProps {
  isOpen: boolean
  onOpenChange: (open: boolean) => void
  certificateId?: string
  onSubmit?: (berth: Certificate) => void
  onClose?: () => void
}

export const CertificateSimpleEditDialog = memo(
  (props: CertificateSimpleEditDialogProps) => {
    const { isOpen, onOpenChange, certificateId, onClose, onSubmit } = props

    const hiddenSubmitInputRef = useRef<HTMLInputElement | null>(null)

    return (
      <DynamicModuleLoader
        reducers={{ certificateDetailsSchema: certificateDetailsReducer }}
        removeAfterUnmount={true}
      >
        <Dialog open={isOpen} onOpenChange={onOpenChange}>
          <DialogContent showCloseButton={false}>
            <DialogHeader>
              <DialogTitle>
                {certificateId
                  ? "Изменение удостоверения"
                  : "Новое удостоверение"}
              </DialogTitle>
            </DialogHeader>
            <CertificateSimpleDetailsForm
              submitRef={hiddenSubmitInputRef}
              certificateId={certificateId}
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
