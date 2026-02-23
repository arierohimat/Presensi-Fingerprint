"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Sidebar from "@/components/Sidebar";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  DialogFooter,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { siswaAPI, kelasAPI, getUser } from "@/lib/api";
import { enrollmentAPI } from "@/lib/enrollment-api";
import {
  Plus,
  Pencil,
  Trash2,
  Search,
  Fingerprint,
  User,
  CheckCircle,
  Clock,
  XCircle,
  RefreshCw,
} from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { Skeleton } from "@/components/ui/skeleton";
import { Badge } from "@/components/ui/badge";
import { Alert, AlertDescription } from "@/components/ui/alert";

export default function SiswaPage() {
  const router = useRouter();
  const { toast } = useToast();
  const [siswa, setSiswa] = useState([]);
  const [kelas, setKelas] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [filterAktif, setFilterAktif] = useState("true");
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editData, setEditData] = useState(null);
  const [user, setUser] = useState(null);
  const [mounted, setMounted] = useState(false);

  // Enrollment states
  const [enrollmentDialogOpen, setEnrollmentDialogOpen] = useState(false);
  const [enrollingStudent, setEnrollingStudent] = useState(null);
  const [enrollmentCode, setEnrollmentCode] = useState("");
  const [enrollmentLoading, setEnrollmentLoading] = useState(false);

  const [submitting, setSubmitting] = useState(false);
  const [formErrors, setFormErrors] = useState({});
  const [deleteConfirmOpen, setDeleteConfirmOpen] = useState(false);
  const [studentToDelete, setStudentToDelete] = useState(null);
  const [deleteLoading, setDeleteLoading] = useState(false);

  const [formData, setFormData] = useState({
    nama: "",
    fingerprint_id: "",
    id_kelas: "",
    no_telepon_ortu: "",
    jenis_kelamin: "L",
    alamat: "",
  });

  useEffect(() => {
    setMounted(true);
    const userData = getUser();
    setUser(userData);

    if (!userData) {
      router.push("/login");
      return;
    }
    loadData();
  }, []);

  useEffect(() => {
    if (!mounted) return;
    setLoading(true);
    loadData();
  }, [filterAktif]);

  const loadData = async () => {
    try {
      const [siswaResult, kelasResult] = await Promise.all([
        siswaAPI.getAll({ aktif: filterAktif !== "all" ? filterAktif : undefined }),
        kelasAPI.getAll(),
      ]);

      if (siswaResult.success) setSiswa(siswaResult.data);
      if (kelasResult.success) setKelas(kelasResult.data);
    } catch (error) {
      toast({
        title: "Error",
        description: "Gagal memuat data",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  const validateForm = () => {
    const errors = {};
    if (!formData.nama || formData.nama.trim().length < 3) {
      errors.nama = "Nama minimal 3 karakter";
    }
    if (!formData.id_kelas) {
      errors.id_kelas = "Kelas wajib dipilih";
    }
    if (formData.no_telepon_ortu && !/^\d+$/.test(formData.no_telepon_ortu)) {
      errors.no_telepon_ortu = "No telepon harus berupa angka";
    }

    setFormErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validateForm()) return;

    setSubmitting(true);
    try {
      const result = editData
        ? await siswaAPI.update(editData.id, formData)
        : await siswaAPI.create(formData);

      if (result.success) {
        toast({
          title: "✅ Berhasil",
          description: `Siswa ${formData.nama} ${editData ? "diperbarui" : "ditambahkan"}`,
        });
        setDialogOpen(false);
        resetForm();
        loadData();
      } else {
        toast({
          title: "❌ Gagal",
          description: result.error || "Terjadi kesalahan saat menyimpan",
          variant: "destructive",
        });
      }
    } catch (error) {
      toast({
        title: "❌ Error",
        description: "Gagal menyambung ke server",
        variant: "destructive",
      });
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async () => {
    if (!studentToDelete) return;
    setDeleteLoading(true);

    try {
      const result = await siswaAPI.delete(studentToDelete.id);
      if (result.success) {
        toast({
          title: "🗑️ Berhasil",
          description: `Siswa ${studentToDelete.nama} dinonaktifkan`
        });
        setDeleteConfirmOpen(false);
        setStudentToDelete(null);
        loadData();
      } else {
        toast({
          title: "❌ Gagal",
          description: result.error || "Gagal menghapus siswa",
          variant: "destructive",
        });
      }
    } catch (error) {
      toast({
        title: "❌ Error",
        description: "Terjadi kesalahan sistem",
        variant: "destructive",
      });
    } finally {
      setDeleteLoading(false);
    }
  };

  const openDeleteConfirm = (item) => {
    setStudentToDelete(item);
    setDeleteConfirmOpen(true);
  };

  const resetForm = () => {
    setFormData({
      nama: "",
      fingerprint_id: "",
      id_kelas: "",
      no_telepon_ortu: "",
      jenis_kelamin: "L",
      alamat: "",
    });
    setEditData(null);
    setFormErrors({});
  };

  const handleEdit = (item) => {
    setEditData(item);
    setFormData({
      nama: item.nama,
      fingerprint_id: item.fingerprint_id,
      id_kelas: item.id_kelas,
      no_telepon_ortu: item.no_telepon_ortu || "",
      jenis_kelamin: item.jenis_kelamin,
      alamat: item.alamat || "",
    });
    setFormErrors({});
    setDialogOpen(true);
  };

  // Enrollment functions
  const handleStartEnrollment = async (student) => {
    setEnrollingStudent(student);
    setEnrollmentLoading(true);
    setEnrollmentDialogOpen(true);

    try {
      const result = await enrollmentAPI.startEnrollment(student.id);

      if (result.success) {
        setEnrollmentCode(result.enrollment_code);
        toast({
          title: "Enrollment Dimulai",
          description: `Kode: ${result.enrollment_code}`,
        });
      } else {
        toast({
          title: "Error",
          description: result.error || "Gagal memulai enrollment",
          variant: "destructive",
        });
        setEnrollmentDialogOpen(false);
      }
    } catch (error) {
      toast({
        title: "Error",
        description: "Terjadi kesalahan",
        variant: "destructive",
      });
      setEnrollmentDialogOpen(false);
    } finally {
      setEnrollmentLoading(false);
    }
  };

  const handleCancelEnrollment = async () => {
    try {
      if (enrollmentCode) {
        await enrollmentAPI.cancelEnrollment(enrollmentCode);
      }
      setEnrollmentDialogOpen(false);
      setEnrollmentCode("");
      setEnrollingStudent(null);
      toast({ title: "Enrollment dibatalkan" });
    } catch (error) {
      console.error("Cancel enrollment error:", error);
    }
  };

  const handleRefreshEnrollment = () => {
    loadData();
  };

  const getEnrollmentStatus = (student) => {
    switch (student.fingerprint_status) {
      case "BELUM_DAFTAR":
        return {
          status: "not_enrolled",
          label: "Belum Terdaftar",
          color: "bg-gray-100 text-gray-800",
          icon: XCircle,
        };
      case "PROSES":
        return {
          status: "pending",
          label: "Proses",
          color: "bg-yellow-100 text-yellow-800",
          icon: Clock,
        };
      case "TERDAFTAR":
        return {
          status: "enrolled",
          label: "Terdaftar",
          color: "bg-green-100 text-green-800",
          icon: CheckCircle,
        };
      case "DICABUT":
        return {
          status: "revoked",
          label: "Dicabut",
          color: "bg-red-100 text-red-800",
          icon: XCircle,
        };
      default:
        return {
          status: "unknown",
          label: "Tidak Diketahui",
          color: "bg-gray-100 text-gray-800",
          icon: XCircle,
        };
    }
  };

  const filteredSiswa = siswa.filter(
    (s) =>
      s.nama.toLowerCase().includes(search.toLowerCase()) ||
      (s.fingerprint_id &&
        String(s.fingerprint_id).toLowerCase().includes(search.toLowerCase())),
  );

  if (!mounted || !user) return null;

  return (
    <div className="flex min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 dark:from-gray-900 dark:to-gray-800">
      <Sidebar />

      <main className="flex-1 lg:ml-72 p-4 md:p-6 lg:p-8">
        <div className="max-w-7xl mx-auto space-y-6">
          {/* Header */}
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
            <div>
              <h1 className="text-3xl md:text-4xl font-bold flex items-center gap-3">
                <User className="h-8 w-8 text-primary" />
                Data Siswa
              </h1>
              <p className="text-muted-foreground mt-2">
                Kelola data siswa dan fingerprint
              </p>
            </div>

            {user?.peran === "ADMIN" && (
              <Dialog open={dialogOpen} onOpenChange={(val) => {
                setDialogOpen(val);
                if (!val) resetForm();
              }}>
                <DialogTrigger asChild>
                  <Button onClick={resetForm} size="lg" className="shadow-lg">
                    <Plus className="mr-2 h-5 w-5" />
                    Tambah Siswa
                  </Button>
                </DialogTrigger>
                <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
                  <DialogHeader>
                    <DialogTitle className="text-2xl">
                      {editData ? "Edit Siswa" : "Tambah Siswa"}
                    </DialogTitle>
                  </DialogHeader>
                  <form onSubmit={handleSubmit} className="space-y-6">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div className="space-y-2">
                        <Label className="text-base">Nama Lengkap *</Label>
                        <Input
                          required
                          value={formData.nama}
                          onChange={(e) => {
                            setFormData({ ...formData, nama: e.target.value });
                            setFormErrors({ ...formErrors, nama: null });
                          }}
                          className={`h-11 ${formErrors.nama ? "border-red-500" : ""}`}
                        />
                        {formErrors.nama && (
                          <div className="text-red-500 text-xs flex items-center gap-1 mt-1">
                            <Clock className="h-3 w-3" /> {formErrors.nama}
                          </div>
                        )}
                      </div>
                      <div className="space-y-2">
                        <Label className="text-base">Kelas *</Label>
                        <Select
                          required
                          value={formData.id_kelas}
                          onValueChange={(value) => {
                            setFormData({ ...formData, id_kelas: value });
                            setFormErrors({ ...formErrors, id_kelas: null });
                          }}
                        >
                          <SelectTrigger className={`h-11 ${formErrors.id_kelas ? "border-red-500" : ""}`}>
                            <SelectValue placeholder="Pilih kelas" />
                          </SelectTrigger>
                          <SelectContent>
                            {kelas.map((k) => (
                              <SelectItem key={k.id} value={k.id}>
                                {k.nama_kelas} - {k.tahun_ajaran?.nama || "TA ?"}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                        {formErrors.id_kelas && (
                          <div className="text-red-500 text-xs flex items-center gap-1 mt-1">
                            <Clock className="h-3 w-3" /> {formErrors.id_kelas}
                          </div>
                        )}
                      </div>
                      <div className="space-y-2">
                        <Label className="text-base">Jenis Kelamin</Label>
                        <Select
                          value={formData.jenis_kelamin}
                          onValueChange={(value) =>
                            setFormData({ ...formData, jenis_kelamin: value })
                          }
                        >
                          <SelectTrigger className="h-11">
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="L">Laki-laki</SelectItem>
                            <SelectItem value="P">Perempuan</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                      <div className="space-y-2">
                        <Label className="text-base">
                          No. Telepon Orang Tua
                        </Label>
                        <Input
                          value={formData.no_telepon_ortu}
                          onChange={(e) => {
                            setFormData({
                              ...formData,
                              no_telepon_ortu: e.target.value,
                            });
                            setFormErrors({ ...formErrors, no_telepon_ortu: null });
                          }}
                          className={`h-11 ${formErrors.no_telepon_ortu ? "border-red-500" : ""}`}
                          placeholder="08123456789"
                        />
                        {formErrors.no_telepon_ortu && (
                          <div className="text-red-500 text-xs flex items-center gap-1 mt-1">
                            <Clock className="h-3 w-3" /> {formErrors.no_telepon_ortu}
                          </div>
                        )}
                      </div>
                    </div>
                    <div className="space-y-2">
                      <Label className="text-base">Alamat</Label>
                      <Input
                        value={formData.alamat}
                        onChange={(e) =>
                          setFormData({ ...formData, alamat: e.target.value })
                        }
                        className="h-11"
                      />
                    </div>
                    <div className="flex gap-3 justify-end pt-4 border-t">
                      <Button
                        type="button"
                        variant="outline"
                        onClick={() => setDialogOpen(false)}
                        size="lg"
                        disabled={submitting}
                      >
                        Batal
                      </Button>
                      <Button type="submit" size="lg" disabled={submitting}>
                        {submitting && <RefreshCw className="mr-2 h-4 w-4 animate-spin" />}
                        Simpan
                      </Button>
                    </div>
                  </form>
                </DialogContent>
              </Dialog>
            )}
          </div>

          {/* Search & Table Card */}
          <Card className="shadow-lg">
            <CardHeader className="border-b bg-muted/30">
              <div className="flex items-center gap-3">
                <Search className="h-5 w-5 text-muted-foreground" />
                <Input
                  placeholder="Cari nama atau Fingerprint ID..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  className="max-w-md h-11"
                />
                <Select
                  value={filterAktif}
                  onValueChange={(v) => setFilterAktif(v)}
                >
                  <SelectTrigger className="w-[160px] h-11">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="true">Aktif</SelectItem>
                    <SelectItem value="false">Nonaktif</SelectItem>
                    <SelectItem value="all">Semua</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </CardHeader>
            <CardContent className="p-0">
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead className="bg-muted/50">
                    <tr className="border-b">
                      <th className="text-left p-4 font-semibold">Nama</th>
                      <th className="text-left p-4 font-semibold">
                        Fingerprint
                      </th>
                      <th className="text-left p-4 font-semibold">Status</th>
                      <th className="text-left p-4 font-semibold">Kelas</th>
                      <th className="text-left p-4 font-semibold">
                        Jenis Kelamin
                      </th>
                      {user?.peran === "ADMIN" && (
                        <th className="text-left p-4 font-semibold">Aksi</th>
                      )}
                    </tr>
                  </thead>
                  <tbody>
                    {loading ? (
                      Array.from({ length: 5 }).map((_, i) => (
                        <tr key={i} className="border-b">
                          <td className="p-4" colSpan="6">
                            <Skeleton className="h-12 w-full" />
                          </td>
                        </tr>
                      ))
                    ) : filteredSiswa.length === 0 ? (
                      <tr>
                        <td
                          colSpan="6"
                          className="text-center p-12 text-muted-foreground"
                        >
                          Tidak ada data siswa
                        </td>
                      </tr>
                    ) : (
                      filteredSiswa.map((s) => {
                        const enrollStatus = getEnrollmentStatus(s);
                        const StatusIcon = enrollStatus.icon;

                        return (
                          <tr
                            key={s.id}
                            className="border-b hover:bg-muted/30 transition-colors"
                          >
                            <td className="p-4 font-medium">{s.nama}</td>
                            <td className="p-4">
                              {s.fingerprint_id ? (
                                <Badge variant="outline" className="font-mono">
                                  <Fingerprint className="h-3 w-3 mr-1" />
                                  FP{String(s.fingerprint_id).padStart(4, "0")}
                                </Badge>
                              ) : (
                                <span className="text-muted-foreground text-sm">
                                  -
                                </span>
                              )}
                            </td>

                            <td className="p-4">
                              <Badge className={enrollStatus.color}>
                                <StatusIcon className="h-3 w-3 mr-1" />
                                {enrollStatus.label}
                              </Badge>
                            </td>
                            <td className="p-4">
                              <Badge variant="outline">
                                {s.kelas ? `${s.kelas.nama_kelas} (${s.kelas.tahun_ajaran?.nama || "TA ?"})` : "-"}
                              </Badge>
                            </td>
                            <td className="p-4">
                              {s.jenis_kelamin === "L"
                                ? "Laki-laki"
                                : "Perempuan"}
                            </td>
                            {user?.peran === "ADMIN" && (
                              <td className="p-4">
                                <div className="flex gap-2">
                                  {enrollStatus.status !== "enrolled" && (
                                    <Button
                                      size="sm"
                                      variant="default"
                                      onClick={() => handleStartEnrollment(s)}
                                      className="bg-blue-600 hover:bg-blue-700"
                                    >
                                      <Fingerprint className="h-4 w-4 mr-1" />
                                      Enroll
                                    </Button>
                                  )}
                                  <Button
                                    size="sm"
                                    variant="outline"
                                    onClick={() => handleEdit(s)}
                                  >
                                    <Pencil className="h-4 w-4" />
                                  </Button>
                                  <Button
                                    size="sm"
                                    variant="destructive"
                                    onClick={() => openDeleteConfirm(s)}
                                  >
                                    <Trash2 className="h-4 w-4" />
                                  </Button>
                                </div>
                              </td>
                            )}
                          </tr>
                        );
                      })
                    )}
                  </tbody>
                </table>
              </div>
            </CardContent>
          </Card>
        </div>
      </main>

      {/* Enrollment Dialog */}
      <Dialog
        open={enrollmentDialogOpen}
        onOpenChange={setEnrollmentDialogOpen}
      >
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Fingerprint className="h-6 w-6" />
              Enrollment Fingerprint
            </DialogTitle>
          </DialogHeader>

          {enrollmentLoading ? (
            <div className="py-8 text-center">
              <RefreshCw className="h-8 w-8 animate-spin mx-auto text-primary" />
              <p className="mt-4 text-muted-foreground">
                Memulai enrollment...
              </p>
            </div>
          ) : (
            <div className="space-y-6">
              <Alert className="border-blue-200 bg-blue-50 dark:bg-blue-950">
                <Fingerprint className="h-4 w-4" />
                <AlertDescription>
                  <strong>Siswa:</strong> {enrollingStudent?.nama}
                </AlertDescription>
              </Alert>

              <div className="bg-gradient-to-br from-primary/10 to-primary/5 p-6 rounded-lg border-2 border-primary/20">
                <p className="text-sm text-muted-foreground mb-2 text-center">
                  Kode Enrollment:
                </p>
                <div className="text-4xl font-bold text-center tracking-widest text-primary">
                  {enrollmentCode}
                </div>
              </div>

              <div className="space-y-3 text-sm">
                <p className="font-semibold">Langkah-langkah:</p>
                <ol className="space-y-2 list-decimal list-inside text-muted-foreground">
                  <li>
                    Tekan <strong>tombol</strong> di ESP8266
                  </li>
                  <li>ESP8266 akan mendeteksi enrollment ini</li>
                  <li>
                    Scan fingerprint <strong>3 kali</strong>
                  </li>
                  <li>Tunggu konfirmasi di LCD</li>
                  <li>Refresh halaman untuk melihat hasil</li>
                </ol>
              </div>

              <Alert>
                <Clock className="h-4 w-4" />
                <AlertDescription>
                  Session enrollment berlaku <strong>30 menit</strong>
                </AlertDescription>
              </Alert>
            </div>
          )}

          <DialogFooter className="gap-2">
            <Button variant="outline" onClick={handleCancelEnrollment}>
              Batal
            </Button>
            <Button onClick={handleRefreshEnrollment}>
              <RefreshCw className="h-4 w-4 mr-2" />
              Refresh Data
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
      {/* Delete Confirmation Dialog */}
      <Dialog open={deleteConfirmOpen} onOpenChange={setDeleteConfirmOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2 text-red-600">
              <Trash2 className="h-5 w-5" />
              Konfirmasi Nonaktifkan Siswa
            </DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <Alert className="border-amber-200 bg-amber-50">
              <Clock className="h-4 w-4 text-amber-600" />
              <AlertDescription className="text-sm text-amber-700">
                Siswa <strong>{studentToDelete?.nama}</strong> akan dinonaktifkan.
                Data absensi tidak akan dihapus, namun siswa tidak lagi muncul di daftar aktif.
              </AlertDescription>
            </Alert>

            {studentToDelete?.fingerprint_status === "TERDAFTAR" && (
              <Alert className="border-red-200 bg-red-50">
                <Fingerprint className="h-4 w-4 text-red-600" />
                <AlertDescription className="text-sm text-red-700 font-semibold">
                  PENTING: Fingerprint siswa ini akan otomatis dijadwalkan untuk dihapus dari sensor!
                </AlertDescription>
              </Alert>
            )}

            <p className="text-sm text-muted-foreground">
              Tindakan ini tidak dapat dibatalkan secara langsung melalui sensor. Yakin ingin melanjutkan?
            </p>
          </div>
          <DialogFooter className="gap-2">
            <Button
              variant="outline"
              onClick={() => setDeleteConfirmOpen(false)}
              disabled={deleteLoading}
            >
              Batal
            </Button>
            <Button
              variant="destructive"
              onClick={handleDelete}
              disabled={deleteLoading}
            >
              {deleteLoading && <RefreshCw className="mr-2 h-4 w-4 animate-spin" />}
              Nonaktifkan Siswa
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
