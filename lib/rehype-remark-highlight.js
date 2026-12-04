import { visit, SKIP } from "unist-util-visit";

/**
 * Runs after `rehype-prism-plus` and reshapes its output to match the markup
 * previously produced by `remark-prism`, which our highlight styles target:
 *
 * <div class="remark-highlight">
 *   <pre class="language-x"><code class="language-x">
 *     ...tokens, with highlighted lines wrapped in
 *     <span class="remark-highlight-code-line">...</span>
 *   </code></pre>
 * </div>
 */
export default function rehypeRemarkHighlight() {
  return (tree) => {
    visit(tree, "element", (node, index, parent) => {
      if (node.tagName !== "pre" || !parent || index === undefined) return;

      const code = node.children.find(
        (child) => child.type === "element" && child.tagName === "code"
      );
      if (!code) return;

      const lang = getLanguage(code) ?? getLanguage(node) ?? "unknown";
      node.properties.className = [`language-${lang}`];
      code.properties.className = [`language-${lang}`];
      code.children = unwrapLines(code.children);

      parent.children[index] = {
        type: "element",
        tagName: "div",
        properties: { className: ["remark-highlight"] },
        children: [node],
      };

      return SKIP;
    });
  };
}

function getLanguage(node) {
  const classes = node.properties?.className ?? [];
  const lang = classes.find((c) => String(c).startsWith("language-"));
  return lang ? String(lang).slice("language-".length) : undefined;
}

function unwrapLines(children) {
  return children.flatMap((child) => {
    const classes = child.properties?.className ?? [];
    if (child.type !== "element" || !classes.includes("code-line")) {
      return [child];
    }
    if (classes.includes("highlight-line")) {
      return [
        {
          ...child,
          properties: { className: ["remark-highlight-code-line"] },
        },
      ];
    }
    return child.children;
  });
}
