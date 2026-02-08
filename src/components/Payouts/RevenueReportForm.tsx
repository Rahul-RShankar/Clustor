"use client"

import { useState } from "react"
import { submitRevenueReport } from "@/lib/actions/payouts"
import { BarChart3, Loader2, DollarSign } from "lucide-react"
import styles from "./Payouts.module.css"

interface RevenueReportFormProps {
    projectId: string
    onSuccess?: () => void
}

export default function RevenueReportForm({ projectId, onSuccess }: RevenueReportFormProps) {
    const [loading, setLoading] = useState(false)
    const [formData, setFormData] = useState({
        revenue: 1000,
        expenses: 200,
        period: new Date().toLocaleString('default', { month: 'long', year: 'numeric' })
    })

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault()
        setLoading(true)

        try {
            const result = await submitRevenueReport(projectId, formData)
            if (result.success) {
                alert(result.distributed ? `Report submitted! Distributed profit sharing.` : "Report submitted! No net profit to distribute.")
                if (onSuccess) onSuccess()
            }
        } catch (error: any) {
            alert(error.message || "Failed to submit report")
        } finally {
            setLoading(false)
        }
    }

    return (
        <div className={`${styles.card} glass`}>
            <div className={styles.cardHeader}>
                <BarChart3 className={styles.icon} />
                <h3>Submit Revenue Report</h3>
            </div>
            <p className={styles.subtitle}>Report your project's performance for profit distribution.</p>

            <form onSubmit={handleSubmit} className={styles.form}>
                <div className={styles.group}>
                    <label>Reporting Period</label>
                    <input
                        type="text"
                        required
                        value={formData.period}
                        onChange={(e) => setFormData({ ...formData, period: e.target.value })}
                        placeholder="e.g. October 2024"
                    />
                </div>

                <div className={styles.row}>
                    <div className={styles.group}>
                        <label>Gross Revenue ($)</label>
                        <input
                            type="number"
                            required min="0"
                            value={formData.revenue}
                            onChange={(e) => setFormData({ ...formData, revenue: Number(e.target.value) })}
                        />
                    </div>
                    <div className={styles.group}>
                        <label>Total Expenses ($)</label>
                        <input
                            type="number"
                            required min="0"
                            value={formData.expenses}
                            onChange={(e) => setFormData({ ...formData, expenses: Number(e.target.value) })}
                        />
                    </div>
                </div>

                <div className={styles.summary}>
                    <div className={styles.summaryItem}>
                        <span>Net Profit</span>
                        <span className={formData.revenue - formData.expenses > 0 ? styles.positive : ''}>
                            ${Math.max(0, formData.revenue - formData.expenses).toLocaleString()}
                        </span>
                    </div>
                </div>

                <button type="submit" className="btn btn-primary" disabled={loading} style={{ width: '100%', justifyContent: 'center' }}>
                    {loading ? <Loader2 className={styles.spin} /> : <DollarSign size={18} />}
                    <span>Submit Report \u0026 Distribute</span>
                </button>
            </form>
        </div>
    )
}
