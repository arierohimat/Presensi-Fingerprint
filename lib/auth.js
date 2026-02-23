import jwt from "jsonwebtoken";
import bcrypt from "bcryptjs";

const JWT_SECRET =
  process.env.JWT_SECRET ||
  "your-super-secret-jwt-key-change-in-production-2024";

// Generate JWT Token
export function generateToken(user) {
  return jwt.sign(
    {
      id: user.id,
      email: user.email,
      peran: user.peran.toUpperCase(), // ⬅️ FIX
    },
    JWT_SECRET,
    { expiresIn: "7d" },
  );
}

// Verify JWT Token
export function verifyToken(token) {
  try {
    return jwt.verify(token, JWT_SECRET);
  } catch (error) {
    return null;
  }
}

// Hash Password
export async function hashPassword(password) {
  return bcrypt.hash(password, 10);
}

// Compare Password
export async function comparePassword(password, hashedPassword) {
  return bcrypt.compare(password, hashedPassword);
}

// Extract token from request
// Extract token dari header ATAU cookie
export function extractToken(request) {
  // 1️⃣ Cek Authorization header
  const authHeader = request.headers.get("authorization");
  if (authHeader && authHeader.startsWith("Bearer ")) {
    return authHeader.substring(7);
  }

  // 2️⃣ Cek cookie (untuk browser)
  const cookieToken = request.cookies?.get("token");
  if (cookieToken) {
    return cookieToken.value;
  }

  return null;
}

// Autentikasi user
export function authenticate(request) {
  const token = extractToken(request);

  if (!token) {
    return { authenticated: false, user: null };
  }

  const user = verifyToken(token);

  if (!user) {
    return { authenticated: false, user: null };
  }

  return { authenticated: true, user };
}

// Middleware untuk authorization berdasarkan role
export function authorize(allowedRoles = []) {
  return (request) => {
    const { authenticated, user } = authenticate(request);

    if (!authenticated) {
      return { authorized: false, user: null };
    }

    const userRole = String(user.peran || "").toUpperCase();

    if (allowedRoles.length > 0 && !allowedRoles.includes(userRole)) {
      return { authorized: false, user };
    }

    return { authorized: true, user };
  };
}
