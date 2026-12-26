"use client";

import React from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { ArrowLeft, Calendar } from "lucide-react";
import { useLanguage } from "@/lib/i18n";
import { useSiteData } from "@/lib/site-data";
import { WhatsAppIcon } from "@/components/WhatsAppIcon";

export default function BlogPostDetailPage() {
  const params = useParams<{ slug: string }>();
  const { lang, t } = useLanguage();
  const { posts, settings } = useSiteData();

  const post = posts.find((p) => p.slug === params?.slug);

  if (!post) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-24 text-center space-y-4">
        <h1 className="text-2xl font-extrabold text-[#0B1F4D]">
          Article not found
        </h1>
        <Link
          href="/blog"
          className="inline-flex items-center gap-2 text-sm font-semibold text-[#C81E3A]"
        >
          <ArrowLeft className="h-4 w-4" />
          <span>Back to Insights</span>
        </Link>
      </div>
    );
  }

  const title = post.title_i18n?.[lang] || post.title_i18n?.en;
  const content = post.content_i18n?.[lang] || post.content_i18n?.en || "";
  const waNum = settings.contact.whatsappNumber || "966550366874";

  return (
    <article className="bg-white py-14 sm:py-20">
      <div className="mx-auto max-w-3xl px-4 sm:px-6 lg:px-8 space-y-8">
        <Link
          href="/blog"
          className="inline-flex items-center gap-2 text-xs font-bold text-[#0B1F4D] hover:text-[#C81E3A]"
        >
          <ArrowLeft className="h-4 w-4 rtl:rotate-180" />
          <span>All Insights</span>
        </Link>

        <header className="space-y-4">
          <div className="flex items-center gap-3 text-xs">
            <span className="rounded-md bg-[#FDF2F4] px-3 py-1 font-bold text-[#C81E3A]">
              {post.category}
            </span>
            <span className="inline-flex items-center gap-1.5 text-slate-500">
              <Calendar className="h-3.5 w-3.5" />
              {String(post.published_at || "").slice(0, 10)}
            </span>
          </div>
          <h1 className="text-3xl font-extrabold text-[#0B1F4D] sm:text-4xl leading-tight">
            {title}
          </h1>
        </header>

        <div className="overflow-hidden rounded-2xl border border-[#E3E8F2] aspect-video bg-slate-100">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={post.cover_image || "/images/hero-riyadh.jpg"}
            alt={title}
            className="h-full w-full object-cover"
          />
        </div>

        <div className="space-y-5 text-base leading-relaxed text-slate-700 whitespace-pre-line">
          {content}
        </div>

        <div className="rounded-2xl bg-[#071535] p-7 text-white flex flex-col sm:flex-row items-start sm:items-center justify-between gap-5">
          <div className="space-y-1">
            <h2 className="text-lg font-bold">{t.footer.advisoryTitle}</h2>
            <p className="text-xs text-slate-300">{t.footer.advisoryDesc}</p>
          </div>
          <div className="flex flex-wrap gap-2.5 shrink-0">
            <Link
              href="/book"
              className="rounded-lg bg-[#C81E3A] px-4 py-2.5 text-xs font-semibold text-white hover:bg-[#A6162E]"
            >
              Book Consultation
            </Link>
            <a
              href={`https://wa.me/${waNum}`}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 rounded-lg bg-[#25D366] px-4 py-2.5 text-xs font-semibold text-white"
            >
              <WhatsAppIcon className="h-4 w-4" />
              <span>WhatsApp</span>
            </a>
          </div>
        </div>
      </div>
    </article>
  );
}
