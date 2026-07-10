import { Card } from "@/components/ui/card";
import { Loader } from "@/components/ui/loader";
import { MaterialIcons } from "@expo/vector-icons";
import { useFocusEffect, useRouter } from "expo-router";
import { useCallback, useState } from "react";
import {
  Pressable,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Article, fetchRecentArticles } from "../../lib/wellness";
import { colors, fonts } from "../../theme";

const CATEGORY_ICONS: Record<string, keyof typeof MaterialIcons.glyphMap> = {
  "pelvic-floor": "self-improvement",
  "sexual-health": "favorite",
  "mental-health": "psychology",
  "physical-health": "fitness-center",
};

const CATEGORY_COLORS: Record<string, string> = {
  "pelvic-floor": colors.caramelAccent,
  "sexual-health": "#C75B6E",
  "mental-health": "#5B8CC7",
  "physical-health": "#4CAF82",
};

export default function WellnessScreen() {
  const router = useRouter();
  const [articles, setArticles] = useState<Article[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const loadArticles = useCallback(async () => {
    const data = await fetchRecentArticles(20);
    setArticles(data);
    setIsLoading(false);
  }, []);

  useFocusEffect(
    useCallback(() => {
      setIsLoading(true);
      loadArticles();
    }, [loadArticles])
  );

  const handleRefresh = async () => {
    setRefreshing(true);
    await loadArticles();
    setRefreshing(false);
  };

  // Group articles by category
  const grouped: Record<string, Article[]> = {};
  articles.forEach((a) => {
    const key = a.category?.slug ?? "other";
    if (!grouped[key]) grouped[key] = [];
    grouped[key].push(a);
  });

  return (
    <SafeAreaView style={styles.safe} edges={["top", "left", "right"]}>
      <ScrollView
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={handleRefresh}
            tintColor={colors.caramelAccent}
          />
        }
      >
        {/* Header */}
        <View>
          <Text style={styles.headerSub}>Men's Health</Text>
          <Text style={styles.headerTitle}>Wellness</Text>
        </View>

        {isLoading ? (
          <View style={styles.loadingWrap}>
            <Loader label="Loading articles..." />
          </View>
        ) : articles.length === 0 ? (
          <Card variant="sunken">
            <Text style={styles.emptyText}>
              No articles available yet. Check back soon.
            </Text>
          </Card>
        ) : (
          Object.entries(grouped).map(([categorySlug, categoryArticles]) => {
            const firstArticle = categoryArticles[0];
            const categoryName = firstArticle?.category?.name ?? categorySlug;
            const iconName = CATEGORY_ICONS[categorySlug] ?? "article";
            const accentColor = CATEGORY_COLORS[categorySlug] ?? colors.caramelAccent;

            return (
              <View key={categorySlug} style={styles.categorySection}>
                {/* Category header */}
                <View style={styles.categoryHeader}>
                  <View style={[styles.categoryIcon, { backgroundColor: `${accentColor}1A` }]}>
                    <MaterialIcons name={iconName} size={14} color={accentColor} />
                  </View>
                  <Text style={[styles.categoryLabel, { color: accentColor }]}>
                    {categoryName}
                  </Text>
                </View>

                {/* Articles in this category */}
                {categoryArticles.map((article, idx) => (
                  <Pressable
                    key={article.id}
                    onPress={() => router.push(`/article/${article.slug}`)}
                  >
                    <Card
                      variant="solid"
                      style={[
                        styles.articleRow,
                        idx < categoryArticles.length - 1 && styles.articleRowBorder,
                      ]}
                    >
                      <View style={styles.articleMain}>
                        <Text style={styles.articleTitle} numberOfLines={2}>
                          {article.title}
                        </Text>
                        <Text style={styles.articleSummary} numberOfLines={2}>
                          {article.summary}
                        </Text>
                        <View style={styles.articleMeta}>
                          <MaterialIcons name="schedule" size={11} color={colors.sandMuted} />
                          <Text style={styles.articleTime}>
                            {article.read_time_minutes} min read
                          </Text>
                        </View>
                      </View>
                      <MaterialIcons
                        name="chevron-right"
                        size={20}
                        color={colors.sandMuted}
                      />
                    </Card>
                  </Pressable>
                ))}
              </View>
            );
          })
        )}

        {/* Attribution */}
        <Card variant="sunken">
          <View style={styles.sourceRow}>
            <MaterialIcons name="verified" size={13} color={colors.caramelAccent} />
            <Text style={styles.sourceText}>
              Articles are paraphrased from clinical sources and are not a
              substitute for professional medical advice.
            </Text>
          </View>
        </Card>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.alabasterPaper },
  content: { padding: 20, paddingBottom: 32, gap: 16 },
  loadingWrap: { paddingVertical: 48, alignItems: "center" },

  headerSub: {
    fontFamily: fonts.sans.semiBold,
    fontSize: 10,
    letterSpacing: 1.5,
    textTransform: "uppercase",
    color: colors.sandMuted,
  },
  headerTitle: {
    fontFamily: fonts.serif.bold,
    fontSize: 28,
    color: colors.espresso,
  },

  emptyText: {
    fontFamily: fonts.sans.regular,
    fontSize: 13,
    color: colors.sandMuted,
    textAlign: "center",
    lineHeight: 20,
  },

  categorySection: { gap: 10 },
  categoryHeader: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    marginBottom: 2,
  },
  categoryIcon: {
    width: 28,
    height: 28,
    borderRadius: 8,
    alignItems: "center",
    justifyContent: "center",
  },
  categoryLabel: {
    fontFamily: fonts.sans.bold,
    fontSize: 10,
    letterSpacing: 1.2,
    textTransform: "uppercase",
  },

  articleRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    marginBottom: 8,
  },
  articleRowBorder: {},
  articleMain: { flex: 1, gap: 4 },
  articleTitle: {
    fontFamily: fonts.serif.semiBold,
    fontSize: 15,
    color: colors.espresso,
    lineHeight: 21,
  },
  articleSummary: {
    fontFamily: fonts.sans.regular,
    fontSize: 12,
    color: colors.sandMuted,
    lineHeight: 17,
  },
  articleMeta: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    marginTop: 4,
  },
  articleTime: {
    fontFamily: fonts.sans.medium,
    fontSize: 10,
    color: colors.sandMuted,
  },

  sourceRow: { flexDirection: "row", alignItems: "flex-start", gap: 8 },
  sourceText: {
    fontFamily: fonts.sans.regular,
    fontSize: 11,
    color: colors.sandMuted,
    lineHeight: 16,
    flex: 1,
  },
});
