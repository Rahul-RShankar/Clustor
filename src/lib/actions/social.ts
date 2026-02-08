"use server"

import { revalidatePath } from "next/cache"
import prisma from "@/lib/prisma"
import { getServerSession } from "next-auth"
import { authOptions } from "@/lib/auth"

export async function likeProject(projectId: string) {
    const session = await getServerSession(authOptions)
    if (!session?.user) throw new Error("Unauthorized")

    await prisma.projectLike.create({
        data: {
            userId: session.user.id,
            projectId,
        },
    })

    revalidatePath(`/projects/${projectId}`)
    revalidatePath("/discover")
}

export async function unlikeProject(projectId: string) {
    const session = await getServerSession(authOptions)
    if (!session?.user) throw new Error("Unauthorized")

    await prisma.projectLike.delete({
        where: {
            userId_projectId: {
                userId: session.user.id,
                projectId,
            },
        },
    })

    revalidatePath(`/projects/${projectId}`)
    revalidatePath("/discover")
}

export async function postComment(projectId: string, content: string, parentId?: string) {
    const session = await getServerSession(authOptions)
    if (!session?.user) throw new Error("Unauthorized")

    const comment = await prisma.comment.create({
        data: {
            projectId,
            userId: session.user.id,
            content,
            parentId,
        },
    })

    revalidatePath(`/projects/${projectId}`)
    return comment
}
