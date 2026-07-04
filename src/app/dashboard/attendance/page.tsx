"use client";
import { useState, useEffect, useCallback } from "react";
import Header from "@/components/Header";
import { PageLoader } from "@/components/LoadingSpinner";
import StatusBadge from "@/components/StatusBadge";
import EmptyState from "@/components/EmptyState";
import Modal from "@/components/Modal";
import { Clock, Plus, Search, Edit2, Trash2, Calendar, Filter } from "lucide-react";

interface AttendanceRecord {
  id: number; employeeId: number; employeeName: string; employeeCode: string;
  position: string; date: string; checkIn: string | null; checkOut: string | null;
  status: string; hoursWorked: string | null; overtimeHours: string | null; notes: string | null;
}

interface Employee { id: number; employeeId: string; firstName: string; lastName: string; }

export default function AttendancePage() {
  const [records, setRecords] = useState<AttendanceRecord[]>([]);
  const [employees, setEmployees] = useState<Employee[]>([]);
  const [loading, setLoading] = useState(true);
  const [dateFilter, setDateFilter] = useState(new Date().toISOString().split("T")[0]);
  const [showModal, setShowModal] = useState(false);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState({
    employeeId: "", date: new Date().toISOString().split("T")[0],
    checkIn: "09:00", checkOut: "17:00", status: "present" as string,
    hoursWorked: "8", overtimeHours: "0", notes: "",
  });

  const fetchAttendance = useCallback(async () => {
    const res = await fetch(`/api/attendance?date=${dateFilter}`);
    const data = await res.json();
    setRecords(data);
    setLoading(false);
  }, [dateFilter]);

  useEffect(() => {
    fetchAttendance();
    fetch("/api/employees").then((r) => r.json()).then(setEmployees);
  }, [fetchAttendance]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    await fetch("/api/attendance", {
      method: "POST", headers: { "Content-Type": "application/json" },
      body: JSON.stringify(form),
    });
    setShowModal(false);
    fetchAttendance();
    setSaving(false);
  };

  const handleDelete = async (id: number) => {
    if (!confirm("Delete this attendance record?")) return;
    await fetch(`/api/attendance/${id}`, { method: "DELETE" });
    setRecords((prev) => prev.filter((r) => r.id !== id));
  };

  const changeDate = (days: number) => {
    const d = new Date(dateFilter);
    d.setDate(d.getDate() + days);
    setDateFilter(d.toISOString().split("T")[0]);
    setLoading(true);
  };

  return (
    <>
      <Header title="Attendance" />
      <div className="p-4 sm:p-6 lg:p-8 animate-fade-in">
        {/* Toolbar */}
        <div className="flex flex-col sm:flex-row gap-3 mb-6">
          <div className="flex items-center gap-2 bg-white border border-gray-200 rounded-xl px-2">
            <button onClick={() => changeDate(-1)} className="p-2 text-gray-400 hover:text-gray-600">←</button>
            <input type="date" value={dateFilter} onChange={(e) => { setDateFilter(e.target.value); setLoading(true); }}
              className="px-2 py-2 text-sm border-0 focus:ring-0 text-gray-700" />
            <button onClick={() => changeDate(1)} className="p-2 text-gray-400 hover:text-gray-600">→</button>
          </div>
          <button onClick={() => { setDateFilter(new Date().toISOString().split("T")[0]); setLoading(true); }}
            className="px-3 py-2 border border-gray-200 rounded-xl text-sm text-gray-600 hover:bg-gray-50">Today</button>
          <div className="ml-auto">
            <button onClick={() => setShowModal(true)}
              className="flex items-center gap-2 px-4 py-2.5 bg-indigo-600 text-white text-sm font-medium rounded-xl hover:bg-indigo-700 transition-colors">
              <Plus className="w-4 h-4" /> Mark Attendance
            </button>
          </div>
        </div>

        {/* Summary Cards */}
        {!loading && records.length > 0 && (
          <div className="grid grid-cols-2 sm:grid-cols-5 gap-3 mb-6">
            {[
              { label: "Present", count: records.filter((r) => r.status === "present").length, color: "bg-emerald-50 text-emerald-700" },
              { label: "Late", count: records.filter((r) => r.status === "late").length, color: "bg-orange-50 text-orange-700" },
              { label: "Half Day", count: records.filter((r) => r.status === "half_day").length, color: "bg-amber-50 text-amber-700" },
              { label: "Absent", count: records.filter((r) => r.status === "absent").length, color: "bg-red-50 text-red-700" },
              { label: "On Leave", count: records.filter((r) => r.status === "on_leave").length, color: "bg-blue-50 text-blue-700" },
            ].map((s) => (
              <div key={s.label} className={`${s.color} rounded-xl p-3 text-center`}>
                <p className="text-2xl font-bold">{s.count}</p>
                <p className="text-xs font-medium">{s.label}</p>
              </div>
            ))}
          </div>
        )}

        {/* Table */}
        {loading ? <PageLoader /> : records.length === 0 ? (
          <EmptyState icon={Clock} title="No attendance records" description={`No attendance records for ${new Date(dateFilter + "T00:00:00").toLocaleDateString("en-US", { weekday: "long", month: "long", day: "numeric", year: "numeric" })}`}
            action={{ label: "Mark Attendance", onClick: () => setShowModal(true) }} />
        ) : (
          <div className="bg-white rounded-2xl border border-gray-100 overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="bg-gray-50/50">
                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Employee</th>
                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider hidden sm:table-cell">Check In</th>
                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider hidden sm:table-cell">Check Out</th>
                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Status</th>
                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider hidden md:table-cell">Hours</th>
                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider hidden lg:table-cell">Overtime</th>
                    <th className="px-4 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {records.map((rec) => (
                    <tr key={rec.id} className="hover:bg-gray-50/50 transition-colors">
                      <td className="px-4 py-3">
                        <p className="text-sm font-medium text-gray-900">{rec.employeeName}</p>
                        <p className="text-xs text-gray-500">{rec.employeeCode}</p>
                      </td>
                      <td className="px-4 py-3 text-sm text-gray-600 hidden sm:table-cell font-mono">{rec.checkIn || "—"}</td>
                      <td className="px-4 py-3 text-sm text-gray-600 hidden sm:table-cell font-mono">{rec.checkOut || "—"}</td>
                      <td className="px-4 py-3"><StatusBadge status={rec.status} /></td>
                      <td className="px-4 py-3 text-sm text-gray-600 hidden md:table-cell">{rec.hoursWorked ? `${Number(rec.hoursWorked).toFixed(1)}h` : "—"}</td>
                      <td className="px-4 py-3 text-sm text-gray-600 hidden lg:table-cell">{rec.overtimeHours && Number(rec.overtimeHours) > 0 ? `${Number(rec.overtimeHours).toFixed(1)}h` : "—"}</td>
                      <td className="px-4 py-3">
                        <div className="flex items-center justify-end gap-1">
                          <button onClick={() => handleDelete(rec.id)} className="p-1.5 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors">
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <div className="px-4 py-3 border-t border-gray-100 bg-gray-50/50 text-sm text-gray-500">
              {records.length} record{records.length !== 1 ? "s" : ""} for {new Date(dateFilter + "T00:00:00").toLocaleDateString("en-US", { month: "long", day: "numeric", year: "numeric" })}
            </div>
          </div>
        )}
      </div>

      <Modal isOpen={showModal} onClose={() => setShowModal(false)} title="Mark Attendance">
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Employee</label>
            <select value={form.employeeId} onChange={(e) => setForm({ ...form, employeeId: e.target.value })}
              className="w-full px-3 py-2 border border-gray-300 rounded-xl text-sm focus:ring-2 focus:ring-indigo-500" required>
              <option value="">Select employee</option>
              {employees.map((e) => <option key={e.id} value={e.id}>{e.firstName} {e.lastName} ({e.employeeId})</option>)}
            </select>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Date</label>
              <input type="date" value={form.date} onChange={(e) => setForm({ ...form, date: e.target.value })}
                className="w-full px-3 py-2 border border-gray-300 rounded-xl text-sm focus:ring-2 focus:ring-indigo-500" required />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Status</label>
              <select value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value })}
                className="w-full px-3 py-2 border border-gray-300 rounded-xl text-sm focus:ring-2 focus:ring-indigo-500">
                <option value="present">Present</option>
                <option value="late">Late</option>
                <option value="half_day">Half Day</option>
                <option value="absent">Absent</option>
                <option value="on_leave">On Leave</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Check In</label>
              <input type="time" value={form.checkIn} onChange={(e) => setForm({ ...form, checkIn: e.target.value })}
                className="w-full px-3 py-2 border border-gray-300 rounded-xl text-sm focus:ring-2 focus:ring-indigo-500" />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Check Out</label>
              <input type="time" value={form.checkOut} onChange={(e) => setForm({ ...form, checkOut: e.target.value })}
                className="w-full px-3 py-2 border border-gray-300 rounded-xl text-sm focus:ring-2 focus:ring-indigo-500" />
            </div>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Notes</label>
            <textarea value={form.notes} onChange={(e) => setForm({ ...form, notes: e.target.value })}
              rows={2} className="w-full px-3 py-2 border border-gray-300 rounded-xl text-sm focus:ring-2 focus:ring-indigo-500" />
          </div>
          <div className="flex gap-3 pt-2">
            <button type="button" onClick={() => setShowModal(false)}
              className="flex-1 px-4 py-2.5 border border-gray-300 text-gray-700 text-sm font-medium rounded-xl hover:bg-gray-50">Cancel</button>
            <button type="submit" disabled={saving}
              className="flex-1 px-4 py-2.5 bg-indigo-600 text-white text-sm font-medium rounded-xl hover:bg-indigo-700 disabled:opacity-50">
              {saving ? "Saving..." : "Save"}
            </button>
          </div>
        </form>
      </Modal>
    </>
  );
}
