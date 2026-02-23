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
import { Skeleton } from "@/components/ui/skeleton";
import { Switch } from "@/components/ui/switch";
import { Badge } from "@/components/ui/badge";
import { Smartphone, Plus, Wifi, Edit, Trash2, RefreshCw } from "lucide-react";
import { perangkatAPI, getUser } from "@/lib/api";
import { useToast } from "@/hooks/use-toast";

export default function PerangkatPage() {
  const router = useRouter();
  const { toast } = useToast();

  const [mounted, setMounted] = useState(false);
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  const [perangkat, setPerangkat] = useState([]);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [deleteConfirmOpen, setDeleteConfirmOpen] = useState(false);
  const [perangkatToDelete, setPerangkatToDelete] = useState(null);
  const [editMode, setEditMode] = useState(false);

  const [submitting, setSubmitting] = useState(false);
  const [deleteLoading, setDeleteLoading] = useState(false);
  const [formErrors, setFormErrors] = useState({});

  const [formData, setFormData] = useState({
    id_perangkat: "",
    nama_perangkat: "",
    lokasi: "",
    status: true,
  });

  /* ================= INIT ================= */
  useEffect(() => {
    setMounted(true);
    const u = getUser();
    if (!u || u.peran !== "ADMIN") return router.push("/dashboard");
    setUser(u);
    loadData();
  }, []);

  const loadData = async () => {
    setLoading(true);
    try {
      const res = await perangkatAPI.getAll();
      if (res.success) setPerangkat(res.data);
    } catch {
      toast({
        title: "Error",
        description: "Gagal memuat data perangkat",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  /* ================= FORM ================= */
  const resetForm = () => {
    setFormData({
      id_perangkat: "",
      nama_perangkat: "",
      lokasi: "",
      status: true,
    });
    setEditMode(false);
    setFormErrors({});
  };

  const openEdit = (p) => {
    setFormData({
      id_perangkat: p.id_perangkat,
      nama_perangkat: p.nama_perangkat,
      lokasi: p.lokasi || "",
      status: p.status,
    });
    setEditMode(true);
    setFormErrors({});
    setDialogOpen(true);
  };

  const validateForm = () => {
    const errors = {};
    if (!formData.id_perangkat || formData.id_perangkat.trim().length === 0) {
      errors.id_perangkat = "ID Perangkat wajib diisi";
    }
    if (!formData.nama_perangkat || formData.nama_perangkat.trim().length < 3) {
      errors.nama_perangkat = "Nama minimal 3 karakter";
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
        const { id_perangkat, ...updateData } = formData;
        res = await perangkatAPI.update(id_perangkat, updateData);
      } else {
        res = await perangkatAPI.create(formData);
      }

      if (res.success) {
        toast({ title: `✅ Perangkat ${editMode ? "diperbarui" : "ditambahkan"}` });
        setDialogOpen(false);
        resetForm();
        loadData();
      } else {
        toast({
          title: "❌ Gagal",
          description: res.message || "Terjadi kesalahan simpan",
          variant: "destructive"
        });
        if (res.message?.toLowerCase().includes("id") && res.message?.toLowerCase().includes("sudah")) {
          setFormErrors(prev => ({ ...prev, id_perangkat: "ID Perangkat sudah digunakan" }));
        }
      }
    } catch {
      toast({ title: "❌ Error", description: "Gagal terhubung ke server", variant: "destructive" });
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async () => {
    if (!perangkatToDelete) return;
    setDeleteLoading(true);
    try {
      const res = await perangkatAPI.delete(perangkatToDelete.id_perangkat);
      if (res.success) {
        toast({ title: "🗑️ Perangkat dihapus" });
        setDeleteConfirmOpen(false);
        setPerangkatToDelete(null);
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
    setPerangkatToDelete(p);
    setDeleteConfirmOpen(true);
  };

  const toggleStatus = async (id, currentStatus) => {
    const res = await perangkatAPI.update(id, {
      status: !currentStatus,
    });
    if (res.success) {
      toast({
        title: `Perangkat ${!currentStatus ? "diaktifkan" : "dinonaktifkan"}`,
      });
      loadData();
    }
  };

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
                <Smartphone className="h-7 w-7" />
                Data Perangkat
              </h1>
              <p className="text-muted-foreground">
                Kelola perangkat IoT untuk presensi fingerprint
              </p>
            </div>

            <Dialog open={dialogOpen} onOpenChange={(v) => { setDialogOpen(v); if (!v) resetForm(); }}>
              <DialogTrigger asChild>
                <Button onClick={resetForm}>
                  <Plus className="mr-2 h-4 w-4" />
                  Tambah Perangkat
                </Button>
              </DialogTrigger>
              <DialogContent>
                <DialogHeader>
                  <DialogTitle>{editMode ? "Edit Perangkat" : "Tambah Perangkat"}</DialogTitle>
                </DialogHeader>

                <form onSubmit={handleSubmit} className="space-y-4">
                  <div>
                    <Label>ID Perangkat *</Label>
                    <Input
                      required
                      placeholder="ESP8266_GATE"
                      value={formData.id_perangkat}
                      disabled={editMode}
                      onChange={(e) => {
                        setFormData({ ...formData, id_perangkat: e.target.value.toUpperCase().replace(/\s/g, "_") });
                        setFormErrors({ ...formErrors, id_perangkat: null });
                      }}
                      className={formErrors.id_perangkat ? "border-red-500" : ""}
                    />
                    {formErrors.id_perangkat && (
                      <p className="text-red-500 text-xs mt-1">{formErrors.id_perangkat}</p>
                    )}
                  </div>

                  <div>
                    <Label>Nama Perangkat *</Label>
                    <Input
                      required
                      placeholder="Samping Mushola"
                      value={formData.nama_perangkat}
                      onChange={(e) => {
                        setFormData({ ...formData, nama_perangkat: e.target.value });
                        setFormErrors({ ...formErrors, nama_perangkat: null });
                      }}
                      className={formErrors.nama_perangkat ? "border-red-500" : ""}
                    />
                    {formErrors.nama_perangkat && (
                      <p className="text-red-500 text-xs mt-1">{formErrors.nama_perangkat}</p>
                    )}
                  </div>

                  <div>
                    <Label>Lokasi</Label>
                    <Input
                      placeholder="Lantai 1"
                      value={formData.lokasi}
                      onChange={(e) =>
                        setFormData({
                          ...formData,
                          lokasi: e.target.value,
                        })
                      }
                    />
                  </div>

                  <div className="flex items-center gap-3 pt-2">
                    <Switch
                      checked={formData.status}
                      onCheckedChange={(v) =>
                        setFormData({ ...formData, status: v })
                      }
                    />
                    <Label>Aktif</Label>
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
                      {submitting && <RefreshCw className="mr-2 h-4 w-4 animate-spin" />}
                      {editMode ? "Perbarui" : "Simpan"}
                    </Button>
                  </DialogFooter>
                </form>
              </DialogContent>
            </Dialog>
          </div>

          {/* ================= LIST PERANGKAT ================= */}
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {loading ? (
              [...Array(3)].map((_, i) => (
                <Card key={i}>
                  <CardHeader>
                    <Skeleton className="h-5 w-32" />
                  </CardHeader>
                  <CardContent>
                    <Skeleton className="h-24 w-full" />
                  </CardContent>
                </Card>
              ))
            ) : perangkat.length === 0 ? (
              <Card className="col-span-full">
                <CardContent className="p-8 text-center text-muted-foreground">
                  Belum ada perangkat terdaftar
                </CardContent>
              </Card>
            ) : (
              perangkat.map((p) => (
                <Card key={p.id_perangkat}>
                  <CardHeader>
                    <CardTitle className="flex justify-between items-center">
                      <span>{p.nama_perangkat}</span>
                      <Badge
                        className={
                          p.status
                            ? "bg-green-100 text-green-700"
                            : "bg-gray-200 text-gray-600"
                        }
                      >
                        {p.status ? "Aktif" : "Nonaktif"}
                      </Badge>
                    </CardTitle>
                  </CardHeader>

                  <CardContent className="space-y-3">
                    <div className="text-sm">
                      <p className="text-muted-foreground">ID Perangkat</p>
                      <code className="text-xs bg-muted px-2 py-1 rounded">
                        {p.id_perangkat}
                      </code>
                    </div>

                    {p.lokasi && (
                      <div className="text-sm">
                        <p className="text-muted-foreground">Lokasi</p>
                        <p>{p.lokasi}</p>
                      </div>
                    )}

                    {p.last_ping && (
                      <div className="text-xs text-muted-foreground">
                        <Wifi className="inline h-3 w-3 mr-1" />
                        {new Date(p.last_ping).toLocaleString("id-ID")}
                      </div>
                    )}

                    <div className="flex justify-between items-center pt-2 border-t">
                      <span className="text-sm">Status</span>
                      <Switch
                        checked={p.status}
                        onCheckedChange={() =>
                          toggleStatus(p.id_perangkat, p.status)
                        }
                      />
                    </div>

                    <div className="flex gap-2 pt-2">
                      <Button
                        variant="outline"
                        size="sm"
                        className="flex-1"
                        onClick={() => openEdit(p)}
                      >
                        <Edit className="mr-1 h-3 w-3" />
                        Edit
                      </Button>
                      <Button
                        variant="destructive"
                        size="sm"
                        className="flex-1"
                        onClick={() => openDeleteDialog(p)}
                      >
                        <Trash2 className="mr-1 h-3 w-3" />
                        Hapus
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              ))
            )}
          </div>
        </div>
      </main>

      {/* ================= DELETE DIALOG ================= */}
      <Dialog open={deleteConfirmOpen} onOpenChange={setDeleteConfirmOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2 text-red-600">
              <Trash2 className="h-5 w-5" />
              Hapus Perangkat
            </DialogTitle>
            <DialogDescription>
              Apakah Anda yakin ingin menghapus perangkat{" "}
              <strong>{perangkatToDelete?.nama_perangkat}</strong>?
              Semua data presensi yang terkait dengan perangkat ini akan tetap ada,
              namun perangkat ini tidak dapat digunakan lagi kecuali didaftarkan ulang.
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
              {deleteLoading && <RefreshCw className="mr-2 h-4 w-4 animate-spin" />}
              Ya, Hapus Perangkat
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
