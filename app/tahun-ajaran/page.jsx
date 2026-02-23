"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Sidebar from "@/components/Sidebar";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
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
import { Badge } from "@/components/ui/badge";
import { Switch } from "@/components/ui/switch";
import { CalendarSync, Plus, Edit, Trash2, CalendarOff, Settings2, Users, X, Loader2, AlertCircle, CheckCircle2 } from "lucide-react";
import { tahunAjaranAPI, getUser } from "@/lib/api";
import { useToast } from "@/hooks/use-toast";
import { Alert, AlertDescription } from "@/components/ui/alert";

export default function TahunAjaranPage() {
    const router = useRouter();
    const { toast } = useToast();

    const [mounted, setMounted] = useState(false);
    const [user, setUser] = useState(null);

    // TAHUN AJARAN STATE
    const [loading, setLoading] = useState(true);
    const [tahunAjaran, setTahunAjaran] = useState([]);
    const [dialogOpen, setDialogOpen] = useState(false);
    const [deleteDialog, setDeleteDialog] = useState({ open: false, item: null });
    const [editMode, setEditMode] = useState(false);
    const [editId, setEditId] = useState(null);
    const [submitting, setSubmitting] = useState(false);
    const [formErrors, setFormErrors] = useState({});
    const [liburError, setLiburError] = useState("");
    const [deleteLoading, setDeleteLoading] = useState(false);

    const [formData, setFormData] = useState({
        nama: "",
        tanggal_mulai: "",
        tanggal_selesai: "",
        aktif: false,
    });

    // HARI LIBUR STATE
    const [selectedTA, setSelectedTA] = useState(null);
    const [hariLibur, setHariLibur] = useState([]);
    const [loadingLibur, setLoadingLibur] = useState(false);
    const [liburFormData, setLiburFormData] = useState({
        tanggal: "",
        keterangan: "",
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
            const res = await tahunAjaranAPI.getAll();
            if (res.success) setTahunAjaran(res.data);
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

    /* ================= TAHUN AJARAN ACTIONS ================= */
    const resetForm = () => {
        setFormData({
            nama: "",
            tanggal_mulai: "",
            tanggal_selesai: "",
            aktif: false,
        });
        setEditMode(false);
        setEditId(null);
        setFormErrors({});
    };

    /* ================= VALIDASI TAHUN AJARAN ================= */
    const validateForm = () => {
        const errors = {};

        if (!formData.nama || formData.nama.trim().length < 3) {
            errors.nama = "Nama tahun ajaran minimal 3 karakter";
        }

        if (!formData.tanggal_mulai) {
            errors.tanggal_mulai = "Tanggal mulai wajib diisi";
        }

        if (!formData.tanggal_selesai) {
            errors.tanggal_selesai = "Tanggal selesai wajib diisi";
        }

        if (formData.tanggal_mulai && formData.tanggal_selesai) {
            if (new Date(formData.tanggal_selesai) <= new Date(formData.tanggal_mulai)) {
                errors.tanggal_selesai = "Tanggal selesai harus setelah tanggal mulai";
            }
        }

        // Cek duplikat nama (kecuali dirinya sendiri saat edit)
        const duplicate = tahunAjaran.find(
            (ta) => ta.nama.toLowerCase() === formData.nama.trim().toLowerCase() && ta.id !== editId
        );
        if (duplicate) {
            errors.nama = "Nama tahun ajaran sudah digunakan";
        }

        setFormErrors(errors);
        return Object.keys(errors).length === 0;
    };

    const openEdit = (item) => {
        setFormData({
            nama: item.nama,
            tanggal_mulai: item.tanggal_mulai.split("T")[0],
            tanggal_selesai: item.tanggal_selesai.split("T")[0],
            aktif: item.aktif,
        });
        setEditMode(true);
        setEditId(item.id);
        setDialogOpen(true);
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!validateForm()) return;

        setSubmitting(true);
        try {
            let res;
            if (editMode) {
                res = await tahunAjaranAPI.update(editId, formData);
            } else {
                res = await tahunAjaranAPI.create(formData);
            }

            if (res.success) {
                toast({
                    title: editMode ? "✅ Tahun Ajaran Diperbarui" : "✅ Tahun Ajaran Ditambahkan",
                    description: `"${formData.nama}" berhasil ${editMode ? "diperbarui" : "ditambahkan"}.${formData.aktif ? " Tahun ajaran lain otomatis dinonaktifkan." : ""}`,
                });
                setDialogOpen(false);
                resetForm();
                loadData();
                if (selectedTA && (editId === selectedTA.id || !editMode)) {
                    loadHariLibur(selectedTA.id);
                }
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

    const handleDelete = async () => {
        setDeleteLoading(true);
        try {
            const res = await tahunAjaranAPI.delete(deleteDialog.item.id);
            if (res.success) {
                toast({
                    title: "🗑️ Tahun Ajaran Dihapus",
                    description: `"${deleteDialog.item.nama}" dan semua hari liburnya berhasil dihapus.`,
                });
                setDeleteDialog({ open: false, item: null });
                if (selectedTA?.id === deleteDialog.item.id) {
                    setSelectedTA(null);
                    setHariLibur([]);
                }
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

    const handleToggleAktif = async (id, currentVal) => {
        if (currentVal) {
            toast({ title: "⚠️ Informasi", description: "Tahun ajaran ini sudah aktif. Aktifkan tahun ajaran lain untuk menonaktifkannya." });
            return;
        }
        const ta = tahunAjaran.find(t => t.id === id);
        const res = await tahunAjaranAPI.update(id, { aktif: true });
        if (res.success) {
            toast({
                title: "✅ Tahun Ajaran Diaktifkan",
                description: `"${ta?.nama}" sekarang aktif. Tahun ajaran lain otomatis dinonaktifkan.`,
            });
            loadData();
        } else {
            toast({ title: "❌ Gagal", description: res.message, variant: "destructive" });
        }
    };

    /* ================= HARI LIBUR ACTIONS ================= */
    const handleSelectTA = (ta) => {
        setSelectedTA(ta);
        loadHariLibur(ta.id);
    };

    const loadHariLibur = async (id) => {
        setLoadingLibur(true);
        try {
            const res = await tahunAjaranAPI.hariLibur.getAll(id);
            if (res.success) setHariLibur(res.data);
        } catch {
            toast({ title: "Error", description: "Gagal memuat hari libur", variant: "destructive" });
        } finally {
            setLoadingLibur(false);
        }
    };

    /* ================= VALIDASI HARI LIBUR ================= */
    const validateHariLibur = () => {
        if (!liburFormData.tanggal) {
            setLiburError("Tanggal wajib diisi");
            return false;
        }

        if (!liburFormData.keterangan || liburFormData.keterangan.trim().length < 2) {
            setLiburError("Keterangan minimal 2 karakter");
            return false;
        }

        // Cek apakah tanggal dalam rentang tahun ajaran
        const tgl = new Date(liburFormData.tanggal);
        const mulai = new Date(selectedTA.tanggal_mulai);
        const selesai = new Date(selectedTA.tanggal_selesai);

        if (tgl < mulai || tgl > selesai) {
            const fmtMulai = mulai.toLocaleDateString("id-ID", { day: "numeric", month: "short", year: "numeric" });
            const fmtSelesai = selesai.toLocaleDateString("id-ID", { day: "numeric", month: "short", year: "numeric" });
            setLiburError(`Tanggal harus dalam rentang ${fmtMulai} — ${fmtSelesai}`);
            return false;
        }

        // Cek duplikat tanggal di list yang sudah ada
        const tglStr = liburFormData.tanggal;
        const dup = hariLibur.find(l => l.tanggal.split("T")[0] === tglStr);
        if (dup) {
            setLiburError(`Tanggal ini sudah ada: "${dup.keterangan}"`);
            return false;
        }

        setLiburError("");
        return true;
    };

    const handleCreateHariLibur = async (e) => {
        e.preventDefault();
        if (!selectedTA) return;
        if (!validateHariLibur()) return;

        setSubmitting(true);
        try {
            const res = await tahunAjaranAPI.hariLibur.create(selectedTA.id, liburFormData);
            if (res.success) {
                const tglFormatted = new Date(liburFormData.tanggal).toLocaleDateString("id-ID", { day: "numeric", month: "long", year: "numeric" });
                toast({
                    title: "📅 Hari Libur Ditambahkan",
                    description: `${liburFormData.keterangan} (${tglFormatted}) berhasil ditambahkan.`,
                });
                setLiburFormData({ tanggal: "", keterangan: "" });
                setLiburError("");
                loadHariLibur(selectedTA.id);
            } else {
                toast({ title: "❌ Gagal", description: res.message, variant: "destructive" });
            }
        } catch {
            toast({ title: "❌ Error", description: "Koneksi ke server gagal.", variant: "destructive" });
        } finally {
            setSubmitting(false);
        }
    };

    const handleDeleteHariLibur = async (id) => {
        const libur = hariLibur.find(l => l.id === id);
        if (!confirm(`Hapus hari libur "${libur?.keterangan || ""}"?`)) return;
        try {
            const res = await tahunAjaranAPI.hariLibur.delete(id);
            if (res.success) {
                toast({
                    title: "🗑️ Hari Libur Dihapus",
                    description: `"${libur?.keterangan}" berhasil dihapus dari jadwal libur.`,
                });
                if (selectedTA) loadHariLibur(selectedTA.id);
            } else {
                toast({ title: "❌ Gagal", description: res.message, variant: "destructive" });
            }
        } catch {
            toast({ title: "❌ Error", description: "Koneksi ke server gagal.", variant: "destructive" });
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
                                <CalendarSync className="h-7 w-7" />
                                Tahun Ajaran
                            </h1>
                            <p className="text-muted-foreground">
                                Kelola daftar tahun ajaran dan hari libur sekolah
                            </p>
                        </div>

                        <Dialog open={dialogOpen} onOpenChange={(v) => { setDialogOpen(v); if (!v) resetForm(); }}>
                            <DialogTrigger asChild>
                                <Button onClick={resetForm}>
                                    <Plus className="mr-2 h-4 w-4" />
                                    Tambah
                                </Button>
                            </DialogTrigger>
                            <DialogContent>
                                <DialogHeader>
                                    <DialogTitle>{editMode ? "Edit Tahun Ajaran" : "Tambah Tahun Ajaran"}</DialogTitle>
                                </DialogHeader>

                                <form onSubmit={handleSubmit} className="space-y-4">
                                    <div>
                                        <Label>Nama / Semester *</Label>
                                        <Input
                                            required
                                            placeholder="2025/2026 Ganjil"
                                            value={formData.nama}
                                            onChange={(e) => { setFormData({ ...formData, nama: e.target.value }); setFormErrors(prev => ({ ...prev, nama: undefined })); }}
                                            className={formErrors.nama ? "border-red-500 focus-visible:ring-red-500" : ""}
                                        />
                                        {formErrors.nama && <p className="text-xs text-red-500 mt-1 flex items-center gap-1"><AlertCircle className="h-3 w-3" />{formErrors.nama}</p>}
                                    </div>

                                    <div className="grid grid-cols-2 gap-4">
                                        <div>
                                            <Label>Tanggal Mulai *</Label>
                                            <Input
                                                required
                                                type="date"
                                                value={formData.tanggal_mulai}
                                                onChange={(e) => { setFormData({ ...formData, tanggal_mulai: e.target.value }); setFormErrors(prev => ({ ...prev, tanggal_mulai: undefined, tanggal_selesai: undefined })); }}
                                                className={formErrors.tanggal_mulai ? "border-red-500 focus-visible:ring-red-500" : ""}
                                            />
                                            {formErrors.tanggal_mulai && <p className="text-xs text-red-500 mt-1 flex items-center gap-1"><AlertCircle className="h-3 w-3" />{formErrors.tanggal_mulai}</p>}
                                        </div>
                                        <div>
                                            <Label>Tanggal Selesai *</Label>
                                            <Input
                                                required
                                                type="date"
                                                value={formData.tanggal_selesai}
                                                onChange={(e) => { setFormData({ ...formData, tanggal_selesai: e.target.value }); setFormErrors(prev => ({ ...prev, tanggal_selesai: undefined })); }}
                                                className={formErrors.tanggal_selesai ? "border-red-500 focus-visible:ring-red-500" : ""}
                                            />
                                            {formErrors.tanggal_selesai && <p className="text-xs text-red-500 mt-1 flex items-center gap-1"><AlertCircle className="h-3 w-3" />{formErrors.tanggal_selesai}</p>}
                                        </div>
                                    </div>

                                    <div className="flex items-center gap-3 pt-2">
                                        <Switch
                                            checked={formData.aktif}
                                            onCheckedChange={(v) => setFormData({ ...formData, aktif: v })}
                                        />
                                        <div className="space-y-0.5">
                                            <Label>Set Aktif</Label>
                                            <p className="text-xs text-muted-foreground">
                                                Hanya 1 tahun ajaran yang bisa aktif bersamaan
                                            </p>
                                        </div>
                                    </div>

                                    {formData.aktif && tahunAjaran.some(ta => ta.aktif && ta.id !== editId) && (
                                        <Alert className="border-amber-200 bg-amber-50">
                                            <AlertCircle className="h-4 w-4 text-amber-600" />
                                            <AlertDescription className="text-sm text-amber-700">
                                                Mengaktifkan tahun ajaran ini akan menonaktifkan <strong>"{tahunAjaran.find(ta => ta.aktif)?.nama}"</strong> yang saat ini aktif.
                                            </AlertDescription>
                                        </Alert>
                                    )}

                                    <DialogFooter>
                                        <Button type="button" variant="outline" onClick={() => setDialogOpen(false)} disabled={submitting}>
                                            Batal
                                        </Button>
                                        <Button type="submit" disabled={submitting}>
                                            {submitting && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                                            {editMode ? "Perbarui" : "Simpan"}
                                        </Button>
                                    </DialogFooter>
                                </form>
                            </DialogContent>
                        </Dialog>
                    </div>

                    <div className="grid lg:grid-cols-3 gap-6">
                        {/* ================= LIST TAHUN AJARAN ================= */}
                        <div className="lg:col-span-2 space-y-4">
                            {loading ? (
                                [...Array(3)].map((_, i) => (
                                    <Card key={i}>
                                        <CardHeader><Skeleton className="h-6 w-1/3" /></CardHeader>
                                        <CardContent><Skeleton className="h-16 w-full" /></CardContent>
                                    </Card>
                                ))
                            ) : tahunAjaran.length === 0 ? (
                                <Card>
                                    <CardContent className="p-8 text-center text-muted-foreground">
                                        Belum ada data tahun ajaran
                                    </CardContent>
                                </Card>
                            ) : (
                                tahunAjaran.map((ta) => (
                                    <Card
                                        key={ta.id}
                                        className={`transition-all ${selectedTA?.id === ta.id ? 'ring-2 ring-primary border-primary' : 'hover:border-primary/50'}`}
                                    >
                                        <CardContent className="p-6">
                                            <div className="flex flex-col sm:flex-row justify-between gap-4">
                                                <div className="space-y-2 flex-1 cursor-pointer" onClick={() => handleSelectTA(ta)}>
                                                    <div className="flex items-center gap-2">
                                                        <h3 className="font-bold text-lg">{ta.nama}</h3>
                                                        {ta.aktif ? (
                                                            <Badge className="bg-green-100 text-green-700 hover:bg-green-100">Aktif Sekarang</Badge>
                                                        ) : (
                                                            <Badge variant="outline" className="text-muted-foreground">Tidak Aktif</Badge>
                                                        )}
                                                    </div>

                                                    <div className="text-sm text-muted-foreground grid grid-cols-2 gap-x-4 max-w-sm">
                                                        <p>Mulai: {new Date(ta.tanggal_mulai).toLocaleDateString("id-ID")}</p>
                                                        <p>Selesai: {new Date(ta.tanggal_selesai).toLocaleDateString("id-ID")}</p>
                                                        <p className="mt-1 flex items-center gap-1">
                                                            <Users className="h-3 w-3" /> {ta._count?.kelas || 0} Kelas
                                                        </p>
                                                        <p className="mt-1 flex items-center gap-1">
                                                            <CalendarOff className="h-3 w-3" /> {ta._count?.hari_libur || 0} Hari Libur
                                                        </p>
                                                    </div>
                                                </div>

                                                <div className="flex sm:flex-col justify-end gap-2 border-t sm:border-t-0 sm:border-l pt-4 sm:pt-0 sm:pl-4">
                                                    <Button
                                                        variant="outline"
                                                        size="sm"
                                                        className="w-full sm:w-auto text-xs"
                                                        onClick={() => handleSelectTA(ta)}
                                                    >
                                                        <Settings2 className="mr-1 h-3 w-3" />
                                                        Kelola Libur
                                                    </Button>
                                                    <div className="flex gap-2">
                                                        <Button variant="ghost" size="icon" onClick={() => openEdit(ta)}>
                                                            <Edit className="h-4 w-4" />
                                                        </Button>
                                                        <Button
                                                            variant="ghost"
                                                            size="icon"
                                                            className="text-red-500 hover:text-red-700"
                                                            onClick={() => setDeleteDialog({ open: true, item: ta })}
                                                        >
                                                            <Trash2 className="h-4 w-4" />
                                                        </Button>
                                                    </div>
                                                    {!ta.aktif && (
                                                        <Button
                                                            variant="secondary"
                                                            size="sm"
                                                            className="w-full sm:w-auto text-xs border border-green-200 text-green-700 hover:bg-green-50"
                                                            onClick={() => handleToggleAktif(ta.id, ta.aktif)}
                                                        >
                                                            Set Aktif
                                                        </Button>
                                                    )}
                                                </div>
                                            </div>
                                        </CardContent>
                                    </Card>
                                ))
                            )}
                        </div>

                        {/* ================= HARI LIBUR PANEL ================= */}
                        <div className="lg:col-span-1 border rounded-lg bg-card shadow-sm flex flex-col h-[calc(100vh-12rem)] sticky top-6">
                            <div className="p-4 border-b bg-muted/30">
                                <h3 className="font-semibold flex items-center gap-2">
                                    <CalendarOff className="h-4 w-4 text-primary" />
                                    Hari Libur
                                </h3>
                                <p className="text-xs text-muted-foreground mt-1">
                                    {selectedTA ? `Tahun: ${selectedTA.nama}` : "Pilih tahun ajaran untuk mengelola"}
                                </p>
                                <p className="text-xs text-emerald-600 mt-1 flex items-center gap-1">
                                    ✅ Sabtu &amp; Minggu otomatis libur (tanpa perlu ditambahkan)
                                </p>
                            </div>

                            {selectedTA ? (
                                <>
                                    <div className="p-4 border-b">
                                        <form onSubmit={handleCreateHariLibur} className="space-y-3">
                                            <div className="grid gap-2">
                                                <Input
                                                    type="date"
                                                    required
                                                    size="sm"
                                                    min={selectedTA.tanggal_mulai.split("T")[0]}
                                                    max={selectedTA.tanggal_selesai.split("T")[0]}
                                                    value={liburFormData.tanggal}
                                                    onChange={(e) => { setLiburFormData({ ...liburFormData, tanggal: e.target.value }); setLiburError(""); }}
                                                    className={liburError ? "border-red-400" : ""}
                                                />
                                                <Input
                                                    placeholder="Keterangan (Cth: Idul Fitri)"
                                                    required
                                                    value={liburFormData.keterangan}
                                                    onChange={(e) => { setLiburFormData({ ...liburFormData, keterangan: e.target.value }); setLiburError(""); }}
                                                />
                                            </div>
                                            {liburError && (
                                                <p className="text-xs text-red-500 flex items-center gap-1">
                                                    <AlertCircle className="h-3 w-3 flex-shrink-0" />{liburError}
                                                </p>
                                            )}
                                            <Button type="submit" size="sm" className="w-full" disabled={submitting}>
                                                {submitting ? <Loader2 className="h-4 w-4 mr-1 animate-spin" /> : <Plus className="h-4 w-4 mr-1" />}
                                                Tambah Libur
                                            </Button>
                                        </form>
                                    </div>

                                    <div className="flex-1 overflow-y-auto p-2">
                                        {loadingLibur ? (
                                            <div className="p-4 text-center text-sm text-muted-foreground">Memuat...</div>
                                        ) : hariLibur.length === 0 ? (
                                            <div className="p-8 text-center text-sm text-muted-foreground border-2 border-dashed rounded-lg m-2">
                                                Belum ada hari libur
                                            </div>
                                        ) : (
                                            <div className="space-y-2">
                                                {hariLibur.map((libur) => (
                                                    <div key={libur.id} className="flex justify-between items-center p-3 text-sm bg-muted/30 rounded-lg border group hover:bg-muted/50 transition-colors">
                                                        <div>
                                                            <p className="font-medium">{new Date(libur.tanggal).toLocaleDateString("id-ID", { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric' })}</p>
                                                            <p className="text-muted-foreground text-xs">{libur.keterangan}</p>
                                                        </div>
                                                        <Button
                                                            variant="ghost"
                                                            size="icon"
                                                            className="h-7 w-7 text-red-500 opacity-0 group-hover:opacity-100 transition-opacity"
                                                            onClick={() => handleDeleteHariLibur(libur.id)}
                                                        >
                                                            <X className="h-4 w-4" />
                                                        </Button>
                                                    </div>
                                                ))}
                                            </div>
                                        )}
                                    </div>
                                </>
                            ) : (
                                <div className="flex-1 flex items-center justify-center p-6 text-center text-muted-foreground">
                                    <div>
                                        <CalendarOff className="h-10 w-10 mx-auto text-muted-foreground/30 mb-3" />
                                        <p className="text-sm">Silakan pilih tahun ajaran di sebelah kiri untuk mengatur jadwal libur.</p>
                                    </div>
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            </main>

            {/* ================= DELETE DIALOG ================= */}
            <Dialog open={deleteDialog.open} onOpenChange={(v) => { if (!deleteLoading) setDeleteDialog({ open: v, item: deleteDialog.item }); }}>
                <DialogContent>
                    <DialogHeader>
                        <DialogTitle className="flex items-center gap-2 text-red-600">
                            <Trash2 className="h-5 w-5" />
                            Hapus Tahun Ajaran
                        </DialogTitle>
                        <DialogDescription>
                            Apakah Anda yakin ingin menghapus <strong>"{deleteDialog.item?.nama}"</strong>?
                        </DialogDescription>
                    </DialogHeader>

                    {deleteDialog.item?.aktif && (
                        <Alert className="border-red-200 bg-red-50">
                            <AlertCircle className="h-4 w-4 text-red-600" />
                            <AlertDescription className="text-sm text-red-700">
                                <strong>Tahun ajaran ini sedang aktif!</strong> Menghapusnya berarti tidak ada tahun ajaran yang aktif.
                            </AlertDescription>
                        </Alert>
                    )}

                    {deleteDialog.item?._count?.kelas > 0 && (
                        <Alert className="border-amber-200 bg-amber-50">
                            <AlertCircle className="h-4 w-4 text-amber-600" />
                            <AlertDescription className="text-sm text-amber-700">
                                Tahun ajaran ini memiliki <strong>{deleteDialog.item._count.kelas} kelas</strong> terkait. Penghapusan akan ditolak oleh sistem.
                            </AlertDescription>
                        </Alert>
                    )}

                    <p className="text-sm text-muted-foreground">
                        Semua data hari libur ({deleteDialog.item?._count?.hari_libur || 0} data) di dalamnya juga akan ikut terhapus.
                    </p>

                    <DialogFooter>
                        <Button variant="outline" onClick={() => setDeleteDialog({ open: false, item: null })} disabled={deleteLoading}>
                            Batal
                        </Button>
                        <Button variant="destructive" onClick={handleDelete} disabled={deleteLoading}>
                            {deleteLoading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                            Hapus Permanen
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>
        </div>
    );
}
