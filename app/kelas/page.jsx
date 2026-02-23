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
  DialogDescription,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { kelasAPI, penggunaAPI, tahunAjaranAPI, getUser } from "@/lib/api";
import { Plus, Users, Pencil, Trash2, Eye, Loader2, AlertCircle, School } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { Skeleton } from "@/components/ui/skeleton";
import { Badge } from "@/components/ui/badge";

export default function KelasPage() {
  const router = useRouter();
  const { toast } = useToast();

  const [mounted, setMounted] = useState(false);
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  const [kelas, setKelas] = useState([]);
  const [pengguna, setPengguna] = useState([]);
  const [tahunAjaran, setTahunAjaran] = useState([]);

  const [dialogOpen, setDialogOpen] = useState(false);
  const [isEdit, setIsEdit] = useState(false);
  const [selectedId, setSelectedId] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const [formErrors, setFormErrors] = useState({});

  // Delete dialog state
  const [deleteDialog, setDeleteDialog] = useState({ open: false, item: null });
  const [deleteLoading, setDeleteLoading] = useState(false);

  const [formData, setFormData] = useState({
    nama_kelas: "",
    tingkat: "7",
    id_tahun_ajaran: "",
    id_guru: "",
    id_wali_kelas: "",
  });

  /* ================= INIT ================= */
  useEffect(() => {
    setMounted(true);
    const u = getUser();
    if (!u) return router.push("/login");
    setUser(u);
    loadData(u);
  }, []);

  const loadData = async (u = user) => {
    setLoading(true);
    try {
      const kelasRes = await kelasAPI.getAll();
      if (kelasRes.success) setKelas(kelasRes.data);

      if (u?.peran === "ADMIN") {
        const penggunaRes = await penggunaAPI.getAll();
        if (penggunaRes.success) setPengguna(penggunaRes.data);

        const taRes = await tahunAjaranAPI.getAll();
        if (taRes.success) {
          const activeTA = taRes.data.find(ta => ta.aktif);
          setTahunAjaran(taRes.data);

          if (!isEdit && activeTA && !formData.id_tahun_ajaran) {
            setFormData(prev => ({ ...prev, id_tahun_ajaran: activeTA.id }));
          }
        }
      }
    } catch {
      toast({
        title: "Error",
        description: "Gagal memuat data",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  /* ================= FORM ================= */
  const resetForm = () => {
    const activeTA = tahunAjaran.find(ta => ta.aktif);
    setFormData({
      nama_kelas: "",
      tingkat: "7",
      id_tahun_ajaran: activeTA ? activeTA.id : "",
      id_guru: "",
      id_wali_kelas: "",
    });
    setIsEdit(false);
    setSelectedId(null);
    setFormErrors({});
  };

  /* ================= VALIDASI ================= */
  const validateForm = () => {
    const errors = {};

    if (!formData.nama_kelas || formData.nama_kelas.trim().length < 2) {
      errors.nama_kelas = "Nama kelas minimal 2 karakter";
    }

    if (!formData.id_tahun_ajaran) {
      errors.id_tahun_ajaran = "Tahun ajaran wajib dipilih";
    }

    if (!formData.id_guru) {
      errors.id_guru = "Guru wajib dipilih";
    }

    if (!formData.id_wali_kelas) {
      errors.id_wali_kelas = "Wali kelas wajib dipilih";
    }

    // Cek duplikat nama kelas di tahun ajaran yang sama
    const existing = kelas.find(
      (k) =>
        k.nama_kelas.toLowerCase() === formData.nama_kelas.trim().toLowerCase() &&
        k.id_tahun_ajaran === formData.id_tahun_ajaran &&
        k.id !== selectedId,
    );
    if (existing) {
      errors.nama_kelas = "Nama kelas sudah ada di tahun ajaran ini";
    }

    setFormErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validateForm()) return;

    setSubmitting(true);
    try {
      const payload = {
        ...formData,
        tingkat: parseInt(formData.tingkat),
      };

      const res = isEdit
        ? await kelasAPI.update(selectedId, payload)
        : await kelasAPI.create(payload);

      if (res.success) {
        const taName = tahunAjaran.find(t => t.id === formData.id_tahun_ajaran)?.nama || "";
        toast({
          title: isEdit ? "✅ Kelas Diperbarui" : "✅ Kelas Ditambahkan",
          description: `"${formData.nama_kelas}" (${taName}) berhasil ${isEdit ? "diperbarui" : "ditambahkan"}.`,
        });
        setDialogOpen(false);
        resetForm();
        loadData();
      } else {
        toast({
          title: "❌ Gagal Menyimpan",
          description: res.message || "Terjadi kesalahan saat menyimpan data.",
          variant: "destructive",
        });
      }
    } catch {
      toast({ title: "❌ Error", description: "Koneksi ke server gagal.", variant: "destructive" });
    } finally {
      setSubmitting(false);
    }
  };

  const handleEdit = (k) => {
    setIsEdit(true);
    setSelectedId(k.id);
    setFormData({
      nama_kelas: k.nama_kelas,
      tingkat: k.tingkat.toString(),
      id_tahun_ajaran: k.id_tahun_ajaran,
      id_guru: k.id_guru || "",
      id_wali_kelas: k.id_wali_kelas || "",
    });
    setFormErrors({});
    setDialogOpen(true);
  };

  /* ================= DELETE ================= */
  const openDeleteDialog = (k) => {
    setDeleteDialog({ open: true, item: k });
  };

  const handleDelete = async () => {
    const item = deleteDialog.item;
    if (!item) return;

    setDeleteLoading(true);
    try {
      const res = await kelasAPI.delete(item.id);
      if (res.success) {
        toast({
          title: "🗑️ Kelas Dinonaktifkan",
          description: `"${item.nama_kelas}" berhasil dinonaktifkan.`,
        });
        setDeleteDialog({ open: false, item: null });
        loadData();
      } else {
        toast({
          title: "❌ Gagal Menghapus",
          description: res.message || "Terjadi kesalahan.",
          variant: "destructive",
        });
      }
    } catch {
      toast({ title: "❌ Error", description: "Koneksi ke server gagal.", variant: "destructive" });
    } finally {
      setDeleteLoading(false);
    }
  };

  // Helper: clear a specific form error on change
  const clearError = (field) => {
    if (formErrors[field]) {
      setFormErrors(prev => ({ ...prev, [field]: undefined }));
    }
  };

  if (!mounted || !user) return null;

  const siswaCount = deleteDialog.item?._count?.siswa || 0;
  const hasSiswa = siswaCount > 0;

  return (
    <div className="flex min-h-screen bg-gray-50">
      <Sidebar />

      <main className="flex-1 lg:ml-72 p-4 md:p-6 lg:p-8">
        <div className="max-w-7xl mx-auto space-y-6">
          {/* HEADER */}
          <div className="flex justify-between items-center">
            <div>
              <h1 className="text-3xl font-bold flex items-center gap-2">
                <School className="h-7 w-7" />
                Data Kelas
              </h1>
              <p className="text-muted-foreground">Kelola data kelas</p>
            </div>

            {user?.peran === "ADMIN" && (
              <Dialog open={dialogOpen} onOpenChange={(v) => { setDialogOpen(v); if (!v) resetForm(); }}>
                <DialogTrigger asChild>
                  <Button onClick={resetForm}>
                    <Plus className="mr-2 h-4 w-4" />
                    Tambah Kelas
                  </Button>
                </DialogTrigger>

                <DialogContent className="max-w-xl">
                  <DialogHeader>
                    <DialogTitle>
                      {isEdit ? "Edit Kelas" : "Tambah Kelas"}
                    </DialogTitle>
                  </DialogHeader>

                  <form onSubmit={handleSubmit} className="space-y-4">
                    <div>
                      <Label>Nama Kelas *</Label>
                      <Input
                        required
                        placeholder="Contoh: VII A"
                        value={formData.nama_kelas}
                        onChange={(e) => {
                          setFormData({ ...formData, nama_kelas: e.target.value });
                          clearError("nama_kelas");
                        }}
                        className={formErrors.nama_kelas ? "border-red-500 focus-visible:ring-red-500" : ""}
                      />
                      {formErrors.nama_kelas && (
                        <p className="text-xs text-red-500 mt-1 flex items-center gap-1">
                          <AlertCircle className="h-3 w-3" />{formErrors.nama_kelas}
                        </p>
                      )}
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <Label>Tingkat *</Label>
                        <Select
                          value={formData.tingkat}
                          onValueChange={(v) =>
                            setFormData({ ...formData, tingkat: v })
                          }
                        >
                          <SelectTrigger>
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="7">7</SelectItem>
                            <SelectItem value="8">8</SelectItem>
                            <SelectItem value="9">9</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>

                      <div>
                        <Label>Tahun Ajaran *</Label>
                        <Select
                          required
                          value={formData.id_tahun_ajaran}
                          onValueChange={(v) => {
                            setFormData({ ...formData, id_tahun_ajaran: v });
                            clearError("id_tahun_ajaran");
                          }}
                        >
                          <SelectTrigger className={formErrors.id_tahun_ajaran ? "border-red-500" : ""}>
                            <SelectValue placeholder="Pilih tahun ajaran" />
                          </SelectTrigger>
                          <SelectContent>
                            {tahunAjaran.map((ta) => (
                              <SelectItem key={ta.id} value={ta.id}>
                                {ta.nama} {ta.aktif ? "(Aktif)" : ""}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                        {formErrors.id_tahun_ajaran && (
                          <p className="text-xs text-red-500 mt-1 flex items-center gap-1">
                            <AlertCircle className="h-3 w-3" />{formErrors.id_tahun_ajaran}
                          </p>
                        )}
                      </div>
                    </div>

                    <div>
                      <Label>Guru *</Label>
                      <Select
                        required
                        value={formData.id_guru}
                        onValueChange={(v) => {
                          setFormData({ ...formData, id_guru: v });
                          clearError("id_guru");
                        }}
                      >
                        <SelectTrigger className={formErrors.id_guru ? "border-red-500" : ""}>
                          <SelectValue placeholder="Pilih guru" />
                        </SelectTrigger>
                        <SelectContent>
                          {pengguna
                            .filter((p) => p.peran === "GURU")
                            .map((p) => (
                              <SelectItem key={p.id} value={p.id}>
                                {p.nama}
                              </SelectItem>
                            ))}
                        </SelectContent>
                      </Select>
                      {formErrors.id_guru && (
                        <p className="text-xs text-red-500 mt-1 flex items-center gap-1">
                          <AlertCircle className="h-3 w-3" />{formErrors.id_guru}
                        </p>
                      )}
                    </div>

                    <div>
                      <Label>Wali Kelas *</Label>
                      <Select
                        required
                        value={formData.id_wali_kelas}
                        onValueChange={(v) => {
                          setFormData({ ...formData, id_wali_kelas: v });
                          clearError("id_wali_kelas");
                        }}
                      >
                        <SelectTrigger className={formErrors.id_wali_kelas ? "border-red-500" : ""}>
                          <SelectValue placeholder="Pilih wali kelas" />
                        </SelectTrigger>
                        <SelectContent>
                          {pengguna
                            .filter(
                              (p) =>
                                p.peran === "WALI_KELAS" || p.peran === "GURU",
                            )
                            .map((p) => (
                              <SelectItem key={p.id} value={p.id}>
                                {p.nama}
                              </SelectItem>
                            ))}
                        </SelectContent>
                      </Select>
                      {formErrors.id_wali_kelas && (
                        <p className="text-xs text-red-500 mt-1 flex items-center gap-1">
                          <AlertCircle className="h-3 w-3" />{formErrors.id_wali_kelas}
                        </p>
                      )}
                    </div>

                    <DialogFooter>
                      <Button
                        type="button"
                        variant="outline"
                        onClick={() => setDialogOpen(false)}
                        disabled={submitting}
                      >
                        Batal
                      </Button>
                      <Button type="submit" disabled={submitting}>
                        {submitting && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                        {isEdit ? "Perbarui" : "Simpan"}
                      </Button>
                    </DialogFooter>
                  </form>
                </DialogContent>
              </Dialog>
            )}
          </div>

          {/* DESKTOP TABLE */}
          <div className="hidden lg:block">
            <Card>
              <CardContent className="p-0">
                <table className="w-full">
                  <thead className="bg-muted">
                    <tr>
                      <th className="p-4 text-left">Nama Kelas</th>
                      <th className="p-4 text-left">Tahun Ajaran</th>
                      <th className="p-4 text-left">Tingkat</th>
                      <th className="p-4 text-left">Siswa</th>
                      <th className="p-4 text-left">Aksi</th>
                    </tr>
                  </thead>
                  <tbody>
                    {loading ? (
                      [...Array(5)].map((_, i) => (
                        <tr key={i}>
                          <td colSpan="5" className="p-4">
                            <Skeleton className="h-8 w-full" />
                          </td>
                        </tr>
                      ))
                    ) : kelas.length === 0 ? (
                      <tr>
                        <td colSpan="5" className="p-8 text-center">
                          Tidak ada data
                        </td>
                      </tr>
                    ) : (
                      kelas.map((k) => (
                        <tr key={k.id} className="border-b">
                          <td className="p-4 font-medium">{k.nama_kelas}</td>
                          <td className="p-4 text-muted-foreground">{k.tahun_ajaran?.nama || "-"}</td>
                          <td className="p-4">{k.tingkat}</td>
                          <td className="p-4">
                            <Badge>{k._count?.siswa || 0} siswa</Badge>
                          </td>
                          <td className="p-4 flex gap-2">
                            <Button
                              size="sm"
                              variant="outline"
                              onClick={() => router.push(`/kelas/${k.id}`)}
                            >
                              <Eye className="h-4 w-4" />
                            </Button>
                            {user?.peran === "ADMIN" && (
                              <>
                                <Button
                                  size="sm"
                                  variant="outline"
                                  onClick={() => handleEdit(k)}
                                >
                                  <Pencil className="h-4 w-4" />
                                </Button>
                                <Button
                                  size="sm"
                                  variant="destructive"
                                  onClick={() => openDeleteDialog(k)}
                                >
                                  <Trash2 className="h-4 w-4" />
                                </Button>
                              </>
                            )}
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </CardContent>
            </Card>
          </div>

          {/* MOBILE CARD */}
          <div className="lg:hidden space-y-4">
            {loading ? (
              [...Array(3)].map((_, i) => (
                <Skeleton key={i} className="h-32 rounded-xl" />
              ))
            ) : kelas.length === 0 ? (
              <p className="text-center text-muted-foreground">
                Tidak ada data
              </p>
            ) : (
              kelas.map((k) => (
                <Card key={k.id}>
                  <CardContent className="p-4 space-y-2">
                    <div className="flex justify-between">
                      <div>
                        <p className="font-semibold">{k.nama_kelas}</p>
                        <p className="text-sm text-muted-foreground">
                          {k.tahun_ajaran?.nama || "Tahun Ajaran -"} • Tingkat {k.tingkat}
                        </p>
                      </div>
                      <Badge>{k._count?.siswa || 0} siswa</Badge>
                    </div>

                    <div className="flex gap-2 pt-2">
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => router.push(`/kelas/${k.id}`)}
                      >
                        <Eye className="h-4 w-4" />
                      </Button>
                      {user?.peran === "ADMIN" && (
                        <>
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => handleEdit(k)}
                          >
                            <Pencil className="h-4 w-4" />
                          </Button>
                          <Button
                            size="sm"
                            variant="destructive"
                            onClick={() => openDeleteDialog(k)}
                          >
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        </>
                      )}
                    </div>
                  </CardContent>
                </Card>
              ))
            )}
          </div>
        </div>
      </main>

      {/* ================= DELETE CONFIRMATION DIALOG ================= */}
      <Dialog open={deleteDialog.open} onOpenChange={(v) => { if (!deleteLoading) setDeleteDialog({ open: v, item: deleteDialog.item }); }}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2 text-red-600">
              <Trash2 className="h-5 w-5" />
              Hapus Kelas
            </DialogTitle>
            <DialogDescription>
              Apakah Anda yakin ingin menonaktifkan kelas <strong>"{deleteDialog.item?.nama_kelas}"</strong>?
            </DialogDescription>
          </DialogHeader>

          {hasSiswa && (
            <Alert className="border-red-200 bg-red-50">
              <AlertCircle className="h-4 w-4 text-red-600" />
              <AlertDescription className="text-sm text-red-700">
                <strong>Kelas ini memiliki {siswaCount} siswa aktif!</strong>{" "}
                Anda harus memindahkan atau menonaktifkan semua siswa terlebih dahulu sebelum menghapus kelas ini.
              </AlertDescription>
            </Alert>
          )}

          {!hasSiswa && (
            <Alert className="border-amber-200 bg-amber-50">
              <AlertCircle className="h-4 w-4 text-amber-600" />
              <AlertDescription className="text-sm text-amber-700">
                Kelas akan dinonaktifkan (soft delete). Data kelas tidak akan dihapus permanen dan bisa diaktifkan kembali jika diperlukan.
              </AlertDescription>
            </Alert>
          )}

          <DialogFooter>
            <Button variant="outline" onClick={() => setDeleteDialog({ open: false, item: null })} disabled={deleteLoading}>
              Batal
            </Button>
            <Button
              variant="destructive"
              onClick={handleDelete}
              disabled={deleteLoading || hasSiswa}
            >
              {deleteLoading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              {hasSiswa ? "Tidak Dapat Dihapus" : "Nonaktifkan Kelas"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
