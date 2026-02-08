import { AlertTriangle, Clock } from "lucide-react"
import styles from "./Trust.module.css"

interface ProjectHealthBannerProps {
    healthy: boolean
    lastUpdate: Date | null
}

export default function ProjectHealthBanner({ healthy, lastUpdate }: ProjectHealthBannerProps) {
    if (healthy && lastUpdate) return null

    return (
        <div className={`${styles.banner} glass ${healthy ? styles.healthy : styles.stale}`}>
            <div className={styles.content}>
                <AlertTriangle size={20} />
                <div>
                    <h4>{healthy ? "Healthy Activity" : "Project Updates Stale"}</h4>
                    <p>
                        {lastUpdate
                            ? `Last update was ${new Date(lastUpdate).toLocaleDateString()}. Periodic updates build trust.`
                            : "No updates have been posted yet. Founders are encouraged to commit progress regularly."}
                    </p>
                </div>
            </div>
        </div>
    )
}
