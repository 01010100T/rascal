import { PageHeader } from "@/components/backoffice-ui";

export const metadata = { title: "Ringkasan" };

export default function DashboardPage() {
  return (
    <div>
      <PageHeader
        description="Dashboard backoffice — placeholder, dalam pembangunan."
        title="RINGKASAN"
      />
      <p className="text-bone/50 mt-6 max-w-xl text-sm leading-relaxed">
        Halaman ini akan menampilkan statistik booking per status, jumlah
        artist/layanan/karya portfolio, testimoni yang menunggu moderasi, dan
        booking terbaru.
      </p>
    </div>
  );
}
