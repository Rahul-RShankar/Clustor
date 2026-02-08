"use server"

import { revalidatePath } from "next/cache"
import prisma from "@/lib/prisma"
import { getServerSession } from "next-auth"
import { authOptions } from "@/lib/auth"

export async function submitRevenueReport(projectId: string, data: {
    revenue: number
    expenses: number
    period: string
}) {
    const session = await getServerSession(authOptions)
    if (!session?.user) throw new Error("Unauthorized")

    const project = await prisma.project.findUnique({
        where: { id: projectId },
        include: {
            fundraises: {
                where: { status: "ACTIVE" },
                include: {
                    contributions: {
                        where: { status: "ESCROW" }
                    }
                }
            }
        }
    })

    if (!project || project.ownerId !== session.user.id) {
        throw new Error("Project not found or unauthorized")
    }

    const netProfit = data.revenue - data.expenses
    if (netProfit <= 0) {
        // Just record the report, no distribution needed
        await prisma.revenueReport.create({
            data: {
                projectId,
                revenue: data.revenue,
                expenses: data.expenses,
                netProfit: 0,
                period: data.period,
            }
        })
        revalidatePath(`/projects/${projectId}`)
        return { success: true, distributed: false }
    }

    // Distribution logic
    const report = await prisma.$transaction(async (tx: any) => {
        const newReport = await tx.revenueReport.create({
            data: {
                projectId,
                revenue: data.revenue,
                expenses: data.expenses,
                netProfit,
                period: data.period,
            }
        })

        const activeFundraise = project.fundraises[0]
        if (activeFundraise) {
            const totalRaised = activeFundraise.contributions.reduce((sum: number, c: { amount: number }) => sum + c.amount, 0)
            const profitPool = netProfit * (activeFundraise.profitSharePercent / 100)

            for (const contribution of activeFundraise.contributions) {
                const backerShare = (contribution.amount / totalRaised) * profitPool

                // Add to backer wallet
                await tx.wallet.upsert({
                    where: { userId: contribution.userId },
                    update: { balance: { increment: backerShare } },
                    create: { userId: contribution.userId, balance: backerShare }
                })

                // Record transaction
                await tx.transaction.create({
                    data: {
                        walletUserId: contribution.userId,
                        amount: backerShare,
                        type: "CREDIT",
                        description: `Profit share from ${project.title} (${data.period})`,
                        projectId,
                    }
                })
            }

            // Founder gets the rest
            const founderShare = netProfit - profitPool
            await tx.wallet.upsert({
                where: { userId: session.user.id },
                update: { balance: { increment: founderShare } },
                create: { userId: session.user.id, balance: founderShare }
            })

            await tx.transaction.create({
                data: {
                    walletUserId: session.user.id,
                    amount: founderShare,
                    type: "CREDIT",
                    description: `Founder earnings from ${project.title} (${data.period})`,
                    projectId,
                }
            })
        } else {
            // No active fundraise, founder gets everything
            await tx.wallet.upsert({
                where: { userId: session.user.id },
                update: { balance: { increment: netProfit } },
                create: { userId: session.user.id, balance: netProfit }
            })

            await tx.transaction.create({
                data: {
                    walletUserId: session.user.id,
                    amount: netProfit,
                    type: "CREDIT",
                    description: `Project earnings from ${project.title} (${data.period})`,
                    projectId,
                }
            })
        }

        return newReport
    })

    revalidatePath(`/projects/${projectId}`)
    revalidatePath("/wallet")
    return { success: true, distributed: true, amount: netProfit }
}

export async function getWalletData() {
    const session = await getServerSession(authOptions)
    if (!session?.user) throw new Error("Unauthorized")

    const wallet = await prisma.wallet.findUnique({
        where: { userId: session.user.id },
        include: {
            user: true,
            transactions: {
                orderBy: { createdAt: 'desc' },
                take: 50
            }
        }
    })

    return wallet || { balance: 0, transactions: [] }
}
