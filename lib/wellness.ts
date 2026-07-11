import { supabase } from "./supabase";

export interface ArticleCategory {
  id: string;
  slug: string;
  name: string;
}

export interface ArticleSource {
  id: string;
  source_name: string;
  source_url: string;
  accessed_at: string;
}

export interface Article {
  id: string;
  slug: string;
  title: string;
  summary: string;
  body: string;
  read_time_minutes: number;
  cover_image_url: string | null;
  medically_reviewed_by: string | null;
  reviewed_at: string | null;
  status: "draft" | "published" | "archived";
  published_at: string | null;
  created_at: string;
  category: ArticleCategory;
  sources: ArticleSource[];
  tags: string[];
}

export async function fetchRecentArticles(limit = 5): Promise<Article[]> {
  const { data, error } = await supabase
    .from("articles")
    .select(`
      *,
      category:categories(id, slug, name)
    `)
    .eq("status", "published")
    .order("created_at", { ascending: false })
    .limit(limit);

  if (error) {
    console.error("Error fetching articles:", error);
    return [];
  }

  return normaliseArticles(data);
}

/** Fetches all published articles — no limit. Use on the Wellness tab. */
export async function fetchAllArticles(): Promise<Article[]> {
  const { data, error } = await supabase
    .from("articles")
    .select(`
      *,
      category:categories(id, slug, name)
    `)
    .eq("status", "published")
    .order("category_id", { ascending: true }) // group by category naturally
    .order("created_at", { ascending: false });

  if (error) {
    console.error("Error fetching all articles:", error);
    return [];
  }

  return normaliseArticles(data);
}

function normaliseArticles(data: any[]): Article[] {
  return (data || []).map((doc: any) => ({
    ...doc,
    category: Array.isArray(doc.category) ? doc.category[0] : doc.category,
    sources: [],
    tags: [],
  })) as Article[];
}

export async function fetchArticleBySlug(slug: string): Promise<Article | null> {
  const { data, error } = await supabase
    .from("articles")
    .select(`
      *,
      category:categories(id, slug, name),
      sources:article_sources(id, source_name, source_url, accessed_at),
      tags:article_tags(tag)
    `)
    .eq("slug", slug)
    .single();

  if (error || !data) {
    console.error("Error fetching article by slug:", error);
    return null;
  }

  return {
    ...data,
    category: Array.isArray(data.category) ? data.category[0] : data.category,
    sources: data.sources || [],
    tags: (data.tags || []).map((t: any) => t.tag),
  } as Article;
}
