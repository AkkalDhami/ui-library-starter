"use client";

import { useEffect, useState } from "react";
import { motion } from "motion/react";
import { cn } from "@/lib/utils";
import Link from "next/link";

interface TocItem {
  id: string;
  text: string;
  level: number;
}

export function TableOfContents() {
  const [headings, setHeadings] = useState<TocItem[]>([]);
  const [activeId, setActiveId] = useState<string>("");

  useEffect(() => {
    // Small delay to ensure content is rendered
    const timeoutId = setTimeout(() => {
      const elements = Array.from(
        document.querySelectorAll(".docs-content h2, .docs-content h3")
      )
        .map(element => ({
          id: element.id,
          text: element.textContent || "",
          level: Number(element.tagName.charAt(1))
        }))
        .filter(heading => heading.id);

      setHeadings(elements);
    }, 100);

    return () => clearTimeout(timeoutId);
  }, []);

  useEffect(() => {
    const observer = new IntersectionObserver(
      entries => {
        entries.forEach(entry => {
          if (entry.isIntersecting) {
            setActiveId(entry.target.id);
          }
        });
      },
      { rootMargin: "0% 0% -80% 0%" }
    );

    const elements = document.querySelectorAll(
      ".docs-content h2, .docs-content h3"
    );
    elements.forEach(element => observer.observe(element));

    return () => {
      elements.forEach(element => observer.unobserve(element));
    };
  }, [headings]);

  if (headings.length === 0) {
    return null;
  }

  return (
    <div className="space-y-4">
      <p className="text-sm font-medium">On This Page</p>
      <ul className="m-0 flex list-none flex-col gap-2 text-sm">
        {headings.map(heading => (
          <li
            key={heading.id}
            className={cn("relative", heading.level === 3 && "pl-4")}>
            <Link
              href={`#${heading.id}`}
              className={cn(
                "hover:text-foreground inline-block no-underline transition-colors",
                activeId === heading.id
                  ? "text-foreground font-medium"
                  : "text-muted-foreground"
              )}
              onClick={e => {
                e.preventDefault();
                const element = document.getElementById(heading.id);
                if (element) {
                  element.scrollIntoView({ behavior: "smooth" });
                }
              }}>
              {heading.text}
            </Link>
            {activeId === heading.id && (
              <motion.div
                layoutId="active-toc"
                className="bg-foreground absolute top-1 bottom-1 -left-4 w-0.5"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ type: "spring", stiffness: 300, damping: 30 }}
              />
            )}
          </li>
        ))}
      </ul>
    </div>
  );
}
