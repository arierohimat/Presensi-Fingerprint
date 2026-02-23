"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Sidebar from "@/components/Sidebar";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import { Badge } from "@/components/ui/badge";
import { Alert, AlertDescription } from "@/components/ui/alert";
import {
  Download,
  Filter,
  Calendar,
  CalendarOff,
  Loader2,
  Save,
  UserCheck,
  Users,
  CheckCircle2,
} from "lucide-react";
import { presensiAPI, kelasAPI, siswaAPI, getUser } from "@/lib/api";
import { useToast } from "@/hooks/use-toast";

/* ================= STATUS CONFIG ================= */
const STATUS_OPTIONS = [
  { value: "HADIR", label: "H", fullLabel: "Hadir", bg: "bg-emerald-100 text-emerald-700 border-emerald-300 hover:bg-emerald-200", activeBg: "bg-emerald-500 text-white border-emerald-600" },
  { value: "TERLAMBAT", label: "T", fullLabel: "Terlambat", bg: "bg-amber-100 text-amber-700 border-amber-300 hover:bg-amber-200", activeBg: "bg-amber-500 text-white border-amber-600" },
  { value: "IZIN", label: "I", fullLabel: "Izin", bg: "bg-blue-100 text-blue-700 border-blue-300 hover:bg-blue-200", activeBg: "bg-blue-500 text-white border-blue-600" },
  { value: "SAKIT", label: "S", fullLabel: "Sakit", bg: "bg-orange-100 text-orange-700 border-orange-300 hover:bg-orange-200", activeBg: "bg-orange-500 text-white border-orange-600" },
  { value: "ALFA", label: "A", fullLabel: "Alfa", bg: "bg-red-100 text-red-700 border-red-300 hover:bg-red-200", activeBg: "bg-red-500 text-white border-red-600" },
];

const statusBadge = (status) => {
  const opt = STATUS_OPTIONS.find((s) => s.value === status);
  return opt ? opt.activeBg : "bg-gray-100 text-gray-700";
};

