"use client"

import { createAsyncThunk } from "@reduxjs/toolkit"
import { ResponseData } from "@/lib/responses/ResponseData"
import { ThunkConfig } from "@/lib/redux"
import apiClient from "@/lib/axios/apiClient"
import { StudiesListRequest } from "../types/studies-list-request.schema"
import { Study } from "../types/study.schema"

export interface CreateStudiesListThunkProps {
  entityData: StudiesListRequest
  workspaceId: string
}

export const createStudiesListThunk = createAsyncThunk<
  ResponseData<Study[] | undefined>,
  CreateStudiesListThunkProps,
  ThunkConfig<string>
>("createStudiesListThunk", async (props, thunkApi) => {
  const { rejectWithValue } = thunkApi

  try {
    const formData = new FormData()

    // Данные сущности
    formData.append("entity-data", JSON.stringify(props.entityData))

    const response = await apiClient(
      `/workspaces/${props.workspaceId}/studies/list/create`,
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
