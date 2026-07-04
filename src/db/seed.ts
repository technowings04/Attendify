import "dotenv/config";
import { db, pool } from "./index";
import { users, departments, employees, attendance, leaveRequests, payroll, holidays } from "./schema";
import bcrypt from "bcryptjs";
import { eq } from "drizzle-orm";

async function seed() {
  console.log("🌱 Seeding database...");

  // Check if already seeded
  const existingUsers = await db.select().from(users).limit(1);
  if (existingUsers.length > 0) {
    console.log("Database already seeded, skipping.");
    return;
  }

  // Seed admin user
  const hashedPassword = await bcrypt.hash("admin123", 12);
  await db.insert(users).values([
    { email: "admin@attendify.com", password: hashedPassword, name: "Sarah Johnson", role: "admin" },
    { email: "manager@attendify.com", password: hashedPassword, name: "Mike Chen", role: "manager" },
  ]);

  // Seed departments
  const deptValues = [
    { name: "Engineering", description: "Software development and technical operations" },
    { name: "Human Resources", description: "People management and recruitment" },
    { name: "Marketing", description: "Brand management and digital marketing" },
    { name: "Finance", description: "Financial planning and accounting" },
    { name: "Operations", description: "Business operations and logistics" },
    { name: "Sales", description: "Client acquisition and revenue growth" },
  ];
  await db.insert(departments).values(deptValues);

  const depts = await db.select().from(departments);
  const deptMap: Record<string, number> = {};
  for (const d of depts) deptMap[d.name] = d.id;

  // Seed employees
  const employeeData = [
    { employeeId: "EMP-001", firstName: "James", lastName: "Wilson", email: "james.wilson@company.com", phone: "+1-555-0101", position: "Senior Software Engineer", departmentId: deptMap["Engineering"], baseSalary: "95000.00", hourlyRate: "45.67", hireDate: "2022-03-15" },
    { employeeId: "EMP-002", firstName: "Emily", lastName: "Davis", email: "emily.davis@company.com", phone: "+1-555-0102", position: "Product Manager", departmentId: deptMap["Engineering"], baseSalary: "88000.00", hourlyRate: "42.31", hireDate: "2022-06-01" },
    { employeeId: "EMP-003", firstName: "Michael", lastName: "Brown", email: "michael.brown@company.com", phone: "+1-555-0103", position: "HR Manager", departmentId: deptMap["Human Resources"], baseSalary: "75000.00", hourlyRate: "36.06", hireDate: "2021-11-20" },
    { employeeId: "EMP-004", firstName: "Sophia", lastName: "Martinez", email: "sophia.martinez@company.com", phone: "+1-555-0104", position: "Marketing Specialist", departmentId: deptMap["Marketing"], baseSalary: "65000.00", hourlyRate: "31.25", hireDate: "2023-01-10" },
    { employeeId: "EMP-005", firstName: "Daniel", lastName: "Anderson", email: "daniel.anderson@company.com", phone: "+1-555-0105", position: "Financial Analyst", departmentId: deptMap["Finance"], baseSalary: "78000.00", hourlyRate: "37.50", hireDate: "2022-08-22" },
    { employeeId: "EMP-006", firstName: "Olivia", lastName: "Taylor", email: "olivia.taylor@company.com", phone: "+1-555-0106", position: "Operations Manager", departmentId: deptMap["Operations"], baseSalary: "82000.00", hourlyRate: "39.42", hireDate: "2021-05-15" },
    { employeeId: "EMP-007", firstName: "William", lastName: "Thomas", email: "william.thomas@company.com", phone: "+1-555-0107", position: "Sales Executive", departmentId: deptMap["Sales"], baseSalary: "60000.00", hourlyRate: "28.85", hireDate: "2023-04-01" },
    { employeeId: "EMP-008", firstName: "Ava", lastName: "Jackson", email: "ava.jackson@company.com", phone: "+1-555-0108", position: "Frontend Developer", departmentId: deptMap["Engineering"], baseSalary: "85000.00", hourlyRate: "40.87", hireDate: "2023-02-14" },
    { employeeId: "EMP-009", firstName: "Alexander", lastName: "White", email: "alexander.white@company.com", phone: "+1-555-0109", position: "Backend Developer", departmentId: deptMap["Engineering"], baseSalary: "90000.00", hourlyRate: "43.27", hireDate: "2022-09-01" },
    { employeeId: "EMP-010", firstName: "Isabella", lastName: "Harris", email: "isabella.harris@company.com", phone: "+1-555-0110", position: "UX Designer", departmentId: deptMap["Engineering"], baseSalary: "72000.00", hourlyRate: "34.62", hireDate: "2023-06-15" },
    { employeeId: "EMP-011", firstName: "Ethan", lastName: "Clark", email: "ethan.clark@company.com", phone: "+1-555-0111", position: "DevOps Engineer", departmentId: deptMap["Engineering"], baseSalary: "92000.00", hourlyRate: "44.23", hireDate: "2022-01-10" },
    { employeeId: "EMP-012", firstName: "Mia", lastName: "Lewis", email: "mia.lewis@company.com", phone: "+1-555-0112", position: "Account Manager", departmentId: deptMap["Sales"], baseSalary: "68000.00", hourlyRate: "32.69", hireDate: "2023-07-20" },
  ];

  for (const emp of employeeData) {
    await db.insert(employees).values({
      ...emp,
      status: "active",
      bankAccount: `****${Math.floor(1000 + Math.random() * 9000)}`,
      taxId: `TAX-${Math.floor(100000 + Math.random() * 900000)}`,
      address: `${Math.floor(100 + Math.random() * 9900)} Main Street, Suite ${Math.floor(1 + Math.random() * 500)}`,
    });
  }

  const allEmployees = await db.select().from(employees);

  // Seed attendance for last 30 days
  const today = new Date();
  const statuses: Array<"present" | "absent" | "late" | "half_day" | "on_leave"> = ["present", "absent", "late", "half_day", "on_leave"];

  for (const emp of allEmployees) {
    for (let i = 1; i <= 30; i++) {
      const d = new Date(today);
      d.setDate(d.getDate() - i);
      if (d.getDay() === 0 || d.getDay() === 6) continue; // Skip weekends

      const rand = Math.random();
      let status: "present" | "absent" | "late" | "half_day" | "on_leave";
      if (rand < 0.75) status = "present";
      else if (rand < 0.82) status = "late";
      else if (rand < 0.88) status = "half_day";
      else if (rand < 0.94) status = "absent";
      else status = "on_leave";

      const checkInHour = status === "late" ? 9 + Math.floor(Math.random() * 2) : 8 + Math.floor(Math.random() * 1);
      const checkInMin = Math.floor(Math.random() * 60);
      const checkOutHour = status === "half_day" ? 13 : 17 + Math.floor(Math.random() * 2);
      const checkOutMin = Math.floor(Math.random() * 60);
      const worked = status === "absent" ? 0 : checkOutHour - checkInHour + (checkOutMin - checkInMin) / 60;
      const overtime = Math.max(0, worked - 8);

      if (status !== "absent" && status !== "on_leave") {
        await db.insert(attendance).values({
          employeeId: emp.id,
          date: d.toISOString().split("T")[0],
          checkIn: `${String(checkInHour).padStart(2, "0")}:${String(checkInMin).padStart(2, "0")}`,
          checkOut: `${String(checkOutHour).padStart(2, "0")}:${String(checkOutMin).padStart(2, "0")}`,
          status,
          hoursWorked: worked.toFixed(2),
          overtimeHours: overtime.toFixed(2),
        });
      } else {
        await db.insert(attendance).values({
          employeeId: emp.id,
          date: d.toISOString().split("T")[0],
          status,
          hoursWorked: "0",
          overtimeHours: "0",
        });
      }
    }
  }

  // Seed leave requests
  const leaveTypes: Array<"sick" | "casual" | "annual"> = ["sick", "casual", "annual"];
  const leaveStatuses: Array<"pending" | "approved" | "rejected"> = ["pending", "approved", "rejected"];
  for (let i = 0; i < 8; i++) {
    const emp = allEmployees[Math.floor(Math.random() * allEmployees.length)];
    const startDate = new Date();
    startDate.setDate(startDate.getDate() + Math.floor(Math.random() * 30));
    const days = 1 + Math.floor(Math.random() * 5);
    const endDate = new Date(startDate);
    endDate.setDate(endDate.getDate() + days);
    await db.insert(leaveRequests).values({
      employeeId: emp.id,
      leaveType: leaveTypes[Math.floor(Math.random() * leaveTypes.length)],
      startDate: startDate.toISOString().split("T")[0],
      endDate: endDate.toISOString().split("T")[0],
      totalDays: days,
      reason: ["Medical appointment", "Family event", "Personal reasons", "Vacation trip", "Moving house"][Math.floor(Math.random() * 5)],
      status: leaveStatuses[Math.floor(Math.random() * leaveStatuses.length)],
    });
  }

  // Seed payroll for last 2 months
  const currentMonth = today.getMonth() + 1;
  const currentYear = today.getFullYear();
  for (const emp of allEmployees) {
    for (let m = 0; m < 2; m++) {
      let month = currentMonth - m;
      let year = currentYear;
      if (month <= 0) { month += 12; year -= 1; }
      const base = parseFloat(emp.baseSalary);
      const monthly = base / 12;
      const workingDays = 22;
      const daysWorked = 18 + Math.floor(Math.random() * 5);
      const otHours = Math.floor(Math.random() * 20);
      const otPay = otHours * (emp.hourlyRate ? parseFloat(emp.hourlyRate) * 1.5 : 0);
      const bonus = Math.random() < 0.3 ? Math.floor(Math.random() * 2000) : 0;
      const tax = monthly * 0.15;
      const insurance = monthly * 0.05;
      const deductions = Math.floor(Math.random() * 500);
      const net = (monthly * daysWorked / workingDays) + otPay + bonus - tax - insurance - deductions;
      await db.insert(payroll).values({
        employeeId: emp.id,
        month,
        year,
        baseSalary: monthly.toFixed(2),
        workingDays,
        daysWorked,
        overtimeHours: otHours.toFixed(2),
        overtimePay: otPay.toFixed(2),
        bonus: bonus.toFixed(2),
        deductions: deductions.toFixed(2),
        taxAmount: tax.toFixed(2),
        insuranceDeduction: insurance.toFixed(2),
        netSalary: net.toFixed(2),
        status: m === 0 ? "draft" : "paid",
        paidAt: m === 1 ? new Date() : null,
      });
    }
  }

  // Seed holidays
  await db.insert(holidays).values([
    { name: "New Year's Day", date: `${currentYear}-01-01`, isRecurring: true },
    { name: "Martin Luther King Jr. Day", date: `${currentYear}-01-20`, isRecurring: true },
    { name: "Presidents' Day", date: `${currentYear}-02-17`, isRecurring: true },
    { name: "Memorial Day", date: `${currentYear}-05-26`, isRecurring: true },
    { name: "Independence Day", date: `${currentYear}-07-04`, isRecurring: true },
    { name: "Labor Day", date: `${currentYear}-09-01`, isRecurring: true },
    { name: "Thanksgiving Day", date: `${currentYear}-11-27`, isRecurring: true },
    { name: "Christmas Day", date: `${currentYear}-12-25`, isRecurring: true },
  ]);

  console.log("✅ Seeding complete!");
}

seed().then(() => pool.end()).catch((e) => { console.error(e); pool.end(); process.exit(1); });
