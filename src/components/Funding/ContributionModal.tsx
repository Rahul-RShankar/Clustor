"use client"

import { useState } from "react"
import { contributeToProject } from "@/lib/actions/funding"
import { ShieldAlert, CheckCircle2, Loader2, X } from "lucide-react"
import styles from "./Funding.module.css"

interface ContributionModalProps {
    fundraiseId: string
    projectName: string
    onClose: () => void
}

export default function ContributionModal({ fundraiseId, projectName, onClose }: ContributionModalProps) {
    const [amount, setAmount] = useState<number>(100)
    const [acceptedLegal, setAcceptedLegal] = useState(false)
    const [loading, setLoading] = useState(false)
    const [success, setSuccess] = useState(false)

    const handleContribute = async (e: React.FormEvent) => {
        e.preventDefault()
        if (!acceptedLegal) return
        setLoading(true)

        try {
            await contributeToProject(fundraiseId, amount)
            setSuccess(true)
            setTimeout(() => {
                onClose()
            }, 2000)
        } catch (error: any) {
            alert(error.message || "Failed to contribute")
        } finally {
            setLoading(false)
        }
    }

    if (success) {
        return (
            <div className={styles.overlay}>
                <div className={`${styles.modal} glass`}>
                    <div className={styles.successContent}>
                        <CheckCircle2 size={64} className={styles.successIcon} />
                        <h2>Contribution Successful!</h2>
                        <p>You are now a backer of <strong>{projectName}</strong>.</p>
                    </div>
                </div>
            </div>
        )
    }

    return (
        <div className={styles.overlay}>
            <div className={`${styles.modal} glass`}>
                <button className={styles.closeBtn} onClick={onClose}><X size={24} /></button>

                <h2>Back {projectName}</h2>
                <p className={styles.subtitle}>Support the vision and participate in future profit sharing.</p>

                <form onSubmit={handleContribute} className={styles.form}>
                    <div className={styles.group}>
                        <label>Contribution Amount ($)</label>
                        <input
                            type="number"
                            min="10"
                            step="10"
                            required
                            value={amount}
                            onChange={(e) => setAmount(Number(e.target.value))}
                        />
                    </div>

                    <div className={`${styles.riskBox} glass`}>
                        <div className={styles.riskHeader}>
                            <ShieldAlert size={20} />
                            <span>Investment Risk Disclaimer</span>
                        </div>
                        <p>
                            By contributing, you acknowledge that this is an outcome-based profit sharing agreement.
                            Returns are not guaranteed and depend entirely on the project's future net profit.
                            You are NOT purchasing equity or tokens.
                        </p>
                        <label className={styles.checkbox}>
                            <input
                                type="checkbox"
                                checked={acceptedLegal}
                                onChange={(e) => setAcceptedLegal(e.target.checked)}
                            />
                            <span>I accept the profit-sharing agreement and understand the risks.</span>
                        </label>
                    </div>

                    <button
                        type="submit"
                        className="btn btn-primary"
                        style={{ width: '100%', justifyContent: 'center' }}
                        disabled={loading || !acceptedLegal}
                    >
                        {loading ? <Loader2 className={styles.spin} /> : "Confirm Contribution"}
                    </button>
                </form>
            </div>
        </div>
    )
}
