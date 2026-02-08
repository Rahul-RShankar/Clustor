"use client"

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { createProject } from '@/lib/actions/project'
import { ProjectStatus } from '@prisma/client'
import styles from './NewProject.module.css'
import { Rocket, Send, Loader2 } from 'lucide-react'

const CATEGORIES = ["SaaS", "D2C", "Mobile App", "AI/ML", "Fintech", "Other"]

export default function NewProjectPage() {
    const router = useRouter()
    const [loading, setLoading] = useState(false)
    const [tags, setTags] = useState("")
    const [formData, setFormData] = useState({
        title: "",
        description: "",
        category: CATEGORIES[0],
        status: ProjectStatus.IDEA,
        visibility: "PUBLIC"
    })

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault()
        setLoading(true)

        try {
            const tagList = tags.split(',').map(tag => tag.trim()).filter(Boolean)
            const project = await createProject({
                ...formData,
                tags: tagList
            })
            router.push(`/projects/${project.id}`)
        } catch (error) {
            console.error(error)
            alert("Failed to create project")
        } finally {
            setLoading(false)
        }
    }

    return (
        <div className={`container ${styles.container}`}>
            <div className={`${styles.card} glass`}>
                <div className={styles.header}>
                    <Rocket className={styles.icon} size={32} />
                    <h1>Initialize New Project</h1>
                    <p>Document your vision and start building trust with your community.</p>
                </div>

                <form onSubmit={handleSubmit} className={styles.form}>
                    <div className={styles.group}>
                        <label>Project Title</label>
                        <input
                            type="text"
                            required
                            placeholder="e.g. PreneurHub - The Trust Platform"
                            value={formData.title}
                            onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                        />
                    </div>

                    <div className={styles.row}>
                        <div className={styles.group}>
                            <label>Category</label>
                            <select
                                value={formData.category}
                                onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                            >
                                {CATEGORIES.map(cat => <option key={cat} value={cat}>{cat}</option>)}
                            </select>
                        </div>
                        <div className={styles.group}>
                            <label>Initial Status</label>
                            <select
                                value={formData.status}
                                onChange={(e) => setFormData({ ...formData, status: e.target.value as ProjectStatus })}
                            >
                                <option value={ProjectStatus.IDEA}>Idea</option>
                                <option value={ProjectStatus.PROTOTYPE}>Prototype</option>
                                <option value={ProjectStatus.MVP}>MVP</option>
                                <option value={ProjectStatus.LIVE}>Live</option>
                            </select>
                        </div>
                    </div>

                    <div className={styles.group}>
                        <label>Description / Vision</label>
                        <textarea
                            required
                            rows={6}
                            placeholder="What problems are you solving? What is your long-term vision?"
                            value={formData.description}
                            onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                        />
                    </div>

                    <div className={styles.group}>
                        <label>Tags (comma separated)</label>
                        <input
                            type="text"
                            placeholder="nextjs, prisma, startup"
                            value={tags}
                            onChange={(e) => setTags(e.target.value)}
                        />
                    </div>

                    <button type="submit" className="btn btn-primary" disabled={loading}>
                        {loading ? <Loader2 className={styles.spin} /> : <Send size={18} />}
                        <span>Create Project</span>
                    </button>
                </form>
            </div>
        </div>
    )
}
