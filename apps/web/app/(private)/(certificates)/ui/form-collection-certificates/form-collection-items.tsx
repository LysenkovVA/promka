"use client"

import { memo, useState } from "react"
import { EmployeeHelper, FieldEmployee } from "@/Employees"
import { FormCollection } from "@/components/form/form-collection/form-collection"
import { Button } from "@workspace/ui/components/button"
import { IconPlus, IconTrash } from "@tabler/icons-react"
import { useFormContext } from "react-hook-form"
import { DeleteDialog } from "@/components/delete-dialog/delete-dialog"
import { FieldInput } from "@/components/form/field-input/field-input"
import { FieldDatePicker } from "@/components/form/field-date-picker/field-date-picker"

export interface FormCollectionItemsProps {
  name: string
}

export const FormCollectionItems = memo((props: FormCollectionItemsProps) => {
  const { name } = props

  const [isOpenDeleteDialog, setIsOpenDeleteDialog] = useState(false)

  const { watch, setValue } = useFormContext()

  return (
    <FormCollection
      name={name}
      defaultRowValues={null}
      listTitle={"Список сотрудников"}
      showAddButton={true}
      addButtonTitle={"Сотрудник"}
    >
      {(fields, methods) => (
        <>
          {fields.map((field, index) => (
            <div key={index} className={"flex items-start justify-start gap-2"}>
              <div className={"mt-2 flex items-center justify-center gap-1"}>
                <Button
                  type={"button"}
                  size={"icon"}
                  variant={"destructive"}
                  onClick={() => {
                    if (watch(methods.getItemPath(index))?.id) {
                      setIsOpenDeleteDialog(true)
                    } else {
                      methods.remove(index)
                    }
                  }}
                >
                  <IconTrash className={"text-destructive"} />
                </Button>
                <div
                  className={"text-xl text-muted-foreground"}
                >{`${index + 1}.`}</div>
              </div>
              <div className={"flex w-full flex-col gap-2"}>
                <div className={"grid grid-cols-2 gap-2"}>
                  <FieldEmployee
                    name={methods.getItemPath(index, "employee")}
                    // label={"Сотрудник"}
                  />
                </div>
                {watch(methods.getItemPath(index, "hasCertificate")) ? (
                  <div
                    className={
                      "flex w-full flex-row items-end justify-start gap-2"
                    }
                  >
                    <Button
                      type={"button"}
                      size={"icon"}
                      variant={"destructive"}
                      onClick={() => {
                        setValue(
                          methods.getItemPath(index, "certificate.number"),
                          undefined
                        )
                        setValue(
                          methods.getItemPath(index, "certificate.date"),
                          undefined
                        )
                        setValue(
                          methods.getItemPath(index, "hasCertificate"),
                          false
                        )
                      }}
                    >
                      <IconTrash className={"text-destructive"} />
                    </Button>
                    <div
                      className={
                        "flex w-full flex-row items-end justify-center gap-2"
                      }
                    >
                      <FieldInput
                        name={methods.getItemPath(index, "certificate.number")}
                        label={"Удостоверение"}
                        placeholder={"Номер"}
                      />
                      <FieldDatePicker
                        name={methods.getItemPath(index, "certificate.date")}
                        // label={"Дата удостоверения"}
                        placeholder={"Дата"}
                      />
                    </div>
                  </div>
                ) : (
                  <Button
                    className={"w-fit"}
                    variant={"link"}
                    type={"button"}
                    onClick={() => {
                      setValue(
                        methods.getItemPath(index, "hasCertificate"),
                        true
                      )
                      // Добавляем дату протокола по умолчанию
                      setValue(
                        methods.getItemPath(index, "certificate.date"),
                        watch("date")
                      )
                    }}
                  >
                    <IconPlus />
                    {"Удостоверение"}
                  </Button>
                )}
              </div>
              {isOpenDeleteDialog && (
                <DeleteDialog
                  isOpen={isOpenDeleteDialog}
                  onOpenChange={setIsOpenDeleteDialog}
                  deleteMessage={`Удалить удостоверение сотрудника ${watch(methods.getItemPath(index, "employee"))?.id ? EmployeeHelper.getFullName(watch(methods.getItemPath(index, "employee"))) : ""} из списка удостоверений?`}
                  onOk={() => {
                    methods.remove(index)
                    setIsOpenDeleteDialog(false)
                  }}
                  onCancel={() => setIsOpenDeleteDialog(false)}
                />
              )}
            </div>
          ))}
        </>
      )}
    </FormCollection>
  )
})
