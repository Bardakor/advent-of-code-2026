import { codeToHtml } from "shiki";

/** Syntax colours drawn from the site palette, so code reads as part of the page. */
const theme = {
  name: "night-rail",
  type: "dark" as const,
  colors: { "editor.background": "#13293f", "editor.foreground": "#eaf2f8" },
  tokenColors: [
    { scope: ["comment", "string.quoted.docstring"], settings: { foreground: "#7f9fba", fontStyle: "italic" } },
    { scope: ["string", "constant.character"], settings: { foreground: "#5fd39b" } },
    { scope: ["constant.numeric", "constant.language"], settings: { foreground: "#ff9d42" } },
    { scope: ["keyword", "storage", "keyword.operator.logical"], settings: { foreground: "#ffb547" } },
    { scope: ["entity.name.function", "support.function"], settings: { foreground: "#58adff" } },
    { scope: ["support.type", "entity.name.type", "support.class"], settings: { foreground: "#bb92ff" } },
    { scope: ["variable.parameter"], settings: { foreground: "#c9dbe8" } },
  ],
};

/** Cached so the static build stores the HTML instead of treating grammar loading as uncached work. */
export async function highlightPython(code: string): Promise<string> {
  "use cache";
  return codeToHtml(code, { lang: "python", theme });
}
