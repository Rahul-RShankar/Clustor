import { getServerSession } from "next-auth"
import { authOptions } from "@/lib/auth"
import { getWalletData } from "@/lib/actions/payouts"
import { Wallet, ArrowUpRight, ArrowDownLeft, DollarSign, History } from "lucide-react"
import KYCToggle from "@/components/KYC/KYCToggle"
import styles from "./Wallet.module.css"

export default async function WalletPage() {
    const session = await getServerSession(authOptions)
    if (!session) return <div>Unauthorized</div>

    const wallet = await getWalletData()

    return (
        <div className={`container ${styles.container}`}>
            <header className={styles.header}>
                <div className={styles.balanceCard}>
                    <div className={styles.headerTop}>
                        <div className={styles.iconWrapper}>
                            <Wallet size={24} />
                        </div>
                        <span>Current Balance</span>
                    </div>
                    <h1 className={styles.balance}>${wallet.balance.toLocaleString()}</h1>
                    <div className={styles.actions}>
                        <button className="btn btn-primary">Withdraw Funds</button>
                        <button className={`${styles.secondaryBtn} glass`}>Add Funds</button>
                    </div>
                </div>
            </header>

            <div style={{ maxWidth: '1000px', margin: '0 auto' }}>
                <KYCToggle initialStatus={!!(wallet as any).user?.kycStatus} />
            </div>

            <section className={styles.historySection}>
                <div className={styles.sectionHeader}>
                    <History size={20} />
                    <h2>Transaction History</h2>
                </div>

                <div className={`${styles.historyCard} glass`}>
                    {wallet.transactions.length === 0 ? (
                        <p className={styles.empty}>No transactions yet.</p>
                    ) : (
                        <table className={styles.table}>
                            <thead>
                                <tr>
                                    <th>Description</th>
                                    <th>Type</th>
                                    <th>Amount</th>
                                    <th>Date</th>
                                </tr>
                            </thead>
                            <tbody>
                                {wallet.transactions.map((tx: any) => (
                                    <tr key={tx.id}>
                                        <td className={styles.desc}>{tx.description}</td>
                                        <td className={styles.type}>
                                            <span className={tx.type === 'CREDIT' ? styles.credit : styles.debit}>
                                                {tx.type === 'CREDIT' ? <ArrowDownLeft size={14} /> : <ArrowUpRight size={14} />}
                                                {tx.type}
                                            </span>
                                        </td>
                                        <td className={tx.type === 'CREDIT' ? styles.amountPositive : styles.amountNegative}>
                                            {tx.type === 'CREDIT' ? '+' : '-'}${tx.amount.toLocaleString()}
                                        </td>
                                        <td className={styles.date}>{new Date(tx.createdAt).toLocaleDateString()}</td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    )}
                </div>
            </section>
        </div>
    )
}
