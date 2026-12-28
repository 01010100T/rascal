import { PageHeader } from "@/components/backoffice-ui";

export const metadata = { title: "Testimoni" };

export default function TestimonialsPage() {
  return (
    <div>
      <PageHeader
        description="Moderasi testimoni — placeholder, dalam pembangunan."
        title="TESTIMONI"
      />
      <p className="text-bone/50 mt-6 max-w-xl text-sm leading-relaxed">
        Halaman ini akan menampilkan daftar testimoni dengan aksi setujui /
        tolak / hapus. Server action <code>setTestimonialApprovalAction</code>{" "}
        dan <code>deleteTestimonialAction</code> sudah tersedia di{" "}
        <code>src/lib/actions.ts</code>.
      </p>
    </div>
  );
}
