"use client"

import { useState } from "react"
import { toggleKYC } from "@/lib/actions/trust"
import { ShieldCheck, ShieldAlert, Loader2 } from "lucide-react"
import styles from "./KYC.module.css"

interface KYCToggleProps {
    initialStatus: boolean
}

export default function KYCToggle({ initialStatus }: KYCToggleProps) {
    const [status, setStatus] = useState(initialStatus)
    const [loading, setLoading] = useState(false)

    const handleToggle = async () => {
        setLoading(true)
        try {
            const user = await toggleKYC()
            setStatus(user.kycStatus)
        } catch (error) {
            console.error(error)
            alert("Failed to update verification status")
        } finally {
            setLoading(false)
        }
    }

    return (
        <div className={`${styles.card} glass ${status ? styles.verified : styles.unverified}`}>
            <div className={styles.header}>
                {status ? <ShieldCheck size={28} /> : <ShieldAlert size={28} />}
                <div>
                    <h3>{status ? "Verified Founder" : "Unverified Identity"}</h3>
                    <p>{status ? "Your identity is verified. You can launch fundraises." : "Verify your identity to unlock all features."}</p>
                </div>
            </div>

            <button
                onClick={handleToggle}
                disabled={loading}
                className={`btn ${status ? 'btn-secondary' : 'btn-primary'}`}
            >
                {loading ? <Loader2 className={styles.spin} size={18} /> : (status ? "Reset Verification" : "Verify Now (Mock)")}
            </button>
        </div>
    )
}
