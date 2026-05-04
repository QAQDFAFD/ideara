import Image from "next/image";

import { cn } from "@/lib/utils";

export function IdearaLogo({
  compact = false,
  className,
}: {
  compact?: boolean;
  className?: string;
}) {
  return (
    <div className={cn("flex items-center gap-2.5", className)}>
      <Image
        src="/ideara-logo.png"
        alt="Ideara"
        width={32}
        height={32}
        className="size-7 rounded-md object-contain"
        priority
      />
      {!compact ? (
        <span className="text-base font-semibold tracking-normal text-foreground">
          Ideara
        </span>
      ) : null}
    </div>
  );
}
