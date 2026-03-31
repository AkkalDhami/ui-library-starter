"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Route } from "next";
import { motion } from "motion/react";

import { cn } from "@/lib/utils";

const ITEM_GROUP_NAMING = {
  page: "Pages",
  component: "Components",
};


export default function DocsSidebar({
  onLinkClickAction
}: {
  onLinkClickAction?: () => void;
}) {
  const pathname = usePathname();

  // Create nav sections dynamically based on framework
  const navSections = [
    {
      title: ITEM_GROUP_NAMING.page,
      items: [
        {
          title: "Getting Started",
          url: "/docs",
          slug: "getting-started",
          type: "page",
          status: "stable"
        }
      ]
    },
    {
      title: ITEM_GROUP_NAMING.component,
      items: [
        {
          title: "Button",
          url: "/docs/components/button",
          slug: "button",
          type: "component",
          status: "stable"
        }
      ]
    },
  ];




  return (
    <nav className="no-scrollbar font-inter sticky top-18 left-0 z-10 h-full max-h-[calc(100vh-2rem)] w-full space-y-6 overflow-y-auto px-3 pb-14">
      {navSections.map(section => {
        if (!section.items.length) return null;

        return (
          <div key={section.title}>
            <h3 className="w-11/12 pb-4 text-sm font-[450] uppercase">
              {section.title}
            </h3>

            <ul className="mb-3 space-y-3.5 border-l border-zinc-200 dark:border-zinc-800">
              {(section.items).map((item) => {
                const isActive =
                  pathname === item.url || pathname.startsWith(`${item.url}/`);

                return (
                  <li key={`${item.slug + item.url}`}>
                    <Link
                      onClick={onLinkClickAction}
                      href={item.url as Route}
                      className={cn(
                        "relative flex w-full cursor-pointer items-center justify-between pl-4 text-base font-medium transition-colors",
                        isActive
                          ? "text-accent-foreground"
                          : "text-muted-primary hover:text-primary"
                      )}>
                      {isActive && (
                        <motion.span
                          layoutId="sidebar-indicator"
                          className="bg-primary absolute top-0 left-0 h-full w-px"
                          initial={{ opacity: 0 }}
                          animate={{ opacity: 1 }}
                          transition={{
                            type: "spring",
                            stiffness: 300,
                            damping: 30
                          }}
                        />
                      )}

                      <span>{item.title}</span>

                      {section.title !== "Pages" &&
                        item.status !== "stable" && (
                          <span className="ml-2 h-2 w-2 rounded-full bg-yellow-500" />
                        )}
                    </Link>

                  </li>
                )
              })}
            </ul>
          </div>
        );
      })}
    </nav>
  );
}
