// Long-form article pages rendered from lib/content/writing.ts.
// Server Components only — no client-side JS. Static via generateStaticParams.
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ARTICLES, type ArticleBlock } from "@/lib/content/writing";
import { site } from "@/lib/site";

export function generateStaticParams(): { slug: string }[] {
  return ARTICLES.map((article) => ({ slug: article.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const article = ARTICLES.find((a) => a.slug === slug);
  if (!article) return { title: "Article not found" };
  return {
    title: article.title,
    description: article.excerpt,
    openGraph: {
      type: "article",
      url: `${site.url}/writing/${article.slug}`,
      title: article.title,
      description: article.excerpt,
    },
  };
}

function Block({ block }: { block: ArticleBlock }) {
  switch (block.kind) {
    case "heading":
      return (
        <h2 className="text-xl lg:text-2xl font-semibold text-text-primary tracking-tight mt-10 mb-3">
          {block.text}
        </h2>
      );
    case "list":
      return (
        <ul className="list-disc pl-5 space-y-2 my-5 text-base text-text-secondary leading-relaxed marker:text-text-secondary/40">
          {block.items.map((item) => (
            <li key={item.slice(0, 40)}>{item}</li>
          ))}
        </ul>
      );
    case "paragraph":
      return (
        <p className="text-base text-text-secondary leading-relaxed my-5">
          {block.text}
        </p>
      );
  }
}

export default async function WritingArticlePage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const article = ARTICLES.find((a) => a.slug === slug);
  if (!article) notFound();

  return (
    <article className="py-12">
      <div className="max-w-[720px] mx-auto px-6 lg:px-10">
        <Link
          href="/#writing"
          className="inline-flex items-center gap-1 text-[11px] font-mono text-text-secondary/60 hover:text-accent transition-colors duration-150"
        >
          &larr;&nbsp;Writing
        </Link>

        <div className="flex items-baseline gap-2 mt-6 mb-3">
          <time
            dateTime={article.date}
            className="text-[11px] font-mono text-text-secondary/50 tabular-nums shrink-0"
          >
            {article.dateDisplay}
          </time>
          <span aria-hidden="true" className="text-border/40 text-[11px]">
            ·
          </span>
          <span className="text-[11px] font-mono text-text-secondary/50 uppercase tracking-wide">
            {article.platform}
          </span>
        </div>

        <h1 className="text-3xl lg:text-4xl font-semibold text-text-primary tracking-tight leading-tight mb-4">
          {article.title}
        </h1>

        <p className="text-base text-text-secondary/80 leading-relaxed border-l-2 border-accent/40 pl-4 my-6">
          {article.excerpt}
        </p>

        {article.body.map((block, i) => (
          <Block key={`${block.kind}-${i}`} block={block} />
        ))}

        <footer className="mt-12 pt-6 border-t border-border/20">
          <p className="text-sm text-text-secondary/70">
            Written by {site.name}. Questions?{" "}
            <Link
              href="/#assistant"
              className="text-accent hover:underline decoration-accent/40 underline-offset-4"
            >
              Ask the assistant
            </Link>{" "}
            or{" "}
            <a
              href={site.socials.find((s) => s.label === "Email")?.href}
              className="text-accent hover:underline decoration-accent/40 underline-offset-4"
            >
              send an email
            </a>
            .
          </p>
        </footer>
      </div>
    </article>
  );
}
