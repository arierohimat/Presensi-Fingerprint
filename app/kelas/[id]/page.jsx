"use client";

import { useEffect, useState } from "react";
import { useRouter, useParams } from "next/navigation";
import Sidebar from "@/components/Sidebar";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Button } from "@/components/ui/button";
import { ArrowLeft, Users } from "lucide-react";
import { kelasAPI, getUser } from "@/lib/api";
import { useToast } from "@/hooks/use-toast";

export default function DetailKelasPage() {
  const router = useRouter();
  const params = useParams();
  const id = params?.id || null;
  const { toast } = useToast();

  const [mounted, setMounted] = useState(false);
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [kelas, setKelas] = useState(null);
  const [siswa, setSiswa] = useState([]);
  const [notFound, setNotFound] = useState(false);

  /* ================= INIT ================= */
  useEffect(() => {
    setMounted(true);
    const u = getUser();
    if (!u) {
      router.replace("/login");
      return;
    }
    setUser(u);
  }, [router]);

  /* ================= FETCH DATA (TUNGGU ID) ================= */
  useEffect(() => {
    if (!mounted || !user || !id) return;

    const fetchData = async () => {
      setLoading(true);
      try {
        const res = await kelasAPI.getById(id); // UUID string

        if (!res?.success || !res.data) {
          setNotFound(true);
          return;
        }

        setKelas(res.data);
        setSiswa(res.data.siswa || []);
      } catch {
        toast({
          title: "Error",
          description: "Gagal memuat detail kelas",
          variant: "destructive",
        });
        setNotFound(true);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [id, mounted, user]);

  /* ================= LOADING ================= */
  if (!mounted || !user || loading) {
    return (
      <div className="flex min-h-screen bg-gray-50">
        <Sidebar />
        <main className="flex-1 lg:ml-72 p-8 space-y-4">
          <Skeleton className="h-8 w-64" />
          <Skeleton className="h-40 w-full" />
        </main>
      </div>
    );
  }

  /* ================= NOT FOUND ================= */
  if (notFound || !kelas) {
    return (
      <div className="flex min-h-screen bg-gray-50">
        <Sidebar />
        <main className="flex-1 lg:ml-72 p-8 space-y-4">
          <Button variant="ghost" onClick={() => router.push("/kelas")}>
            <ArrowLeft className="h-4 w-4 mr-2" />
            Kembali
          </Button>
          <Card>
            <CardContent className="p-8 text-center text-muted-foreground">
              Data kelas tidak ditemukan
            </CardContent>
          </Card>
        </main>
      </div>
    );
  }

  /* ================= RENDER ================= */
  return (
    <div className="flex min-h-screen bg-gray-50">
      <Sidebar />

      <main className="flex-1 lg:ml-72 p-4 md:p-6 lg:p-8">
        <div className="max-w-7xl mx-auto space-y-6">
          <Button
            variant="ghost"
            onClick={() => router.push("/kelas")}
            className="flex items-center gap-2"
          >
            <ArrowLeft className="h-4 w-4" />
            Kembali ke Data Kelas
          </Button>

          <div>
            <h1 className="text-3xl font-bold flex items-center gap-2">
              <Users className="h-7 w-7" />
              {kelas.nama_kelas}
            </h1>
            <p className="text-muted-foreground">
              Tingkat {kelas.tingkat} • Tahun Ajaran {kelas.tahun_ajaran}
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-4">
            <Card>
              <CardHeader>
                <CardTitle className="text-sm">Guru</CardTitle>
              </CardHeader>
              <CardContent>{kelas.guru?.nama || "-"}</CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="text-sm">Wali Kelas</CardTitle>
              </CardHeader>
              <CardContent>{kelas.wali_kelas?.nama || "-"}</CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="text-sm">Jumlah Siswa</CardTitle>
              </CardHeader>
              <CardContent>
                <Badge>{siswa.length} siswa</Badge>
              </CardContent>
            </Card>
          </div>

          <Card>
            <CardHeader>
              <CardTitle>Daftar Siswa</CardTitle>
            </CardHeader>
            <CardContent className="p-0">
              <table className="w-full">
                <thead className="bg-muted">
                  <tr>
                    <th className="p-4 text-left">Nama</th>
                    <th className="p-4 text-left">Jenis Kelamin</th>
                    <th className="p-4 text-left">Fingerprint</th>
                  </tr>
                </thead>
                <tbody>
                  {siswa.length === 0 ? (
                    <tr>
                      <td colSpan="3" className="p-8 text-center">
                        Tidak ada siswa
                      </td>
                    </tr>
                  ) : (
                    siswa.map((s) => (
                      <tr key={s.id} className="border-b">
                        <td className="p-4">{s.nama}</td>
                        <td className="p-4">
                          {s.jenis_kelamin === "L" ? "Laki-laki" : "Perempuan"}
                        </td>
                        <td className="p-4 font-mono text-sm">
                          {s.fingerprint_id || "-"}
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </CardContent>
          </Card>
        </div>
      </main>
    </div>
  );
}
