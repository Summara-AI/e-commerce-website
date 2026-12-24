import { User } from "lucide-react";
import { HeaderIconButton } from "@/components/header/HeaderIconButton";
import { SITE_SETTINGS } from "@/data/settings";

type AccountButtonProps = {
  className?: string;
};

export function AccountButton({ className }: AccountButtonProps) {
  return (
    <HeaderIconButton href={SITE_SETTINGS.accountUrl} label="Account" className={className}>
      <User className="h-5 w-5" strokeWidth={1.5} aria-hidden="true" />
    </HeaderIconButton>
  );
}
