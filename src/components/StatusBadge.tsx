const statusColors: Record<string, string> = {
  active: "bg-emerald-50 text-emerald-700 border-emerald-200",
  inactive: "bg-gray-50 text-gray-700 border-gray-200",
  on_leave: "bg-amber-50 text-amber-700 border-amber-200",
  terminated: "bg-red-50 text-red-700 border-red-200",
  present: "bg-emerald-50 text-emerald-700 border-emerald-200",
  absent: "bg-red-50 text-red-700 border-red-200",
  late: "bg-orange-50 text-orange-700 border-orange-200",
  half_day: "bg-amber-50 text-amber-700 border-amber-200",
  holiday: "bg-blue-50 text-blue-700 border-blue-200",
  pending: "bg-yellow-50 text-yellow-700 border-yellow-200",
  approved: "bg-emerald-50 text-emerald-700 border-emerald-200",
  rejected: "bg-red-50 text-red-700 border-red-200",
  draft: "bg-gray-50 text-gray-700 border-gray-200",
  processed: "bg-blue-50 text-blue-700 border-blue-200",
  paid: "bg-emerald-50 text-emerald-700 border-emerald-200",
  sick: "bg-red-50 text-red-700 border-red-200",
  casual: "bg-blue-50 text-blue-700 border-blue-200",
  annual: "bg-purple-50 text-purple-700 border-purple-200",
  maternity: "bg-pink-50 text-pink-700 border-pink-200",
  paternity: "bg-cyan-50 text-cyan-700 border-cyan-200",
  unpaid: "bg-gray-50 text-gray-700 border-gray-200",
};

export default function StatusBadge({ status }: { status: string }) {
  const color = statusColors[status] || "bg-gray-50 text-gray-700 border-gray-200";
  const label = status.replace(/_/g, " ");

  return (
    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium border capitalize ${color}`}>
      {label}
    </span>
  );
}
