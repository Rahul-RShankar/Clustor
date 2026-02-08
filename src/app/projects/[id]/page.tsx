import { notFound } from "next/navigation"
import prisma from "@/lib/prisma"
import { getServerSession } from "next-auth"
import { authOptions } from "@/lib/auth"
import CommitForm from "@/components/CommitForm/CommitForm"
import ProjectLikeButton from "@/components/LikeButton/ProjectLikeButton"
import CommentList from "@/components/Comments/CommentList"
import FundingCard from "@/components/Funding/FundingCard"
import RevenueReportForm from "@/components/Payouts/RevenueReportForm"
import ProjectHealthBanner from "@/components/Trust/ProjectHealthBanner"
import { checkProjectHealth } from "@/lib/actions/trust"
import { Calendar, GitFork, Star, MessageSquare, Clock } from "lucide-react"
import styles from "./ProjectDetails.module.css"

interface ProjectPageProps {
    params: {
        id: string
    }
}

export default async function ProjectPage({ params }: ProjectPageProps) {
    const { id } = params
    const session = await getServerSession(authOptions)

    const project = await prisma.project.findUnique({
        where: { id },
        include: {
            owner: true,
            tags: true,
            commits: {
                orderBy: { createdAt: 'desc' }
            },
            comments: {
                where: { parentId: null },
                include: {
                    user: true,
                    replies: {
                        include: {
                            user: true
                        }
                    }
                },
                orderBy: { createdAt: 'desc' }
            },
            likes: {
                where: { userId: session?.user?.id || "" }
            },
            fundraises: {
                include: {
                    contributions: true
                },
                orderBy: { createdAt: 'desc' },
                take: 1
            },
            _count: {
                select: {
                    likes: true,
                    comments: true,
                    followers: true,
                }
            }
        }
    })

    if (!project) {
        notFound()
    }

    const isOwner = session?.user?.id === project.ownerId
    const health = await checkProjectHealth(project.id)

    return (
        <div className={`container ${styles.container}`}>
            <header className={styles.header}>
                {health && <ProjectHealthBanner healthy={health.healthy} lastUpdate={health.lastUpdate} />}
                <div className={styles.metaTop}>
                    <span className={styles.status}>{project.status}</span>
                    <span className={styles.dot}>•</span>
                    <span className={styles.category}>{project.category}</span>
                </div>

                <div className={styles.titleRow}>
                    <h1>{project.title}</h1>
                    <div className={styles.projectActions}>
                        <ProjectLikeButton
                            projectId={project.id}
                            initialIsLiked={project.likes.length > 0}
                            initialCount={project._count.likes}
                        />
                        <button className={`${styles.actionBtn} glass`}>
                            <GitFork size={18} />
                            <span>Follow</span>
                            <strong>{project._count.followers}</strong>
                        </button>
                    </div>
                </div>

                <p className={styles.description}>{project.description}</p>

                <div className={styles.tags}>
                    {project.tags.map((tag: { id: string, name: string }) => (
                        <span key={tag.id} className={styles.tag}>#{tag.name}</span>
                    ))}
                </div>

                <div className={styles.ownerInfo}>
                    <img src={project.owner.image || "/default-avatar.png"} alt={project.owner.name || ""} className={styles.avatar} />
                    <span>Built by <strong>{project.owner.name || project.owner.username}</strong></span>
                </div>
            </header>

            <div className={styles.content}>
                <div className={styles.timelineSection}>
                    <h2>Project Timeline</h2>
                    {isOwner && <CommitForm projectId={project.id} />}

                    <div className={styles.timeline}>
                        {project.commits.map((commit: { id: string, message: string, content: string, createdAt: Date }, index: number) => (
                            <div key={commit.id} className={styles.commitWrapper}>
                                <div className={styles.commitMarker}>
                                    <div className={styles.dot}></div>
                                    {index !== project.commits.length - 1 && <div className={styles.line}></div>}
                                </div>
                                <div className={`${styles.commitCard} glass`}>
                                    <div className={styles.commitHeader}>
                                        <h4>{commit.message}</h4>
                                        <span className={styles.date}>
                                            <Clock size={14} />
                                            {new Date(commit.createdAt).toLocaleDateString()}
                                        </span>
                                    </div>
                                    <p>{commit.content}</p>
                                </div>
                            </div>
                        ))}
                    </div>
                    {isOwner && <RevenueReportForm projectId={project.id} />}
                </div>

                <aside className={styles.sidebar}>
                    <FundingCard
                        projectId={project.id}
                        projectName={project.title}
                        ownerId={project.ownerId}
                        fundraise={project.fundraises[0]} // Using first active fundraise
                    />
                </aside>
            </div>

            <CommentList projectId={project.id} comments={project.comments} />
        </div>
    )
}
