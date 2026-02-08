const { PrismaClient } = require('@prisma/client')
const prisma = new PrismaClient()

async function main() {
    console.log('Cleaning database...')
    await prisma.transaction.deleteMany()
    await prisma.wallet.deleteMany()
    await prisma.revenueReport.deleteMany()
    await prisma.contribution.deleteMany()
    await prisma.fundraise.deleteMany()
    await prisma.comment.deleteMany()
    await prisma.projectLike.deleteMany()
    await prisma.projectCommit.deleteMany()
    await prisma.tag.deleteMany()
    await prisma.project.deleteMany()
    await prisma.follower.deleteMany()
    await prisma.user.deleteMany()

    console.log('Seeding demo data...')

    // Create Users
    const ruday = await prisma.user.create({
        data: {
            email: 'ruday@example.com',
            username: 'ruday',
            name: 'Ruday Patel',
            role: 'FOUNDER',
            kycStatus: true,
            bio: 'Building the future of founder trust.'
        }
    })

    const alice = await prisma.user.create({
        data: {
            email: 'alice@example.com',
            username: 'alice',
            name: 'Alice Backer',
            role: 'BACKER',
            kycStatus: true,
            bio: 'Angel investor curious about transparent startups.'
        }
    })

    // Create Project
    const project = await prisma.project.create({
        data: {
            ownerId: ruday.id,
            title: 'PreneurHub',
            description: 'The trust-first platform for founders. We are building the GitHub for startups where progress is versioned and funding is fair.',
            category: 'Fintech',
            status: 'MVP',
            visibility: 'PUBLIC'
        }
    })

    // Create Tags
    await prisma.tag.create({
        data: {
            name: 'NextJS',
            projectId: project.id
        }
    })

    // Create Commits
    await prisma.projectCommit.createMany({
        data: [
            {
                projectId: project.id,
                message: 'Initial project setup',
                content: 'Configured Next.js, Prisma, and internal design system.',
                createdAt: new Date(Date.now() - 10 * 24 * 60 * 60 * 1000)
            },
            {
                projectId: project.id,
                message: 'Integrated Payout Engine',
                content: 'Calculated proportional shares for backers based on revenue delta.',
                createdAt: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000)
            }
        ]
    })

    // Create Fundraise
    const fundraise = await prisma.fundraise.create({
        data: {
            projectId: project.id,
            targetAmount: 10000,
            profitSharePercent: 20,
            returnCap: 2.5,
            durationMonths: 12,
            status: 'ACTIVE'
        }
    })

    // Create Contribution
    await prisma.contribution.create({
        data: {
            userId: alice.id,
            fundraiseId: fundraise.id,
            amount: 2500,
            status: 'ESCROW'
        }
    })

    console.log('Seeding complete!')
}

main()
    .catch((e) => {
        console.error(e)
        process.exit(1)
    })
    .finally(async () => {
        await prisma.$disconnect()
    })
