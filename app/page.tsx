"use client";

import { signOut, useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import { useState, useEffect, useCallback } from "react";

export default function HomePage() {
  const { data: session } = useSession();
  const router = useRouter();

  // --- States ---
  const [status, setStatus] = useState<"IDLE" | "WORKING" | "BREAK">("IDLE");
  const [loading, setLoading] = useState(true);
  const [time, setTime] = useState("");
  const [checkInTime, setCheckInTime] = useState<Date | null>(null);
  const [shiftDuration, setShiftDuration] = useState("00:00:00");
  const [weeklyStats, setWeeklyStats] = useState("0h 0m");

  // --- 1. Fetch Stats & Status ---
  const fetchData = useCallback(async () => {
    try {
      // Check current active session
      const statusRes = await fetch("/api/attendance/status");
      if (statusRes.ok) {
        const data = await statusRes.json();
        if (data.status === "PRESENT") {
          setStatus("WORKING");
          if (data.checkIn) setCheckInTime(new Date(data.checkIn));
        } else if (data.status === "ON_BREAK") {
          setStatus("BREAK");
        } else {
          setStatus("IDLE");
        }
      }
      
      // Fetch weekly total hours
      const statsRes = await fetch("/api/attendance/stats");
      if (statsRes.ok) {
        const stats = await statsRes.json();
        setWeeklyStats(stats.weeklyTotal || "0h 0m");
      }
    } catch (err) {
      console.error("Data fetch error:", err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (session) fetchData();
  }, [session, fetchData]);

  // --- 2. Live Timers ---
  useEffect(() => {
    const timer = setInterval(() => {
      const now = new Date();
      // Update Main Clock
      setTime(now.toLocaleTimeString('en-US', { 
        hour12: true, hour: '2-digit', minute: '2-digit', second: '2-digit' 
      }));
      
      // Update Live "On Duty" Counter
      if (status === "WORKING" && checkInTime) {
        const diff = now.getTime() - checkInTime.getTime();
        const h = Math.floor(diff / 3600000).toString().padStart(2, '0');
        const m = Math.floor((diff % 3600000) / 60000).toString().padStart(2, '0');
        const s = Math.floor((diff % 60000) / 1000).toString().padStart(2, '0');
        setShiftDuration(`${h}:${m}:${s}`);
      }
    }, 1000);
    return () => clearInterval(timer);
  }, [status, checkInTime]);

  // --- 3. Attendance Logic ---
  const handleAttendance = async (action: "IN" | "OUT" | "BREAK_START" | "BREAK_END") => {
    setLoading(true);
    try {
      const res = await fetch("/api/attendance", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action }),
      });

      if (!res.ok) {
        const errorData = await res.json();
        alert(errorData.error || "Internal Server Error");
        return;
      }

      if (action === "IN") {
        setStatus("WORKING");
        setCheckInTime(new Date());
      } else if (action === "OUT") {
        setStatus("IDLE");
        setCheckInTime(null);
        setShiftDuration("00:00:00");
        fetchData(); // Refresh weekly total immediately
      } else if (action === "BREAK_START") {
        setStatus("BREAK");
      } else if (action === "BREAK_END") {
        setStatus("WORKING");
      }
      
    } catch (err) {
      console.error("Attendance error:", err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#F8FAFC] p-4 md:p-10 font-sans text-slate-900">
      <div className="max-w-6xl mx-auto">
        
        {/* Aesthetic Header */}
        <div className="flex flex-col md:flex-row justify-between items-center mb-8 bg-white p-6 rounded-3xl shadow-sm border border-slate-100">
          <div className="flex flex-col items-center md:items-start mb-4 md:mb-0">
            <h1 className="text-2xl font-black tracking-tight text-slate-800">Office <span className="text-emerald-600">OS</span></h1>
            <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mt-1">
              USER: <span className="text-slate-600">{session?.user?.name}</span>
            </p>
          </div>
          
          <div className="flex items-center gap-6">
            <div className="text-center md:text-right">
              <p className="text-xl font-mono font-bold text-slate-700">{time || "00:00:00 AM"}</p>
              <p className="text-[10px] font-bold text-emerald-500 uppercase tracking-tighter">Live • Karachi, PK</p>
            </div>
            <div className="h-10 w-[1px] bg-slate-200 hidden md:block"></div>
            <div className="flex gap-3">
              {(session?.user as any)?.role === "SUPER_ADMIN" && (
                <button
                  onClick={() => router.push("/admin")}
                  className="bg-slate-900 hover:bg-slate-800 text-white px-5 py-2.5 rounded-xl text-xs font-bold transition-all shadow-sm active:scale-95"
                >
                  Admin Panel
                </button>
              )}
              <button onClick={() => signOut()} className="text-rose-500 hover:bg-rose-50 px-4 py-2.5 rounded-xl text-xs font-bold transition-all">
                Logout
              </button>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          
          {/* Main Working Console */}
          <div className="lg:col-span-2 bg-white p-10 rounded-[40px] shadow-sm border border-slate-100 flex flex-col justify-between min-h-[450px]">
            <div>
              <span className="bg-slate-100 text-slate-500 text-[10px] font-bold px-3 py-1 rounded-full uppercase tracking-widest">
                Real-time Status
              </span>
              <h2 className={`text-7xl md:text-8xl font-black mt-6 transition-colors duration-500 ${
                status === 'WORKING' ? 'text-emerald-500' : status === 'BREAK' ? 'text-amber-400' : 'text-slate-200'
              }`}>
                {status === "IDLE" ? "Offline" : status === "WORKING" ? "On Duty" : "On Break"}
              </h2>
              {status === "WORKING" && (
                <div className="mt-6 animate-pulse">
                  <p className="text-slate-400 text-[10px] font-bold uppercase tracking-[0.2em]">Session Timer</p>
                  <p className="text-4xl font-mono font-bold text-slate-700">{shiftDuration}</p>
                </div>
              )}
            </div>

            <div className="flex flex-wrap gap-4 mt-12">
              {status === "IDLE" ? (
                <button
                  onClick={() => handleAttendance("IN")}
                  disabled={loading}
                  className="bg-emerald-500 hover:bg-emerald-600 text-white px-12 py-6 rounded-2xl font-bold text-xl shadow-xl shadow-emerald-100 transition-all active:scale-95 disabled:opacity-50"
                >
                  {loading ? "Syncing..." : "Clock In"}
                </button>
              ) : (
                <div className="flex flex-wrap gap-4">
                  <button
                    onClick={() => handleAttendance("OUT")}
                    disabled={loading || status === "BREAK"}
                    className="bg-slate-100 hover:bg-rose-50 hover:text-rose-600 text-slate-500 px-8 py-5 rounded-2xl font-bold transition-all disabled:opacity-20"
                  >
                    Clock Out
                  </button>

                  {status === "WORKING" ? (
                    <button
                      onClick={() => handleAttendance("BREAK_START")}
                      disabled={loading}
                      className="bg-amber-400 hover:bg-amber-500 text-white px-8 py-5 rounded-2xl font-bold shadow-lg shadow-amber-100 transition-all"
                    >
                      Take Break
                    </button>
                  ) : (
                    <button
                      onClick={() => handleAttendance("BREAK_END")}
                      disabled={loading}
                      className="bg-sky-500 hover:bg-sky-600 text-white px-8 py-5 rounded-2xl font-bold shadow-lg shadow-sky-100 transition-all"
                    >
                      Resume Work
                    </button>
                  )}
                </div>
              )}
            </div>
          </div>

          {/* Stats & Sidebar */}
          <div className="space-y-6">
            <div className="bg-slate-900 text-white p-10 rounded-[40px] shadow-2xl flex flex-col justify-between min-h-[300px]">
              <div>
                <p className="text-slate-400 text-[10px] font-bold uppercase tracking-widest mb-2">This Week's Total</p>
                <p className="text-5xl font-black text-emerald-400">{weeklyStats}</p>
              </div>

              <div className="mt-8 pt-8 border-t border-white/10">
                <p className="text-slate-400 text-[10px] font-bold uppercase tracking-widest mb-4">Daily Activity</p>
                <div className="flex justify-between items-end h-16 gap-2">
                  {[30, 50, 80, 40, 90, 20, 0].map((h, i) => (
                    <div key={i} className="w-full bg-white/5 rounded-t-lg overflow-hidden group">
                      <div style={{ height: `${h}%` }} className="bg-emerald-500/50 group-hover:bg-emerald-500 transition-all duration-500"></div>
                    </div>
                  ))}
                </div>
                <div className="flex justify-between mt-2 text-[9px] font-bold text-slate-600">
                  <span>M</span><span>T</span><span>W</span><span>T</span><span>F</span><span>S</span><span>S</span>
                </div>
              </div>
            </div>

            {/* Aesthetic Mini Calendar */}
            <div className="bg-white p-8 rounded-[40px] shadow-sm border border-slate-100">
               <h3 className="text-slate-800 font-bold text-sm mb-4">Monthly Overview</h3>
               <div className="grid grid-cols-7 gap-2">
                 {Array.from({length: 31}).map((_, i) => {
                   const isToday = i + 1 === new Date().getDate();
                   return (
                     <div key={i} className={`h-2 rounded-full transition-all ${
                       isToday ? 'bg-emerald-500 shadow-md shadow-emerald-200 w-full' : 'bg-slate-100 w-full'
                     }`}></div>
                   );
                 })}
               </div>
               <p className="text-[10px] text-slate-400 font-bold mt-4 text-center uppercase tracking-widest">
                 {new Date().toLocaleString('default', { month: 'long' })} {new Date().getFullYear()}
               </p>
            </div>
          </div>

        </div>
      </div>
    </div>
  );
}