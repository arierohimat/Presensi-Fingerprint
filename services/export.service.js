// services/export.service.js

import prisma from "@/lib/prisma";
import * as XLSX from "xlsx";
import PDFDocument from "pdfkit";
import fs from "fs";
import path from "path";
import { PassThrough } from "stream";

const KOP_SURAT = {
  yayasan: "YAYASAN PENDIDIKAN ISLAM NURUL HUDA AL-HUSNA",
  sekolah: "MTS NURUL HUDA AL-HUSNA",
  alamat:
    "Alamat: Dusun Bojong Sukamulya RT 37, RW 14, Desa Rawa, Kecamatan Lumbung, Kab. Ciamis Kode Pos 46528",
};

function formatTanggal(filters) {
  if (!filters.tanggal_mulai) return "-";
  if (filters.tanggal_mulai === filters.tanggal_selesai) {
    return new Date(filters.tanggal_mulai).toLocaleDateString("id-ID", {
      weekday: "long",
      year: "numeric",
      month: "long",
      day: "numeric",
    });
  }
  return `${new Date(filters.tanggal_mulai).toLocaleDateString("id-ID")} s/d ${new Date(filters.tanggal_selesai).toLocaleDateString("id-ID")}`;
}

/* ======================================================
   EXCEL EXPORT
====================================================== */
export async function generatePresensiExcel(filters) {
  const presensi = await getPresensiData(filters);
  const tanggalStr = formatTanggal(filters);

  // Build sheet data with header
  const header = [
    [KOP_SURAT.yayasan],
    [KOP_SURAT.sekolah],
    [KOP_SURAT.alamat],
    [],
    ["LAPORAN PRESENSI SISWA"],
    [`Tanggal: ${tanggalStr}`],
    [],
    ["No", "Nama Siswa", "Kelas", "Tanggal", "Waktu", "Status", "Keterangan"],
  ];

  const dataRows = presensi.map((p, i) => [
    i + 1,
    p.siswa.nama,
    p.siswa.kelas.nama_kelas,
    new Date(p.tanggal).toLocaleDateString("id-ID"),
    p.waktu ? new Date(p.waktu).toLocaleTimeString("id-ID") : "-",
    p.status,
    p.keterangan || "-",
  ]);

  const ws = XLSX.utils.aoa_to_sheet([...header, ...dataRows]);

  // Column widths
  ws["!cols"] = [
    { wch: 5 },
    { wch: 30 },
    { wch: 12 },
    { wch: 18 },
    { wch: 12 },
    { wch: 14 },
    { wch: 25 },
  ];

  // Merge header cells across all columns (A-G = 7 cols)
  ws["!merges"] = [
    { s: { r: 0, c: 0 }, e: { r: 0, c: 6 } }, // Yayasan
    { s: { r: 1, c: 0 }, e: { r: 1, c: 6 } }, // Sekolah
    { s: { r: 2, c: 0 }, e: { r: 2, c: 6 } }, // Alamat
    { s: { r: 4, c: 0 }, e: { r: 4, c: 6 } }, // Judul Laporan
    { s: { r: 5, c: 0 }, e: { r: 5, c: 6 } }, // Tanggal
  ];

  const wb = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wb, ws, "Presensi");

  return XLSX.write(wb, { type: "buffer", bookType: "xlsx" });
}

/* ======================================================
   PDF EXPORT
====================================================== */

// Helper to draw a single table row with column borders
function drawTableRow(doc, x, y, cols, rowHeight, values, opts = {}) {
  const { isBold = false, bgColor = null, fontSize = 9, textColor = "#000000" } = opts;

  // Background fill
  const totalWidth = cols.reduce((s, c) => s + c.width, 0);
  if (bgColor) {
    doc.rect(x, y, totalWidth, rowHeight).fill(bgColor);
  }

  // Draw outer border
  doc.lineWidth(0.5).strokeColor("#000000");
  doc.rect(x, y, totalWidth, rowHeight).stroke();

  // Draw vertical column separators & text
  doc.fillColor(textColor).fontSize(fontSize);
  if (isBold) doc.font("Helvetica-Bold");
  else doc.font("Helvetica");

  let cx = x;
  cols.forEach((col, idx) => {
    // Column separator (skip first)
    if (idx > 0) {
      doc.moveTo(cx, y).lineTo(cx, y + rowHeight).stroke();
    }

    // Text
    const val = values[idx] !== undefined && values[idx] !== null ? String(values[idx]) : "";
    const textOpts = { width: col.width - 10, lineBreak: false };
    if (col.align === "center") textOpts.align = "center";

    doc.text(val, cx + 5, y + (rowHeight - fontSize) / 2, textOpts);
    cx += col.width;
  });
}

