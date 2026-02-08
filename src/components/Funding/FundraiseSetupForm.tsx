"use client"

import { useState } from "react"
import { setupFundraise } from "@/lib/actions/funding"
import { Rocket, Loader2 } from "lucide-react"
import styles from "./Funding.module.css"

interface FundraiseSetupFormProps {
    projectId: string
    onSuccess?: () => void
}

export default function FundraiseSetupForm({ projectId, onSuccess }: FundraiseSetupFormProps) {
    const [loading, setLoading] = useState(false)
    const [formData, setFormData] = useState({
        targetAmount: 5000,
        profitSharePercent: 10,
        returnCap: 2,
        durationMonths: 12
    })

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault()
        setLoading(true)

        try {
            await setupFundraise(projectId, formData)
            if (onSuccess) onSuccess()
        } catch (error: any) {
            alert(error.message || "Failed to setup fundraise")
        } finally {
            setLoading(false)
        }
    }

    return (
        <div className={`${styles.setupCard} glass`}>
            <h3>Launch Fundraise</h3>
            <p>Define your funding goal and profit-sharing terms.</p>

            <form onSubmit={handleSubmit} className={styles.form}>
                <div className={styles.group}>
                    <label>Target Funding ($)</label>
                    <input
                        type="number"
                        required
                        value={formData.targetAmount}
                        onChange={(e) => setFormData({ ...formData, targetAmount: Number(e.target.value) })}
                    />
                </div>

                <div className={styles.group}>
                    <label>Profit Share (%)</label>
                    <input
                        type="number"
                        required
                        min="1" max="100"
                        value={formData.profitSharePercent}
                        onChange={(e) => setFormData({ ...formData, profitSharePercent: Number(e.target.value) })}
                    />
                </div>

                <div className={styles.group}>
                    <label>Return Cap (e.g. 2x)</label>
                    <input
                        type="number"
                        required
                        min="1.1" step="0.1"
                        value={formData.returnCap}
                        onChange={(e) => setFormData({ ...formData, returnCap: Number(e.target.value) })}
                    />
                </div>

                <button type="submit" className="btn btn-primary" disabled={loading} style={{ width: '100%', justifyContent: 'center' }}>
                    {loading ? <Loader2 className={styles.spin} /> : <Rocket size={18} />}
                    <span>Start Funding</span>
                </button>
            </form>
        </div>
    )
}
