import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { POSTS } from "@/lib/posts";
import { Container, Eyebrow, Badge } from "@/components/ui";

export const metadata: Metadata = {
  title: "Per Diem & Mileage Guides: FY2027 Rates, IRS 2026",
  description: "Handbooks and guides on GSA per diem (FY2027 rates), the 75% rule, tax treatment and IRS 2026 mileage rates, with worked examples.",
  alternates: { canonical: "/blog" },
};

function PostCard({ p }: { p: (typeof POSTS)[number] }) {
  return (
    <Link href={`/blog/${p.slug}`} className="flex gap-5 rounded-2xl border border-line bg-surface p-5 transition hover:border-accent/40 hover:shadow-sm">
      {p.featuredImage && (
        <div className="relative hidden h-24 w-36 flex-none overflow-hidden rounded-xl border border-line sm:block">
          <Image src={p.featuredImage.src} alt={p.featuredImage.alt} fill sizes="144px" className="object-cover" />
        </div>
      )}
      <div className="min-w-0">
        {p.category && <Badge tone="accent">{p.category}</Badge>}
        <h2 className="mt-2 font-display text-xl font-semibold text-ink">{p.title}</h2>
        <p className="mt-2 text-sm leading-relaxed text-muted">{p.description}</p>
        <p className="mt-2 font-mono text-xs text-muted">{p.readMins} min read</p>
      </div>
    </Link>
  );
}

export default function BlogIndex() {
  const hubs = POSTS.filter((p) => p.pillar);
  const rest = POSTS.filter((p) => !p.pillar);
  return (
    <Container className="py-12 sm:py-16">
      <Eyebrow>Guides</Eyebrow>
      <h1 className="mt-4 font-display text-3xl font-semibold tracking-tight text-ink sm:text-4xl">
        Guides
      </h1>
      <p className="mt-3 max-w-2xl text-ink-soft">
        Everything you need to calculate, understand and defend a per diem or mileage claim.
      </p>
      {hubs.length > 0 && (
        <section className="mt-10" aria-labelledby="hubs-heading">
          <h2 id="hubs-heading" className="font-display text-2xl font-semibold text-ink">Start with a handbook</h2>
          <p className="mt-2 max-w-2xl text-sm text-ink-soft">The long guides that tie the rest together. Each links out to the detailed answers.</p>
          <div className="mt-4 space-y-3">
            {hubs.map((p) => <PostCard key={p.slug} p={p} />)}
          </div>
        </section>
      )}
      <section className="mt-12" aria-labelledby="all-guides-heading">
        <h2 id="all-guides-heading" className="font-display text-2xl font-semibold text-ink">All guides</h2>
        <div className="mt-4 space-y-3">
          {rest.map((p) => <PostCard key={p.slug} p={p} />)}
        </div>
      </section>
    </Container>
  );
}
