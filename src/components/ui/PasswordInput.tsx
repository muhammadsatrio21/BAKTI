"use client";

import { Eye, EyeOff, LockKeyhole } from "lucide-react";
import { useState } from "react";
import { TextInput, type TextInputProps } from "./TextInput";

type PasswordInputProps = Omit<TextInputProps, "type" | "icon" | "trailing" | "label"> & {
  label?: string;
  /** "current-password" untuk masuk, "new-password" untuk membuat sandi baru. */
  autoComplete: "current-password" | "new-password";
};

export function PasswordInput({ label = "Kata sandi", ...props }: PasswordInputProps) {
  const [isVisible, setIsVisible] = useState(false);
  const Icon = isVisible ? EyeOff : Eye;

  return (
    <TextInput
      autoCapitalize="none"
      spellCheck={false}
      {...props}
      label={label}
      type={isVisible ? "text" : "password"}
      icon={LockKeyhole}
      trailing={
        <button
          type="button"
          onClick={() => setIsVisible((current) => !current)}
          aria-label={`${isVisible ? "Sembunyikan" : "Tampilkan"} ${label.toLowerCase()}`}
          aria-controls={props.name}
          className="grid size-11 place-items-center rounded-input text-link hover:bg-surface-2"
        >
          <Icon aria-hidden size={21} strokeWidth={1.6} />
        </button>
      }
    />
  );
}
