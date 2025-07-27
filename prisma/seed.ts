import { PrismaClient, ProjectStatus, TodoStatus, TodoCategory, Priority, Complexity, PaymentStatus } from '@prisma/client'

const prisma = new PrismaClient()

async function main() {
  // Create a client
  const client = await prisma.client.create({
    data: {
      name: 'Acme Corporation',
      email: 'contact@acme.com',
      phone: '+1234567890',
      company: 'Acme Corporation',
      address: '123 Acme St, Example City',
      projects: {
        create: [
          {
            title: 'Website Redesign',
            description: 'Redesign the corporate website for better UX.',
            startDate: new Date('2025-06-01'),
            deadline: new Date('2025-09-01'),
            status: ProjectStatus.ACTIVE,
            budget: 15000,
            domainUrl: 'https://acme.com',
            techStack: ['Next.js', 'Prisma', 'Supabase'],
            priority: Priority.HIGH,
            todos: {
              create: [
                {
                  title: 'Setup project repo',
                  description: 'Initialize GitHub repository and setup CI/CD.',
                  category: TodoCategory.DEVELOPMENT,
                  priority: Priority.HIGH,
                  status: TodoStatus.DONE,
                  estimatedHours: 4,
                  actualHours: 3.5,
                  assignee: 'jane.doe',
                  dependencies: [],
                  dueDate: new Date('2025-06-05'),
                  tags: ['setup', 'github', 'ci'],
                  complexity: Complexity.SIMPLE,
                  subTodos: {
                    create: [
                      {
                        title: 'Setup GitHub Actions',
                        category: TodoCategory.DEVELOPMENT,
                        status: TodoStatus.DONE,
                        priority: Priority.MEDIUM,
                        complexity: Complexity.SIMPLE,
                        dependencies: [],
                        tags: ['ci'],
                        estimatedHours: 2,
                        actualHours: 2,
                        dueDate: new Date('2025-06-05'),
                        projectId: '1' // Replace '1' with the correct project ID if needed
                      }
                    ]
                  }
                },
                {
                  title: 'Design Homepage',
                  category: TodoCategory.DESIGN,
                  status: TodoStatus.IN_PROGRESS,
                  priority: Priority.URGENT,
                  estimatedHours: 12,
                  tags: ['design', 'homepage'],
                  complexity: Complexity.COMPLEX,
                  dependencies: [],
                  dueDate: new Date('2025-07-01')
                }
              ]
            },
            fixedPayments: {
              create: [
                {
                  amount: 5000,
                  currency: 'USD',
                  paymentTerms: 'Advance',
                  dueDate: new Date('2025-06-10'),
                  status: PaymentStatus.PAID,
                  paymentHistories: {
                    create: [
                      {
                        amount: 5000,
                        paymentDate: new Date('2025-06-09'),
                        method: 'Bank Transfer',
                        notes: 'Advance payment received.',
                        invoiceNumber: 'INV-2025-001',
                        projectId: '1' // Replace '1' with the correct project ID if needed
                      }
                    ]
                  }
                }
              ]
            },
            paymentHistory: {
              create: [
                {
                  amount: 2000,
                  paymentDate: new Date('2025-07-10'),
                  method: 'Credit Card',
                  notes: 'Second milestone payment',
                  invoiceNumber: 'INV-2025-002'
                }
              ]
            }
          }
        ]
      }
    }
  })

  console.log('Seeded client:', client)
}

main()
  .catch((e) => {
    console.error(e)
    process.exit(1)
  })
  .finally(async () => {
    await prisma.$disconnect()
  })