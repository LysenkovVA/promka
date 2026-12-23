"use client"

import { DynamicModuleLoader } from "@/lib/redux"
import { DetailsWrapper } from "@/components/details-wrapper/details-wrapper"
import { useRouter } from "next/navigation"
import { useRef } from "react"
import { protocolDetailsReducer } from "@/Protocols/model/slice/protocol-details.slice"
import { StudiesListForm } from "@/Studies/ui/studies-list-form/studies-list-form"

export default function CreateStudiesListPage() {
  const router = useRouter()
  const hiddenSubmitInputRef = useRef<HTMLInputElement | null>(null)

  return (
    <DynamicModuleLoader
      reducers={{ protocolDetailsSchema: protocolDetailsReducer }}
      removeAfterUnmount={true}
    >
      <DetailsWrapper
        isEdit={true}
        onBackClick={() => router.back()}
        onSaveClick={() => {
          hiddenSubmitInputRef.current?.click()
        }}
        title={"Новое обучение"}
      >
        <StudiesListForm
          submitRef={hiddenSubmitInputRef}
          onSubmit={() => router.back()}
        />
      </DetailsWrapper>
    </DynamicModuleLoader>
  )
}
