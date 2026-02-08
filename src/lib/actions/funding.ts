"use server"

import { revalidatePath } from "next/cache"
import prisma from "@/lib/prisma"
import { getServerSession } from "next-auth"
import { authOptions } from "@/lib/auth"

export async function setupFundraise(projectId: string, data: {
    targetAmount: number
    profitSharePercent: number
    returnCap: number
    durationMonths: number
}) {
    const session = await getServerSession(authOptions)
    if (!session?.user) throw new Error("Unauthorized")

    const project = await prisma.project.findUnique({
        where: { id: projectId }
    })

    if (!project || project.ownerId !== session.user.id) {
        throw new Error("Project not found or unauthorized")
    }

    const fundraise = await prisma.fundraise.create({
        data: {
            projectId,
            targetAmount: data.targetAmount,
            profitSharePercent: data.profitSharePercent,
            returnCap: data.returnCap,
            durationMonths: data.durationMonths,
            status: "ACTIVE"
        }
    })

    revalidatePath(`/projects/${projectId}`)
    return fundraise
}

export async function contributeToProject(fundraiseId: string, amount: number) {
    const session = await getServerSession(authOptions)
    if (!session?.user) throw new Error("Unauthorized")

    const fundraise = await prisma.fundraise.findUnique({
        where: { id: fundraiseId },
        include: {
            project: true,
            contributions: true
        }
    })

    if (!fundraise || fundraise.status !== "ACTIVE") {
        throw new Error("Fundraise not found or not active")
    }

    const currentTotal = fundraise.contributions.reduce((sum: number, c: { amount: number }) => sum + c.amount, 0)
    if (currentTotal + amount > fundraise.targetAmount) {
        throw new Error("Contribution exceeds target amount")
    }

    const contribution = await prisma.contribution.create({
        data: {
            userId: session.user.id,
            fundraiseId,
            amount,
            status: "ESCROW"
        }
    })

    // If target reached, we could potentially update status, but let's keep it simple for now

    revalidatePath(`/projects/${fundraise.projectId}`)
    return contribution
}
