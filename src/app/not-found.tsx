import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
import { NotFoundMessage } from "@/components/site/not-found-message";

// Shown for addresses that don't match any page.
export default function NotFound() {
  return (
    <>
      <SiteHeader />
      <main className="flex-1">
        <NotFoundMessage />
      </main>
      <SiteFooter />
    </>
  );
}
