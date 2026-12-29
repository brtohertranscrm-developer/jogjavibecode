import { cn } from "@/lib/utils";

/**
 * Jogja Vibe Code monogram mark (JVC) for small surfaces (sidebar, auth header, favicon wells).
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
      {/* J */}
      <path
        d="M6.8 7.5H9.6V18.8C9.6 22.3 7.6 24.5 4.6 24.5C3.4 24.5 2.4 24.1 1.8 23.4L3.1 21C3.6 21.4 4.1 21.7 4.7 21.7C6.1 21.7 6.8 20.7 6.8 18.7V7.5Z"
        fill="currentColor"
      />
      {/* V */}
      <path
        d="M10.8 7.5H13.8L15.6 19.3L17.4 7.5H20.4L17 24.2H14.2L10.8 7.5Z"
        fill="currentColor"
      />
      {/* C */}
      <path
        d="M29.8 11.8C29 9.1 27.3 7.5 25.5 7.5C22.9 7.5 21.4 9.7 21.4 13V19C21.4 22.3 22.9 24.5 25.5 24.5C27.3 24.5 29 22.9 29.8 20.2L27.1 19.2C26.7 20.8 26.2 21.7 25.5 21.7C24.6 21.7 24.2 20.7 24.2 18.9V13.1C24.2 11.3 24.6 10.3 25.5 10.3C26.2 10.3 26.7 11.2 27.1 12.8L29.8 11.8Z"
        fill="currentColor"
      />
    </svg>
  );
}
