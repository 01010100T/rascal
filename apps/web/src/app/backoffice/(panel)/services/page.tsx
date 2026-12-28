import { PageHeader } from "@/components/backoffice-ui";

export const metadata = { title: "Layanan" };

export default function ServicesPage() {
  return (
    <div>
      <PageHeader
        description="Manajemen layanan — placeholder, dalam pembangunan."
        title="LAYANAN & HARGA"
      />
      <p className="text-bone/50 mt-6 max-w-xl text-sm leading-relaxed">
        Halaman ini akan menampilkan daftar layanan beserta rentang harga dan
        formulir tambah layanan baru. Server action{" "}
        <code>createServiceAction</code> sudah tersedia di{" "}
        <code>src/lib/actions.ts</code>.
      </p>
    </div>
  );
}
