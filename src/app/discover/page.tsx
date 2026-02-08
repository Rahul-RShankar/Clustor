import prisma from "@/lib/prisma"
import Link from "next/link"
import { Search, Filter, Rocket, TrendingUp } from "lucide-react"
import styles from "./Discover.module.css"

export default async function DiscoverPage() {
    const projects = await prisma.project.findMany({
        where: { visibility: "PUBLIC" },
        include: {
            owner: true,
            _count: {
                select: {
                    likes: true,
                    commits: true,
                }
            }
        },
        orderBy: { createdAt: 'desc' }
    })

    return (
        <div className={`container ${styles.container}`}>
            <header className={styles.header}>
                <div className={styles.headerContent}>
                    <h1>Discover the Next Big Idea</h1>
                    <p>Explore transparent projects and build the future with founders.</p>
                </div>

                <div className={styles.searchBar}>
                    <Search size={20} className={styles.searchIcon} />
                    <input type="text" placeholder="Search projects by name, tag, or category..." />
                    <button className="btn btn-primary">Search</button>
                </div>
            </header>

            <div className={styles.filters}>
                <button className={`${styles.filterBtn} ${styles.active}`}>All</button>
                <button className={styles.filterBtn}>SaaS</button>
                <button className={styles.filterBtn}>AI/ML</button>
                <button className={styles.filterBtn}>Fintech</button>
                <button className={styles.filterBtn}>D2C</button>
            </div>

            <div className={styles.grid}>
                {projects.map((project: any) => (
                    <Link href={`/projects/${project.id}`} key={project.id} className={`${styles.card} glass`}>
                        <div className={styles.cardHeader}>
                            <span className={styles.category}>{project.category}</span>
                            <span className={styles.status}>{project.status}</span>
                        </div>

                        <h3>{project.title}</h3>
                        <p>{project.description.length > 120 ? project.description.substring(0, 120) + "..." : project.description}</p>

                        <div className={styles.cardFooter}>
                            <div className={styles.owner}>
                                <img src={project.owner.image || "/default-avatar.png"} alt="" />
                                <span>{project.owner.username}</span>
                            </div>
                            <div className={styles.stats}>
                                <span><TrendingUp size={14} /> {project._count.commits}</span>
                                <span><Rocket size={14} /> {project._count.likes}</span>
                            </div>
                        </div>
                    </Link>
                ))}
            </div>
        </div>
    )
}
