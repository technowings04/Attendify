"use client";
import { useState, useEffect, useCallback } from "react";
import Header from "@/components/Header";
import { PageLoader } from "@/components/LoadingSpinner";
import StatusBadge from "@/components/StatusBadge";
import EmptyState from "@/components/EmptyState";
import Modal from "@/components/Modal";
import { CalendarDays, Plus, Check, X, Trash2 } from "lucide-react";

interface LeaveRequest {
  id: number; employeeId: number; employeeName: string; employeeCode: string;
  leaveType: string; startDate: string; endDate: string; totalDays: number;
  reason: string | null; status: string; createdAt: string;
}

interface Employee { id: number; employeeId: string; firstName: string; lastName: string; }

export default function LeavesPage() {
  const [leaves, setLeaves] = useState<LeaveRequest[]>([]);
  const [employees, setEmployees] = useState<Employee[]>([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState("");
  const [showModal, setShowModal] = useState(false);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState({
    employeeId: "", leaveType: "casual", startDate: "", endDate: "", totalDays: "1", reason: "",
  });

  const fetchLeaves = useCallback(async () => {
    const params = new URLSearchParams();
    if (statusFilter) params.set("status", statusFilter);
    const res = await fetch(`/api/leaves?${params}`);
    const data = await res.json();
    setLeaves(data);
    setLoading(false);
  }, [statusFilter]);

  useEffect(() => {
    fetchLeaves();
    fetch("/api/employees").then((r) => r.json()).then(setEmployees);
  }, [fetchLeaves]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    await fetch("/api/leaves", {
      method: "POST", headers: { "Content-Type": "application/json" },
      body: JSON.stringify(form),
    });
    setShowModal(false);
    fetchLeaves();
    setSaving(false);
  };

  const handleStatusChange = async (id: number, status: string) => {
    // Optimistic update
    setLeaves((prev) => prev.map((l) => l.id === id ? { ...l, status } : l));
    await fetch(`/api/leaves/${id}`, {
      method: "PUT", headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status }),
    });
  };

  const handleDelete = async (id: number) => {
    if (!confirm("Delete this leave request?")) return;
    setLeaves((prev) => prev.filter((l) => l.id !== id));
    await fetch(`/api/leaves/${id}`, { method: "DELETE" });
  };

  return (
    <>
      <Header title="Leave Requests" />
      <div className="p-4 sm:p-6 lg:p-8 animate-fade-in">
        <div className="flex flex-col sm:flex-row gap-3 mb-6">
          <div className="flex gap-2 flex-wrap">
            {["", "pending", "approved", "rejected"].map((s) => (
              <button key={s} onClick={() => { setStatusFilter(s); setLoading(true); }}
                className={`px-3 py-2 text-sm rounded-xl border transition-colors ${statusFilter === s
                  ? "bg-indigo-600 text-white border-indigo-600"
                  : "bg-white text-gray-600 border-gray-200 hover:bg-gray-50"}`}>
                {s === "" ? "All" : s.charAt(0).toUpperCase() + s.slice(1)}
              </button>
            ))}
          </div>
          <div className="sm:ml-auto">
            <button onClick={() => setShowModal(true)}
              className="flex items-center gap-2 px-4 py-2.5 bg-indigo-600 text-white text-sm font-medium rounded-xl hover:bg-indigo-700 transition-colors">
              <Plus className="w-4 h-4" /> New Request
            </button>
          </div>
        </div>

        {/* Summary */}
        {!loading && leaves.length > 0 && (
          <div className="grid grid-cols-3 gap-3 mb-6">
            <div className="bg-yellow-50 border border-yellow-200 rounded-xl p-4 text-center">
              <p className="text-2xl font-bold text-yellow-700">{leaves.filter((l) => l.status === "pending").length}</p>
              <p className="text-xs font-medium text-yellow-600">Pending</p>
            </div>
            <div className="bg-emerald-50 border border-emerald-200 rounded-xl p-4 text-center">
              <p className="text-2xl font-bold text-emerald-700">{leaves.filter((l) => l.status === "approved").length}</p>
              <p className="text-xs font-medium text-emerald-600">Approved</p>
            </div>
            <div className="bg-red-50 border border-red-200 rounded-xl p-4 text-center">
              <p className="text-2xl font-bold text-red-700">{leaves.filter((l) => l.status === "rejected").length}</p>
              <p className="text-xs font-medium text-red-600">Rejected</p>
            </div>
          </div>
        )}

        {loading ? <PageLoader /> : leaves.length === 0 ? (
          <EmptyState icon={CalendarDays} title="No leave requests" description="No leave requests to show. Create a new one to get started."
            action={{ label: "New Request", onClick: () => setShowModal(true) }} />
        ) : (
          <div className="bg-white rounded-2xl border border-gray-100 overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="bg-gray-50/50">
                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Employee</th>
                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Type</th>
                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider hidden sm:table-cell">Duration</th>
                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider hidden md:table-cell">Days</th>
                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider hidden lg:table-cell">Reason</th>
                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Status</th>
                    <th className="px-4 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {leaves.map((leave) => (
                    <tr key={leave.id} className="hover:bg-gray-50/50 transition-colors">
                      <td className="px-4 py-3">
                        <p className="text-sm font-medium text-gray-900">{leave.employeeName}</p>
                        <p className="text-xs text-gray-500">{leave.employeeCode}</p>
                      </td>
                      <td className="px-4 py-3"><StatusBadge status={leave.leaveType} /></td>
                      <td className="px-4 py-3 text-sm text-gray-600 hidden sm:table-cell">
                        {new Date(leave.startDate + "T00:00:00").toLocaleDateString("en-US", { month: "short", day: "numeric" })} -{" "}
                        {new Date(leave.endDate + "T00:00:00").toLocaleDateString("en-US", { month: "short", day: "numeric" })}
                      </td>
                      <td className="px-4 py-3 text-sm text-gray-600 hidden md:table-cell">{leave.totalDays} day{leave.totalDays !== 1 ? "s" : ""}</td>
                      <td className="px-4 py-3 text-sm text-gray-600 hidden lg:table-cell max-w-48 truncate">{leave.reason || "—"}</td>
                      <td className="px-4 py-3"><StatusBadge status={leave.status} /></td>
                      <td className="px-4 py-3">
                        <div className="flex items-center justify-end gap-1">
                          {leave.status === "pending" && (
                            <>
                              <button onClick={() => handleStatusChange(leave.id, "approved")}
                                className="p-1.5 text-gray-400 hover:text-emerald-600 hover:bg-emerald-50 rounded-lg transition-colors" title="Approve">
                                <Check className="w-4 h-4" />
                              </button>
                              <button onClick={() => handleStatusChange(leave.id, "rejected")}
                                className="p-1.5 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors" title="Reject">
                                <X className="w-4 h-4" />
                              </button>
                            </>
                          )}
                          <button onClick={() => handleDelete(leave.id)}
                            className="p-1.5 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors" title="Delete">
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
              {leaves.length} request{leaves.length !== 1 ? "s" : ""}
            </div>
          </div>
        )}
      </div>

      <Modal isOpen={showModal} onClose={() => setShowModal(false)} title="New Leave Request">
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Employee</label>
            <select value={form.employeeId} onChange={(e) => setForm({ ...form, employeeId: e.target.value })}
              className="w-full px-3 py-2 border border-gray-300 rounded-xl text-sm focus:ring-2 focus:ring-indigo-500" required>
              <option value="">Select employee</option>
              {employees.map((e) => <option key={e.id} value={e.id}>{e.firstName} {e.lastName}</option>)}
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Leave Type</label>
            <select value={form.leaveType} onChange={(e) => setForm({ ...form, leaveType: e.target.value })}
              className="w-full px-3 py-2 border border-gray-300 rounded-xl text-sm focus:ring-2 focus:ring-indigo-500">
              <option value="sick">Sick Leave</option>
              <option value="casual">Casual Leave</option>
              <option value="annual">Annual Leave</option>
              <option value="maternity">Maternity Leave</option>
              <option value="paternity">Paternity Leave</option>
              <option value="unpaid">Unpaid Leave</option>
            </select>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Start Date</label>
              <input type="date" value={form.startDate} onChange={(e) => setForm({ ...form, startDate: e.target.value })}
                className="w-full px-3 py-2 border border-gray-300 rounded-xl text-sm focus:ring-2 focus:ring-indigo-500" required />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">End Date</label>
              <input type="date" value={form.endDate} onChange={(e) => setForm({ ...form, endDate: e.target.value })}
                className="w-full px-3 py-2 border border-gray-300 rounded-xl text-sm focus:ring-2 focus:ring-indigo-500" required />
            </div>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Total Days</label>
            <input type="number" value={form.totalDays} onChange={(e) => setForm({ ...form, totalDays: e.target.value })}
              className="w-full px-3 py-2 border border-gray-300 rounded-xl text-sm focus:ring-2 focus:ring-indigo-500" required min="1" />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Reason</label>
            <textarea value={form.reason} onChange={(e) => setForm({ ...form, reason: e.target.value })}
              rows={3} className="w-full px-3 py-2 border border-gray-300 rounded-xl text-sm focus:ring-2 focus:ring-indigo-500" />
          </div>
          <div className="flex gap-3 pt-2">
            <button type="button" onClick={() => setShowModal(false)}
              className="flex-1 px-4 py-2.5 border border-gray-300 text-gray-700 text-sm font-medium rounded-xl hover:bg-gray-50">Cancel</button>
            <button type="submit" disabled={saving}
              className="flex-1 px-4 py-2.5 bg-indigo-600 text-white text-sm font-medium rounded-xl hover:bg-indigo-700 disabled:opacity-50">
              {saving ? "Submitting..." : "Submit Request"}
            </button>
          </div>
        </form>
      </Modal>
    </>
  );
}
