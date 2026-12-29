import { Logo } from "@/components/logo";
import { cn } from "@/lib/utils";

const BRAND_NAME = "Jogja Vibe Code";

interface AdaptiveLogoProps {
  alt?: string;
  className?: string;
}

export function AdaptiveLogo({
  className = "h-7 w-auto md:h-8",
  alt = BRAND_NAME,
}: AdaptiveLogoProps) {
  return (
    <span
      aria-label={alt}
      className={cn(
        "text-foreground inline-flex items-center gap-2 font-semibold tracking-tight select-none",
        className
      )}
      role="img"
    >
      <span className="bg-primary text-primary-foreground inline-flex size-7 items-center justify-center rounded-md">
        <Logo height={18} width={18} />
      </span>
      <span className="text-base leading-none md:text-lg">{BRAND_NAME}</span>
    </span>
  );
}
