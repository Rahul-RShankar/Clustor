"use client"

import { useState } from "react"
import { followUser, unfollowUser } from "@/lib/actions/user"
import { UserPlus, UserMinus } from "lucide-react"

interface FollowButtonProps {
    userId: string
    isFollowing: boolean
}

export default function FollowButton({ userId, isFollowing: initialIsFollowing }: FollowButtonProps) {
    const [isFollowing, setIsFollowing] = useState(initialIsFollowing)
    const [loading, setLoading] = useState(false)

    const handleToggleFollow = async () => {
        setLoading(true)
        try {
            if (isFollowing) {
                await unfollowUser(userId)
                setIsFollowing(false)
            } else {
                await followUser(userId)
                setIsFollowing(true)
            }
        } catch (error) {
            console.error("Failed to toggle follow", error)
        } finally {
            setLoading(false)
        }
    }

    return (
        <button
            onClick={handleToggleFollow}
            disabled={loading}
            className={`btn ${isFollowing ? 'btn-outline' : 'btn-primary'}`}
        >
            {isFollowing ? (
                <>
                    <UserMinus size={18} />
                    <span>Unfollow</span>
                </>
            ) : (
                <>
                    <UserPlus size={18} />
                    <span>Follow</span>
                </>
            )}
        </button>
    )
}
