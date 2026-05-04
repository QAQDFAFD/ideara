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
    <div className={cn("flex items-center gap-3", className)}>
      <Image
        src="/ideara-logo.png"
        alt="Ideara"
        width={44}
        height={44}
        className="size-10 rounded-md object-contain"
        priority
      />
      {!compact ? (
        <span className="text-xl font-semibold tracking-normal text-foreground">
          Ideara
        </span>
      ) : null}
    </div>
  );
}
