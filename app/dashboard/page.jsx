"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Sidebar from "@/components/Sidebar";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { Badge } from "@/components/ui/badge";
import { dashboardAPI, getUser } from "@/lib/api";
import {
  Users,
  UserCheck,
  UserX,
  Clock,
  School,
  Fingerprint,
  CalendarSync,
  Smartphone,
  TrendingUp,
  BookOpen,
  GraduationCap,
  ShieldCheck,
  AlertTriangle,
  Thermometer,
  FileText,
} from "lucide-react";

/* ================= PAGE ================= */
export default function DashboardPage() {
  const router = useRouter();

  const [mounted, setMounted] = useState(false);
  const [user, setUser] = useState(null);
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  /* ================= INIT ================= */
  useEffect(() => {
    setMounted(true);
    const u = getUser();
    if (!u) return router.push("/login");
    setUser(u);
    loadStats();
  }, []);

  const loadStats = async () => {
    try {
      const res = await dashboardAPI.getStats();
      if (res.success) setStats(res.data);
    } finally {
      setLoading(false);
    }
  };

  if (!mounted || !user) return null;

  const today = new Date();
  const tanggalHariIni = today.toLocaleDateString("id-ID", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  });

  const tingkatKehadiran = stats?.hari_ini?.tingkat_kehadiran || 0;

  // Warna progress bar berdasarkan tingkat kehadiran
  const getProgressColor = (pct) => {
    if (pct >= 80) return "bg-emerald-500";
    if (pct >= 60) return "bg-amber-500";
    return "bg-red-500";
  };

  // Warna badge tingkat kehadiran
  const getKehadiranBadge = (pct) => {
    if (pct >= 80) return "bg-emerald-100 text-emerald-700 border-emerald-200";
    if (pct >= 60) return "bg-amber-100 text-amber-700 border-amber-200";
    return "bg-red-100 text-red-700 border-red-200";
  };

  // Chart bar max value
  const chartMax = Math.max(
    ...(stats?.chart_7_hari?.map((d) => d.hadir) || [1]),
    1,
  );

  return (
    <div className="flex min-h-screen bg-gradient-to-br from-slate-50 via-blue-50/20 to-slate-50">
      <Sidebar />

      <main className="flex-1 lg:ml-72 p-4 md:p-6 lg:p-8">
        <div className="max-w-7xl mx-auto space-y-6">
          {/* ================= HEADER ================= */}
          <div className="flex flex-col md:flex-row justify-between gap-4">
            <div>
              <div className="flex items-center gap-3 mb-1">
                <div className="p-2.5 bg-gradient-to-br from-blue-600 to-indigo-600 rounded-xl shadow-lg shadow-blue-200">
                  <GraduationCap className="h-6 w-6 text-white" />
                </div>
                <div>
                  <h1 className="text-2xl md:text-3xl font-bold bg-gradient-to-r from-slate-800 to-slate-600 bg-clip-text text-transparent">
                    Dashboard
                  </h1>
                  <p className="text-sm text-muted-foreground">
                    Selamat datang,{" "}
                    <span className="font-semibold text-foreground">
                      {user.nama}
                    </span>
                  </p>
                </div>
              </div>
            </div>

            <div className="flex flex-col items-end gap-1">
              <p className="text-sm font-medium text-muted-foreground">
                {tanggalHariIni}
              </p>
              {stats?.tahun_ajaran_aktif && (
                <Badge
                  variant="outline"
                  className="border-blue-200 text-blue-700 bg-blue-50"
                >
                  <CalendarSync className="h-3 w-3 mr-1" />
                  {stats.tahun_ajaran_aktif.nama}
                </Badge>
              )}
            </div>
          </div>

          {/* ================= TINGKAT KEHADIRAN HERO ================= */}
          <Card className="overflow-hidden border-0 shadow-lg bg-gradient-to-br from-white to-blue-50/50">
            <CardContent className="p-6">
              <div className="flex flex-col md:flex-row items-center gap-6">
                {/* Circular Progress */}
                <div className="relative w-36 h-36 flex-shrink-0">
                  <svg className="w-36 h-36 -rotate-90" viewBox="0 0 120 120">
                    <circle
                      cx="60"
                      cy="60"
                      r="52"
                      fill="none"
                      stroke="#e2e8f0"
                      strokeWidth="10"
                    />
                    <circle
                      cx="60"
                      cy="60"
                      r="52"
                      fill="none"
                      stroke={
                        tingkatKehadiran >= 80
                          ? "#10b981"
                          : tingkatKehadiran >= 60
                            ? "#f59e0b"
                            : "#ef4444"
                      }
                      strokeWidth="10"
                      strokeLinecap="round"
                      strokeDasharray={`${(tingkatKehadiran / 100) * 327} 327`}
                      className="transition-all duration-1000"
                    />
                  </svg>
                  <div className="absolute inset-0 flex flex-col items-center justify-center">
                    <span className="text-3xl font-bold text-slate-800">
                      {loading ? "—" : `${tingkatKehadiran}%`}
                    </span>
                    <span className="text-[10px] text-muted-foreground uppercase tracking-wider">
                      Kehadiran
                    </span>
                  </div>
                </div>

                {/* Text Info */}
                <div className="flex-1 space-y-3 text-center md:text-left">
                  <div>
                    <h2 className="text-xl font-bold text-slate-800">
                      Tingkat Kehadiran Hari Ini
                    </h2>
                    <p className="text-sm text-muted-foreground">
                      {stats?.hari_ini?.total_masuk || 0} dari{" "}
                      {stats?.total_siswa || 0} siswa sudah hadir
                    </p>
                  </div>

                  {/* Status Pills */}
                  <div className="flex flex-wrap gap-2 justify-center md:justify-start">
                    <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium bg-emerald-100 text-emerald-700 border border-emerald-200">
                      <UserCheck className="h-3.5 w-3.5" />
                      Hadir: {stats?.hari_ini?.total_hadir || 0}
                    </span>
                    <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium bg-amber-100 text-amber-700 border border-amber-200">
                      <Clock className="h-3.5 w-3.5" />
                      Terlambat: {stats?.hari_ini?.total_terlambat || 0}
                    </span>
                    <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium bg-blue-100 text-blue-700 border border-blue-200">
                      <FileText className="h-3.5 w-3.5" />
                      Izin: {stats?.hari_ini?.total_izin || 0}
                    </span>
                    <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium bg-orange-100 text-orange-700 border border-orange-200">
                      <Thermometer className="h-3.5 w-3.5" />
                      Sakit: {stats?.hari_ini?.total_sakit || 0}
                    </span>
                    <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium bg-red-100 text-red-700 border border-red-200">
                      <AlertTriangle className="h-3.5 w-3.5" />
                      Alfa: {stats?.hari_ini?.total_alfa || 0}
                    </span>
                    <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium bg-slate-100 text-slate-600 border border-slate-200">
                      <UserX className="h-3.5 w-3.5" />
                      Belum Absen: {stats?.hari_ini?.total_belum_absen || 0}
                    </span>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* ================= STAT CARDS ================= */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {loading ? (
              [...Array(4)].map((_, i) => (
                <Card key={i} className="border-0 shadow-sm">
                  <CardContent className="p-5">
                    <Skeleton className="h-4 w-20 mb-3" />
                    <Skeleton className="h-8 w-12" />
                  </CardContent>
                </Card>
              ))
            ) : (
              <>
                <Card className="border-0 shadow-sm hover:shadow-md transition-shadow bg-white">
                  <CardContent className="p-5">
                    <div className="flex items-center justify-between mb-3">
                      <span className="text-xs font-medium text-muted-foreground uppercase tracking-wider">
                        Total Siswa
                      </span>
                      <div className="p-2 rounded-lg bg-blue-50">
                        <Users className="h-4 w-4 text-blue-600" />
                      </div>
                    </div>
                    <div className="text-3xl font-bold text-slate-800">
                      {stats?.total_siswa || 0}
                    </div>
                    <p className="text-xs text-muted-foreground mt-1">
                      Siswa aktif terdaftar
                    </p>
                  </CardContent>
                </Card>

                <Card className="border-0 shadow-sm hover:shadow-md transition-shadow bg-white">
                  <CardContent className="p-5">
                    <div className="flex items-center justify-between mb-3">
                      <span className="text-xs font-medium text-muted-foreground uppercase tracking-wider">
                        Total Kelas
                      </span>
                      <div className="p-2 rounded-lg bg-purple-50">
                        <School className="h-4 w-4 text-purple-600" />
                      </div>
                    </div>
                    <div className="text-3xl font-bold text-slate-800">
                      {stats?.total_kelas || 0}
                    </div>
                    <p className="text-xs text-muted-foreground mt-1">
                      Kelas aktif
                    </p>
                  </CardContent>
                </Card>

                <Card className="border-0 shadow-sm hover:shadow-md transition-shadow bg-white">
                  <CardContent className="p-5">
                    <div className="flex items-center justify-between mb-3">
                      <span className="text-xs font-medium text-muted-foreground uppercase tracking-wider">
                        Fingerprint
                      </span>
                      <div className="p-2 rounded-lg bg-teal-50">
                        <Fingerprint className="h-4 w-4 text-teal-600" />
                      </div>
                    </div>
                    <div className="text-3xl font-bold text-slate-800">
                      {stats?.total_fingerprint || 0}
                      <span className="text-sm font-normal text-muted-foreground ml-1">
                        / {stats?.total_siswa || 0}
                      </span>
                    </div>
                    <p className="text-xs text-muted-foreground mt-1">
                      Siswa terdaftar sidik jari
                    </p>
                  </CardContent>
                </Card>

                <Card className="border-0 shadow-sm hover:shadow-md transition-shadow bg-white">
                  <CardContent className="p-5">
                    <div className="flex items-center justify-between mb-3">
                      <span className="text-xs font-medium text-muted-foreground uppercase tracking-wider">
                        Perangkat
                      </span>
                      <div className="p-2 rounded-lg bg-indigo-50">
                        <Smartphone className="h-4 w-4 text-indigo-600" />
                      </div>
                    </div>
                    <div className="text-3xl font-bold text-slate-800">
                      {stats?.total_perangkat || 0}
                    </div>
                    <p className="text-xs text-muted-foreground mt-1">
                      Perangkat aktif
                    </p>
                  </CardContent>
                </Card>
              </>
            )}
          </div>

          {/* ================= CHART + BREAKDOWN ================= */}
          <div className="grid lg:grid-cols-5 gap-6">
            {/* Chart 7 Hari */}
            <Card className="lg:col-span-3 border-0 shadow-sm bg-white">
              <CardHeader className="pb-2">
                <div className="flex items-center gap-2">
                  <TrendingUp className="h-4 w-4 text-primary" />
                  <CardTitle className="text-base">
                    Kehadiran 7 Hari Terakhir
                  </CardTitle>
                </div>
              </CardHeader>
              <CardContent>
                {loading ? (
                  <Skeleton className="h-48 w-full rounded-lg" />
                ) : (
                  <div className="flex items-end gap-2 h-48 pt-4">
                    {stats?.chart_7_hari?.map((day, i) => {
                      const pct =
                        chartMax > 0 ? (day.hadir / chartMax) * 100 : 0;
                      const isToday = i === (stats?.chart_7_hari?.length || 1) - 1;
                      return (
                        <div
                          key={day.tanggal}
                          className="flex-1 flex flex-col items-center gap-1"
                        >
                          <span className="text-xs font-medium text-slate-600">
                            {day.hadir}
                          </span>
                          <div
                            className={`w-full rounded-t-md transition-all duration-500 ${isToday ? "bg-gradient-to-t from-blue-600 to-blue-400" : "bg-gradient-to-t from-slate-300 to-slate-200"}`}
                            style={{
                              height: `${Math.max(pct, 4)}%`,
                              minHeight: "8px",
                            }}
                          />
                          <span
                            className={`text-[10px] font-medium ${isToday ? "text-blue-600" : "text-muted-foreground"}`}
                          >
                            {day.hari}
                          </span>
                        </div>
                      );
                    })}
                  </div>
                )}
              </CardContent>
            </Card>

            {/* Breakdown Harian */}
            <Card className="lg:col-span-2 border-0 shadow-sm bg-white">
              <CardHeader className="pb-2">
                <div className="flex items-center gap-2">
                  <BookOpen className="h-4 w-4 text-primary" />
                  <CardTitle className="text-base">Rincian Hari Ini</CardTitle>
                </div>
              </CardHeader>
              <CardContent className="space-y-3">
                {loading ? (
                  [...Array(5)].map((_, i) => (
                    <Skeleton key={i} className="h-10 w-full" />
                  ))
                ) : (
                  <>
                    {[
                      {
                        label: "Hadir Tepat Waktu",
                        value: stats?.hari_ini?.total_hadir || 0,
                        color: "bg-emerald-500",
                        light: "bg-emerald-50",
                        textColor: "text-emerald-700",
                      },
                      {
                        label: "Terlambat",
                        value: stats?.hari_ini?.total_terlambat || 0,
                        color: "bg-amber-500",
                        light: "bg-amber-50",
                        textColor: "text-amber-700",
                      },
                      {
                        label: "Izin",
                        value: stats?.hari_ini?.total_izin || 0,
                        color: "bg-blue-500",
                        light: "bg-blue-50",
                        textColor: "text-blue-700",
                      },
                      {
                        label: "Sakit",
                        value: stats?.hari_ini?.total_sakit || 0,
                        color: "bg-orange-500",
                        light: "bg-orange-50",
                        textColor: "text-orange-700",
                      },
                      {
                        label: "Alfa",
                        value: stats?.hari_ini?.total_alfa || 0,
                        color: "bg-red-500",
                        light: "bg-red-50",
                        textColor: "text-red-700",
                      },
                      {
                        label: "Belum Absen",
                        value: stats?.hari_ini?.total_belum_absen || 0,
                        color: "bg-slate-400",
                        light: "bg-slate-50",
                        textColor: "text-slate-600",
                      },
                    ].map((item) => {
                      const pct =
                        stats?.total_siswa > 0
                          ? Math.round(
                            (item.value / stats.total_siswa) * 100,
                          )
                          : 0;
                      return (
                        <div
                          key={item.label}
                          className={`flex items-center justify-between p-3 rounded-lg ${item.light}`}
                        >
                          <div className="flex items-center gap-3">
                            <div
                              className={`w-2.5 h-2.5 rounded-full ${item.color}`}
                            />
                            <span
                              className={`text-sm font-medium ${item.textColor}`}
                            >
                              {item.label}
                            </span>
                          </div>
                          <div className="flex items-center gap-2">
                            <span
                              className={`text-sm font-bold ${item.textColor}`}
                            >
                              {item.value}
                            </span>
                            <span className="text-xs text-muted-foreground">
                              ({pct}%)
                            </span>
                          </div>
                        </div>
                      );
                    })}
                  </>
                )}
              </CardContent>
            </Card>
          </div>

          {/* ================= INFO SISTEM ================= */}
          <Card className="border-0 shadow-sm bg-gradient-to-r from-slate-800 to-slate-900 text-white">
            <CardContent className="p-6">
              <div className="flex items-start gap-4">
                <div className="p-3 bg-white/10 rounded-xl">
                  <ShieldCheck className="h-6 w-6 text-emerald-400" />
                </div>
                <div className="space-y-1">
                  <h3 className="font-semibold text-lg">
                    Sistem Presensi IoT Aktif
                  </h3>
                  <p className="text-sm text-slate-300">
                    Presensi otomatis melalui sensor sidik jari (fingerprint).
                    Data tercatat secara real-time dari perangkat ESP8266 yang
                    terpasang di setiap titik absensi.
                  </p>
                  <div className="flex flex-wrap gap-3 pt-2">
                    <Badge className="bg-white/10 text-slate-200 border-white/20 hover:bg-white/20">
                      <Fingerprint className="h-3 w-3 mr-1" />
                      {stats?.total_fingerprint || 0} Fingerprint Terdaftar
                    </Badge>
                    <Badge className="bg-white/10 text-slate-200 border-white/20 hover:bg-white/20">
                      <Smartphone className="h-3 w-3 mr-1" />
                      {stats?.total_perangkat || 0} Perangkat Terhubung
                    </Badge>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </main>
    </div>
  );
}
