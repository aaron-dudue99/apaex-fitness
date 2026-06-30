export const colors = {
  alabasterPaper: "#FAF8F5",
  white: "#FFFFFF",
  oatmealMuted: "#F1EDE4",
  espresso: "#332015",
  caramelAccent: "#C58F62",
  sandMuted: "#8A7F73",
} as const;

export type ColorKey = keyof typeof colors;
