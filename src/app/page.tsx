import prisma from "@/lib/prisma"
import Link from "next/link"
import { Rocket, TrendingUp, ShieldCheck, Users, Zap } from "lucide-react"
import styles from "./Home.module.css"

export default async function Home() {
  const trendingProjects = await prisma.project.findMany({
    where: { visibility: "PUBLIC" },
    include: {
      owner: true,
      _count: {
        select: {
          likes: true,
          commits: true
        }
      }
    },
    orderBy: {
      likes: {
        _count: 'desc'
      }
    },
    take: 3
  })

  return (
    <div className={styles.container}>
      <section className={styles.hero}>
        <div className={`container ${styles.heroContent}`}>
          <div className={styles.badge}>Phase 1 Live</div>
          <h1>Where Ideas Earn <span>Trust</span> Before They Earn Money.</h1>
          <p>
            PreneurHub is the first platform where founders document progress like it's a code repo,
            build authentic reputation, and raise capital through transparent profit sharing.
          </p>
          <div className={styles.cta}>
            <Link href="/projects/new" className="btn btn-primary">Start Your Repo</Link>
            <Link href="/discover" className="btn btn-secondary">Explore Projects</Link>
          </div>
        </div>
        <div className={styles.heroGradient}></div>
      </section>

      <section className={`container ${styles.statsSection}`}>
        <div className={styles.statLine}>
          <div className={styles.statItem}>
            <h3>100%</h3>
            <p>Transparency</p>
          </div>
          <div className={styles.statItem}>
            <h3>0%</h3>
            <p>Equity Dilution</p>
          </div>
          <div className={styles.statItem}>
            <h3>24/7</h3>
            <p>Founder Logs</p>
          </div>
        </div>
      </section>

      <section className={`container ${styles.trending}`}>
        <div className={styles.sectionHeader}>
          <h2>Trending Repos</h2>
          <Link href="/discover" className={styles.viewAll}>View All Projects →</Link>
        </div>

        <div className={styles.grid}>
          {trendingProjects.map(project => (
            <Link href={`/projects/${project.id}`} key={project.id} className={`${styles.card} glass`}>
              <div className={styles.cardInfo}>
                <span className={styles.category}>{project.category}</span>
                <h3>{project.title}</h3>
                <p>{project.description.length > 100 ? project.description.substring(0, 100) + "..." : project.description}</p>
              </div>
              <div className={styles.cardFooter}>
                <div className={styles.owner}>
                  <img src={project.owner.image || "/default-avatar.png"} alt="" />
                  <span>{project.owner.username}</span>
                </div>
                <div className={styles.meta}>
                  <TrendingUp size={14} />
                  <span>{project._count.likes} stars</span>
                </div>
              </div>
            </Link>
          ))}
        </div>
      </section>

      <section className={styles.features}>
        <div className={`container ${styles.featureGrid}`}>
          <div className={styles.featureItem}>
            <Zap size={32} className={styles.featureIcon} />
            <h3>Commit-based Growth</h3>
            <p>Document every milestone. Build a chronological history of your startup's evolution.</p>
          </div>
          <div className={styles.featureItem}>
            <ShieldCheck size={32} className={styles.featureIcon} />
            <h3>Outcome-based Funding</h3>
            <p>Raise funds without giving away equity. Investors earn back from your future net profit.</p>
          </div>
          <div className={styles.featureItem}>
            <Users size={32} className={styles.featureIcon} />
            <h3>Community Reputation</h3>
            <p>Your "Commit Score" and follower trust are your most valuable assets.</p>
          </div>
        </div>
      </section>
    </div>
  )
}
