"use client"

import { useState } from "react"
import { likeProject, unlikeProject } from "@/lib/actions/social"
import { Star } from "lucide-react"
import styles from "./LikeButton.module.css"

interface LikeButtonProps {
    projectId: string
    initialIsLiked: boolean
    initialCount: number
}

export default function ProjectLikeButton({ projectId, initialIsLiked, initialCount }: LikeButtonProps) {
    const [isLiked, setIsLiked] = useState(initialIsLiked)
    const [count, setCount] = useState(initialCount)
    const [loading, setLoading] = useState(false)

    const handleToggleLike = async () => {
        if (loading) return
        setLoading(true)

        // Optimistic UI
        const prevIsLiked = isLiked
        const prevCount = count

        setIsLiked(!prevIsLiked)
        setCount(prevCount + (prevIsLiked ? -1 : 1))

        try {
            if (prevIsLiked) {
                await unlikeProject(projectId)
            } else {
                await likeProject(projectId)
            }
        } catch (error) {
            console.error("Failed to toggle like", error)
            setIsLiked(prevIsLiked)
            setCount(prevCount)
        } finally {
            setLoading(false)
        }
    }

    return (
        <button
            onClick={handleToggleLike}
            className={`${styles.likeBtn} glass ${isLiked ? styles.active : ''}`}
            disabled={loading}
        >
            <Star size={18} fill={isLiked ? "currentColor" : "none"} />
            <span>{isLiked ? 'Starred' : 'Star'}</span>
            <strong>{count}</strong>
        </button>
    )
}
