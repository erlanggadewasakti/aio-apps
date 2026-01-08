// Type declarations for temml library
declare module 'temml' {
  interface TemmlOptions {
    displayMode?: boolean;
    output?: 'mathml' | 'htmlAndMathml';
    leqno?: boolean;
    fleqn?: boolean;
    throwOnError?: boolean;
    errorColor?: string;
    macros?: Record<string, string>;
    wrap?: 'tex' | 'none';
    xml?: boolean;
  }

  interface TemmlParseError extends Error {
    position?: number;
  }

  export function renderToString(latex: string, options?: TemmlOptions): string;
  export function renderToMathMLTree(latex: string, options?: TemmlOptions): unknown;

  const temml: {
    renderToString: typeof renderToString;
    renderToMathMLTree: typeof renderToMathMLTree;
  };

  export default temml;
}
