import { FormAlert } from "@/components/ui/FormAlert";

/** Tampil selama pembayaran sungguhan belum dibuka. */
export const SimulationNotice = () => (
  <FormAlert tone="notice">
    <strong>Pembayaran masih simulasi.</strong> Jangan mengirim uang dulu. Kamu bisa mencoba alurnya, dan tidak ada
    transaksi yang benar-benar terjadi.
  </FormAlert>
);

export const AdultsOnlyNotice = ({ kind }: { kind: "class" | "charity" }) => (
  <FormAlert tone="notice">
    {kind === "class" ? "Pendaftaran kelas" : "Sedekah lewat BHAKTI"} hanya untuk akun 18 tahun ke atas. Kalau kamu
    tertarik, ajak orang tua atau walimu melihatnya bersama.
  </FormAlert>
);
