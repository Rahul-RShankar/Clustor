"use client"

import { useState } from "react"
import { postComment } from "@/lib/actions/social"
import { Send, Loader2 } from "lucide-react"
import styles from "./CommentSection.module.css"

interface CommentFormProps {
    projectId: string
    parentId?: string
    onSuccess?: () => void
    placeholder?: string
}

export default function CommentForm({ projectId, parentId, onSuccess, placeholder }: CommentFormProps) {
    const [content, setContent] = useState("")
    const [loading, setLoading] = useState(false)

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault()
        if (!content.trim()) return
        setLoading(true)

        try {
            await postComment(projectId, content, parentId)
            setContent("")
            if (onSuccess) onSuccess()
        } catch (error) {
            console.error("Failed to post comment", error)
            alert("Failed to post comment")
        } finally {
            setLoading(false)
        }
    }

    return (
        <form onSubmit={handleSubmit} className={styles.form}>
            <textarea
                placeholder={placeholder || "Share your thoughts or ask a question..."}
                required
                value={content}
                onChange={(e) => setContent(e.target.value)}
                rows={parentId ? 2 : 3}
            />
            <button type="submit" className="btn btn-primary" disabled={loading || !content.trim()}>
                {loading ? <Loader2 className={styles.spin} size={16} /> : <Send size={16} />}
                <span>{parentId ? "Reply" : "Comment"}</span>
            </button>
        </form>
    )
}
