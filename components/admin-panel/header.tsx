import { Link } from "@tanstack/react-router";
import { SearchIcon } from "lucide-react";
import { useTranslation } from "react-i18next";
import { Logo } from "@/components/logo";
import { Search } from "@/components/search";
import { useSearch } from "@/components/search-provider";
import { ThemeSwitch } from "@/components/theme-switch";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { SidebarTrigger } from "@/components/ui/sidebar";
import { cn } from "@/lib/utils";

export function Header() {
  const { t } = useTranslation("adminMobile");
  const { setOpen } = useSearch();

  return (
    <header
      className={cn(
        "bg-background/95 border-border z-40 flex h-14 shrink-0 items-center gap-2 border-b px-3 backdrop-blur-md md:h-16 md:px-4",
        "sticky top-0"
      )}
    >
      {/* Mobile app top bar */}
      <div className="flex w-full items-center justify-between gap-2 md:hidden">
        <Link className="flex min-h-11 min-w-0 items-center gap-2.5" to="/">
          <span className="bg-primary text-primary-foreground flex size-8 shrink-0 items-center justify-center rounded-lg">
            <Logo height={18} width={18} />
          </span>
          <div className="flex min-w-0 flex-col leading-tight">
            <span className="truncate text-sm font-semibold">
              {t("brandTitle")}
            </span>
            <span className="text-muted-foreground truncate text-xs">
              {t("brandSubtitle")}
            </span>
          </div>
        </Link>

        <div className="flex shrink-0 items-center gap-1">
          <Button
            aria-label={t("searchAriaLabel")}
            className="min-h-11 min-w-11"
            onClick={() => setOpen(true)}
            size="icon"
            variant="ghost"
          >
            <SearchIcon aria-hidden="true" className="h-5 w-5" />
          </Button>
          <ThemeSwitch />
        </div>
      </div>

      {/* Desktop header */}
      <div className="hidden w-full items-center gap-2 md:flex">
        <SidebarTrigger className="-ml-1" />
        <Separator className="mr-2 h-4" orientation="vertical" />
        <div className="flex w-full items-center justify-between">
          <Search />
          <ThemeSwitch />
        </div>
      </div>
    </header>
  );
}
