"use client";
import { useState, useEffect } from "react";
import Header from "@/components/Header";
import { PageLoader } from "@/components/LoadingSpinner";
import StatusBadge from "@/components/StatusBadge";
import {
  Users, Clock, CalendarDays, DollarSign, TrendingUp,
  UserCheck, UserX, AlertCircle, Building2,
} from "lucide-react";

interface DashboardData {
  employees: { total: number; active: number; onLeave: number };
  todayAttendance: { present: number; late: number; absent: number; halfDay: number; onLeave: number };
  pendingLeaves: number;
  payroll: { total: string; processed: number; pending: number };
  departmentDistribution: Array<{ name: string; count: number }>;
  attendanceTrend: Array<{ date: string; present: number; absent: number; total: number }>;
  recentLeaves: Array<{ id: number; employeeName: string; leaveType: string; startDate: string; endDate: string; totalDays: number; status: string }>;
}

export default function DashboardPage() {
  const [data, setData] = useState<DashboardData | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/dashboard")
      .then((r) => r.json())
      .then((d) => { setData(d); setLoading(false); })
      .catch(() => setLoading(false));
  }, []);

  if (loading) return <><Header title="Dashboard" /><PageLoader /></>;
  if (!data) return <><Header title="Dashboard" /><div className="p-8 text-center text-gray-500">Failed to load dashboard data</div></>;

  const todayTotal = data.todayAttendance.present + data.todayAttendance.late + data.todayAttendance.absent + data.todayAttendance.halfDay + data.todayAttendance.onLeave;
  const attendanceRate = todayTotal > 0 ? ((data.todayAttendance.present + data.todayAttendance.late) / todayTotal * 100).toFixed(1) : "0";

  const stats = [
    { label: "Total Employees", value: data.employees.total, icon: Users, color: "bg-blue-500", lightColor: "bg-blue-50", textColor: "text-blue-600" },
    { label: "Present Today", value: data.todayAttendance.present + data.todayAttendance.late, icon: UserCheck, color: "bg-emerald-500", lightColor: "bg-emerald-50", textColor: "text-emerald-600" },
    { label: "Pending Leaves", value: data.pendingLeaves, icon: CalendarDays, color: "bg-amber-500", lightColor: "bg-amber-50", textColor: "text-amber-600" },
    { label: "Payroll This Month", value: `$${Number(data.payroll.total).toLocaleString("en-US", { maximumFractionDigits: 0 })}`, icon: DollarSign, color: "bg-purple-500", lightColor: "bg-purple-50", textColor: "text-purple-600" },
  ];

  return (
    <>
      <Header title="Dashboard" />
      <div className="p-4 sm:p-6 lg:p-8 space-y-6 animate-fade-in">
        {/* Stats Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {stats.map((stat) => (
            <div key={stat.label} className="bg-white rounded-2xl border border-gray-100 p-5 hover:shadow-md transition-shadow">
              <div className="flex items-center justify-between mb-3">
                <div className={`w-10 h-10 ${stat.lightColor} rounded-xl flex items-center justify-center`}>
                  <stat.icon className={`w-5 h-5 ${stat.textColor}`} />
                </div>
              </div>
              <p className="text-2xl font-bold text-gray-900">{stat.value}</p>
              <p className="text-sm text-gray-500 mt-0.5">{stat.label}</p>
            </div>
          ))}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Today's Attendance Breakdown */}
          <div className="bg-white rounded-2xl border border-gray-100 p-6">
            <h3 className="text-base font-semibold text-gray-900 mb-4 flex items-center gap-2">
              <Clock className="w-5 h-5 text-indigo-500" />
              Today&apos;s Attendance
            </h3>
            <div className="mb-4">
              <div className="flex items-center justify-between mb-2">
                <span className="text-sm text-gray-500">Attendance Rate</span>
                <span className="text-lg font-bold text-indigo-600">{attendanceRate}%</span>
              </div>
              <div className="w-full h-3 bg-gray-100 rounded-full overflow-hidden">
                <div className="h-full bg-gradient-to-r from-indigo-500 to-indigo-600 rounded-full transition-all duration-500"
                  style={{ width: `${attendanceRate}%` }} />
              </div>
            </div>
            <div className="space-y-3">
              {[
                { label: "Present", value: data.todayAttendance.present, color: "bg-emerald-500" },
                { label: "Late", value: data.todayAttendance.late, color: "bg-orange-500" },
                { label: "Half Day", value: data.todayAttendance.halfDay, color: "bg-amber-500" },
                { label: "Absent", value: data.todayAttendance.absent, color: "bg-red-500" },
                { label: "On Leave", value: data.todayAttendance.onLeave, color: "bg-blue-500" },
              ].map((item) => (
                <div key={item.label} className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <div className={`w-2.5 h-2.5 rounded-full ${item.color}`} />
                    <span className="text-sm text-gray-600">{item.label}</span>
                  </div>
                  <span className="text-sm font-semibold text-gray-900">{item.value}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Attendance Trend */}
          <div className="bg-white rounded-2xl border border-gray-100 p-6">
            <h3 className="text-base font-semibold text-gray-900 mb-4 flex items-center gap-2">
              <TrendingUp className="w-5 h-5 text-indigo-500" />
              Weekly Trend
            </h3>
            <div className="space-y-3">
              {data.attendanceTrend.slice(-7).map((day) => {
                const rate = day.total > 0 ? (day.present / day.total * 100) : 0;
                const dateObj = new Date(day.date + "T00:00:00");
                return (
                  <div key={day.date} className="flex items-center gap-3">
                    <span className="text-xs text-gray-500 w-8">
                      {dateObj.toLocaleDateString("en-US", { weekday: "short" })}
                    </span>
                    <div className="flex-1 h-6 bg-gray-100 rounded-full overflow-hidden relative">
                      <div
                        className="h-full bg-gradient-to-r from-emerald-400 to-emerald-500 rounded-full transition-all duration-700"
                        style={{ width: `${rate}%` }}
                      />
                      <span className="absolute inset-0 flex items-center justify-center text-[10px] font-semibold text-gray-700">
                        {rate.toFixed(0)}%
                      </span>
                    </div>
                    <span className="text-xs text-gray-500 w-12 text-right">{day.present}/{day.total}</span>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Department Distribution */}
          <div className="bg-white rounded-2xl border border-gray-100 p-6">
            <h3 className="text-base font-semibold text-gray-900 mb-4 flex items-center gap-2">
              <Building2 className="w-5 h-5 text-indigo-500" />
              Departments
            </h3>
            <div className="space-y-3">
              {data.departmentDistribution.map((dept) => {
                const maxCount = Math.max(...data.departmentDistribution.map((d) => d.count), 1);
                const width = (dept.count / maxCount) * 100;
                const colors = ["bg-indigo-500", "bg-emerald-500", "bg-amber-500", "bg-purple-500", "bg-cyan-500", "bg-rose-500"];
                const colorIdx = data.departmentDistribution.indexOf(dept) % colors.length;
                return (
                  <div key={dept.name}>
                    <div className="flex items-center justify-between mb-1">
                      <span className="text-sm text-gray-600">{dept.name}</span>
                      <span className="text-sm font-semibold text-gray-900">{dept.count}</span>
                    </div>
                    <div className="w-full h-2 bg-gray-100 rounded-full overflow-hidden">
                      <div className={`h-full ${colors[colorIdx]} rounded-full transition-all duration-500`}
                        style={{ width: `${width}%` }} />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* Recent Leave Requests */}
        <div className="bg-white rounded-2xl border border-gray-100 p-6">
          <h3 className="text-base font-semibold text-gray-900 mb-4 flex items-center gap-2">
            <CalendarDays className="w-5 h-5 text-indigo-500" />
            Recent Leave Requests
          </h3>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="text-left border-b border-gray-100">
                  <th className="pb-3 text-xs font-medium text-gray-500 uppercase tracking-wider">Employee</th>
                  <th className="pb-3 text-xs font-medium text-gray-500 uppercase tracking-wider">Type</th>
                  <th className="pb-3 text-xs font-medium text-gray-500 uppercase tracking-wider">Duration</th>
                  <th className="pb-3 text-xs font-medium text-gray-500 uppercase tracking-wider">Days</th>
                  <th className="pb-3 text-xs font-medium text-gray-500 uppercase tracking-wider">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50">
                {data.recentLeaves.map((leave) => (
                  <tr key={leave.id} className="hover:bg-gray-50/50">
                    <td className="py-3 text-sm font-medium text-gray-900">{leave.employeeName}</td>
                    <td className="py-3"><StatusBadge status={leave.leaveType} /></td>
                    <td className="py-3 text-sm text-gray-600">
                      {new Date(leave.startDate + "T00:00:00").toLocaleDateString("en-US", { month: "short", day: "numeric" })} -{" "}
                      {new Date(leave.endDate + "T00:00:00").toLocaleDateString("en-US", { month: "short", day: "numeric" })}
                    </td>
                    <td className="py-3 text-sm text-gray-600">{leave.totalDays} days</td>
                    <td className="py-3"><StatusBadge status={leave.status} /></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </>
  );
}
