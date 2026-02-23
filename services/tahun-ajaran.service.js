import prisma from "@/lib/prisma";
import { authorize } from "@/lib/auth";
import { jsonResponse, errorResponse, logActivity } from "./response.service";

/* ================================
   GET ALL TAHUN AJARAN
================================ */
export async function handleGetTahunAjaran(request) {
    const { authorized } = authorize(["ADMIN"])(request);
    if (!authorized) return errorResponse("Unauthorized", 401);

    try {
        const data = await prisma.tahunAjaran.findMany({
            orderBy: { tanggal_mulai: "desc" },
            include: {
                _count: {
                    select: { kelas: true, hari_libur: true },
                },
            },
        });

        return jsonResponse({ success: true, data });
    } catch (error) {
        return errorResponse("Error fetching tahun ajaran", 500);
    }
}

/* ================================
   CREATE TAHUN AJARAN
================================ */
export async function handleCreateTahunAjaran(request) {
    const { authorized, user } = authorize(["ADMIN"])(request);
    if (!authorized) return errorResponse("Unauthorized", 401);

    try {
        const data = await request.json();

        const tahunAjaran = await prisma.tahunAjaran.create({
            data: {
                nama: data.nama,
                tanggal_mulai: new Date(data.tanggal_mulai),
                tanggal_selesai: new Date(data.tanggal_selesai),
                aktif: data.aktif || false,
            },
        });

        // Jika diaktifkan, nonaktifkan yang lain
        if (tahunAjaran.aktif) {
            await prisma.tahunAjaran.updateMany({
                where: { id: { not: tahunAjaran.id } },
                data: { aktif: false },
            });
        }

        await logActivity(
            user.id,
            "TAMBAH_TAHUN_AJARAN",
            { tahun_ajaran_id: tahunAjaran.id, nama: tahunAjaran.nama },
            request,
        );

        return jsonResponse({ success: true, data: tahunAjaran }, 201);
    } catch (error) {
        if (error.code === "P2002") {
            return errorResponse("Nama tahun ajaran sudah ada", 409);
        }
        return errorResponse("Error creating tahun ajaran", 500);
    }
}

/* ================================
   UPDATE TAHUN AJARAN
================================ */
export async function handleUpdateTahunAjaran(request, id) {
    const { authorized, user } = authorize(["ADMIN"])(request);
    if (!authorized) return errorResponse("Unauthorized", 401);

    try {
        const data = await request.json();

        const updateData = {};
        if (data.nama !== undefined) updateData.nama = data.nama;
        if (data.tanggal_mulai !== undefined) updateData.tanggal_mulai = new Date(data.tanggal_mulai);
        if (data.tanggal_selesai !== undefined) updateData.tanggal_selesai = new Date(data.tanggal_selesai);
        if (data.aktif !== undefined) updateData.aktif = data.aktif;

        const tahunAjaran = await prisma.tahunAjaran.update({
            where: { id },
            data: updateData,
        });

        // Jika diaktifkan, nonaktifkan yang lain
        if (tahunAjaran.aktif) {
            await prisma.tahunAjaran.updateMany({
                where: { id: { not: tahunAjaran.id } },
                data: { aktif: false },
            });
        }

        await logActivity(
            user.id,
            "EDIT_TAHUN_AJARAN",
            { tahun_ajaran_id: tahunAjaran.id, nama: tahunAjaran.nama },
            request,
        );

        return jsonResponse({ success: true, data: tahunAjaran });
    } catch (error) {
        if (error.code === "P2002") {
            return errorResponse("Nama tahun ajaran sudah ada", 409);
        }
        return errorResponse("Error updating tahun ajaran", 500);
    }
}

/* ================================
   DELETE TAHUN AJARAN
================================ */
export async function handleDeleteTahunAjaran(request, id) {
    const { authorized, user } = authorize(["ADMIN"])(request);
    if (!authorized) return errorResponse("Unauthorized", 401);

    try {
        // Cek relasi kelas
        const kelasCount = await prisma.kelas.count({
            where: { id_tahun_ajaran: id },
        });

        if (kelasCount > 0) {
            return errorResponse(
                `Tidak bisa dihapus, ada ${kelasCount} kelas terkait. Hapus kelas dulu.`,
                409,
            );
        }

        // Hapus hari libur terkait dulu
        await prisma.hariLibur.deleteMany({
            where: { id_tahun_ajaran: id },
        });

        const tahunAjaran = await prisma.tahunAjaran.delete({
            where: { id },
        });

        await logActivity(
            user.id,
            "HAPUS_TAHUN_AJARAN",
            { tahun_ajaran_id: id, nama: tahunAjaran.nama },
            request,
        );

        return jsonResponse({ success: true, message: "Tahun ajaran berhasil dihapus" });
    } catch (error) {
        return errorResponse("Error deleting tahun ajaran", 500);
    }
}

/* ================================
   GET HARI LIBUR (by tahun ajaran)
================================ */
export async function handleGetHariLibur(request, idTahunAjaran) {
    const { authorized } = authorize(["ADMIN"])(request);
    if (!authorized) return errorResponse("Unauthorized", 401);

    try {
        const data = await prisma.hariLibur.findMany({
            where: { id_tahun_ajaran: idTahunAjaran },
            orderBy: { tanggal: "asc" },
        });

        return jsonResponse({ success: true, data });
    } catch (error) {
        return errorResponse("Error fetching hari libur", 500);
    }
}

/* ================================
   CREATE HARI LIBUR
================================ */
export async function handleCreateHariLibur(request, idTahunAjaran) {
    const { authorized, user } = authorize(["ADMIN"])(request);
    if (!authorized) return errorResponse("Unauthorized", 401);

    try {
        const data = await request.json();

        const hariLibur = await prisma.hariLibur.create({
            data: {
                id_tahun_ajaran: idTahunAjaran,
                tanggal: new Date(data.tanggal),
                keterangan: data.keterangan,
            },
        });

        await logActivity(
            user.id,
            "TAMBAH_HARI_LIBUR",
            { hari_libur_id: hariLibur.id, tanggal: data.tanggal, keterangan: data.keterangan },
            request,
        );

        return jsonResponse({ success: true, data: hariLibur }, 201);
    } catch (error) {
        if (error.code === "P2002") {
            return errorResponse("Tanggal libur ini sudah ada di tahun ajaran ini", 409);
        }
        return errorResponse("Error creating hari libur", 500);
    }
}

/* ================================
   DELETE HARI LIBUR
================================ */
export async function handleDeleteHariLibur(request, id) {
    const { authorized, user } = authorize(["ADMIN"])(request);
    if (!authorized) return errorResponse("Unauthorized", 401);

    try {
        const hariLibur = await prisma.hariLibur.delete({
            where: { id },
        });

        await logActivity(
            user.id,
            "HAPUS_HARI_LIBUR",
            { hari_libur_id: id, tanggal: hariLibur.tanggal },
            request,
        );

        return jsonResponse({ success: true, message: "Hari libur berhasil dihapus" });
    } catch (error) {
        return errorResponse("Error deleting hari libur", 500);
    }
}
