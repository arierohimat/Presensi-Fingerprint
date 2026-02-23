const { PrismaClient } = require('@prisma/client');
const bcrypt = require('bcryptjs');

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Mulai seeding database (Reverted Scale)...');

  // Hash password: "password123"
  const hashedPassword = await bcrypt.hash('password123', 10);

  // 1. Tahun Ajaran (2025/2026)
  console.log('📅 Membuat Tahun Ajaran 2025/2026...');
  const ta = await prisma.tahunAjaran.upsert({
    where: { nama: '2025/2026' },
    update: { aktif: true },
    create: {
      nama: '2025/2026',
      tanggal_mulai: new Date('2025-07-14'),
      tanggal_selesai: new Date('2026-06-19'),
      aktif: true,
    },
  });

  // 2. Pengguna
  console.log('👤 Membuat Pengguna...');

  const admin = await prisma.pengguna.upsert({
    where: { email: 'admin@mts.sch.id' },
    update: {},
    create: {
      nama: 'Administrator',
      email: 'admin@mts.sch.id',
      password: hashedPassword,
      peran: 'ADMIN',
      no_telepon: '081122334455',
    },
  });

  const guru = await prisma.pengguna.upsert({
    where: { email: 'guru@mts.sch.id' },
    update: {},
    create: {
      nama: 'Guru Pengampu',
      email: 'guru@mts.sch.id',
      password: hashedPassword,
      peran: 'GURU',
      no_telepon: '081122334466',
    },
  });

  const waliKelas = await prisma.pengguna.upsert({
    where: { email: 'walikelas@mts.sch.id' },
    update: {},
    create: {
      nama: 'Wali Kelas VII-A',
      email: 'walikelas@mts.sch.id',
      password: hashedPassword,
      peran: 'WALI_KELAS',
      no_telepon: '081122334477',
    },
  });

  // 3. Kelas (VII-A)
  console.log('🏫 Membuat Kelas VII-A...');
  const kelas = await prisma.kelas.upsert({
    where: {
      nama_kelas_id_tahun_ajaran: {
        nama_kelas: 'VII-A',
        id_tahun_ajaran: ta.id,
      },
    },
    update: {
      id_guru: guru.id,
      id_wali_kelas: waliKelas.id,
    },
    create: {
      nama_kelas: 'VII-A',
      tingkat: 7,
      id_tahun_ajaran: ta.id,
      id_guru: guru.id,
      id_wali_kelas: waliKelas.id,
      aktif: true,
    },
  });

  // 4. Siswa (Mapping NISN as NIS, status: BELUM_DAFTAR)
  console.log('👦👧 Membuat Data Siswa (Original Schema)...');
  const siswaData = [
    {
      nama: 'AISYA SAIS SYARIFAH ABDUL HADI',
      nis: '3139953974', // Menggunakan NISN sebagai NIS
      jenis_kelamin: 'Perempuan',
      alamat: 'DUSUN KARANGSARI CIBEUREUM, SUKAMANTRI, KABUPATEN CIAMIS, JAWA BARAT, 46264',
    },
    {
      nama: 'NAYLA RAMADANI',
      nis: '3120439947',
      jenis_kelamin: 'Perempuan',
      alamat: 'DUSUN BOJONGSARI CIBEUREUM, SUKAMANTRI, KABUPATEN CIAMIS, JAWA BARAT, 46264',
    },
    {
      nama: 'FAUZAN RAMDANI',
      nis: '3125518567',
      jenis_kelamin: 'Laki-laki',
      alamat: 'babakan cimuntur RAWA, LUMBUNG, KABUPATEN CIAMIS, JAWA BARAT, 46253',
    },
    {
      nama: 'ILHAM KHOERUDIN',
      nis: '3123097762',
      jenis_kelamin: 'Laki-laki',
      alamat: 'DUSUN PARUNG SARI RAWA, LUMBUNG, KABUPATEN CIAMIS, JAWA BARAT, 46258',
    },
    {
      nama: 'REFAN SETIAWAN',
      nis: '3128676834',
      jenis_kelamin: 'Laki-laki',
      alamat: 'Parung Sari RAWA, LUMBUNG, KABUPATEN CIAMIS, JAWA BARAT, 46258',
    },
  ];

  for (const s of siswaData) {
    await prisma.siswa.upsert({
      where: { nis: s.nis },
      update: {
        nama: s.nama,
        id_kelas: kelas.id,
        jenis_kelamin: s.jenis_kelamin,
        alamat: s.alamat,
        fingerprint_status: 'BELUM_DAFTAR',
        fingerprint_id: null,
      },
      create: {
        ...s,
        id_kelas: kelas.id,
        fingerprint_status: 'BELUM_DAFTAR',
      },
    });
  }

  console.log('✅ Seeding selesai!');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
