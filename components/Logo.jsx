import Image from "next/image";

export default function Logo({ compact = false }) {
  return (
    <div className="flex items-center gap-3">
      <div
        className={`
          flex items-center justify-center
          rounded-2xl bg-white dark:bg-gray-900
          shadow-md ring-1 ring-black/5
          ${compact ? "w-10 h-10" : "w-14 h-14"}
        `}
      >
        <Image
          src="/logo.jpg"
          alt="Logo IoT Presensi"
          width={compact ? 40 : 50}
          height={compact ? 40 : 50}
          priority
          className="object-contain"
        />
      </div>

      {!compact && (
        <div className="leading-tight">
          <p className="text-lg font-bold tracking-tight text-primary">
            IoT Presensi
          </p>
          <p className="text-xs text-muted-foreground">Sistem Presensi IoT</p>
        </div>
      )}
    </div>
  );
}
