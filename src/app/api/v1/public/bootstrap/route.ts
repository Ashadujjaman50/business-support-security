import { NextResponse } from "next/server";
import {
  getPublishedServices,
  getPublishedPosts,
  getPublishedFaqs,
  getPublishedTestimonials,
  getPublishedPages,
  getPublishedSuccessStories,
  getPublishedTeamMembers,
  getSiteSettings,
} from "@/lib/cms";

export async function GET() {
  try {
    const [
      services,
      posts,
      faqs,
      testimonials,
      pages,
      successStories,
      teamMembers,
      settings,
    ] = await Promise.all([
      getPublishedServices(),
      getPublishedPosts(),
      getPublishedFaqs(),
      getPublishedTestimonials(),
      getPublishedPages(),
      getPublishedSuccessStories(),
      getPublishedTeamMembers(),
      getSiteSettings(),
    ]);

    return NextResponse.json({
      services,
      posts,
      faqs,
      testimonials,
      pages,
      successStories,
      teamMembers,
      settings,
    });
  } catch (err) {
    console.error("Bootstrap fetch error:", err);
    return NextResponse.json(
      { error: "Failed to load site data" },
      { status: 500 }
    );
  }
}
