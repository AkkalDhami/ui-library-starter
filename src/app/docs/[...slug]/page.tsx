import { notFound } from "next/navigation";
import { Metadata } from "next";
import fs from "fs";
import path from "path";
import matter from "gray-matter";
import { readFile } from "fs/promises";
import rehypePrettyCode from "rehype-pretty-code";
import { MDXRemote } from "next-mdx-remote/rsc";
import { mdxComponents } from "../../../mdx-components";

const contentDirectory = path.join(process.cwd(), "src", "content", "docs");

// Generate static params for all MDX files
export async function generateStaticParams() {
  const files = getAllMdxFiles(contentDirectory);

  return files.map(file => {
    const relativePath = path.relative(contentDirectory, file);
    const slug = relativePath.replace(/\.mdx$/, "").split(path.sep);
    return { slug };
  });
}

// Helper to recursively get all MDX files
function getAllMdxFiles(dir: string): string[] {
  const files: string[] = [];

  if (!fs.existsSync(dir)) {
    return files;
  }

  const items = fs.readdirSync(dir);

  for (const item of items) {
    const fullPath = path.join(dir, item);
    const stat = fs.statSync(fullPath);

    if (stat.isDirectory()) {
      files.push(...getAllMdxFiles(fullPath));
    } else if (item.endsWith(".mdx")) {
      files.push(fullPath);
    }
  }

  return files;
}

// Generate metadata for each page
export async function generateMetadata({
  params
}: {
  params: Promise<{ slug: string[] }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const filePath = path.join(contentDirectory, ...slug) + ".mdx";

  try {
    const fileContent = await readFile(filePath, "utf8");
    const { data } = matter(fileContent);

    return {
      title: data.title || slug.join("/"),
      description: data.description || ""
    };
  } catch {
    return {
      title: slug.join("/"),
      description: ""
    };
  }
}

// Page component
export default async function DocPage({
  params
}: {
  params: Promise<{ slug: string[] }>;
}) {
  const { slug } = await params;
  const filePath = path.join(contentDirectory, ...slug) + ".mdx";

  let fileContent: string;

  try {
    fileContent = await readFile(filePath, "utf8");
  } catch {
    notFound();
  }

  const { content, data } = matter(fileContent);

  return (
    <div className="container mx-auto max-w-4xl px-4 py-8">
      <article className="docs-article">
        {data.title && (
          <h1 className="mb-4 text-3xl font-bold tracking-tight">
            {data.title}
          </h1>
        )}
        {data.description && (
          <p className="text-muted-foreground mb-8 text-lg">
            {data.description}
          </p>
        )}
        <div className="docs-content">
          {" "}
          <article className="prose prose-neutral dark:prose-invert mb-6 max-w-none [&_ol]:list-decimal [&_ol]:pl-6 [&_ul]:list-disc [&_ul]:pl-6">
            <MDXRemote
              source={content}
              components={mdxComponents}
              options={{
                mdxOptions: {
                  rehypePlugins: [
                    [
                      rehypePrettyCode,
                      {
                        theme: "vesper",
                        defaultLang: {
                          block: "plaintext",
                          inline: "plaintext"
                        }
                      }
                    ]
                  ]
                }
              }}
            />
          </article>
        </div>
      </article>
    </div>
  );
}