export default function PresensiPage() {
  const router = useRouter();
  const { toast } = useToast();

  const [mounted, setMounted] = useState(false);
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  const [presensi, setPresensi] = useState([]);
  const [kelas, setKelas] = useState([]);
  const [hariLiburInfo, setHariLiburInfo] = useState(null);

  // Manual presensi mode
  const [manualMode, setManualMode] = useState(false);
  const [manualData, setManualData] = useState({}); // { [id_siswa]: status }
  const [savingBulk, setSavingBulk] = useState(false);
  const [exporting, setExporting] = useState(false);
  const [hasChanges, setHasChanges] = useState(false);

  const [filters, setFilters] = useState({
    tanggal: "",
    id_kelas: "",
    aktif: "true",
  });

  /* ================= EXPORT ================= */
  const handleExportPresensi = async () => {
    setExporting(true);
    try {
      const token = localStorage.getItem("token");
      const params = new URLSearchParams({
        tanggal_mulai: filters.tanggal,
        tanggal_selesai: filters.tanggal,
        aktif: filters.aktif,
      });
      if (filters.id_kelas) params.append("id_kelas", filters.id_kelas);

      const res = await fetch(`/api/presensi/export?${params.toString()}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (!res.ok) {
        const err = await res.json();
        throw new Error(err.error || "Export gagal");
      }

      const blob = await res.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `presensi_${filters.tanggal}.xlsx`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      window.URL.revokeObjectURL(url);
    } catch (err) {
      toast({ title: "Export gagal", description: err.message, variant: "destructive" });
    } finally {
      setExporting(false);
    }
  };

  const handleExportPDF = async () => {
    setExporting(true);
    try {
      const token = localStorage.getItem("token");
      const params = new URLSearchParams({
        tanggal_mulai: filters.tanggal,
        tanggal_selesai: filters.tanggal,
        aktif: filters.aktif,
      });
      if (filters.id_kelas) params.append("id_kelas", filters.id_kelas);

      const res = await fetch(`/api/presensi/export/pdf?${params}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (!res.ok) throw new Error("Export PDF gagal");

      const blob = await res.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `presensi_${filters.tanggal}.pdf`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      window.URL.revokeObjectURL(url);
    } catch (err) {
      toast({ title: "Error", description: err.message, variant: "destructive" });
    } finally {
      setExporting(false);
    }
  };

  /* ================= INIT ================= */
  useEffect(() => setMounted(true), []);

  useEffect(() => {
    if (!mounted) return;
    const u = getUser();
    if (!u) return router.push("/login");
    setUser(u);

    setFilters((f) => ({
      ...f,
      tanggal: new Date().toLocaleDateString("sv-SE", { timeZone: "Asia/Jakarta" }),
    }));

    loadInitial();
  }, [mounted]);

  const loadInitial = async () => {
    try {
      const k = await kelasAPI.getAll();
      if (k.success) setKelas(k.data);
    } finally {
      setLoading(false);
    }
  };

  const loadPresensi = async () => {
    const params = {};
    if (filters.tanggal) params.tanggal = filters.tanggal;
    if (filters.id_kelas) params.id_kelas = filters.id_kelas;
    if (filters.aktif && filters.aktif !== "all") params.aktif = filters.aktif;

    const res = await presensiAPI.getAll(params);
    if (res.success) {
      setPresensi(res.data);
      setHariLiburInfo(res.is_libur ? { alasan: res.alasan_libur } : null);

      // Build manualData from existing data
      const data = {};
      (res.data || []).forEach((p) => {
        data[p.id_siswa] = p.status;
      });
      setManualData(data);
      setHasChanges(false);
    }
  };

  useEffect(() => {
    if (!mounted || !filters.tanggal) return;
    setManualMode(false);
    loadPresensi();
  }, [mounted, filters.tanggal, filters.id_kelas, filters.aktif]);

  /* ================= MANUAL PRESENSI ================= */
  const toggleManualMode = () => {
    if (manualMode && hasChanges) {
      if (!confirm("Ada perubahan yang belum disimpan. Yakin ingin membatalkan?")) return;
    }
    setManualMode(!manualMode);
    // Reset changes
    const data = {};
    presensi.forEach((p) => { data[p.id_siswa] = p.status; });
    setManualData(data);
    setHasChanges(false);
  };

  const setStatus = (id_siswa, status) => {
    setManualData((prev) => ({ ...prev, [id_siswa]: status }));
    setHasChanges(true);
  };

  const setAllStatus = (status) => {
    const data = {};
    presensi.forEach((p) => { data[p.id_siswa] = status; });
    setManualData(data);
    setHasChanges(true);
  };

  const saveBulk = async () => {
    if (!filters.tanggal) {
      toast({ title: "❌ Error", description: "Pilih tanggal terlebih dahulu", variant: "destructive" });
      return;
    }

    // Build items from manualData where status changed from original
    const items = [];
    presensi.forEach((p) => {
      const newStatus = manualData[p.id_siswa];
      if (newStatus && newStatus !== p.status) {
        items.push({
          id_siswa: p.id_siswa,
          status: newStatus,
          keterangan: "",
        });
      }
    });

    if (items.length === 0) {
      toast({ title: "ℹ️ Info", description: "Tidak ada perubahan untuk disimpan." });
      return;
    }

    setSavingBulk(true);
    try {
      const res = await presensiAPI.createBulk({
        tanggal: filters.tanggal,
        items,
      });

      if (res.success) {
        const { created, updated } = res.data;
        toast({
          title: "✅ Presensi Disimpan",
          description: `${created} baru, ${updated} diperbarui dari ${items.length} perubahan.`,
        });
        setManualMode(false);
        loadPresensi();
      } else {
        toast({ title: "❌ Gagal", description: res.message, variant: "destructive" });
      }
    } catch {
      toast({ title: "❌ Error", description: "Koneksi ke server gagal.", variant: "destructive" });
    } finally {
      setSavingBulk(false);
    }
  };

  if (!mounted || !user) return null;

  // Count statuses for summary
  const statusCounts = {};
  STATUS_OPTIONS.forEach((s) => { statusCounts[s.value] = 0; });
  presensi.forEach((p) => {
    const st = manualMode ? (manualData[p.id_siswa] || p.status) : p.status;
    if (statusCounts[st] !== undefined) statusCounts[st]++;
  });

  const changedCount = presensi.filter((p) => manualData[p.id_siswa] && manualData[p.id_siswa] !== p.status).length;

  return (
    <div className="flex min-h-screen bg-gray-50">
      <Sidebar />

      <main className="flex-1 lg:ml-72 p-4 md:p-6 lg:p-8">
        <div className="max-w-7xl mx-auto space-y-6">
          {/* ================= HEADER ================= */}
          <div className="flex flex-col sm:flex-row justify-between gap-4">
            <div>
              <h1 className="text-3xl font-bold flex items-center gap-2">
                <Calendar className="h-7 w-7" />
                Data Presensi
              </h1>
              <p className="text-muted-foreground">
                Kelola presensi siswa berdasarkan tanggal dan kelas
              </p>
            </div>

            <div className="flex flex-wrap gap-2">
              {!hariLiburInfo && (
                <Button
                  variant={manualMode ? "default" : "secondary"}
                  onClick={toggleManualMode}
                  className={manualMode ? "bg-primary" : ""}
                >
                  <UserCheck className="mr-2 h-4 w-4" />
                  {manualMode ? "Mode Manual Aktif" : "Presensi Manual"}
                </Button>
              )}
              <Button variant="outline" onClick={handleExportPresensi} disabled={exporting}>
                {exporting ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Download className="mr-2 h-4 w-4" />}
                Excel
              </Button>
              <Button variant="outline" onClick={handleExportPDF} disabled={exporting}>
                {exporting ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Download className="mr-2 h-4 w-4" />}
                PDF
              </Button>
            </div>
          </div>

          {/* ================= FILTER ================= */}
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="flex items-center gap-2 text-base">
                <Filter className="h-4 w-4" />
                Filter
              </CardTitle>
            </CardHeader>
            <CardContent className="grid md:grid-cols-3 gap-4">
              <div>
                <Label>Tanggal</Label>
                <Input
                  type="date"
                  value={filters.tanggal}
                  onChange={(e) =>
                    setFilters({ ...filters, tanggal: e.target.value })
                  }
                />
              </div>

              <div>
                <Label>Kelas</Label>
                <Select
                  value={filters.id_kelas || "all"}
                  onValueChange={(v) =>
                    setFilters({
                      ...filters,
                      id_kelas: v === "all" ? "" : v,
                    })
                  }
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Semua kelas" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">Semua kelas</SelectItem>
                    {kelas.map((k) => (
                      <SelectItem key={k.id} value={k.id}>
                        {k.nama_kelas}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div>
                <Label>Status Siswa</Label>
                <Select
                  value={filters.aktif}
                  onValueChange={(v) =>
                    setFilters({ ...filters, aktif: v })
                  }
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="true">Aktif</SelectItem>
                    <SelectItem value="false">Nonaktif</SelectItem>
                    <SelectItem value="all">Semua</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </CardContent>
          </Card>

          {/* ================= HOLIDAY ALERT ================= */}
          {hariLiburInfo && (
            <Alert className="border-amber-200 bg-amber-50">
              <CalendarOff className="h-4 w-4 text-amber-600" />
              <AlertDescription className="text-sm text-amber-700">
                <strong>Hari Libur:</strong> {hariLiburInfo.alasan}. Tidak ada data presensi untuk tanggal ini.
              </AlertDescription>
            </Alert>
          )}

          {/* ================= MANUAL MODE TOOLBAR ================= */}
          {manualMode && (
            <Card className="border-primary/30 bg-primary/5">
              <CardContent className="p-4">
                <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <UserCheck className="h-5 w-5 text-primary" />
                    <div>
                      <p className="font-semibold text-sm">Mode Presensi Manual</p>
                      <p className="text-xs text-muted-foreground">
                        Klik tombol status untuk mengubah. {changedCount > 0 && <span className="text-primary font-medium">{changedCount} perubahan</span>}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 flex-wrap">
                    {/* Bulk set buttons */}
                    <span className="text-xs text-muted-foreground mr-1">Set semua:</span>
                    {STATUS_OPTIONS.filter(s => s.value !== "TERLAMBAT").map((opt) => (
                      <Button
                        key={opt.value}
                        variant="outline"
                        size="sm"
                        className={`text-xs px-2 h-7 ${opt.bg}`}
                        onClick={() => setAllStatus(opt.value)}
                      >
                        {opt.fullLabel}
                      </Button>
                    ))}
                    <div className="border-l pl-2 flex gap-2 ml-1">
                      <Button variant="outline" size="sm" onClick={toggleManualMode} disabled={savingBulk}>
                        Batal
                      </Button>
                      <Button size="sm" onClick={saveBulk} disabled={savingBulk || !hasChanges}>
                        {savingBulk ? <Loader2 className="mr-1 h-4 w-4 animate-spin" /> : <Save className="mr-1 h-4 w-4" />}
                        Simpan ({changedCount})
                      </Button>
                    </div>
                  </div>
                </div>

                {/* Status summary */}
                <div className="flex flex-wrap gap-2 mt-3 pt-3 border-t border-primary/10">
                  {STATUS_OPTIONS.map((opt) => (
                    <span key={opt.value} className={`inline-flex items-center gap-1 px-2 py-0.5 rounded text-xs font-medium border ${opt.bg.split(" hover:")[0]}`}>
                      {opt.fullLabel}: {statusCounts[opt.value]}
                    </span>
                  ))}
                  <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-xs font-medium bg-slate-100 text-slate-600 border border-slate-200">
                    Total: {presensi.length}
                  </span>
                </div>
              </CardContent>
            </Card>
          )}

          {/* ================= DATA ================= */}
          <Card>
            <CardContent className="p-0">
              {/* ===== DESKTOP TABLE ===== */}
              <div className="hidden lg:block overflow-x-auto">
                <table className="w-full">
                  <thead className="bg-muted">
                    <tr>
                      <th className="p-4 text-left w-12">#</th>
                      <th className="p-4 text-left">Nama</th>
                      <th className="p-4 text-left">Kelas</th>
                      {!manualMode && <th className="p-4 text-left">Waktu</th>}
                      <th className="p-4 text-left">{manualMode ? "Status (Klik untuk ubah)" : "Status"}</th>
                    </tr>
                  </thead>
                  <tbody>
                    {loading ? (
                      [...Array(5)].map((_, i) => (
                        <tr key={i}>
                          <td colSpan={manualMode ? 4 : 5} className="p-4">
                            <Skeleton className="h-8 w-full" />
                          </td>
                        </tr>
                      ))
                    ) : presensi.length === 0 ? (
                      <tr>
                        <td
                          colSpan={manualMode ? 4 : 5}
                          className="p-8 text-center text-muted-foreground"
                        >
                          {hariLiburInfo
                            ? "Hari libur — tidak ada presensi."
                            : filters.id_kelas
                              ? "Tidak ada siswa di kelas ini."
                              : "Pilih kelas untuk melihat data presensi."}
                        </td>
                      </tr>
                    ) : (
                      presensi.map((p, idx) => {
                        const currentStatus = manualMode
                          ? (manualData[p.id_siswa] || p.status)
                          : p.status;
                        const isChanged = manualMode && manualData[p.id_siswa] && manualData[p.id_siswa] !== p.status;

                        return (
                          <tr
                            key={p.id || p.id_siswa}
                            className={`border-b transition-colors ${isChanged ? "bg-primary/5" : "hover:bg-muted/50"}`}
                          >
                            <td className="p-4 text-muted-foreground text-sm">{idx + 1}</td>
                            <td className="p-4">
                              <div>
                                <span className="font-medium">{p.siswa?.nama}</span>
                                {isChanged && (
                                  <span className="ml-2 text-xs text-primary">• diubah</span>
                                )}
                              </div>
                            </td>
                            <td className="p-4 text-muted-foreground">{p.siswa?.kelas?.nama_kelas}</td>
                            {!manualMode && (
                              <td className="p-4 text-muted-foreground">
                                {p.waktu
                                  ? new Date(p.waktu).toLocaleTimeString("id-ID")
                                  : "-"}
                              </td>
                            )}
                            <td className="p-4">
                              {manualMode ? (
                                <div className="flex gap-1">
                                  {STATUS_OPTIONS.map((opt) => (
                                    <button
                                      key={opt.value}
                                      onClick={() => setStatus(p.id_siswa, opt.value)}
                                      className={`
                                        px-2.5 py-1 rounded-md text-xs font-bold border transition-all
                                        ${currentStatus === opt.value ? opt.activeBg : opt.bg}
                                      `}
                                      title={opt.fullLabel}
                                    >
                                      {opt.label}
                                    </button>
                                  ))}
                                </div>
                              ) : (
                                <Badge className={statusBadge(p.status)}>
                                  {p.status}
                                </Badge>
                              )}
                            </td>
                          </tr>
                        );
                      })
                    )}
                  </tbody>
                </table>
              </div>

              {/* ===== MOBILE CARD ===== */}
              <div className="lg:hidden p-4 space-y-3">
                {loading ? (
                  [...Array(3)].map((_, i) => (
                    <Skeleton key={i} className="h-24 rounded-xl" />
                  ))
                ) : presensi.length === 0 ? (
                  <p className="text-center text-muted-foreground py-8">
                    {hariLiburInfo
                      ? "Hari libur — tidak ada presensi."
                      : "Pilih kelas untuk melihat data."}
                  </p>
                ) : (
                  presensi.map((p, idx) => {
                    const currentStatus = manualMode
                      ? (manualData[p.id_siswa] || p.status)
                      : p.status;
                    const isChanged = manualMode && manualData[p.id_siswa] && manualData[p.id_siswa] !== p.status;

                    return (
                      <Card
                        key={p.id || p.id_siswa}
                        className={isChanged ? "border-primary/30 bg-primary/5" : ""}
                      >
                        <CardContent className="p-4 space-y-2">
                          <div className="flex justify-between items-start">
                            <div>
                              <p className="font-semibold">
                                {idx + 1}. {p.siswa?.nama}
                                {isChanged && <span className="ml-1 text-xs text-primary">• diubah</span>}
                              </p>
                              <p className="text-sm text-muted-foreground">
                                {p.siswa?.kelas?.nama_kelas}
                                {!manualMode && p.waktu && (
                                  <> • {new Date(p.waktu).toLocaleTimeString("id-ID")}</>
                                )}
                              </p>
                            </div>
                            {!manualMode && (
                              <Badge className={statusBadge(p.status)}>
                                {p.status}
                              </Badge>
                            )}
                          </div>

                          {manualMode && (
                            <div className="flex gap-1.5 pt-1">
                              {STATUS_OPTIONS.map((opt) => (
                                <button
                                  key={opt.value}
                                  onClick={() => setStatus(p.id_siswa, opt.value)}
                                  className={`
                                    flex-1 py-1.5 rounded-md text-xs font-bold border transition-all
                                    ${currentStatus === opt.value ? opt.activeBg : opt.bg}
                                  `}
                                >
                                  {opt.label}
                                </button>
                              ))}
                            </div>
                          )}
                        </CardContent>
                      </Card>
                    );
                  })
                )}
              </div>
            </CardContent>
          </Card>

          {/* ================= FLOATING SAVE BAR (MOBILE) ================= */}
          {manualMode && hasChanges && (
            <div className="lg:hidden fixed bottom-0 left-0 right-0 p-4 bg-white border-t shadow-lg z-50">
              <div className="flex gap-2">
                <Button variant="outline" className="flex-1" onClick={toggleManualMode} disabled={savingBulk}>
                  Batal
                </Button>
                <Button className="flex-1" onClick={saveBulk} disabled={savingBulk}>
                  {savingBulk ? <Loader2 className="mr-1 h-4 w-4 animate-spin" /> : <Save className="mr-1 h-4 w-4" />}
                  Simpan ({changedCount} ubah)
                </Button>
              </div>
            </div>
          )}
        </div>
      </main>
    </div>
  );
}
