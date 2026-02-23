"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Sidebar from "@/components/Sidebar";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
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
import { Skeleton } from "@/components/ui/skeleton";
import { Badge } from "@/components/ui/badge";
import { Plus, Shield, Edit, Trash2, Search } from "lucide-react";
import { penggunaAPI, getUser } from "@/lib/api";
import { useToast } from "@/hooks/use-toast";

/* ================= ROLE BADGE ================= */
const roleBadge = (role) => {
  const map = {
    ADMIN: "bg-purple-100 text-purple-700",
    GURU: "bg-blue-100 text-blue-700",
    WALI_KELAS: "bg-green-100 text-green-700",
  };
  return map[role] || "bg-gray-100 text-gray-700";
};

export default function PenggunaPage() {
  const router = useRouter();
  const { toast } = useToast();

  const [mounted, setMounted] = useState(false);
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [pengguna, setPengguna] = useState([]);
  const [search, setSearch] = useState("");
  const [filterAktif, setFilterAktif] = useState("true");

  const [dialogOpen, setDialogOpen] = useState(false);
  const [deleteConfirmOpen, setDeleteConfirmOpen] = useState(false);
  const [penggunaToDelete, setPenggunaToDelete] = useState(null);
  const [editMode, setEditMode] = useState(false);
  const [editId, setEditId] = useState(null);

  const [submitting, setSubmitting] = useState(false);
  const [deleteLoading, setDeleteLoading] = useState(false);
  const [formErrors, setFormErrors] = useState({});

  const [formData, setFormData] = useState({
    nama: "",
    email: "",
    password: "",
    peran: "GURU",
    no_telepon: "",
  });

  /* ================= INIT ================= */
  useEffect(() => {
    setMounted(true);
    const u = getUser();
    if (!u || u.peran !== "ADMIN") return router.push("/dashboard");
    setUser(u);
    loadData();
  }, [mounted, filterAktif]);

  const loadData = async () => {
    setLoading(true);
    try {
      const params = {};
      if (filterAktif !== "all") params.aktif = filterAktif;

      const res = await penggunaAPI.getAll(params);
      if (res.success) setPengguna(res.data);
    } catch {
      toast({
        title: "Error",
        description: "Gagal memuat data pengguna",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  /* ================= FORM ================= */
  const resetForm = () => {
    setFormData({
      nama: "",
      email: "",
      password: "",
      peran: "GURU",
      no_telepon: "",
    });
    setEditMode(false);
    setEditId(null);
    setFormErrors({});
  };

  const openEdit = (p) => {
    setFormData({
      nama: p.nama,
      email: p.email,
      password: "",
      peran: p.peran,
      no_telepon: p.no_telepon || "",
    });
    setEditMode(true);
    setEditId(p.id);
    setFormErrors({});
    setDialogOpen(true);
  };

  const validateForm = () => {
    const errors = {};
    if (!formData.nama || formData.nama.trim().length < 3) {
      errors.nama = "Nama minimal 3 karakter";
    }
    if (!formData.email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) {
      errors.email = "Email tidak valid";
    }
    if (!editMode && (!formData.password || formData.password.length < 6)) {
      errors.password = "Password minimal 6 karakter";
    } else if (editMode && formData.password && formData.password.length < 6) {
      errors.password = "Password minimal 6 karakter";
    }

    setFormErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validateForm()) return;

    setSubmitting(true);
    try {
      let res;
      if (editMode) {
        const updateData = { ...formData };
        if (!updateData.password) delete updateData.password;
        res = await penggunaAPI.update(editId, updateData);
      } else {
        res = await penggunaAPI.create(formData);
      }

      if (res.success) {
        toast({ title: `✅ Pengguna ${editMode ? "diperbarui" : "ditambahkan"}` });
        setDialogOpen(false);
        resetForm();
        loadData();
      } else {
        toast({
          title: "❌ Gagal",
          description: res.message || "Email sudah digunakan atau kesalahan lainnya",
          variant: "destructive"
        });
        if (res.message?.toLowerCase().includes("email")) {
          setFormErrors(prev => ({ ...prev, email: "Email sudah digunakan" }));
        }
      }
    } catch {
      toast({ title: "❌ Error", description: "Gagal terhubung ke server", variant: "destructive" });
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async () => {
    if (!penggunaToDelete) return;
    setDeleteLoading(true);
    try {
      const res = await penggunaAPI.delete(penggunaToDelete.id);
      if (res.success) {
        toast({ title: "🗑️ Pengguna dinonaktifkan" });
        setDeleteConfirmOpen(false);
        setPenggunaToDelete(null);
        loadData();
      } else {
        toast({ title: "❌ Gagal", description: res.message, variant: "destructive" });
      }
    } catch {
      toast({ title: "❌ Error", description: "Gagal terhubung ke server", variant: "destructive" });
    } finally {
      setDeleteLoading(false);
    }
  };

  const openDeleteDialog = (p) => {
    setPenggunaToDelete(p);
    setDeleteConfirmOpen(true);
  };

  const filteredPengguna = pengguna.filter(
    (p) =>
      p.nama.toLowerCase().includes(search.toLowerCase()) ||
      p.email.toLowerCase().includes(search.toLowerCase())
  );

  if (!mounted || !user) return null;

  return (
    <div className="flex min-h-screen bg-gray-50">
      <Sidebar />

      <main className="flex-1 lg:ml-72 p-4 md:p-6 lg:p-8">
        <div className="max-w-7xl mx-auto space-y-6">
          {/* ================= HEADER ================= */}
          <div className="flex flex-col sm:flex-row justify-between gap-4">
            <div>
              <h1 className="text-3xl font-bold flex items-center gap-2">
                <Shield className="h-7 w-7" />
                Manajemen Pengguna
              </h1>
              <p className="text-muted-foreground">
                Kelola akun admin, guru, dan wali kelas
              </p>
            </div>

            <Dialog open={dialogOpen} onOpenChange={(v) => { setDialogOpen(v); if (!v) resetForm(); }}>
              <DialogTrigger asChild>
                <Button onClick={resetForm}>
                  <Plus className="mr-2 h-4 w-4" />
                  Tambah Pengguna
                </Button>
              </DialogTrigger>

              <DialogContent>
                <DialogHeader>
                  <DialogTitle>{editMode ? "Edit Pengguna" : "Tambah Pengguna"}</DialogTitle>
                </DialogHeader>

                <form onSubmit={handleSubmit} className="space-y-4">
                  <div>
                    <Label>Nama Lengkap *</Label>
                    <Input
                      required
                      value={formData.nama}
                      onChange={(e) => {
                        setFormData({ ...formData, nama: e.target.value });
                        setFormErrors({ ...formErrors, nama: null });
                      }}
                      className={formErrors.nama ? "border-red-500" : ""}
                    />
                    {formErrors.nama && (
                      <p className="text-red-500 text-xs mt-1">{formErrors.nama}</p>
                    )}
                  </div>

                  <div>
                    <Label>Email *</Label>
                    <Input
                      required
                      type="email"
                      value={formData.email}
                      onChange={(e) => {
                        setFormData({ ...formData, email: e.target.value });
                        setFormErrors({ ...formErrors, email: null });
                      }}
                      className={formErrors.email ? "border-red-500" : ""}
                    />
                    {formErrors.email && (
                      <p className="text-red-500 text-xs mt-1">{formErrors.email}</p>
                    )}
                  </div>

                  <div>
                    <Label>{editMode ? "Password (kosongkan jika tidak diubah)" : "Password *"}</Label>
                    <Input
                      required={!editMode}
                      type="password"
                      value={formData.password}
                      onChange={(e) => {
                        setFormData({ ...formData, password: e.target.value });
                        setFormErrors({ ...formErrors, password: null });
                      }}
                      className={formErrors.password ? "border-red-500" : ""}
                    />
                    {formErrors.password && (
                      <p className="text-red-500 text-xs mt-1">{formErrors.password}</p>
                    )}
                  </div>

                  <div>
                    <Label>Peran *</Label>
                    <Select
                      value={formData.peran}
                      onValueChange={(v) =>
                        setFormData({ ...formData, peran: v })
                      }
                    >
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="ADMIN">Admin</SelectItem>
                        <SelectItem value="GURU">Guru</SelectItem>
                        <SelectItem value="WALI_KELAS">Wali Kelas</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  <div>
                    <Label>No. Telepon</Label>
                    <Input
                      value={formData.no_telepon}
                      onChange={(e) =>
                        setFormData({
                          ...formData,
                          no_telepon: e.target.value,
                        })
                      }
                    />
                  </div>

                  <DialogFooter className="gap-2">
                    <Button
                      type="button"
                      variant="outline"
                      onClick={() => setDialogOpen(false)}
                      disabled={submitting}
                    >
                      Batal
                    </Button>
                    <Button type="submit" disabled={submitting}>
                      {submitting && <Shield className="mr-2 h-4 w-4 animate-spin" />}
                      {editMode ? "Perbarui" : "Simpan"}
                    </Button>
                  </DialogFooter>
                </form>
              </DialogContent>
            </Dialog>
          </div>

          {/* ================= FILTER & SEARCH ================= */}
          <Card className="shadow-sm">
            <CardContent className="p-4 flex flex-col md:flex-row gap-4">
              <div className="flex-1">
                <Label className="text-xs text-muted-foreground uppercase tracking-wider font-semibold mb-1.5 block">Cari Pengguna</Label>
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                  <Input
                    placeholder="Nama atau email..."
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    className="pl-9"
                  />
                </div>
              </div>
              <div className="w-full md:w-48">
                <Label className="text-xs text-muted-foreground uppercase tracking-wider font-semibold mb-1.5 block">Status</Label>
                <Select value={filterAktif} onValueChange={setFilterAktif}>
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

          {/* ================= DATA ================= */}
          <Card>
            <CardContent className="p-0">
              {/* ===== DESKTOP TABLE ===== */}
              <div className="hidden lg:block overflow-x-auto">
                <table className="w-full">
                  <thead className="bg-muted">
                    <tr>
                      <th className="p-4 text-left">Nama</th>
                      <th className="p-4 text-left">Email</th>
                      <th className="p-4 text-left">Peran</th>
                      <th className="p-4 text-left">No. Telepon</th>
                      <th className="p-4 text-left">Dibuat</th>
                      <th className="p-4 text-left">Aksi</th>
                    </tr>
                  </thead>
                  <tbody>
                    {loading ? (
                      [...Array(5)].map((_, i) => (
                        <tr key={i}>
                          <td colSpan={6} className="p-4">
                            <Skeleton className="h-8 w-full" />
                          </td>
                        </tr>
                      ))
                    ) : filteredPengguna.length === 0 ? (
                      <tr>
                        <td
                          colSpan={6}
                          className="p-8 text-center text-muted-foreground"
                        >
                          Tidak ada data pengguna
                        </td>
                      </tr>
                    ) : (
                      filteredPengguna.map((p) => (
                        <tr key={p.id} className="border-b">
                          <td className="p-4 font-medium">
                            <div className="flex flex-col">
                              <span>{p.nama}</span>
                              {!p.aktif && <Badge variant="outline" className="w-fit text-[10px] h-4 px-1 mt-1 text-red-500 border-red-200 bg-red-50">NONAKTIF</Badge>}
                            </div>
                          </td>
                          <td className="p-4">{p.email}</td>
                          <td className="p-4">
                            <Badge className={roleBadge(p.peran)}>
                              {p.peran.replace("_", " ")}
                            </Badge>
                          </td>
                          <td className="p-4">{p.no_telepon || "-"}</td>
                          <td className="p-4 text-sm text-muted-foreground">
                            {new Date(p.created_at).toLocaleDateString("id-ID")}
                          </td>
                          <td className="p-4">
                            <div className="flex gap-1">
                              <Button
                                variant="ghost"
                                size="sm"
                                onClick={() => openEdit(p)}
                              >
                                <Edit className="h-4 w-4" />
                              </Button>
                              {p.id !== user.id && p.aktif && (
                                <Button
                                  variant="ghost"
                                  size="sm"
                                  className="text-red-500 hover:text-red-700"
                                  title="Nonaktifkan"
                                  onClick={() => openDeleteDialog(p)}
                                >
                                  <Trash2 className="h-4 w-4" />
                                </Button>
                              )}
                            </div>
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
                ) : pengguna.length === 0 ? (
                  <p className="text-center text-muted-foreground">
                    Tidak ada data pengguna
                  </p>
                ) : (
                  pengguna.map((p) => (
                    <Card key={p.id}>
                      <CardContent className="p-4 space-y-2">
                        <div className="flex justify-between">
                          <div>
                            <p className="font-semibold">{p.nama}</p>
                            <p className="text-sm text-muted-foreground">
                              {p.email}
                            </p>
                          </div>
                          <Badge className={roleBadge(p.peran)}>
                            {p.peran.replace("_", " ")}
                          </Badge>
                        </div>

                        <div className="text-sm">
                          <p>No. Telepon: {p.no_telepon || "-"}</p>
                          <p className="text-muted-foreground">
                            {p.aktif ? "Aktif" : "Nonaktif"}
                          </p>
                        </div>

                        <div className="flex gap-2 pt-2 border-t">
                          <Button
                            variant="outline"
                            size="sm"
                            className="flex-1"
                            onClick={() => openEdit(p)}
                          >
                            <Edit className="mr-1 h-3 w-3" />
                            Edit
                          </Button>
                          {p.id !== user.id && p.aktif && (
                            <Button
                              variant="destructive"
                              size="sm"
                              className="flex-1"
                              onClick={() => openDeleteDialog(p)}
                            >
                              <Trash2 className="mr-1 h-3 w-3" />
                              Nonaktifkan
                            </Button>
                          )}
                        </div>
                      </CardContent>
                    </Card>
                  ))
                )}
              </div>
            </CardContent>
          </Card>
        </div>
      </main>

      {/* ================= DELETE DIALOG ================= */}
      <Dialog open={deleteConfirmOpen} onOpenChange={setDeleteConfirmOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2 text-red-600">
              <Trash2 className="h-5 w-5" />
              Nonaktifkan Pengguna
            </DialogTitle>
            <DialogDescription>
              Apakah Anda yakin ingin menonaktifkan pengguna{" "}
              <strong>{penggunaToDelete?.nama}</strong> ({penggunaToDelete?.email})?
              Pengguna ini tidak akan bisa login lagi ke sistem.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter className="gap-2 pt-4">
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
              {deleteLoading && <Plus className="mr-2 h-4 w-4 animate-spin" />}
              Ya, Nonaktifkan
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
