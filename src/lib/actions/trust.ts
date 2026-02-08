"use server"

import { revalidatePath } from "next/cache"
import prisma from "@/lib/prisma"
import { getServerSession } from "next-auth"
import { authOptions } from "@/lib/auth"

export async function toggleKYC() {
    const session = await getServerSession(authOptions)
    if (!session?.user) throw new Error("Unauthorized")

    const user = await prisma.user.findUnique({
        where: { id: session.user.id }
    })

    if (!user) throw new Error("User not found")

    const updatedUser = await prisma.user.update({
        where: { id: session.user.id },
        data: { kycStatus: !user.kycStatus }
    })

    revalidatePath("/wallet")
    revalidatePath(`/user/${user.username}`)
    return updatedUser
}

export async function checkProjectHealth(projectId: string) {
    const project = await prisma.project.findUnique({
        where: { id: projectId },
        include: {
            commits: {
                orderBy: { createdAt: 'desc' },
                take: 1
            }
        }
    })

    if (!project) return null

    const lastCommit = project.commits[0]
    if (!lastCommit) return { healthy: false, lastUpdate: null }

    const sevenDaysAgo = new Date()
    sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7)

    return {
        healthy: lastCommit.createdAt > sevenDaysAgo,
        lastUpdate: lastCommit.createdAt
    }
}
