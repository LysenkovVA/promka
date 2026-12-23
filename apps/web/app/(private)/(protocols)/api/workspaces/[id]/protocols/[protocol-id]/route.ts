"use server"

import { NextRequest, NextResponse } from "next/server"
import { ResponseData } from "@/lib/responses/ResponseData"
import { checkAuthForWorkspace } from "@/app/(public)/(auth)"
import { prisma } from "@workspace/database/prisma"
import { validateObject } from "@/lib/zod/validateObject"
import { Prisma } from "@workspace/database/.generated/client"
import {
  Protocol,
  ProtocolSchema,
} from "../../../../../model/types/protocol.schema"
import { ServerError } from "@/lib/responses/ServerError"

export async function GET(
  request: NextRequest,
  props: { params: Promise<{ id: string; "protocol-id": string }> }
): Promise<NextResponse<ResponseData<Protocol | undefined>>> {
  try {
    const { id, "protocol-id": protocolId } = await props.params

    await checkAuthForWorkspace(id)

    const candidate = await prisma.protocol.findFirst({
      where: { id: protocolId },
    })

    if (!candidate)
      return ResponseData.BadRequest(["Протокол не найден"]).toNextResponse()

    // @ts-ignore
    return ResponseData.Ok<Protocol>(candidate).toNextResponse()
  } catch (error) {
    return ServerError.toNextResponse(error)
  }
}

export async function PATCH(
  request: NextRequest,
  props: { params: Promise<{ id: string; "protocol-id": string }> }
): Promise<NextResponse<ResponseData<Protocol | undefined>>> {
  try {
    const { id, "protocol-id": protocolId } = await props.params

    await checkAuthForWorkspace(id)

    const formData = await request.formData()
    const entityToSave = JSON.parse(formData.get("entity-data") as string)

    const validatedData = await validateObject(ProtocolSchema, entityToSave)

    const updatedData = await prisma.protocol.update({
      data: {
        number: validatedData.number ?? Prisma.skip,
        date: validatedData.date ?? Prisma.skip,
      },
      where: { id: protocolId },
    })

    if (!updatedData)
      return ResponseData.BadRequest([
        "Данные протокола не обновлены",
      ]).toNextResponse()

    // @ts-ignore
    return ResponseData.Ok<Protocol>(updatedData).toNextResponse()
  } catch (error) {
    return ServerError.toNextResponse(error)
  }
}

export async function DELETE(
  request: NextRequest,
  props: { params: Promise<{ id: string; "protocol-id": string }> }
): Promise<NextResponse<ResponseData<Protocol | undefined>>> {
  try {
    const { id, "protocol-id": protocolId } = await props.params

    await checkAuthForWorkspace(id)

    const deletedBerth = await prisma.protocol.delete({
      where: { id: protocolId },
    })

    // @ts-ignore
    return ResponseData.Ok<Protocol>(deletedBerth).toNextResponse()
  } catch (error) {
    return ServerError.toNextResponse(error)
  }
}
