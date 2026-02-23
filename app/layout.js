import './globals.css'

export const metadata = {
  title: 'Presensi MTS Nurul Huda Al-Husna',
  description: 'Sistem Informasi Presensi Siswa MTS Nurul Huda Al-Husna - Yayasan Pendidikan Islam Nurul Huda Al-Husna',
  icons: {
    icon: '/logo.jpg',
  },
}

export default function RootLayout({ children }) {
  return (
    <html lang="id">
      <body>
        {children}
      </body>
    </html>
  )
}