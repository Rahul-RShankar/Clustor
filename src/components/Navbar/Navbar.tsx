"use client"

import Link from 'next/link'
import { useSession, signIn, signOut } from 'next-auth/react'
import { Rocket, User, LogOut, Menu, Bell } from 'lucide-react'
import styles from './Navbar.module.css'

export default function Navbar() {
    const { data: session } = useSession()

    return (
        <nav className={`${styles.nav} glass`}>
            <div className={`container ${styles.container}`}>
                <Link href="/" className={styles.logo}>
                    <Rocket size={24} className={styles.icon} />
                    <span>PreneurHub</span>
                </Link>

                <div className={styles.links}>
                    <Link href="/discover">Discover</Link>
                    <Link href="/projects">Projects</Link>
                </div>

                <div className={styles.actions}>
                    {session ? (
                        <>
                            <button className={styles.iconBtn}><Bell size={20} /></button>
                            <Link href={`/user/${session.user?.name}`} className={styles.profileLink}>
                                <User size={20} />
                                <span>{session.user?.name}</span>
                            </Link>
                            <button onClick={() => signOut()} className={styles.iconBtn} title="Sign Out">
                                <LogOut size={20} />
                            </button>
                        </>
                    ) : (
                        <>
                            <button onClick={() => signIn()} className="btn btn-outline">Log In</button>
                            <Link href="/auth/signup" className="btn btn-primary">Get Started</Link>
                        </>
                    )}
                </div>
            </div>
        </nav>
    )
}
