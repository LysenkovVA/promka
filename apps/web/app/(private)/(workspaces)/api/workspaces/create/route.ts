"use server"

import { NextRequest, NextResponse } from "next/server"
import { ResponseData } from "@/lib/responses/ResponseData"
import { checkAuth } from "@/app/(public)/(auth)"
import { validateObject } from "@/lib/zod/validateObject"
import { prisma } from "@workspace/database/prisma"
import { ServerError } from "@/lib/responses/ServerError"
import { WorkspaceRequestSchema } from "../../../model/types/workspace-request.schema"
import { Workspace } from "../../../model/types/workspace.schema"
import { Prisma } from "@workspace/database/.generated/client"

export async function POST(
  request: NextRequest
): Promise<NextResponse<ResponseData<Workspace | undefined>>> {
  try {
    // Проверяем доступы пользователя
    const userId = await checkAuth()

    const formData = await request.formData()
    const entityToSave = JSON.parse(formData.get("entity-data") as string)

    const validatedData = await validateObject(
      WorkspaceRequestSchema,
      entityToSave
    )

    const createdData = await prisma.workspace.create({
      data: {
        company: {
          create: {
            companyType: validatedData.company.companyType,
            fullName: validatedData.company.fullName,
            shortName: validatedData.company.shortName ?? Prisma.skip,
            inn: validatedData.company?.inn ?? Prisma.skip,
            kpp: validatedData.company?.kpp ?? Prisma.skip,
            ogrn: validatedData.company?.ogrn ?? Prisma.skip,
            actualAddress: validatedData.company?.actualAddress ?? Prisma.skip,
            registeredAddress:
              validatedData.company?.registeredAddress ?? Prisma.skip,
            mailingAddress:
              validatedData.company?.mailingAddress ?? Prisma.skip,
            bankName: validatedData.company?.bankName ?? Prisma.skip,
            bik: validatedData.company?.bik ?? Prisma.skip,
            currentAccount:
              validatedData.company?.currentAccount ?? Prisma.skip,
            correspondentAccount:
              validatedData.company?.correspondentAccount ?? Prisma.skip,
          },
        },
        teamMembers: {
          create: {
            user: { connect: { id: userId } },
            workspaceRole: "WS_OWNER",
            workspacePermissions: { create: {} },
          },
        },
      },
      include: {
        teamMembers: {
          include: {
            user: true,
            workspacePermissions: true,
            workspace: {
              include: { company: true },
            },
          },
        },
        company: true,
      },
    })

    // @ts-ignore
    return ResponseData.Ok<Workspace>(createdData).toNextResponse()
  } catch (error) {
    return ServerError.toNextResponse(error)
  }
}
