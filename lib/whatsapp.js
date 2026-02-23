// WhatsApp Notification Service using Fonnte
// This is a structure-only implementation
// User needs to provide FONNTE_API_KEY to enable

export async function sendWhatsAppNotification({ phone, message }) {
  const apiKey = process.env.FONNTE_API_KEY;
  const sender = process.env.FONNTE_SENDER;
  const enabled = process.env.ENABLE_WHATSAPP_NOTIFICATION === 'true';
  
  // If WhatsApp notification is disabled, skip
  if (!enabled) {
    console.log('[WhatsApp] Notifikasi dinonaktifkan');
    return { success: false, message: 'WhatsApp notification disabled' };
  }
  
  // If API key not provided
  if (!apiKey || !sender) {
    console.log('[WhatsApp] API Key atau Sender tidak tersedia');
    return { success: false, message: 'WhatsApp API key not configured' };
  }
  
  try {
    // Fonnte API Integration
    const response = await fetch('https://api.fonnte.com/send', {
      method: 'POST',
      headers: {
        'Authorization': apiKey,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        target: phone,
        message: message,
        countryCode: '62', // Indonesia
      }),
    });
    
    const result = await response.json();
    
    if (result.status) {
      console.log(`[WhatsApp] Notifikasi terkirim ke ${phone}`);
      return { success: true, data: result };
    } else {
      console.error(`[WhatsApp] Gagal mengirim ke ${phone}:`, result);
      return { success: false, message: result.message || 'Failed to send' };
    }
  } catch (error) {
    console.error('[WhatsApp] Error:', error);
    return { success: false, message: error.message };
  }
}

// Notification templates
export function getNotificationTemplate(type, data) {
  const templates = {
    TERLAMBAT: (data) => {
      return `🔔 *Notifikasi Presensi Siswa*\n\nYth. Orang Tua/Wali ${data.nama_siswa}\n\nSiswa atas nama *${data.nama_siswa}* tercatat *TERLAMBAT* pada:\n📅 Tanggal: ${data.tanggal}\n🕐 Waktu: ${data.waktu}\n\nMohon perhatiannya.\n\nTerima kasih,\n*${data.nama_sekolah || 'MTs'}*`;
    },
    TIDAK_HADIR: (data) => {
      return `🔔 *Notifikasi Presensi Siswa*\n\nYth. Orang Tua/Wali ${data.nama_siswa}\n\nSiswa atas nama *${data.nama_siswa}* tercatat *TIDAK HADIR* pada:\n📅 Tanggal: ${data.tanggal}\n\nMohon konfirmasi kehadiran siswa.\n\nTerima kasih,\n*${data.nama_sekolah || 'MTs'}*`;
    },
  };
  
  return templates[type] ? templates[type](data) : null;
}
