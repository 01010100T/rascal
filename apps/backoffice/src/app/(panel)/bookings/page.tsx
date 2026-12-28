import { PageHeader } from "@/components/backoffice-ui";

export const metadata = { title: "Booking" };

export default function BookingsPage() {
  return (
    <div>
      <PageHeader
        description="Manajemen booking — placeholder, dalam pembangunan."
        title="BOOKING MASUK"
      />
      <p className="text-bone/50 mt-6 max-w-xl text-sm leading-relaxed">
        Halaman ini akan menampilkan tabel permintaan booking dari formulir
        situs beserta pengubah status (pending, confirmed, completed,
        cancelled). Server action <code>updateBookingStatusAction</code> sudah
        tersedia di <code>src/lib/actions.ts</code>.
      </p>
    </div>
  );
}
