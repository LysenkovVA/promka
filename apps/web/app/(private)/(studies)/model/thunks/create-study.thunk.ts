"use client"

import { createAsyncThunk } from "@reduxjs/toolkit"
import { ResponseData } from "@/lib/responses/ResponseData"
import { ThunkConfig } from "@/lib/redux"
import apiClient from "@/lib/axios/apiClient"
import { CreateStudyRequest } from "@/Studies/model/types/create-study-request.schema"
import { Study } from "@/Studies/model/types/study.schema"

export interface CreateStudyThunkProps {
  entityData: CreateStudyRequest
  workspaceId: string
}

export const createStudyThunk = createAsyncThunk<
  ResponseData<Study[] | undefined>,
  CreateStudyThunkProps,
  ThunkConfig<string>
>("createStudyThunk", async (props, thunkApi) => {
  const { rejectWithValue } = thunkApi

  try {
    const formData = new FormData()

    // Данные сущности
    formData.append("entity-data", JSON.stringify(props.entityData))

    const response = await apiClient(
      `/workspaces/${props.workspaceId}/studies/create`,
      {
        method: "POST",
        data: formData,
      }
    )

    const createdEntity = response.data as ResponseData<Study[] | undefined>

    if (!createdEntity.isOk) {
      return rejectWithValue(ResponseData.getAllErrors(createdEntity))
    }

    return createdEntity
  } catch (error) {
    return rejectWithValue(
      ResponseData.InternalServerError(error).getAllErrors()
    )
  }
})
