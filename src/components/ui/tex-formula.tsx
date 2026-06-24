import katex from "katex";

interface TexFormulaProps {
  tex: string;
  displayMode?: boolean;
  className?: string;
}

export function TexFormula({
  tex,
  displayMode = true,
  className,
}: TexFormulaProps) {
  const html = katex.renderToString(tex, {
    displayMode,
    throwOnError: false,
  });

  return (
    <span
      className={className}
      dangerouslySetInnerHTML={{ __html: html }}
    />
  );
}
