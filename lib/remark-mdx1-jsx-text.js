/**
 * Keeps the MDX v1 behaviour for text written inside JSX elements.
 *
 * In MDX v1, a JSX block lasts until the next blank line and its content is
 * plain JSX. In MDX v2+, every line of text inside a JSX element is parsed as
 * markdown, so text inside a multi-line component (as formatted by Prettier)
 * gets wrapped in extra `<p>` elements:
 *
 *   <Note>
 *     Some text with a{" "}
 *     <a href="...">
 *       link
 *     </a>
 *   </Note>
 *
 * This plugin unwraps such paragraphs (the ones not preceded by a blank line)
 * and collapses their whitespace the way JSX does. Paragraphs separated by a
 * blank line are intentional markdown, so they are kept.
 */
export default function remarkMdx1JsxText() {
  return (tree, file) => {
    const lines = String(file.value).split(/\r?\n/);

    const isRawJsx = (node) => {
      const line = node.position?.start.line;
      // line numbers are 1-based, so the previous line is at index `line - 2`
      return line !== undefined && line > 1 && lines[line - 2].trim() !== "";
    };

    const walk = (node) => {
      if (!node.children) return;

      if (node.type === "mdxJsxFlowElement") {
        node.children = node.children.flatMap((child) =>
          child.type === "paragraph" && isRawJsx(child)
            ? collapseWhitespace(child.children)
            : [child]
        );
      }

      node.children.forEach(walk);
    };

    walk(tree);
  };
}

// same rules as JSX: https://github.com/babel/babel/blob/main/packages/babel-types/src/utils/react/cleanJSXElementLiteralChild.ts
function collapseWhitespace(children) {
  return children
    .map((child) => {
      if (child.type !== "text") return child;

      const lines = child.value.split(/\r\n|\n|\r/);
      if (lines.length === 1) return child;

      let lastNonEmptyLine = 0;
      lines.forEach((line, i) => {
        if (/[^ \t]/.test(line)) lastNonEmptyLine = i;
      });

      let value = "";
      lines.forEach((line, i) => {
        let trimmed = line.replace(/\t/g, " ");
        if (i !== 0) trimmed = trimmed.replace(/^[ ]+/, "");
        if (i !== lines.length - 1) trimmed = trimmed.replace(/[ ]+$/, "");
        if (trimmed) {
          if (i !== lastNonEmptyLine) trimmed += " ";
          value += trimmed;
        }
      });

      return value ? { ...child, value } : null;
    })
    .filter(Boolean);
}
