"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { addCommit } from "@/lib/actions/project"
import { GitCommit, Send, Loader2 } from "lucide-react"
import styles from "./CommitForm.module.css"

interface CommitFormProps {
    projectId: string
}

export default function CommitForm({ projectId }: CommitFormProps) {
    const router = useRouter()
    const [loading, setLoading] = useState(false)
    const [message, setMessage] = useState("")
    const [content, setContent] = useState("")

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault()
        setLoading(true)

        try {
            await addCommit(projectId, { message, content })
            setMessage("")
            setContent("")
            router.refresh()
        } catch (error) {
            console.error(error)
            alert("Failed to post update")
        } finally {
            setLoading(false)
        }
    }

    return (
        <div className={`${styles.card} glass`}>
            <h3>
                <GitCommit size={20} className={styles.icon} />
                Post Project Update
            </h3>
            <form onSubmit={handleSubmit} className={styles.form}>
                <input
                    type="text"
                    placeholder="Commit message (e.g. Launched MVP)"
                    required
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                />
                <textarea
                    placeholder="What's new? Use this space to document progress."
                    required
                    rows={4}
                    value={content}
                    onChange={(e) => setContent(e.target.value)}
                />
                <button type="submit" className="btn btn-primary" disabled={loading}>
                    {loading ? <Loader2 className={styles.spin} /> : <Send size={16} />}
                    <span>Post Commit</span>
                </button>
            </form>
        </div>
    )
}
