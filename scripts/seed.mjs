// Standalone seed script for production
import 'dotenv/config';
import pg from 'pg';
import bcrypt from 'bcryptjs';

const { Pool } = pg;

const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
  ssl: process.env.DATABASE_URL?.includes('supabase') ? { rejectUnauthorized: false } : false,
});

async function seed() {
  const client = await pool.connect();
  
  try {
    console.log('🌱 Seeding database...');
    
    // Check if already seeded
    const { rows: existingUsers } = await client.query('SELECT id FROM users LIMIT 1');
    if (existingUsers.length > 0) {
      console.log('Database already seeded, skipping.');
      return;
    }

    const hashedPassword = await bcrypt.hash('admin123', 12);

    // Seed users
    await client.query(`
      INSERT INTO users (email, password, name, role) VALUES
      ('admin@attendify.com', $1, 'Sarah Johnson', 'admin'),
      ('manager@attendify.com', $1, 'Mike Chen', 'manager')
    `, [hashedPassword]);

    // Seed departments
    await client.query(`
      INSERT INTO departments (name, description) VALUES
      ('Engineering', 'Software development and technical operations'),
      ('Human Resources', 'People management and recruitment'),
      ('Marketing', 'Brand management and digital marketing'),
      ('Finance', 'Financial planning and accounting'),
      ('Operations', 'Business operations and logistics'),
      ('Sales', 'Client acquisition and revenue growth')
    `);

    const { rows: depts } = await client.query('SELECT id, name FROM departments');
    const deptMap = {};
    depts.forEach(d => deptMap[d.name] = d.id);

    // Seed employees
    const employees = [
      ['EMP-001', 'James', 'Wilson', 'james.wilson@company.com', '+1-555-0101', 'Senior Software Engineer', deptMap['Engineering'], '95000.00', '45.67', '2022-03-15'],
      ['EMP-002', 'Emily', 'Davis', 'emily.davis@company.com', '+1-555-0102', 'Product Manager', deptMap['Engineering'], '88000.00', '42.31', '2022-06-01'],
      ['EMP-003', 'Michael', 'Brown', 'michael.brown@company.com', '+1-555-0103', 'HR Manager', deptMap['Human Resources'], '75000.00', '36.06', '2021-11-20'],
      ['EMP-004', 'Sophia', 'Martinez', 'sophia.martinez@company.com', '+1-555-0104', 'Marketing Specialist', deptMap['Marketing'], '65000.00', '31.25', '2023-01-10'],
      ['EMP-005', 'Daniel', 'Anderson', 'daniel.anderson@company.com', '+1-555-0105', 'Financial Analyst', deptMap['Finance'], '78000.00', '37.50', '2022-08-22'],
      ['EMP-006', 'Olivia', 'Taylor', 'olivia.taylor@company.com', '+1-555-0106', 'Operations Manager', deptMap['Operations'], '82000.00', '39.42', '2021-05-15'],
      ['EMP-007', 'William', 'Thomas', 'william.thomas@company.com', '+1-555-0107', 'Sales Executive', deptMap['Sales'], '60000.00', '28.85', '2023-04-01'],
      ['EMP-008', 'Ava', 'Jackson', 'ava.jackson@company.com', '+1-555-0108', 'Frontend Developer', deptMap['Engineering'], '85000.00', '40.87', '2023-02-14'],
      ['EMP-009', 'Alexander', 'White', 'alexander.white@company.com', '+1-555-0109', 'Backend Developer', deptMap['Engineering'], '90000.00', '43.27', '2022-09-01'],
      ['EMP-010', 'Isabella', 'Harris', 'isabella.harris@company.com', '+1-555-0110', 'UX Designer', deptMap['Engineering'], '72000.00', '34.62', '2023-06-15'],
      ['EMP-011', 'Ethan', 'Clark', 'ethan.clark@company.com', '+1-555-0111', 'DevOps Engineer', deptMap['Engineering'], '92000.00', '44.23', '2022-01-10'],
      ['EMP-012', 'Mia', 'Lewis', 'mia.lewis@company.com', '+1-555-0112', 'Account Manager', deptMap['Sales'], '68000.00', '32.69', '2023-07-20'],
    ];

    for (const emp of employees) {
      await client.query(`
        INSERT INTO employees (employee_id, first_name, last_name, email, phone, position, department_id, base_salary, hourly_rate, hire_date, status, bank_account, tax_id, address)
        VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, 'active', $11, $12, $13)
      `, [...emp, `****${Math.floor(1000 + Math.random() * 9000)}`, `TAX-${Math.floor(100000 + Math.random() * 900000)}`, `${Math.floor(100 + Math.random() * 9900)} Main Street`]);
    }

    const { rows: allEmployees } = await client.query('SELECT id, base_salary, hourly_rate FROM employees');

    // Seed attendance for last 30 days
    const today = new Date();
    const statuses = ['present', 'absent', 'late', 'half_day', 'on_leave'];

    for (const emp of allEmployees) {
      for (let i = 1; i <= 30; i++) {
        const d = new Date(today);
        d.setDate(d.getDate() - i);
        if (d.getDay() === 0 || d.getDay() === 6) continue;

        const rand = Math.random();
        let status;
        if (rand < 0.75) status = 'present';
        else if (rand < 0.82) status = 'late';
        else if (rand < 0.88) status = 'half_day';
        else if (rand < 0.94) status = 'absent';
        else status = 'on_leave';

        const checkInHour = status === 'late' ? 9 + Math.floor(Math.random() * 2) : 8;
        const checkInMin = Math.floor(Math.random() * 60);
        const checkOutHour = status === 'half_day' ? 13 : 17 + Math.floor(Math.random() * 2);
        const checkOutMin = Math.floor(Math.random() * 60);
        const worked = status === 'absent' ? 0 : checkOutHour - checkInHour + (checkOutMin - checkInMin) / 60;
        const overtime = Math.max(0, worked - 8);

        const dateStr = d.toISOString().split('T')[0];
        const checkIn = status !== 'absent' && status !== 'on_leave' ? `${String(checkInHour).padStart(2, '0')}:${String(checkInMin).padStart(2, '0')}` : null;
        const checkOut = status !== 'absent' && status !== 'on_leave' ? `${String(checkOutHour).padStart(2, '0')}:${String(checkOutMin).padStart(2, '0')}` : null;

        await client.query(`
          INSERT INTO attendance (employee_id, date, check_in, check_out, status, hours_worked, overtime_hours)
          VALUES ($1, $2, $3, $4, $5, $6, $7)
        `, [emp.id, dateStr, checkIn, checkOut, status, worked.toFixed(2), overtime.toFixed(2)]);
      }
    }

    // Seed leave requests
    const leaveTypes = ['sick', 'casual', 'annual'];
    const leaveStatuses = ['pending', 'approved', 'rejected'];
    const reasons = ['Medical appointment', 'Family event', 'Personal reasons', 'Vacation trip', 'Moving house'];

    for (let i = 0; i < 8; i++) {
      const emp = allEmployees[Math.floor(Math.random() * allEmployees.length)];
      const startDate = new Date();
      startDate.setDate(startDate.getDate() + Math.floor(Math.random() * 30));
      const days = 1 + Math.floor(Math.random() * 5);
      const endDate = new Date(startDate);
      endDate.setDate(endDate.getDate() + days);

      await client.query(`
        INSERT INTO leave_requests (employee_id, leave_type, start_date, end_date, total_days, reason, status)
        VALUES ($1, $2, $3, $4, $5, $6, $7)
      `, [
        emp.id,
        leaveTypes[Math.floor(Math.random() * leaveTypes.length)],
        startDate.toISOString().split('T')[0],
        endDate.toISOString().split('T')[0],
        days,
        reasons[Math.floor(Math.random() * reasons.length)],
        leaveStatuses[Math.floor(Math.random() * leaveStatuses.length)]
      ]);
    }

    // Seed payroll
    const currentMonth = today.getMonth() + 1;
    const currentYear = today.getFullYear();

    for (const emp of allEmployees) {
      for (let m = 0; m < 2; m++) {
        let month = currentMonth - m;
        let year = currentYear;
        if (month <= 0) { month += 12; year -= 1; }

        const base = parseFloat(emp.base_salary);
        const monthly = base / 12;
        const workingDays = 22;
        const daysWorked = 18 + Math.floor(Math.random() * 5);
        const otHours = Math.floor(Math.random() * 20);
        const otPay = otHours * (emp.hourly_rate ? parseFloat(emp.hourly_rate) * 1.5 : 0);
        const bonus = Math.random() < 0.3 ? Math.floor(Math.random() * 2000) : 0;
        const tax = monthly * 0.15;
        const insurance = monthly * 0.05;
        const deductions = Math.floor(Math.random() * 500);
        const net = (monthly * daysWorked / workingDays) + otPay + bonus - tax - insurance - deductions;

        await client.query(`
          INSERT INTO payroll (employee_id, month, year, base_salary, working_days, days_worked, overtime_hours, overtime_pay, bonus, deductions, tax_amount, insurance_deduction, net_salary, status, paid_at)
          VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15)
        `, [
          emp.id, month, year, monthly.toFixed(2), workingDays, daysWorked,
          otHours.toFixed(2), otPay.toFixed(2), bonus.toFixed(2), deductions.toFixed(2),
          tax.toFixed(2), insurance.toFixed(2), net.toFixed(2),
          m === 0 ? 'draft' : 'paid', m === 1 ? new Date() : null
        ]);
      }
    }

    // Seed holidays
    await client.query(`
      INSERT INTO holidays (name, date, is_recurring) VALUES
      ('New Year''s Day', '${currentYear}-01-01', true),
      ('Martin Luther King Jr. Day', '${currentYear}-01-20', true),
      ('Presidents'' Day', '${currentYear}-02-17', true),
      ('Memorial Day', '${currentYear}-05-26', true),
      ('Independence Day', '${currentYear}-07-04', true),
      ('Labor Day', '${currentYear}-09-01', true),
      ('Thanksgiving Day', '${currentYear}-11-27', true),
      ('Christmas Day', '${currentYear}-12-25', true)
    `);

    console.log('✅ Seeding complete!');
  } finally {
    client.release();
    await pool.end();
  }
}

seed().catch(e => { console.error(e); process.exit(1); });
