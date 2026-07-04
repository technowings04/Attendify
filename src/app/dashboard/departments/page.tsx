"use client";
import { useState, useEffect } from "react";
import Header from "@/components/Header";
import { PageLoader } from "@/components/LoadingSpinner";
import EmptyState from "@/components/EmptyState";
import Modal from "@/components/Modal";
import { Building2, Plus, Edit2, Trash2, Users } from "lucide-react";

interface Department { id: number; name: string; description: string | null; createdAt: string; }

export default function DepartmentsPage() {
  const [departments, setDepartments] = useState<Department[]>([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editMode, setEditMode] = useState(false);
  const [selected, setSelected] = useState<Department | null>(null);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState({ name: "", description: "" });

  const fetchDepartments = async () => {
    const res = await fetch("/api/departments");
    const data = await res.json();
    setDepartments(data);
    setLoading(false);
  };

  useEffect(() => { fetchDepartments(); }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    if (editMode && selected) {
      await fetch(`/api/departments/${selected.id}`, {
        method: "PUT", headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
    } else {
      await fetch("/api/departments", {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
    }
    setShowModal(false);
    setForm({ name: "", description: "" });
    setEditMode(false);
    setSelected(null);
    fetchDepartments();
    setSaving(false);
  };

  const handleDelete = async (id: number) => {
    if (!confirm("Delete this department?")) return;
    setDepartments((prev) => prev.filter((d) => d.id !== id));
    await fetch(`/api/departments/${id}`, { method: "DELETE" });
  };

  const openEdit = (dept: Department) => {
    setEditMode(true);
    setSelected(dept);
    setForm({ name: dept.name, description: dept.description || "" });
    setShowModal(true);
  };

  const colors = ["bg-indigo-100 text-indigo-600", "bg-emerald-100 text-emerald-600", "bg-amber-100 text-amber-600", "bg-purple-100 text-purple-600", "bg-cyan-100 text-cyan-600", "bg-rose-100 text-rose-600"];

  return (
    <>
      <Header title="Departments" />
      <div className="p-4 sm:p-6 lg:p-8 animate-fade-in">
        <div className="flex justify-between items-center mb-6">
          <p className="text-sm text-gray-500">{departments.length} department{departments.length !== 1 ? "s" : ""}</p>
          <button onClick={() => { setEditMode(false); setForm({ name: "", description: "" }); setShowModal(true); }}
            className="flex items-center gap-2 px-4 py-2.5 bg-indigo-600 text-white text-sm font-medium rounded-xl hover:bg-indigo-700 transition-colors">
            <Plus className="w-4 h-4" /> Add Department
          </button>
        </div>

        {loading ? <PageLoader /> : departments.length === 0 ? (
          <EmptyState icon={Building2} title="No departments" description="Create your first department to organize your team."
            action={{ label: "Add Department", onClick: () => setShowModal(true) }} />
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {departments.map((dept, idx) => (
              <div key={dept.id} className="bg-white rounded-2xl border border-gray-100 p-5 hover:shadow-md transition-all group">
                <div className="flex items-start justify-between mb-3">
                  <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${colors[idx % colors.length]}`}>
                    <Building2 className="w-5 h-5" />
                  </div>
                  <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                    <button onClick={() => openEdit(dept)} className="p-1.5 text-gray-400 hover:text-blue-600 hover:bg-blue-50 rounded-lg">
                      <Edit2 className="w-4 h-4" />
                    </button>
                    <button onClick={() => handleDelete(dept.id)} className="p-1.5 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded-lg">
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
                <h3 className="text-base font-semibold text-gray-900 mb-1">{dept.name}</h3>
                <p className="text-sm text-gray-500 line-clamp-2">{dept.description || "No description"}</p>
              </div>
            ))}
          </div>
        )}
      </div>

      <Modal isOpen={showModal} onClose={() => { setShowModal(false); setEditMode(false); setSelected(null); }}
        title={editMode ? "Edit Department" : "Add Department"}>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Department Name</label>
            <input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })}
              className="w-full px-3 py-2 border border-gray-300 rounded-xl text-sm focus:ring-2 focus:ring-indigo-500" required placeholder="e.g., Engineering" />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Description</label>
            <textarea value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })}
              rows={3} className="w-full px-3 py-2 border border-gray-300 rounded-xl text-sm focus:ring-2 focus:ring-indigo-500" placeholder="Brief description of the department" />
          </div>
          <div className="flex gap-3 pt-2">
            <button type="button" onClick={() => setShowModal(false)}
              className="flex-1 px-4 py-2.5 border border-gray-300 text-gray-700 text-sm font-medium rounded-xl hover:bg-gray-50">Cancel</button>
            <button type="submit" disabled={saving}
              className="flex-1 px-4 py-2.5 bg-indigo-600 text-white text-sm font-medium rounded-xl hover:bg-indigo-700 disabled:opacity-50">
              {saving ? "Saving..." : editMode ? "Update" : "Create"}
            </button>
          </div>
        </form>
      </Modal>
    </>
  );
}
