"use client";

import { signIn } from "next-auth/react";
import { useState } from "react";
import { useRouter } from "next/navigation";

export default function LoginPage() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const router = useRouter();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await signIn("credentials", {
      email,
      password,
      redirect: false,
    });

    if (res?.ok) router.push("/");
    else setError("Invalid credentials. Please try again.");
  };

  return (
    <div className="min-h-screen bg-[#F8FAFC] flex items-center justify-center p-6">
      <div className="w-full max-w-[450px]">
        <div className="bg-white p-10 rounded-[40px] shadow-sm border border-slate-100">
          <div className="text-center mb-10">
            <h1 className="text-3xl font-black text-slate-800 tracking-tight">
              Office <span className="text-emerald-500">OS</span>
            </h1>
            <p className="text-slate-400 text-xs font-bold uppercase tracking-[0.2em] mt-2">
              Sign in to your workspace
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-5">
            {error && (
              <div className="bg-rose-50 text-rose-500 p-3 rounded-xl text-xs font-bold text-center">
                {error}
              </div>
            )}
            
            <div>
              <input
                type="email"
                placeholder="Email Address"
                className="w-full px-6 py-4 rounded-2xl bg-slate-50 border-none focus:ring-2 focus:ring-emerald-500 text-sm font-medium transition-all"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
            </div>

            <div>
              <input
                type="password"
                placeholder="Password"
                className="w-full px-6 py-4 rounded-2xl bg-slate-50 border-none focus:ring-2 focus:ring-emerald-500 text-sm font-medium transition-all"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
              />
            </div>

            <button
              type="submit"
              className="w-full bg-slate-900 hover:bg-slate-800 text-white py-4 rounded-2xl font-bold transition-all hover:shadow-xl active:scale-95"
            >
              Enter Workspace
            </button>
          </form>
        </div>
        <p className="text-center mt-8 text-slate-300 text-[10px] font-bold uppercase tracking-widest">
          Secure Infrastructure • v1.0
        </p>
      </div>
    </div>
  );
}