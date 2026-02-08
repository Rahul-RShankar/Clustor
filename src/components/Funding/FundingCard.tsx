"use client"

import { useState } from "react"
import { useSession } from "next-auth/react"
import FundraiseSetupForm from "./FundraiseSetupForm"
import ContributionModal from "./ContributionModal"
import styles from "./Funding.module.css"

interface FundingCardProps {
    projectId: string
    projectName: string
    ownerId: string
    fundraise: any // prisma include
}

export default function FundingCard({ projectId, projectName, ownerId, fundraise }: FundingCardProps) {
    const { data: session } = useSession()
    const [showContribute, setShowContribute] = useState(false)

    const isOwner = session?.user?.id === ownerId

    if (!fundraise) {
        if (isOwner) {
            return <FundraiseSetupForm projectId={projectId} />
        }
        return (
            <div className={`${styles.fundraiseCard} glass`}>
                <h3>Funding Not Started</h3>
                <p>The founder hasn't launched a fundraising round for this project yet.</p>
            </div>
        )
    }

    const totalRaised = fundraise.contributions.reduce((sum: number, c: any) => sum + c.amount, 0)
    const progress = Math.min((totalRaised / fundraise.targetAmount) * 100, 100)

    return (
        <div className={`${styles.fundraiseCard} glass`}>
            <h3>Back this Project</h3>
            <p>Support the founder and earn a share of future profits.</p>

            <div className={styles.progressWrapper}>
                <div className={styles.progressHeader}>
                    <span>{progress.toFixed(0)}% Funded</span>
                    <span>${totalRaised.toLocaleString()} / ${fundraise.targetAmount.toLocaleString()}</span>
                </div>
                <div className={styles.progressBar}>
                    <div className={styles.progressFill} style={{ width: `${progress}%` }}></div>
                </div>
            </div>

            <div className={styles.fundingStats}>
                <div className={styles.stat}>
                    <label>Profit Share</label>
                    <span>{fundraise.profitSharePercent}%</span>
                </div>
                <div className={styles.stat}>
                    <label>Return Cap</label>
                    <span>{fundraise.returnCap}x</span>
                </div>
            </div>

            {!isOwner && (
                <button
                    className="btn btn-primary"
                    style={{ width: '100%', justifyContent: 'center' }}
                    onClick={() => setShowContribute(true)}
                    disabled={totalRaised >= fundraise.targetAmount}
                >
                    {totalRaised >= fundraise.targetAmount ? "Funding Goal Reached" : "Fund Project"}
                </button>
            )}

            {isOwner && (
                <div className={styles.ownerNotice}>
                    Funding is currently <strong>ACTIVE</strong>.
                </div>
            )}

            <p className={styles.disclaimer}>No equity language. Profit sharing only.</p>

            {showContribute && (
                <ContributionModal
                    fundraiseId={fundraise.id}
                    projectName={projectName}
                    onClose={() => setShowContribute(false)}
                />
            )}
        </div>
    )
}