export async function generatePresensiPDF(filters) {
  try {
    const presensi = await getPresensiData(filters);
    const tanggalStr = formatTanggal(filters);

    const doc = new PDFDocument({ size: "A4", margin: 40 });
    const stream = new PassThrough();
    doc.pipe(stream);

    const pageWidth = 515; // A4 width minus margins (595 - 40*2)
    const margin = 40;

    // ==================== KOP SURAT ====================
    const logoPath = path.join(process.cwd(), "public", "logo.jpg");
    const logoWidth = 55;
    const logoHeight = 55;
    const headerStartY = 35;

    if (fs.existsSync(logoPath)) {
      doc.image(logoPath, margin, headerStartY, {
        width: logoWidth,
        height: logoHeight,
      });
    }

    const textStartX = margin + logoWidth + 15;
    const textAreaWidth = pageWidth - logoWidth - 15;

    // Yayasan name
    doc
      .fontSize(11)
      .font("Helvetica-Bold")
      .text(KOP_SURAT.yayasan, textStartX, headerStartY + 2, {
        width: textAreaWidth,
        align: "center",
      });

    // School name (bigger)
    doc
      .fontSize(15)
      .font("Helvetica-Bold")
      .text(KOP_SURAT.sekolah, textStartX, headerStartY + 18, {
        width: textAreaWidth,
        align: "center",
      });

    // Address
    doc
      .fontSize(8)
      .font("Helvetica")
      .text(KOP_SURAT.alamat, textStartX, headerStartY + 40, {
        width: textAreaWidth,
        align: "center",
      });

    // Double line separator
    const lineY = headerStartY + logoHeight + 10;
    doc.lineWidth(2).moveTo(margin, lineY).lineTo(margin + pageWidth, lineY).stroke();
    doc.lineWidth(0.5).moveTo(margin, lineY + 3).lineTo(margin + pageWidth, lineY + 3).stroke();

    // ==================== TITLE ====================
    const titleY = lineY + 20;
    doc
      .fontSize(13)
      .font("Helvetica-Bold")
      .text("LAPORAN PRESENSI SISWA", margin, titleY, {
        width: pageWidth,
        align: "center",
      });

    doc
      .fontSize(10)
      .font("Helvetica")
      .text(`Tanggal: ${tanggalStr}`, margin, titleY + 20, {
        width: pageWidth,
        align: "center",
      });

    // ==================== TABLE ====================
    const tableTop = titleY + 50;
    const rowHeight = 22;
    const cols = [
      { width: 30, align: "center" },  // No
      { width: 180, align: "left" },    // Nama
      { width: 70, align: "center" },   // Kelas
      { width: 80, align: "center" },   // Tanggal
      { width: 65, align: "center" },   // Waktu
      { width: 90, align: "center" },   // Status
    ];

    // Table Header
    drawTableRow(doc, margin, tableTop, cols, rowHeight,
      ["No", "Nama Siswa", "Kelas", "Tanggal", "Waktu", "Status"],
      { isBold: true, bgColor: "#e2e8f0", fontSize: 10 }
    );

    // Table Data
    let currentY = tableTop + rowHeight;

    presensi.forEach((p, i) => {
      // New page check
      if (currentY + rowHeight > 780) {
        doc.addPage();
        currentY = 40;

        // Repeat table header on new page
        drawTableRow(doc, margin, currentY, cols, rowHeight,
          ["No", "Nama Siswa", "Kelas", "Tanggal", "Waktu", "Status"],
          { isBold: true, bgColor: "#e2e8f0", fontSize: 10 }
        );
        currentY += rowHeight;
      }

      const bgColor = i % 2 === 1 ? "#f8fafc" : null;

      drawTableRow(doc, margin, currentY, cols, rowHeight, [
        i + 1,
        p.siswa.nama,
        p.siswa.kelas.nama_kelas,
        new Date(p.tanggal).toLocaleDateString("id-ID"),
        p.waktu ? new Date(p.waktu).toLocaleTimeString("id-ID") : "-",
        p.status,
      ], { bgColor });

      currentY += rowHeight;
    });

    // ==================== FOOTER SUMMARY ====================
    currentY += 15;
    if (currentY > 750) {
      doc.addPage();
      currentY = 40;
    }

    // Count statuses
    const counts = {};
    presensi.forEach((p) => {
      counts[p.status] = (counts[p.status] || 0) + 1;
    });

    doc.fontSize(9).font("Helvetica-Bold").text("Rekap:", margin, currentY);
    currentY += 14;
    doc.font("Helvetica").fontSize(9);
    const statusLabels = {
      HADIR: "Hadir",
      TERLAMBAT: "Terlambat",
      IZIN: "Izin",
      SAKIT: "Sakit",
      ALFA: "Alfa",
    };
    Object.entries(statusLabels).forEach(([key, label]) => {
      if (counts[key]) {
        doc.text(`${label}: ${counts[key]} siswa`, margin + 10, currentY);
        currentY += 12;
      }
    });
    doc.font("Helvetica-Bold").text(`Total: ${presensi.length} data`, margin + 10, currentY);

    doc.end();

    return await new Promise((resolve) => {
      const chunks = [];
      stream.on("data", (c) => chunks.push(c));
      stream.on("end", () => resolve(Buffer.concat(chunks)));
    });
  } catch (error) {
    console.error("Error in generatePresensiPDF:", error);
    throw error;
  }
}

/* ======================================================
   DATA QUERY
====================================================== */
async function getPresensiData(filters) {
  const where = {};

  if (filters.tanggal_mulai && filters.tanggal_selesai) {
    const start = new Date(filters.tanggal_mulai);
    start.setHours(0, 0, 0, 0);

    const end = new Date(filters.tanggal_selesai);
    end.setHours(23, 59, 59, 999);

    where.tanggal = { gte: start, lte: end };
  }

  const siswaWhere = {};
  if (filters.id_kelas) {
    siswaWhere.id_kelas = filters.id_kelas;
  }
  if (filters.aktif === "true") {
    siswaWhere.aktif = true;
  } else if (filters.aktif === "false") {
    siswaWhere.aktif = false;
  }

  if (Object.keys(siswaWhere).length > 0) {
    where.siswa = siswaWhere;
  }

  return prisma.presensi.findMany({
    where,
    include: {
      siswa: { include: { kelas: true } },
    },
    orderBy: [{ tanggal: "asc" }, { siswa: { nama: "asc" } }],
  });
}
