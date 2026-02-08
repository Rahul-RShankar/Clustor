import { notFound } from 'next/navigation'
import prisma from '@/lib/prisma'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import FollowButton from '@/components/FollowButton'
import { User as UserIcon, BadgeCheck } from 'lucide-react'
import styles from './Profile.module.css'

interface ProfilePageProps {
    params: {
        username: string
    }
}

export default async function ProfilePage({ params }: ProfilePageProps) {
    const { username } = params
    const session = await getServerSession(authOptions)

    const user = await prisma.user.findUnique({
        where: { username },
        include: {
            _count: {
                select: {
                    followers: true,
                    following: true,
                    projects: true,
                },
            },
            projects: {
                where: { visibility: "PUBLIC" },
                take: 5,
                orderBy: { createdAt: 'desc' },
            },
        },
    })

    if (!user) {
        notFound()
    }

    const isFollowing = session?.user
        ? await prisma.follower.findUnique({
            where: {
                followerId_followingId: {
                    followerId: session.user.id,
                    followingId: user.id,
                }
            }
        }) !== null
        : false

    const isOwnProfile = session?.user?.id === user.id

    return (
        <div className={`container ${styles.profile}`}>
            <header className={`${styles.header} glass`}>
                <div className={styles.avatarLarge}>
                    {user.image ? <img src={user.image} alt={user.name || "User"} /> : <UserIcon size={64} />}
                </div>

                <div className={styles.headerInfo}>
                    <div className={styles.nameRow}>
                        <h1>{user.name || user.username}</h1>
                        {user.kycStatus && <BadgeCheck className={styles.verified} size={24} />}
                        {!isOwnProfile && <FollowButton userId={user.id} isFollowing={isFollowing} />}
                    </div>

                    <p className={styles.username}>@{user.username}</p>
                    <p className={styles.bio}>{user.bio || "No bio yet."}</p>

                    <div className={styles.meta}>
                        <span className={styles.metaItem}><strong>{user._count.followers}</strong> Followers</span>
                        <span className={styles.metaItem}><strong>{user._count.following}</strong> Following</span>
                        <span className={styles.metaItem}><strong>{user._count.projects}</strong> Projects</span>
                    </div>
                </div>
            </header>

            <section className={styles.section}>
                <h2>Projects</h2>
                <div className={styles.projectGrid}>
                    {user.projects.length > 0 ? (
                        user.projects.map(project => (
                            <div key={project.id} className={`${styles.projectCard} glass`}>
                                <h3>{project.title}</h3>
                                <p>{project.description.substring(0, 100)}...</p>
                                <div className={styles.projectMeta}>
                                    <span className={styles.statusBadge}>{project.status}</span>
                                </div>
                            </div>
                        ))
                    ) : (
                        <p className={styles.empty}>No public projects yet.</p>
                    )}
                </div>
            </section>
        </div>
    )
}
