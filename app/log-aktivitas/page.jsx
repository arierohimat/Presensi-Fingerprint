"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Sidebar from "@/components/Sidebar";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Activity } from "lucide-react";
import { logAPI, getUser } from "@/lib/api";
import { useToast } from "@/hooks/use-toast";

/* ================= ACTION BADGE ================= */
const actionBadge = (aksi) => {
  const map = {
    LOGIN: "bg-blue-100 text-blue-700",
    TAMBAH_SISWA: "bg-green-100 text-green-700",
    EDIT_SISWA: "bg-yellow-100 text-yellow-700",
    HAPUS_SISWA: "bg-red-100 text-red-700",
    TAMBAH_KELAS: "bg-green-100 text-green-700",
    TAMBAH_PERANGKAT: "bg-green-100 text-green-700",
    EDIT_PERANGKAT: "bg-yellow-100 text-yellow-700",
    TAMBAH_PENGGUNA: "bg-green-100 text-green-700",
  };
  return map[aksi] || "bg-gray-100 text-gray-700";
};

export default function LogAktivitasPage() {
  const router = useRouter();
  const { toast } = useToast();

  const [mounted, setMounted] = useState(false);
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [logs, setLogs] = useState([]);

  /* ================= INIT ================= */
  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    if (!mounted) return;

    const u = getUser();
    if (!u || u.peran !== "ADMIN") {
      router.push("/dashboard");
      return;
    }

    setUser(u);
    loadData();
  }, [mounted]);

  const loadData = async () => {
    setLoading(true);
    try {
      const res = await logAPI.getAll();
      if (res.success) setLogs(res.data);
    } catch {
      toast({
        title: "Error",
        description: "Gagal memuat data log",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  if (!mounted || !user) return null;

  return (
    <div className="flex min-h-screen bg-gray-50">
      <Sidebar />

      <main className="flex-1 lg:ml-72 p-4 md:p-6 lg:p-8">
        <div className="max-w-7xl mx-auto space-y-6">
          {/* ================= HEADER ================= */}
          <div>
            <h1 className="text-3xl font-bold flex items-center gap-2">
              <Activity className="h-7 w-7" />
              Log Aktivitas
            </h1>
            <p className="text-muted-foreground">
              Riwayat aktivitas sistem (100 terakhir)
            </p>
          </div>

          {/* ================= DATA ================= */}
          <Card>
            <CardContent className="p-0">
              {/* ===== DESKTOP TABLE ===== */}
              <div className="hidden lg:block overflow-x-auto">
                <table className="w-full">
                  <thead className="bg-muted">
                    <tr>
                      <th className="p-4 text-left">Waktu</th>
                      <th className="p-4 text-left">Aksi</th>
                      <th className="p-4 text-left">Pengguna</th>
                      <th className="p-4 text-left">Detail</th>
                      <th className="p-4 text-left">Info</th>
                    </tr>
                  </thead>
                  <tbody>
                    {loading ? (
                      [...Array(5)].map((_, i) => (
                        <tr key={i}>
                          <td colSpan={5} className="p-4">
                            <Skeleton className="h-8 w-full" />
                          </td>
                        </tr>
                      ))
                    ) : logs.length === 0 ? (
                      <tr>
                        <td
                          colSpan={5}
                          className="p-8 text-center text-muted-foreground"
                        >
                          Belum ada aktivitas tercatat
                        </td>
                      </tr>
                    ) : (
                      logs.map((log) => (
                        <tr key={log.id} className="border-b">
                          <td className="p-4 text-sm text-muted-foreground">
                            {new Date(log.created_at).toLocaleString("id-ID")}
                          </td>
                          <td className="p-4">
                            <Badge className={actionBadge(log.aksi)}>
                              {log.aksi.replaceAll("_", " ")}
                            </Badge>
                          </td>
                          <td className="p-4">
                            <div className="font-medium">
                              {log.pengguna?.nama || "System"}
                            </div>
                            <div className="text-sm text-muted-foreground">
                              {log.pengguna?.email}
                            </div>
                          </td>
                          <td className="p-4">
                            {log.detail && (
                              <code className="text-xs bg-muted px-2 py-1 rounded block max-w-md overflow-x-auto">
                                {log.detail}
                              </code>
                            )}
                          </td>
                          <td className="p-4 text-xs text-muted-foreground">
                            {log.ip_address && <div>IP: {log.ip_address}</div>}
                            {log.user_agent && (
                              <div className="max-w-xs truncate">
                                {log.user_agent}
                              </div>
                            )}
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>

              {/* ===== MOBILE CARD ===== */}
              <div className="lg:hidden p-4 space-y-4">
                {loading ? (
                  [...Array(3)].map((_, i) => (
                    <Skeleton key={i} className="h-28 rounded-xl" />
                  ))
                ) : logs.length === 0 ? (
                  <p className="text-center text-muted-foreground">
                    Belum ada aktivitas tercatat
                  </p>
                ) : (
                  logs.map((log) => (
                    <Card key={log.id}>
                      <CardContent className="p-4 space-y-2">
                        <div className="flex justify-between">
                          <Badge className={actionBadge(log.aksi)}>
                            {log.aksi.replaceAll("_", " ")}
                          </Badge>
                          <span className="text-xs text-muted-foreground">
                            {new Date(log.created_at).toLocaleString("id-ID")}
                          </span>
                        </div>

                        <div>
                          <p className="font-semibold">
                            {log.pengguna?.nama || "System"}
                          </p>
                          <p className="text-sm text-muted-foreground">
                            {log.pengguna?.email}
                          </p>
                        </div>

                        {log.detail && (
                          <code className="text-xs bg-muted px-2 py-1 rounded block">
                            {log.detail}
                          </code>
                        )}
                      </CardContent>
                    </Card>
                  ))
                )}
              </div>
            </CardContent>
          </Card>
        </div>
      </main>
    </div>
  );
}
