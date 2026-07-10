import { Card } from "@/components/ui/card";
import { Loader } from "@/components/ui/loader";
import { MaterialIcons } from "@expo/vector-icons";
import { useLocalSearchParams, useRouter } from "expo-router";
import { useEffect, useState } from "react";
import { Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import Markdown from "react-native-markdown-display";
import { SafeAreaView } from "react-native-safe-area-context";
import { Article, fetchArticleBySlug } from "../../lib/wellness";
import { colors, fonts } from "../../theme";

export default function ArticleScreen() {
  const router = useRouter();
  const { slug } = useLocalSearchParams<{ slug: string }>();

  const [article, setArticle] = useState<Article | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    async function load() {
      if (!slug) return;
      setIsLoading(true);
      const data = await fetchArticleBySlug(slug);
      setArticle(data);
      setIsLoading(false);
    }
    load();
  }, [slug]);

  if (isLoading) {
    return (
      <SafeAreaView style={styles.safe} edges={["top", "left", "right"]}>
        <View style={styles.header}>
          <Pressable onPress={() => router.back()} style={styles.backBtn}>
            <MaterialIcons name="arrow-back" size={20} color={colors.espresso} />
          </Pressable>
        </View>
        <View style={styles.loadingWrap}>
          <Loader label="Loading article..." />
        </View>
      </SafeAreaView>
    );
  }

  if (!article) {
    return (
      <SafeAreaView style={styles.safe} edges={["top", "left", "right"]}>
        <View style={styles.header}>
          <Pressable onPress={() => router.back()} style={styles.backBtn}>
            <MaterialIcons name="arrow-back" size={20} color={colors.espresso} />
          </Pressable>
        </View>
        <View style={styles.loadingWrap}>
          <Text style={styles.errorText}>Article not found.</Text>
        </View>
      </SafeAreaView>
    );
  }

  const reviewDate = article.reviewed_at 
    ? new Date(article.reviewed_at).toLocaleDateString("en-US", { month: "short", year: "numeric" })
    : null;

  return (
    <SafeAreaView style={styles.safe} edges={["top", "left", "right"]}>
      <View style={styles.header}>
        <Pressable onPress={() => router.back()} style={styles.backBtn}>
          <MaterialIcons name="arrow-back" size={20} color={colors.espresso} />
        </Pressable>
      </View>

      <ScrollView
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
      >
        <Text style={styles.category}>{article.category?.name}</Text>
        <Text style={styles.title}>{article.title}</Text>
        
        <View style={styles.metaRow}>
          <View style={styles.metaBadge}>
            <MaterialIcons name="schedule" size={12} color={colors.sandMuted} />
            <Text style={styles.metaText}>{article.read_time_minutes} min read</Text>
          </View>
          {article.medically_reviewed_by && (
            <View style={styles.metaBadge}>
              <MaterialIcons name="health-and-safety" size={12} color={colors.caramelAccent} />
              <Text style={styles.metaText}>Reviewed by {article.medically_reviewed_by}</Text>
            </View>
          )}
        </View>

        <Text style={styles.summary}>{article.summary}</Text>

        <View style={styles.bodyWrap}>
          <Markdown style={markdownStyles}>
            {article.body}
          </Markdown>
        </View>

        {/* Tags */}
        {article.tags && article.tags.length > 0 && (
          <View style={styles.tagsContainer}>
            {article.tags.map(t => (
              <View key={t} style={styles.tagPill}>
                <Text style={styles.tagText}>#{t}</Text>
              </View>
            ))}
          </View>
        )}

        {/* Sources */}
        {article.sources && article.sources.length > 0 && (
          <Card variant="sunken" style={styles.sourcesCard}>
            <Text style={styles.sourcesTitle}>Sources</Text>
            {article.sources.map(s => (
              <View key={s.id} style={styles.sourceItem}>
                <MaterialIcons name="menu-book" size={12} color={colors.sandMuted} />
                <Text style={styles.sourceName}>{s.source_name}</Text>
              </View>
            ))}
          </Card>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.alabasterPaper },
  header: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  backBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: `${colors.espresso}0D`,
    alignItems: "center",
    justifyContent: "center",
  },
  content: { padding: 20, paddingBottom: 40 },
  loadingWrap: { flex: 1, alignItems: "center", justifyContent: "center" },
  errorText: { fontFamily: fonts.sans.medium, color: colors.sandMuted, fontSize: 14 },
  
  category: {
    fontFamily: fonts.sans.bold,
    fontSize: 10,
    letterSpacing: 1.5,
    textTransform: "uppercase",
    color: colors.caramelAccent,
    marginBottom: 8,
  },
  title: {
    fontFamily: fonts.serif.bold,
    fontSize: 28,
    color: colors.espresso,
    lineHeight: 34,
    marginBottom: 16,
  },
  metaRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
    marginBottom: 20,
  },
  metaBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    backgroundColor: `${colors.espresso}0D`,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 8,
  },
  metaText: {
    fontFamily: fonts.sans.medium,
    fontSize: 11,
    color: colors.sandMuted,
  },
  summary: {
    fontFamily: fonts.sans.medium,
    fontSize: 15,
    color: colors.espresso,
    lineHeight: 22,
    marginBottom: 24,
    paddingBottom: 24,
    borderBottomWidth: 1,
    borderBottomColor: `${colors.espresso}1A`,
  },
  bodyWrap: {
    marginBottom: 32,
  },
  tagsContainer: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
    marginBottom: 32,
  },
  tagPill: {
    backgroundColor: colors.white,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: `${colors.espresso}1A`,
  },
  tagText: {
    fontFamily: fonts.sans.medium,
    fontSize: 11,
    color: colors.espresso,
  },
  sourcesCard: {
    padding: 16,
    gap: 12,
  },
  sourcesTitle: {
    fontFamily: fonts.sans.bold,
    fontSize: 12,
    textTransform: "uppercase",
    letterSpacing: 1,
    color: colors.sandMuted,
  },
  sourceItem: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  sourceName: {
    fontFamily: fonts.sans.regular,
    fontSize: 12,
    color: colors.sandMuted,
  },
});

const markdownStyles = {
  body: {
    fontFamily: fonts.sans.regular,
    fontSize: 15,
    lineHeight: 24,
    color: colors.espresso,
  },
  heading1: {
    fontFamily: fonts.serif.bold,
    fontSize: 24,
    color: colors.espresso,
    marginTop: 24,
    marginBottom: 12,
  },
  heading2: {
    fontFamily: fonts.serif.bold,
    fontSize: 20,
    color: colors.espresso,
    marginTop: 24,
    marginBottom: 12,
  },
  heading3: {
    fontFamily: fonts.serif.semiBold,
    fontSize: 18,
    color: colors.espresso,
    marginTop: 20,
    marginBottom: 8,
  },
  paragraph: {
    marginTop: 0,
    marginBottom: 16,
  },
  strong: {
    fontFamily: fonts.sans.bold,
  },
  em: {
    fontStyle: "italic",
  },
  bullet_list: {
    marginBottom: 16,
  },
  list_item: {
    marginBottom: 8,
    flexDirection: "row" as const,
  },
  bullet_list_icon: {
    marginRight: 8,
    marginTop: 8,
    width: 4,
    height: 4,
    borderRadius: 2,
    backgroundColor: colors.espresso,
  },
  link: {
    color: colors.caramelAccent,
    textDecorationLine: "none" as const,
  },
};
