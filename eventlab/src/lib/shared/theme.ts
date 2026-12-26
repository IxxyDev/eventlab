export type Theme = "system" | "light" | "dark";

export function parseTheme(value: string | undefined): Theme {
  if (value === "light" || value === "dark") {
    return value;
  }

  return "system";
}
