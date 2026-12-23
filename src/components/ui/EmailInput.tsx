import { Mail } from "lucide-react";
import { TextInput, type TextInputProps } from "./TextInput";

type EmailInputProps = Omit<TextInputProps, "label" | "type" | "icon">;

export function EmailInput(props: EmailInputProps) {
  return (
    <TextInput
      label="Email"
      placeholder="Alamat email"
      type="email"
      inputMode="email"
      autoComplete="email"
      autoCapitalize="none"
      spellCheck={false}
      icon={Mail}
      {...props}
    />
  );
}
