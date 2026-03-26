"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

export default function AdminPage() {
  const [formData, setFormData] = useState({ name: "", email: "", password: "", role: "EMPLOYEE" });
  const [message, setMessage] = useState({ text: "", isError: false });
  const [loading, setLoading] = useState(false);
  const router = useRouter();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    const res = await fetch("/api/employees", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(formData),
    });

    if (res.ok) {
      setMessage({ text: "User successfully onboarded", isError: false });
      setFormData({ name: "", email: "", password: "", role: "EMPLOYEE" });
    } else {
      const data = await res.json();
      setMessage({ text: data.error, isError: true });
    }
    setLoading(false);
  };

  return (
    <div className="min-h-screen bg-[#F8FAFC] p-4 md:p-10 text-slate-900">
      <div className="max-w-4xl mx-auto">
        
        {/* Simple Header */}
        <div className="flex justify-between items-center mb-8">
          <button onClick={() => router.push("/")} className="text-slate-400 hover:text-slate-900 text-xs font-bold uppercase tracking-widest transition-all">
            ← Back to Dashboard
          </button>
          <h1 className="text-xl font-black text-slate-800">User Management</h1>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-5 gap-6">
          {/* Left Sidebar Info */}
          <div className="md:col-span-2 bg-slate-900 text-white p-10 rounded-[40px] shadow-xl">
            <span className="text-emerald-400 text-[10px] font-bold uppercase tracking-widest">Onboarding</span>
            <h2 className="text-3xl font-black mt-4 leading-tight">Add New Member</h2>
            <p className="text-slate-400 text-sm mt-4 leading-relaxed font-medium">
              Create credentials for new employees or HR staff. Ensure roles are assigned correctly to maintain security.
            </p>
          </div>

          {/* Right Form */}
          <div className="md:col-span-3 bg-white p-10 rounded-[40px] shadow-sm border border-slate-100">
            <form onSubmit={handleSubmit} className="space-y-5">
              {message.text && (
                <div className={`p-4 rounded-2xl text-[11px] font-bold uppercase text-center ${message.isError ? 'bg-rose-50 text-rose-500' : 'bg-emerald-50 text-emerald-600'}`}>
                  {message.text}
                </div>
              )}

              <div className="space-y-4">
                <input
                  type="text"
                  placeholder="Full Name"
                  className="w-full px-6 py-4 rounded-2xl bg-slate-50 border-none focus:ring-2 focus:ring-emerald-500 text-sm font-medium transition-all"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  required
                />
                <input
                  type="email"
                  placeholder="Email Address"
                  className="w-full px-6 py-4 rounded-2xl bg-slate-50 border-none focus:ring-2 focus:ring-emerald-500 text-sm font-medium transition-all"
                  value={formData.email}
                  onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                  required
                />
                <input
                  type="password"
                  placeholder="Initial Password"
                  className="w-full px-6 py-4 rounded-2xl bg-slate-50 border-none focus:ring-2 focus:ring-emerald-500 text-sm font-medium transition-all"
                  value={formData.password}
                  onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                  required
                />
                <select
                  className="w-full px-6 py-4 rounded-2xl bg-slate-50 border-none focus:ring-2 focus:ring-emerald-500 text-sm font-bold text-slate-500 transition-all appearance-none"
                  value={formData.role}
                  onChange={(e) => setFormData({ ...formData, role: e.target.value })}
                >
                  <option value="EMPLOYEE">Role: Employee</option>
                  <option value="HR">Role: HR Manager</option>
                  <option value="SUPER_ADMIN">Role: Super Admin</option>
                </select>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full bg-emerald-500 hover:bg-emerald-600 text-white py-5 rounded-2xl font-black text-sm uppercase tracking-widest transition-all hover:shadow-lg active:scale-95 disabled:opacity-50"
              >
                {loading ? "Registering..." : "Onboard Member"}
              </button>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
}