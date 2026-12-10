import katex from 'katex';
export function MathExpression({ latex }: { latex: string }) {
  return (
    <figure
      className="math"
      aria-label={latex}
      dangerouslySetInnerHTML={{
        __html: katex.renderToString(latex, {
          throwOnError: false,
          displayMode: true,
          trust: false,
          output: 'htmlAndMathml',
        }),
      }}
    />
  );
}
