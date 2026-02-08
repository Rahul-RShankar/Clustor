"use server"

import { revalidatePath } from "next/cache"
import prisma from "@/lib/prisma"
import { getServerSession } from "next-auth"
import { authOptions } from "@/lib/auth"
import { ProjectStatus } from "@prisma/client"

export async function createProject(formData: {
    title: string
    description: string
    category: string
    tags: string[]
    status: ProjectStatus
    visibility: string
}) {
    const session = await getServerSession(authOptions)
    if (!session?.user) throw new Error("Unauthorized")

    const project = await prisma.project.create({
        data: {
            ownerId: session.user.id,
            title: formData.title,
            description: formData.description,
            category: formData.category,
            status: formData.status,
            visibility: formData.visibility,
            tags: {
                create: formData.tags.map(tag => ({ name: tag }))
            }
        },
    })

    // Create initial commit
    await prisma.projectCommit.create({
        data: {
            projectId: project.id,
            message: "Initial project creation",
            content: formData.description,
        }
    })

    revalidatePath("/projects")
    revalidatePath(`/user/${session.user.name}`)

    return project
}

export async function addCommit(projectId: string, data: {
    message: string
    content: string
    mediaUrls?: string[]
}) {
    const session = await getServerSession(authOptions)
    if (!session?.user) throw new Error("Unauthorized")

    const project = await prisma.project.findUnique({
        where: { id: projectId }
    })

    if (!project || project.ownerId !== session.user.id) {
        throw new Error("Project not found or unauthorized")
    }

    const commit = await prisma.projectCommit.create({
        data: {
            projectId,
            message: data.message,
            content: data.content,
            mediaUrls: data.mediaUrls || [],
        }
    })

    revalidatePath(`/projects/${projectId}`)
    return commit
}
