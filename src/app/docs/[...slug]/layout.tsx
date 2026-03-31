import DocsSidebar from "@/components/layouts/docs-sidebar";
import { TableOfContents } from "@/components/docs/toc";

export default function DocsLayout({
  children
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="relative container mx-auto flex max-w-7xl flex-1 flex-col md:flex-row md:items-start md:gap-6 lg:gap-10">
      <aside className="fixed top-14 z-30 -ml-2 hidden h-[calc(100vh-3.5rem)] w-full shrink-0 md:sticky md:block md:w-55 lg:w-60">
        <div className="h-full py-6 pr-4 lg:py-8">
          <DocsSidebar />
        </div>
      </aside>
      <main className="relative flex-1 py-6 md:w-[min(100%,calc(100%-250px))] lg:gap-10 lg:py-8 xl:grid xl:grid-cols-[1fr_250px]">
        <div className="mx-auto w-full min-w-0">{children}</div>
        <div className="hidden min-w-0 text-sm xl:block">
          <div className="sticky top-16 -mt-10 pt-4">
            <div className="no-scrollbar h-[calc(100vh-3.5rem)] overflow-y-auto pb-10">
              <TableOfContents />
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
