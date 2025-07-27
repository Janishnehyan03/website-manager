const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function main() {
  // Seed Clients
  const client1 = await prisma.client.create({
    data: {
      name: "Alice Johnson",
      email: "alice.johnson@email.com",
      phone: "1234567890",
      company: "Johnson Tech Solutions",
      address: "123 First St, City, Country",
      projects: {
        create: [
          {
            title: "Website Revamp",
            description: "Revamping corporate website with modern design and tech stack.",
            startDate: new Date("2025-07-01"),
            deadline: new Date("2025-12-01"),
            status: "ACTIVE",
            budget: 12000,
            domainUrl: "https://johnsontech.com",
            techStack: ["React", "Node.js", "MongoDB"],
            priority: "HIGH",
            todos: {
              create: [
                {
                  title: "Setup project repo",
                  category: "DEVELOPMENT",
                  priority: "HIGH",
                  status: "DONE",
                  estimatedHours: 3,
                  actualHours: 2.5,
                  dueDate: new Date("2025-07-03"),
                  tags: ["git", "initial"],
                  complexity: "SIMPLE"
                },
                {
                  title: "Design homepage",
                  category: "DESIGN",
                  priority: "MEDIUM",
                  status: "IN_PROGRESS",
                  estimatedHours: 8,
                  tags: ["figma", "ui"],
                  complexity: "MEDIUM"
                }
              ]
            },
            fixedPayments: {
              create: [
                {
                  amount: 4000,
                  currency: "USD",
                  paymentTerms: "50% upfront, 50% after completion",
                  dueDate: new Date("2025-08-01"),
                  status: "PARTIAL"
                }
              ]
            },
            paymentHistory: {
              create: [
                {
                  amount: 2000,
                  paymentDate: new Date("2025-07-02"),
                  method: "Bank Transfer",
                  notes: "Upfront payment received",
                  invoiceNumber: "INV-1001"
                }
              ]
            }
          }
        ]
      }
    }
  });

  const client2 = await prisma.client.create({
    data: {
      name: "Bob Smith",
      email: "bob.smith@email.com",
      company: "Smith Innovations",
      address: "246 Second Ave, City, Country",
      projects: {
        create: [
          {
            title: "App Prototype",
            description: "Build a prototype for the new mobile app.",
            startDate: new Date("2025-07-15"),
            deadline: new Date("2025-09-30"),
            status: "PLANNING",
            budget: 6000,
            domainUrl: "https://smithinnovations.com/app",
            techStack: ["Flutter", "Firebase"],
            priority: "MEDIUM",
            todos: {
              create: [
                {
                  title: "Wireframe main screens",
                  category: "DESIGN",
                  priority: "MEDIUM",
                  status: "BACKLOG",
                  tags: ["wireframe"],
                  complexity: "SIMPLE"
                },
                {
                  title: "Setup CI/CD",
                  category: "DEPLOYMENT",
                  priority: "LOW",
                  status: "BACKLOG",
                  tags: ["ci", "cd"],
                  complexity: "MEDIUM"
                }
              ]
            },
            fixedPayments: {
              create: [
                {
                  amount: 3000,
                  currency: "USD",
                  paymentTerms: "milestone-based",
                  dueDate: new Date("2025-08-15"),
                  status: "PENDING"
                }
              ]
            }
          }
        ]
      }
    }
  });

  console.log('Seeded clients:', { client1, client2 });
}

main()
  .catch(e => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });