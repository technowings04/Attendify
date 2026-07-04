"use client";
import { useState, useEffect } from "react";
import Header from "@/components/Header";
import { PageLoader } from "@/components/LoadingSpinner";
import EmptyState from "@/components/EmptyState";
import Modal from "@/components/Modal";
import { CalendarCheck, Plus, Trash2, RefreshCw } from "lucide-react";

interface Holiday { id: number; name: string; date: string; isRecurring: boolean | null; }

export default function HolidaysPage() {
  const [holidays, setHolidays] = useState<Holiday[]>([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState({ name: "", date: "", isRecurring: false });

  const fetchHolidays = async () => {
    const res = await fetch("/api/holidays");
    const data = await res.json();
    setHolidays(data);
    setLoading(false);
  };

  useEffect(() => { fetchHolidays(); }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    await fetch("/api/holidays", {
      method: "POST", headers: { "Content-Type": "application/json" },
      body: JSON.stringify(form),
    });
    setShowModal(false);
    setForm({ name: "", date: "", isRecurring: false });
    fetchHolidays();
    setSaving(false);
  };

  const handleDelete = async (id: number) => {
    if (!confirm("Delete this holiday?")) return;
    setHolidays((prev) => prev.filter((h) => h.id !== id));
    await fetch(`/api/holidays/${id}`, { method: "DELETE" });
  };

  const today = new Date().toISOString().split("T")[0];
  const upcoming = holidays.filter((h) => h.date >= today);
  const past = holidays.filter((h) => h.date < today);

  return (
    <>
      <Header title="Holidays" />
      <div className="p-4 sm:p-6 lg:p-8 animate-fade-in">
        <div className="flex justify-between items-center mb-6">
          <p className="text-sm text-gray-500">{holidays.length} holiday{holidays.length !== 1 ? "s" : ""} · {upcoming.length} upcoming</p>
          <button onClick={() => setShowModal(true)}
            className="flex items-center gap-2 px-4 py-2.5 bg-indigo-600 text-white text-sm font-medium rounded-xl hover:bg-indigo-700 transition-colors">
            <Plus className="w-4 h-4" /> Add Holiday
          </button>
        </div>

        {loading ? <PageLoader /> : holidays.length === 0 ? (
          <EmptyState icon={CalendarCheck} title="No holidays" description="Add public holidays to track employee attendance accurately."
            action={{ label: "Add Holiday", onClick: () => setShowModal(true) }} />
        ) : (
          <div className="space-y-6">
            {upcoming.length > 0 && (
              <div>
                <h3 className="text-sm font-semibold text-gray-900 mb-3 flex items-center gap-2">
                  <div className="w-2 h-2 bg-emerald-500 rounded-full" /> Upcoming Holidays
                </h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                  {upcoming.map((h) => {
                    const d = new Date(h.date + "T00:00:00");
                    return (
                      <div key={h.id} className="bg-white rounded-2xl border border-gray-100 p-4 flex items-center gap-4 hover:shadow-md transition-shadow group">
                        <div className="w-14 h-14 bg-indigo-50 rounded-xl flex flex-col items-center justify-center shrink-0">
                          <span className="text-xs text-indigo-500 font-medium">{d.toLocaleDateString("en-US", { month: "short" })}</span>
                          <span className="text-lg font-bold text-indigo-600">{d.getDate()}</span>
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="text-sm font-medium text-gray-900 truncate">{h.name}</p>
                          <p className="text-xs text-gray-500">{d.toLocaleDateString("en-US", { weekday: "long" })}</p>
                          {h.isRecurring && (
                            <span className="inline-flex items-center gap-1 text-xs text-indigo-600 mt-1">
                              <RefreshCw className="w-3 h-3" /> Recurring
                            </span>
                          )}
                        </div>
                        <button onClick={() => handleDelete(h.id)}
                          className="p-1.5 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded-lg opacity-0 group-hover:opacity-100 transition-all">
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            {past.length > 0 && (
              <div>
                <h3 className="text-sm font-semibold text-gray-500 mb-3">Past Holidays</h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                  {past.map((h) => {
                    const d = new Date(h.date + "T00:00:00");
                    return (
                      <div key={h.id} className="bg-white/60 rounded-2xl border border-gray-100 p-4 flex items-center gap-4 opacity-60 group hover:opacity-80 transition-opacity">
                        <div className="w-14 h-14 bg-gray-50 rounded-xl flex flex-col items-center justify-center shrink-0">
                          <span className="text-xs text-gray-400 font-medium">{d.toLocaleDateString("en-US", { month: "short" })}</span>
                          <span className="text-lg font-bold text-gray-500">{d.getDate()}</span>
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="text-sm font-medium text-gray-700 truncate">{h.name}</p>
                          <p className="text-xs text-gray-400">{d.toLocaleDateString("en-US", { weekday: "long", year: "numeric" })}</p>
                        </div>
                        <button onClick={() => handleDelete(h.id)}
                          className="p-1.5 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded-lg opacity-0 group-hover:opacity-100 transition-all">
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}
          </div>
        )}
      </div>

      <Modal isOpen={showModal} onClose={() => setShowModal(false)} title="Add Holiday">
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Holiday Name</label>
            <input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })}
              className="w-full px-3 py-2 border border-gray-300 rounded-xl text-sm focus:ring-2 focus:ring-indigo-500" required placeholder="e.g., Christmas Day" />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Date</label>
            <input type="date" value={form.date} onChange={(e) => setForm({ ...form, date: e.target.value })}
              className="w-full px-3 py-2 border border-gray-300 rounded-xl text-sm focus:ring-2 focus:ring-indigo-500" required />
          </div>
          <label className="flex items-center gap-2 cursor-pointer">
            <input type="checkbox" checked={form.isRecurring} onChange={(e) => setForm({ ...form, isRecurring: e.target.checked })}
              className="w-4 h-4 text-indigo-600 rounded border-gray-300 focus:ring-indigo-500" />
            <span className="text-sm text-gray-700">Recurring annually</span>
          </label>
          <div className="flex gap-3 pt-2">
            <button type="button" onClick={() => setShowModal(false)}
              className="flex-1 px-4 py-2.5 border border-gray-300 text-gray-700 text-sm font-medium rounded-xl hover:bg-gray-50">Cancel</button>
            <button type="submit" disabled={saving}
              className="flex-1 px-4 py-2.5 bg-indigo-600 text-white text-sm font-medium rounded-xl hover:bg-indigo-700 disabled:opacity-50">
              {saving ? "Adding..." : "Add Holiday"}
            </button>
          </div>
        </form>
      </Modal>
    </>
  );
}
