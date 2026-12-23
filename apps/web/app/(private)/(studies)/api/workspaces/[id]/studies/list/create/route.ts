"use server"

import { NextRequest, NextResponse } from "next/server"
import { ResponseData } from "@/lib/responses/ResponseData"
import { checkAuthForWorkspace } from "@/app/(public)/(auth)"
import { validateObject } from "@/lib/zod/validateObject"
import { prisma } from "@workspace/database/prisma"
import { ServerError } from "@/lib/responses/ServerError"
import { StudiesListRequestSchema } from "@/Studies/model/types/studies-list-request.schema"
import { Prisma } from "@workspace/database/.generated/client"
import { Study } from "@/Studies/model/types/study.schema"

export async function POST(
  request: NextRequest,
  props: { params: Promise<{ id: string }> }
): Promise<NextResponse<ResponseData<Study[] | undefined>>> {
  try {
    const { id: workspaceId } = await props.params

    // Проверяем доступы пользователя
    await checkAuthForWorkspace(workspaceId)

    const formData = await request.formData()
    const entityToSave = JSON.parse(formData.get("entity-data") as string)

    const validatedData = await validateObject(
      StudiesListRequestSchema,
      entityToSave
    )

    // Создаем протокол, общий для всех обучений
    let protocol = undefined
    if (!validatedData.noProtocol) {
      protocol = await prisma.protocol.create({
        data: {
          number: validatedData.number,
          date: validatedData.date,
          workspace: { connect: { id: workspaceId } },
        },
      })
    }

    const createdStudies = await prisma.$transaction(async (tr) =>
      Promise.all(
        validatedData.studies.flatMap((studyListItem) =>
          studyListItem.items.map((studyItem) =>
            tr.study.create({
              data: {
                studyLocation: validatedData.studyLocation,
                studyOrganization: validatedData.studyOrganization?.id
                  ? {
                      connect: { id: validatedData.studyOrganization?.id },
                    }
                  : Prisma.skip,
                specialization: {
                  connect: { id: studyListItem.specialization.id },
                },
                employee: { connect: { id: studyItem.employee.id } },
                certificate:
                  studyItem.certificate?.number && studyItem.certificate.date
                    ? {
                        create: {
                          number: studyItem.certificate.number,
                          date: studyItem.certificate.date,
                          workspace: { connect: { id: workspaceId } },
                        },
                      }
                    : Prisma.skip,
                workspace: { connect: { id: workspaceId } },
                protocol: validatedData.noProtocol
                  ? Prisma.skip
                  : {
                      connect: { id: protocol?.id },
                    },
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
          )
        )
      )
    )

    // @ts-ignore
    return ResponseData.Ok<Study[]>(createdStudies).toNextResponse()
  } catch (error) {
    return ServerError.toNextResponse(error)
  }
}
