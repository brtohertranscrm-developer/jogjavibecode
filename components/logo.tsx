import { cn } from "@/lib/utils";

/**
 * VibeCodeJogja monogram mark (VJ) for small surfaces (sidebar, auth header, favicon wells).
 * Drawn as one currentColor SVG so light/dark states follow CSS tokens.
 */
export function Logo({
  className = "",
  width = 18,
  height = 18,
}: {
  className?: string;
  width?: number;
  height?: number;
}) {
  return (
    <svg
      aria-hidden="true"
      className={cn("shrink-0", className)}
      fill="none"
      focusable="false"
      height={height}
      viewBox="0 0 32 32"
      width={width}
      xmlns="http://www.w3.org/2000/svg"
    >
      <path
        d="M4 7.5L10.2 24.5H13.4L19.6 7.5H16.2L11.8 20.1L7.4 7.5H4Z"
        fill="currentColor"
      />
      <path
        d="M22.2 7.5H25.6V18.9C25.6 22.5 23.4 24.8 19.9 24.8C18.5 24.8 17.3 24.4 16.4 23.7L17.7 21C18.2 21.4 18.9 21.7 19.6 21.7C21.3 21.7 22.2 20.7 22.2 18.8V7.5Z"
        fill="currentColor"
      />
    </svg>
  );
}
