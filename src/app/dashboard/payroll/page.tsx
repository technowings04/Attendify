"use client";
import { useState, useEffect, useCallback } from "react";
import Header from "@/components/Header";
import { PageLoader } from "@/components/LoadingSpinner";
import StatusBadge from "@/components/StatusBadge";
import EmptyState from "@/components/EmptyState";
import Modal from "@/components/Modal";
import { DollarSign, Plus, Eye, Check, FileText, Download, TrendingUp } from "lucide-react";

interface PayrollRecord {
  id: number; employeeId: number; employeeName: string; employeeCode: string;
  position: string; month: number; year: number; baseSalary: string;
  workingDays: number; daysWorked: number; overtimeHours: string;
  overtimePay: string; bonus: string; deductions: string; taxAmount: string;
  insuranceDeduction: string; netSalary: string; status: string;
  paidAt: string | null; createdAt: string;
}

interface Employee { id: number; employeeId: string; firstName: string; lastName: string; baseSalary: string; hourlyRate: string | null; }

const monthNames = ["", "January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];

export default function PayrollPage() {
  const now = new Date();
  const [records, setRecords] = useState<PayrollRecord[]>([]);
  const [employees, setEmployees] = useState<Employee[]>([]);
  const [loading, setLoading] = useState(true);
  const [monthFilter, setMonthFilter] = useState(now.getMonth() + 1);
  const [yearFilter, setYearFilter] = useState(now.getFullYear());
  const [statusFilter, setStatusFilter] = useState("");
  const [showModal, setShowModal] = useState(false);
  const [showDetailModal, setShowDetailModal] = useState(false);
  const [selectedRecord, setSelectedRecord] = useState<PayrollRecord | null>(null);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState({
    employeeId: "", month: String(now.getMonth() + 1), year: String(now.getFullYear()),
    baseSalary: "", workingDays: "22", daysWorked: "22",
    overtimeHours: "0", overtimePay: "0", bonus: "0",
    deductions: "0", taxAmount: "0", insuranceDeduction: "0", netSalary: "0",
  });

  const fetchPayroll = useCallback(async () => {
    const params = new URLSearchParams();
    params.set("month", String(monthFilter));
    params.set("year", String(yearFilter));
    if (statusFilter) params.set("status", statusFilter);
    const res = await fetch(`/api/payroll?${params}`);
    const data = await res.json();
    setRecords(data);
    setLoading(false);
  }, [monthFilter, yearFilter, statusFilter]);

  useEffect(() => {
    fetchPayroll();
    fetch("/api/employees").then((r) => r.json()).then(setEmployees);
  }, [fetchPayroll]);

  const calcNet = (f: typeof form) => {
    const base = parseFloat(f.baseSalary) || 0;
    const monthly = base / 12;
    const daysWorked = parseInt(f.daysWorked) || 0;
    const workingDays = parseInt(f.workingDays) || 22;
    const otPay = parseFloat(f.overtimePay) || 0;
    const bonus = parseFloat(f.bonus) || 0;
    const ded = parseFloat(f.deductions) || 0;
    const tax = monthly * 0.15;
    const ins = monthly * 0.05;
    const net = (monthly * daysWorked / workingDays) + otPay + bonus - tax - ins - ded;
    return { taxAmount: tax.toFixed(2), insuranceDeduction: ins.toFixed(2), netSalary: net.toFixed(2) };
  };

  const handleEmployeeChange = (empId: string) => {
    const emp = employees.find((e) => e.id === parseInt(empId));
    if (emp) {
      const newForm = { ...form, employeeId: empId, baseSalary: emp.baseSalary };
      const calc = calcNet(newForm);
      setForm({ ...newForm, ...calc });
    } else {
      setForm({ ...form, employeeId: empId });
    }
  };

  const handleFormChange = (key: string, value: string) => {
    const newForm = { ...form, [key]: value };
    if (["baseSalary", "daysWorked", "workingDays", "overtimePay", "bonus", "deductions"].includes(key)) {
      const calc = calcNet(newForm);
      setForm({ ...newForm, ...calc });
    } else {
      setForm(newForm);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    await fetch("/api/payroll", {
      method: "POST", headers: { "Content-Type": "application/json" },
      body: JSON.stringify(form),
    });
    setShowModal(false);
    fetchPayroll();
    setSaving(false);
  };

  const handleStatusChange = async (id: number, status: string) => {
    setRecords((prev) => prev.map((r) => r.id === id ? { ...r, status } : r));
    await fetch(`/api/payroll/${id}`, {
      method: "PUT", headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status }),
    });
  };

  const totalNet = records.reduce((sum, r) => sum + parseFloat(r.netSalary), 0);
  const totalBase = records.reduce((sum, r) => sum + parseFloat(r.baseSalary), 0);
  const totalOT = records.reduce((sum, r) => sum + parseFloat(r.overtimePay || "0"), 0);
  const totalDeductions = records.reduce((sum, r) => sum + parseFloat(r.deductions || "0") + parseFloat(r.taxAmount || "0") + parseFloat(r.insuranceDeduction || "0"), 0);

  return (
    <>
      <Header title="Payroll" />
      <div className="p-4 sm:p-6 lg:p-8 animate-fade-in">
        {/* Toolbar */}
        <div className="flex flex-col sm:flex-row gap-3 mb-6">
          <select value={monthFilter} onChange={(e) => { setMonthFilter(parseInt(e.target.value)); setLoading(true); }}
            className="px-3 py-2.5 border border-gray-200 rounded-xl text-sm text-gray-700">
            {monthNames.slice(1).map((m, i) => <option key={i + 1} value={i + 1}>{m}</option>)}
          </select>
          <select value={yearFilter} onChange={(e) => { setYearFilter(parseInt(e.target.value)); setLoading(true); }}
            className="px-3 py-2.5 border border-gray-200 rounded-xl text-sm text-gray-700">
            {[now.getFullYear() - 1, now.getFullYear(), now.getFullYear() + 1].map((y) => <option key={y} value={y}>{y}</option>)}
          </select>
          <select value={statusFilter} onChange={(e) => { setStatusFilter(e.target.value); setLoading(true); }}
            className="px-3 py-2.5 border border-gray-200 rounded-xl text-sm text-gray-700">
            <option value="">All Statuses</option>
            <option value="draft">Draft</option>
            <option value="processed">Processed</option>
            <option value="paid">Paid</option>
          </select>
          <div className="sm:ml-auto">
            <button onClick={() => setShowModal(true)}
              className="flex items-center gap-2 px-4 py-2.5 bg-indigo-600 text-white text-sm font-medium rounded-xl hover:bg-indigo-700 transition-colors">
              <Plus className="w-4 h-4" /> Generate Payroll
            </button>
          </div>
        </div>

        {/* Summary Cards */}
        {!loading && records.length > 0 && (
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
            <div className="bg-white border border-gray-100 rounded-2xl p-4">
              <p className="text-xs text-gray-500 mb-1">Total Gross</p>
              <p className="text-xl font-bold text-gray-900">${totalBase.toLocaleString("en-US", { maximumFractionDigits: 0 })}</p>
            </div>
            <div className="bg-white border border-gray-100 rounded-2xl p-4">
              <p className="text-xs text-gray-500 mb-1">Overtime Pay</p>
              <p className="text-xl font-bold text-emerald-600">${totalOT.toLocaleString("en-US", { maximumFractionDigits: 0 })}</p>
            </div>
            <div className="bg-white border border-gray-100 rounded-2xl p-4">
              <p className="text-xs text-gray-500 mb-1">Total Deductions</p>
              <p className="text-xl font-bold text-red-600">${totalDeductions.toLocaleString("en-US", { maximumFractionDigits: 0 })}</p>
            </div>
            <div className="bg-indigo-50 border border-indigo-100 rounded-2xl p-4">
              <p className="text-xs text-indigo-500 mb-1">Net Payroll</p>
              <p className="text-xl font-bold text-indigo-700">${totalNet.toLocaleString("en-US", { maximumFractionDigits: 0 })}</p>
            </div>
          </div>
        )}

        {/* Table */}
        {loading ? <PageLoader /> : records.length === 0 ? (
          <EmptyState icon={DollarSign} title="No payroll records" description={`No payroll records for ${monthNames[monthFilter]} ${yearFilter}`}
            action={{ label: "Generate Payroll", onClick: () => setShowModal(true) }} />
        ) : (
          <div className="bg-white rounded-2xl border border-gray-100 overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="bg-gray-50/50">
                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Employee</th>
                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider hidden sm:table-cell">Days</th>
                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider hidden md:table-cell">Base</th>
                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider hidden lg:table-cell">OT Pay</th>
                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider hidden lg:table-cell">Deductions</th>
                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Net Salary</th>
                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Status</th>
                    <th className="px-4 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {records.map((rec) => (
                    <tr key={rec.id} className="hover:bg-gray-50/50 transition-colors">
                      <td className="px-4 py-3">
                        <p className="text-sm font-medium text-gray-900">{rec.employeeName}</p>
                        <p className="text-xs text-gray-500">{rec.employeeCode} · {rec.position}</p>
                      </td>
                      <td className="px-4 py-3 text-sm text-gray-600 hidden sm:table-cell">{rec.daysWorked}/{rec.workingDays}</td>
                      <td className="px-4 py-3 text-sm text-gray-600 hidden md:table-cell">${Number(rec.baseSalary).toLocaleString("en-US", { maximumFractionDigits: 0 })}</td>
                      <td className="px-4 py-3 text-sm text-gray-600 hidden lg:table-cell">${Number(rec.overtimePay || 0).toLocaleString("en-US", { maximumFractionDigits: 0 })}</td>
                      <td className="px-4 py-3 text-sm text-red-600 hidden lg:table-cell">
                        -${(Number(rec.deductions || 0) + Number(rec.taxAmount || 0) + Number(rec.insuranceDeduction || 0)).toLocaleString("en-US", { maximumFractionDigits: 0 })}
                      </td>
                      <td className="px-4 py-3 text-sm font-semibold text-gray-900">${Number(rec.netSalary).toLocaleString("en-US", { maximumFractionDigits: 2 })}</td>
                      <td className="px-4 py-3"><StatusBadge status={rec.status} /></td>
                      <td className="px-4 py-3">
                        <div className="flex items-center justify-end gap-1">
                          <button onClick={() => { setSelectedRecord(rec); setShowDetailModal(true); }}
                            className="p-1.5 text-gray-400 hover:text-indigo-600 hover:bg-indigo-50 rounded-lg transition-colors" title="View Details">
                            <Eye className="w-4 h-4" />
                          </button>
                          {rec.status === "draft" && (
                            <button onClick={() => handleStatusChange(rec.id, "processed")}
                              className="p-1.5 text-gray-400 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-colors" title="Process">
                              <FileText className="w-4 h-4" />
                            </button>
                          )}
                          {rec.status === "processed" && (
                            <button onClick={() => handleStatusChange(rec.id, "paid")}
                              className="p-1.5 text-gray-400 hover:text-emerald-600 hover:bg-emerald-50 rounded-lg transition-colors" title="Mark as Paid">
                              <Check className="w-4 h-4" />
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <div className="px-4 py-3 border-t border-gray-100 bg-gray-50/50 text-sm text-gray-500">
              {records.length} record{records.length !== 1 ? "s" : ""} · {monthNames[monthFilter]} {yearFilter}
            </div>
          </div>
        )}
      </div>

      {/* Generate Payroll Modal */}
      <Modal isOpen={showModal} onClose={() => setShowModal(false)} title="Generate Payroll" size="lg">
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Employee</label>
              <select value={form.employeeId} onChange={(e) => handleEmployeeChange(e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-xl text-sm" required>
                <option value="">Select employee</option>
                {employees.map((e) => <option key={e.id} value={e.id}>{e.firstName} {e.lastName}</option>)}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Month</label>
              <select value={form.month} onChange={(e) => handleFormChange("month", e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-xl text-sm">
                {monthNames.slice(1).map((m, i) => <option key={i + 1} value={i + 1}>{m}</option>)}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Year</label>
              <input type="number" value={form.year} onChange={(e) => handleFormChange("year", e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-xl text-sm" />
            </div>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Annual Salary ($)</label>
              <input type="number" step="0.01" value={form.baseSalary} onChange={(e) => handleFormChange("baseSalary", e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-xl text-sm" required />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Working Days</label>
              <input type="number" value={form.workingDays} onChange={(e) => handleFormChange("workingDays", e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-xl text-sm" required />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Days Worked</label>
              <input type="number" value={form.daysWorked} onChange={(e) => handleFormChange("daysWorked", e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-xl text-sm" required />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">OT Hours</label>
              <input type="number" step="0.01" value={form.overtimeHours} onChange={(e) => handleFormChange("overtimeHours", e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-xl text-sm" />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">OT Pay ($)</label>
              <input type="number" step="0.01" value={form.overtimePay} onChange={(e) => handleFormChange("overtimePay", e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-xl text-sm" />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Bonus ($)</label>
              <input type="number" step="0.01" value={form.bonus} onChange={(e) => handleFormChange("bonus", e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-xl text-sm" />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Deductions ($)</label>
              <input type="number" step="0.01" value={form.deductions} onChange={(e) => handleFormChange("deductions", e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-xl text-sm" />
            </div>
          </div>

          {/* Calculation summary */}
          <div className="bg-gray-50 rounded-xl p-4">
            <h4 className="text-sm font-medium text-gray-700 mb-2">Payroll Summary</h4>
            <div className="grid grid-cols-2 gap-2 text-sm">
              <span className="text-gray-500">Tax (15%)</span>
              <span className="text-right font-medium">${Number(form.taxAmount).toLocaleString()}</span>
              <span className="text-gray-500">Insurance (5%)</span>
              <span className="text-right font-medium">${Number(form.insuranceDeduction).toLocaleString()}</span>
              <span className="text-gray-700 font-semibold border-t border-gray-200 pt-2">Net Salary</span>
              <span className="text-right font-bold text-indigo-600 border-t border-gray-200 pt-2">${Number(form.netSalary).toLocaleString()}</span>
            </div>
          </div>

          <div className="flex gap-3 pt-2">
            <button type="button" onClick={() => setShowModal(false)}
              className="flex-1 px-4 py-2.5 border border-gray-300 text-gray-700 text-sm font-medium rounded-xl hover:bg-gray-50">Cancel</button>
            <button type="submit" disabled={saving}
              className="flex-1 px-4 py-2.5 bg-indigo-600 text-white text-sm font-medium rounded-xl hover:bg-indigo-700 disabled:opacity-50">
              {saving ? "Generating..." : "Generate Payslip"}
            </button>
          </div>
        </form>
      </Modal>

      {/* Payroll Detail Modal */}
      <Modal isOpen={showDetailModal} onClose={() => setShowDetailModal(false)} title="Payslip Details" size="md">
        {selectedRecord && (
          <div className="space-y-4">
            <div className="flex items-center justify-between pb-4 border-b border-gray-100">
              <div>
                <h3 className="text-lg font-semibold text-gray-900">{selectedRecord.employeeName}</h3>
                <p className="text-sm text-gray-500">{selectedRecord.employeeCode} · {selectedRecord.position}</p>
              </div>
              <StatusBadge status={selectedRecord.status} />
            </div>
            <div className="text-center py-2">
              <p className="text-sm text-gray-500">{monthNames[selectedRecord.month]} {selectedRecord.year}</p>
            </div>
            <div className="space-y-2">
              {[
                ["Base Salary (Monthly)", `$${Number(selectedRecord.baseSalary).toLocaleString()}`],
                ["Days Worked", `${selectedRecord.daysWorked} / ${selectedRecord.workingDays}`],
                ["Overtime Hours", `${selectedRecord.overtimeHours}h`],
                ["Overtime Pay", `+$${Number(selectedRecord.overtimePay || 0).toLocaleString()}`],
                ["Bonus", `+$${Number(selectedRecord.bonus || 0).toLocaleString()}`],
              ].map(([label, val]) => (
                <div key={label} className="flex justify-between text-sm">
                  <span className="text-gray-500">{label}</span>
                  <span className="font-medium text-gray-900">{val}</span>
                </div>
              ))}
              <div className="border-t border-gray-100 pt-2">
                {[
                  ["Tax", `-$${Number(selectedRecord.taxAmount || 0).toLocaleString()}`],
                  ["Insurance", `-$${Number(selectedRecord.insuranceDeduction || 0).toLocaleString()}`],
                  ["Other Deductions", `-$${Number(selectedRecord.deductions || 0).toLocaleString()}`],
                ].map(([label, val]) => (
                  <div key={label} className="flex justify-between text-sm py-0.5">
                    <span className="text-gray-500">{label}</span>
                    <span className="font-medium text-red-600">{val}</span>
                  </div>
                ))}
              </div>
              <div className="border-t-2 border-gray-200 pt-3 flex justify-between">
                <span className="text-base font-semibold text-gray-900">Net Salary</span>
                <span className="text-xl font-bold text-indigo-600">${Number(selectedRecord.netSalary).toLocaleString()}</span>
              </div>
            </div>
          </div>
        )}
      </Modal>
    </>
  );
}
