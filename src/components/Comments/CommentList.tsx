"use client"

import { useState } from "react"
import { MessageSquare, Calendar } from "lucide-react"
import CommentForm from "./CommentForm"
import styles from "./CommentSection.module.css"

interface Comment {
    id: string
    content: string
    createdAt: Date
    user: {
        name: string | null
        username: string | null
        image: string | null
    }
    replies?: Comment[]
}

interface CommentListProps {
    projectId: string
    comments: Comment[]
}

export default function CommentList({ projectId, comments }: CommentListProps) {
    return (
        <div className={styles.section}>
            <h2>Community Discussion ({comments.length})</h2>
            <CommentForm projectId={projectId} />

            <div className={styles.commentList}>
                {comments.filter(c => !c.replies).length === 0 && comments.length === 0 && (
                    <p className={styles.empty}>No comments yet. Start the conversation!</p>
                )}

                {comments.map(comment => (
                    <CommentItem key={comment.id} projectId={projectId} comment={comment} />
                ))}
            </div>
        </div>
    )
}

function CommentItem({ projectId, comment }: { projectId: string, comment: Comment }) {
    const [showReplyForm, setShowReplyForm] = useState(false)

    return (
        <div className={styles.comment}>
            <img src={comment.user.image || "/default-avatar.png"} alt="" className={styles.avatar} />
            <div className={styles.commentContent}>
                <div className={styles.commentHeader}>
                    <span className={styles.author}>{comment.user.name || comment.user.username}</span>
                    <span className={styles.date}>{new Date(comment.createdAt).toLocaleDateString()}</span>
                </div>
                <p className={styles.text}>{comment.content}</p>

                <div className={styles.commentActions}>
                    <button
                        className={styles.actionBtn}
                        onClick={() => setShowReplyForm(!showReplyForm)}
                    >
                        Reply
                    </button>
                </div>

                {showReplyForm && (
                    <div className={styles.replyFormWrapper}>
                        <CommentForm
                            projectId={projectId}
                            parentId={comment.id}
                            onSuccess={() => setShowReplyForm(false)}
                            placeholder={`Reply to ${comment.user.name || comment.user.username}...`}
                        />
                    </div>
                )}

                {comment.replies && comment.replies.length > 0 && (
                    <div className={styles.replies}>
                        {comment.replies.map(reply => (
                            <CommentItem key={reply.id} projectId={projectId} comment={reply} />
                        ))}
                    </div>
                )}
            </div>
        </div>
    )
}
