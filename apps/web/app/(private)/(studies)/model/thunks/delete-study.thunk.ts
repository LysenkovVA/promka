"use client"

import { createAsyncThunk } from "@reduxjs/toolkit"
import { ResponseData } from "@/lib/responses/ResponseData"
import { ThunkConfig } from "@/lib/redux"
import apiClient from "@/lib/axios/apiClient"
import { Study } from "../types/study.schema"

export interface DeleteStudyThunkProps {
  studyId: string
  workspaceId: string
}

export const deleteStudyThunk = createAsyncThunk<
  ResponseData<Study | undefined>,
  DeleteStudyThunkProps,
  ThunkConfig<string>
>("deleteStudyThunk", async (props, thunkApi) => {
  const { rejectWithValue } = thunkApi

  try {
    const response = await apiClient(
      `/workspaces/${props.workspaceId}/studies/${props.studyId}`,
      {
        method: "DELETE",
      }
    )

    const deletedEntity = response.data as ResponseData<Study | undefined>

    if (!deletedEntity.isOk) {
      return rejectWithValue(ResponseData.getAllErrors(deletedEntity))
    }

    return deletedEntity
  } catch (error) {
    return rejectWithValue(
      ResponseData.InternalServerError(error).getAllErrors()
    )
  }
})
