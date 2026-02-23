"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import Image from "next/image";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { authAPI, setAuthToken, setUser } from "@/lib/api";
import { Loader2, AlertCircle, Fingerprint } from "lucide-react";

export default function LoginPage() {
  const router = useRouter();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      const res = await authAPI.login(email, password);

      if (res.success) {
        setAuthToken(res.token);
        setUser(res.user);
        router.push("/dashboard");
      } else {
        setError(res.error || "Email atau password salah");
      }
    } catch {
      setError("Terjadi kesalahan saat login");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-50 via-indigo-50 to-purple-50 dark:from-gray-900 dark:to-gray-950 p-4">
      <div className="w-full max-w-md">
        {/* LOGO & BRAND */}
        <div className="text-center mb-10">
          <div className="mx-auto flex items-center justify-center w-24 h-24 rounded-3xl bg-white shadow-2xl ring-1 ring-black/5 mb-4">
            <Image
              src="/logo.jpg"
              alt="Logo IoT Presensi"
              width={80}
              height={80}
              priority
              className="object-contain"
            />
          </div>

          <h1 className="text-3xl font-bold tracking-tight text-primary">
            IoT Presensi
          </h1>
          <p className="text-muted-foreground text-sm mt-1">
            Sistem Manajemen Presensi Fingerprint
          </p>
        </div>

        {/* LOGIN CARD */}
        <Card className="shadow-xl border">
          <CardHeader className="text-center space-y-1">
            <CardTitle className="text-2xl">Masuk</CardTitle>
            <CardDescription>
              Gunakan akun resmi yang telah terdaftar
            </CardDescription>
          </CardHeader>

          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-4">
              {error && (
                <Alert variant="destructive">
                  <AlertCircle className="h-4 w-4" />
                  <AlertDescription>{error}</AlertDescription>
                </Alert>
              )}

              <div className="space-y-2">
                <Label>Email</Label>
                <Input
                  type="email"
                  placeholder="nama@sekolah.sch.id"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  disabled={loading}
                  required
                  className="h-11"
                />
              </div>

              <div className="space-y-2">
                <Label>Password</Label>
                <Input
                  type="password"
                  placeholder="••••••••"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  disabled={loading}
                  required
                  className="h-11"
                />
              </div>

              <Button
                type="submit"
                disabled={loading}
                className="w-full h-11 text-base"
              >
                {loading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                {loading ? "Memproses..." : "Masuk"}
              </Button>
            </form>
          </CardContent>
        </Card>

        {/* FOOTER */}
        <p className="text-center text-xs text-muted-foreground mt-6">
          © 2025 Sistem Presensi IoT • MTs Nurulhuda Al-Husna
        </p>
      </div>
    </div>
  );
}
