// ============================================
// LAYANAN AUTH - Logika Bisnis Autentikasi
// ============================================

import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { comparePassword, generateToken, authenticate } from "@/lib/auth";
import { errorResponse, logActivity } from "./response.service";

export async function handleLogin(request) {
  try {
    const { email, password } = await request.json();

    if (!email || !password) {
      return errorResponse("Email dan password harus diisi");
    }

    const user = await prisma.pengguna.findUnique({
      where: { email },
    });

    if (!user) {
      return errorResponse("Email atau password salah", 401);
    }

    if (!user.aktif) {
      return errorResponse("Akun tidak aktif", 403);
    }

    const validPassword = await comparePassword(password, user.password);
    if (!validPassword) {
      return errorResponse("Email atau password salah", 401);
    }

    const token = generateToken(user);

    await logActivity(user.id, "LOGIN", { email: user.email }, request);

    // ✅ Buat response
    const response = NextResponse.json({
      success: true,
      user: {
        id: user.id,
        nama: user.nama,
        email: user.email,
        peran: user.peran,
      },
    });

    // ✅ Set cookie untuk middleware
    response.cookies.set("token", token, {
      httpOnly: true,
      path: "/",
      sameSite: "lax",
    });

    return response;
  } catch (error) {
    console.error("Login error:", error);
    return errorResponse("Terjadi kesalahan saat login", 500);
  }
}

export async function handleGetProfile(request) {
  const { authenticated, user } = authenticate(request);

  if (!authenticated) {
    return errorResponse("Unauthorized", 401);
  }

  try {
    const userData = await prisma.pengguna.findUnique({
      where: { id: user.id },
      select: {
        id: true,
        nama: true,
        email: true,
        peran: true,
        no_telepon: true,
        aktif: true,
      },
    });

    return jsonResponse({ success: true, data: userData });
  } catch (error) {
    return errorResponse("Error fetching profile", 500);
  }
}
