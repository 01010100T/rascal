import { PageHeader } from "@/components/backoffice-ui";

export const metadata = { title: "Artist" };

export default function ArtistsPage() {
  return (
    <div>
      <PageHeader
        description="Manajemen artist tattoo — placeholder, dalam pembangunan."
        title="ARTIST"
      />
      <p className="text-bone/50 mt-6 max-w-xl text-sm leading-relaxed">
        Halaman ini akan menampilkan daftar artist dan formulir tambah artist
        baru. Server action <code>createArtistAction</code> sudah tersedia di{" "}
        <code>src/lib/actions.ts</code>.
      </p>
    </div>
  );
}
