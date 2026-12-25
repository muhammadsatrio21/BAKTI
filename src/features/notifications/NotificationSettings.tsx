"use client";

import { useEffect, useState, useTransition } from "react";
import { FormAlert, type AlertTone } from "@/components/ui/FormAlert";
import { Switch } from "@/components/ui/Switch";
import { tryAction } from "@/lib/tryAction";
import { removeDevice, saveDevice, setShowDetails } from "./actions";
import { readDeviceState, showSample, subscribe, unsubscribe, type DeviceState } from "./browser";
import type { DeviceNotifications } from "./data";

type Message = { tone: AlertTone; text: string };

const FAILED: Message = {
  tone: "error",
  text: "Notifikasi belum bisa dinyalakan. Periksa koneksi internetmu, lalu coba lagi.",
};

export function NotificationSettings({ publicKey, saved }: DeviceNotifications) {
  const [device, setDevice] = useState<DeviceState>();
  const [message, setMessage] = useState<Message>();
  const [isPending, startTransition] = useTransition();

  useEffect(() => {
    let isCurrent = true;
    readDeviceState()
      .catch((): DeviceState => "unsupported")
      .then((state) => {
        if (isCurrent) setDevice(state);
      });
    return () => {
      isCurrent = false;
    };
  }, []);

  // Menyala hanya jika browser dan server sama-sama mencatat perangkat ini.
  const isOn = device === "subscribed" && saved !== null;

  function toggle() {
    setMessage(undefined);
    startTransition(async () => {
      try {
        if (isOn) {
          const { error } = await removeDevice();
          if (error) return setMessage({ tone: "error", text: error });
          await unsubscribe();
          return setDevice("ready");
        }
        const target = publicKey && (await subscribe(publicKey));
        if (!target) return setDevice(await readDeviceState());
        const { error } = await saveDevice(target.endpoint, target.p256dh, target.auth);
        if (error) return setMessage({ tone: "error", text: error });
        setDevice("subscribed");
        setMessage({ tone: "success", text: "Notifikasi menyala. Contohnya baru saja dikirim ke perangkat ini." });
        await showSample();
      } catch {
        setMessage(FAILED);
      }
    });
  }

  function toggleDetails() {
    setMessage(undefined);
    startTransition(async () => {
      const { error } = await tryAction(() => setShowDetails(!saved?.show_details));
      if (error) setMessage({ tone: "error", text: error });
    });
  }

  if (!publicKey) return <p className="text-muted">Notifikasi HP sedang disiapkan dan belum bisa dinyalakan.</p>;

  if (device === "needs-install") {
    return (
      <>
        <p className="font-semibold">Pasang BHAKTI di layar utama dulu</p>
        <p className="mt-1 text-[0.9375rem] text-muted">iPhone dan iPad hanya mengirim notifikasi dari aplikasi yang sudah dipasang.</p>
        <ol className="mt-3 list-decimal space-y-1.5 pl-5">
          <li>Buka BHAKTI di Safari, lalu ketuk tombol Bagikan.</li>
          <li>Pilih “Tambah ke Layar Utama”.</li>
          <li>Buka BHAKTI dari layar utama, masuk, lalu kembali ke halaman ini.</li>
        </ol>
      </>
    );
  }
  if (device === "unsupported") {
    return (
      <p>
        Browser ini belum mendukung notifikasi. Coba buka BHAKTI di Chrome, atau perbarui HP-mu. iPhone memerlukan iOS 16.4
        atau lebih baru.
      </p>
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between gap-4">
        <div>
          <p className="font-semibold">Notifikasi di perangkat ini</p>
          <p className="text-[0.9375rem] text-muted">Pengingat obat, doa, kebiasaan, dan menghubungi orang tua muncul walau BHAKTI ditutup.</p>
        </div>
        <Switch
          label="Notifikasi di perangkat ini"
          checked={isOn}
          disabled={isPending || device === undefined || device === "blocked"}
          onClick={toggle}
        />
      </div>
      {isOn && (
        <div className="flex items-center justify-between gap-4 border-t border-line pt-4">
          <div>
            <p className="font-semibold">Tampilkan judul pengingat</p>
            <p className="text-[0.9375rem] text-muted">
              Jika mati, nama obat dan judul lain tidak ikut tampil di layar kunci. Nyalakan hanya jika HP ini tidak dipakai
              bersama.
            </p>
          </div>
          <Switch
            label="Tampilkan judul pengingat"
            checked={saved.show_details}
            disabled={isPending}
            onClick={toggleDetails}
          />
        </div>
      )}
      {device === "blocked" && (
        <FormAlert tone="notice">
          Notifikasi BHAKTI diblokir di browser ini. Buka pengaturan situs di browsermu, izinkan notifikasi, lalu muat ulang
          halaman.
        </FormAlert>
      )}
      {message && <FormAlert tone={message.tone}>{message.text}</FormAlert>}
    </div>
  );
}
