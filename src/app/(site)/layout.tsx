import { EmeraldSparkleCursor } from "@/components/EmeraldSparkleCursor";
import { SiteEntrance } from "@/components/SiteEntrance";
import { SiteFooter } from "@/components/SiteFooter";
import { TopBar } from "@/components/TopBar";

export default function SiteLayout({ children }: LayoutProps<"/">) {
  return (
    <div className="relative min-h-screen w-full bg-paper text-ink">
      <SiteEntrance />
      <EmeraldSparkleCursor />
      <TopBar />
      <main className="relative z-10 w-full">{children}</main>
      <div className="relative z-10">
        <SiteFooter />
      </div>
    </div>
  );
}