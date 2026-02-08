"use server"

import { revalidatePath } from "next/cache"
import prisma from "@/lib/prisma"
import { getServerSession } from "next-auth"
import { authOptions } from "@/lib/auth"

export async function followUser(followingId: string) {
    const session = await getServerSession(authOptions)
    if (!session?.user) throw new Error("Unauthorized")

    const followerId = session.user.id

    if (followerId === followingId) throw new Error("Cannot follow yourself")

    await prisma.follower.create({
        data: {
            followerId,
            followingId,
        },
    })

    revalidatePath(`/user/[username]`)
}

export async function unfollowUser(followingId: string) {
    const session = await getServerSession(authOptions)
    if (!session?.user) throw new Error("Unauthorized")

    const followerId = session.user.id

    await prisma.follower.delete({
        where: {
            followerId_followingId: {
                followerId,
                followingId,
            },
        },
    })

    revalidatePath(`/user/[username]`)
}
