"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Home,
  Users,
  School,
  ClipboardCheck,
  Smartphone,
  UserCog,
  Activity,
  LogOut,
  Menu,
  X,
  CalendarSync,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { removeAuthToken, getUser } from "@/lib/api";
import Logo from "@/components/Logo";

const navigation = {
  ADMIN: [
    { name: "Dashboard", href: "/dashboard", icon: Home },
    { name: "Tahun Ajaran", href: "/tahun-ajaran", icon: CalendarSync },
    { name: "Siswa", href: "/siswa", icon: Users },
    { name: "Kelas", href: "/kelas", icon: School },
    { name: "Presensi", href: "/presensi", icon: ClipboardCheck },
    { name: "Perangkat", href: "/perangkat", icon: Smartphone },
    { name: "Pengguna", href: "/pengguna", icon: UserCog },
    { name: "Log Aktivitas", href: "/log-aktivitas", icon: Activity },
  ],
  GURU: [
    { name: "Dashboard", href: "/dashboard", icon: Home },
    { name: "Siswa", href: "/siswa", icon: Users },
    { name: "Kelas", href: "/kelas", icon: School },
    { name: "Presensi", href: "/presensi", icon: ClipboardCheck },
  ],
  WALI_KELAS: [
    { name: "Dashboard", href: "/dashboard", icon: Home },
    { name: "Siswa", href: "/siswa", icon: Users },
    { name: "Presensi", href: "/presensi", icon: ClipboardCheck },
  ],
};

export default function Sidebar() {
  const pathname = usePathname();

  const [mounted, setMounted] = useState(false);
  const [user, setUser] = useState(null);
  const [isOpen, setIsOpen] = useState(false);

  useEffect(() => {
    setMounted(true);
    setUser(getUser());
  }, []);

  // ⛔ PENTING: cegah hydration mismatch
  if (!mounted) return null;

  const navItems = navigation[user?.peran] || [];

  const handleLogout = () => {
    removeAuthToken();
    window.location.href = "/login";
  };

  return (
    <>
      {/* Mobile menu button */}
      <div className="lg:hidden fixed top-4 left-4 z-50">
        <Button
          variant="outline"
          size="icon"
          onClick={() => setIsOpen(!isOpen)}
          className="shadow-lg"
        >
          {isOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </Button>
      </div>

      {/* Sidebar */}
      <aside
        className={cn(
          "fixed top-0 left-0 z-40 h-screen w-72 bg-card border-r transition-transform duration-300 ease-in-out shadow-lg",
          isOpen ? "translate-x-0" : "-translate-x-full lg:translate-x-0",
        )}
      >
        <div className="flex flex-col h-full">
          {/* Header */}
          <div className="p-6 border-b bg-gradient-to-br from-primary/5 to-primary/10">
            <Logo />
            <div className="mt-4 p-3 bg-card rounded-lg border">
              <p className="text-sm font-semibold truncate">{user?.nama}</p>
              <p className="text-xs text-muted-foreground mt-1">
                {user?.peran?.replace("_", " ")}
              </p>
            </div>
          </div>

          {/* Navigation */}
          <nav className="flex-1 p-4 space-y-1 overflow-y-auto">
            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive = pathname === item.href;

              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setIsOpen(false)}
                  className={cn(
                    "flex items-center gap-3 px-4 py-3 rounded-lg transition-all duration-200",
                    isActive
                      ? "bg-primary text-primary-foreground shadow-md"
                      : "hover:bg-muted text-muted-foreground hover:text-foreground hover:shadow-sm",
                  )}
                >
                  <Icon className="h-5 w-5 flex-shrink-0" />
                  <span className="font-medium">{item.name}</span>
                </Link>
              );
            })}
          </nav>

          {/* Footer */}
          <div className="p-4 border-t bg-muted/30">
            <Button
              variant="outline"
              className="w-full justify-start gap-3 hover:bg-destructive hover:text-destructive-foreground"
              onClick={handleLogout}
            >
              <LogOut className="h-5 w-5" />
              <span>Keluar</span>
            </Button>
          </div>
        </div>
      </aside>

      {/* Overlay */}
      {isOpen && (
        <div
          className="fixed inset-0 bg-black/50 z-30 lg:hidden backdrop-blur-sm"
          onClick={() => setIsOpen(false)}
        />
      )}
    </>
  );
}
