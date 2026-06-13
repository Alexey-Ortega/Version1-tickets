import { PrismaClient } from '@prisma/client'
import { PrismaBetterSqlite3 } from '@prisma/adapter-better-sqlite3'
import bcrypt from 'bcryptjs'

const adapter = new PrismaBetterSqlite3({
  url: process.env.DATABASE_URL ?? "file:./dev.db",
})
const prisma = new PrismaClient({ adapter })

async function main() {
  console.log('Seeding database...')

  // Create technician
  const hashedPassword = await bcrypt.hash('admin123', 10)
  
  const techUser = await prisma.user.upsert({
    where: { email: 'admin@soportevivo.local' },
    update: {},
    create: {
      email: 'admin@soportevivo.local',
      name: 'Admin Soporte',
      hashedPassword,
      role: 'TECHNICIAN',
    },
  })
  
  console.log(`Technician created/updated: ${techUser.email}`)

  // Create normal test user (role USER) - for cybersecurity testing as "normal user"
  // This user does NOT have a password (only TECHNICIANs can login via the credentials provider)
  const normalUser = await prisma.user.upsert({
    where: { email: 'usuario@soportevivo.local' },
    update: {},
    create: {
      email: 'usuario@soportevivo.local',
      name: 'Usuario Normal',
      role: 'USER',
    },
  })
  console.log(`Normal test user created/updated: ${normalUser.email}`)

  // Create categories
  const categories = [
    { name: 'Hardware', color: '#64748b', icon: 'monitor' },
    { name: 'Software', color: '#3b82f6', icon: 'code' },
    { name: 'Red/Internet', color: '#10b981', icon: 'wifi' },
    { name: 'Email', color: '#f59e0b', icon: 'mail' },
    { name: 'Impresora', color: '#6366f1', icon: 'printer' },
    { name: 'Otro', color: '#8b5cf6', icon: 'help-circle' },
  ]

  for (const cat of categories) {
    await prisma.category.upsert({
      where: { name: cat.name },
      update: {},
      create: cat,
    })
  }
  console.log('Categories seeded successfully')
}

main()
  .then(async () => {
    await prisma.$disconnect()
  })
  .catch(async (e) => {
    console.error(e)
    await prisma.$disconnect()
    process.exit(1)
  })
