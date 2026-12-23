"use server"

import { NextRequest, NextResponse } from "next/server"
import { ResponseData } from "@/lib/responses/ResponseData"
import { checkAuthForWorkspace } from "@/app/(public)/(auth)"
import { prisma } from "@workspace/database/prisma"
import { validateObject } from "@/lib/zod/validateObject"
import { Study } from "../../../../../model/types/study.schema"
import { ServerError } from "@/lib/responses/ServerError"
import { StudyRequestSchema } from "../../../../../model/types/study-request.schema"
import { Prisma } from "@workspace/database/.generated/client"

export async function GET(
  request: NextRequest,
  props: { params: Promise<{ id: string; "study-id": string }> }
): Promise<NextResponse<ResponseData<Study | undefined>>> {
  try {
    const { id, "study-id": studyId } = await props.params

    await checkAuthForWorkspace(id)

    const candidate = await prisma.study.findFirst({
      where: {
        id: studyId,
      },
      include: {
        studyOrganization: true,
        specialization: {
          include: {
            specializationDirection: true,
            specializationParameter: true,
          },
        },
        employee: {
          include: {
            berth: { include: { berthType: true } },
            department: true,
          },
        },
        certificate: true,
        protocol: true,
        workspace: { include: { company: true } },
      },
    })

    if (!candidate)
      return ResponseData.BadRequest(["Обучение не найдено"]).toNextResponse()

    // @ts-ignore
    return ResponseData.Ok<Study>(candidate).toNextResponse()
  } catch (error) {
    return ServerError.toNextResponse(error)
  }
}

export async function PATCH(
  request: NextRequest,
  props: { params: Promise<{ id: string; "study-id": string }> }
): Promise<NextResponse<ResponseData<Study | undefined>>> {
  try {
    const { id: workspaceId, "study-id": studyId } = await props.params

    await checkAuthForWorkspace(workspaceId)

    const formData = await request.formData()
    const entityToSave = JSON.parse(formData.get("entity-data") as string)

    const validatedData = await validateObject(StudyRequestSchema, entityToSave)

    const existingData = await prisma.study.findFirst({
      where: { id: studyId },
      include: {
        studyOrganization: true,
        specialization: {
          include: {
            specializationDirection: true,
            specializationParameter: true,
          },
        },
        employee: {
          include: {
            berth: { include: { berthType: true } },
            department: true,
          },
        },
        certificate: true,
        protocol: true,
        workspace: { include: { company: true } },
      },
    })

    if (!existingData) {
      return ResponseData.BadRequest(["Обучение не найдено"]).toNextResponse()
    }

    const updatedData = await prisma.study.update({
      where: { id: studyId },
      data: {
        // Место обучения
        studyLocation: validatedData?.studyLocation,
        // Образовательная организация
        studyOrganization: validatedData?.studyOrganization?.id
          ? { connect: { id: validatedData.studyOrganization.id } }
          : { disconnect: true },
        // Специализация
        specialization: { connect: { id: validatedData.specialization.id } },
        // Сотрудник
        employee: { connect: { id: validatedData.employee.id } },
        // Удостоверение
        certificate: {
          // Обновляем существующее
          ...(validatedData?.certificate?.id && {
            update: {
              number: validatedData.certificate.number ?? Prisma.skip,
              date: validatedData.certificate.date ?? Prisma.skip,
            },
          }),
          // Создаем новое
          ...(!validatedData?.certificate?.id &&
            validatedData.certificate?.number &&
            validatedData.certificate.date && {
              create: {
                number: validatedData.certificate.number,
                date: validatedData.certificate.date,
              },
            }),
          // Удаляем старое, если нового нет
          ...(existingData?.certificate?.id &&
            !validatedData?.certificate?.id &&
            !validatedData.certificate?.number &&
            !validatedData.certificate?.date && {
              delete: true,
            }),
        },
        // Протокол
        protocol: validatedData?.protocol?.id
          ? { connect: { id: validatedData.protocol.id } }
          : { disconnect: true },
      },
      include: {
        studyOrganization: true,
        specialization: {
          include: {
            specializationDirection: true,
            specializationParameter: true,
          },
        },
        employee: {
          include: {
            berth: { include: { berthType: true } },
            department: true,
          },
        },
        certificate: true,
        protocol: true,
        workspace: { include: { company: true } },
      },
    })

    if (!updatedData)
      return ResponseData.BadRequest([
        "Данные обучения не обновлены",
      ]).toNextResponse()

    // @ts-ignore
    return ResponseData.Ok<Study>(updatedData).toNextResponse()
  } catch (error) {
    return ServerError.toNextResponse(error)
  }
}

export async function DELETE(
  request: NextRequest,
  props: { params: Promise<{ id: string; "study-id": string }> }
): Promise<NextResponse<ResponseData<Study | undefined>>> {
  try {
    const { id, "study-id": studyId } = await props.params

    await checkAuthForWorkspace(id)

    const deletedBerth = await prisma.study.delete({
      where: { id: studyId },
    })

    // @ts-ignore
    return ResponseData.Ok<Study>(deletedBerth).toNextResponse()
  } catch (error) {
    return ServerError.toNextResponse(error)
  }
}
