import { PageHeader } from "@/components/backoffice-ui";

export const metadata = { title: "Portfolio" };

export default function PortfolioPage() {
  return (
    <div>
      <PageHeader
        description="Manajemen karya portfolio — placeholder, dalam pembangunan."
        title="PORTFOLIO"
      />
      <p className="text-bone/50 mt-6 max-w-xl text-sm leading-relaxed">
        Halaman ini akan menampilkan galeri karya per artist dan formulir tambah
        karya baru. Server action <code>createPortfolioItemAction</code> sudah
        tersedia di <code>src/lib/actions.ts</code>.
      </p>
    </div>
  );
}
