"use client"

import { memo } from "react"

export const MockFileCopies = memo(() => {
  return (
    <div
      className={
        "flex h-[100px] w-[200px] items-center justify-center rounded-lg border text-center"
      }
    >
      <div className={"text-muted-foreground"}>{"Тут будут копии"}</div>
    </div>
  )
})
