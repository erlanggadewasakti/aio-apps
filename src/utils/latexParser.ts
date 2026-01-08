/**
 * LaTeX Parser Utility
 * Parses LaTeX formulas from markdown text and converts them to MathML
 */
import temml from 'temml';

// Regex patterns for LaTeX math
const DISPLAY_MATH_REGEX = /\$\$([\s\S]*?)\$\$/g;
const INLINE_MATH_REGEX = /\$([^\$\n]+?)\$/g;

export interface MathBlock {
  type: 'inline' | 'display';
  latex: string;
  mathml: string;
  start: number;
  end: number;
}

export interface ParsedContent {
  blocks: MathBlock[];
  textWithPlaceholders: string;
}

/**
 * Convert LaTeX string to MathML using temml
 */
export function latexToMathML(latex: string, displayMode: boolean = false): string {
  try {
    return temml.renderToString(latex.trim(), {
      displayMode,
      throwOnError: false,
      xml: true
    });
  } catch (error) {
    console.error('LaTeX parsing error:', error);
    return `<math><mtext>Error: ${latex}</mtext></math>`;
  }
}

/**
 * Parse text and extract all math blocks
 */
export function parseMathBlocks(text: string): ParsedContent {
  const blocks: MathBlock[] = [];
  let result = text;
  let offset = 0;

  // First, find all display math ($$...$$)
  const displayMatches = [...text.matchAll(DISPLAY_MATH_REGEX)];
  for (const match of displayMatches) {
    const latex = match[1];
    const mathml = latexToMathML(latex, true);
    const placeholder = `%%MATH_BLOCK_${blocks.length}%%`;

    blocks.push({
      type: 'display',
      latex,
      mathml,
      start: match.index!,
      end: match.index! + match[0].length
    });

    result = result.replace(match[0], placeholder);
  }

  // Then, find all inline math ($...$)
  const tempResult = result;
  const inlineMatches = [...tempResult.matchAll(INLINE_MATH_REGEX)];
  for (const match of inlineMatches) {
    const latex = match[1];
    const mathml = latexToMathML(latex, false);
    const placeholder = `%%MATH_BLOCK_${blocks.length}%%`;

    blocks.push({
      type: 'inline',
      latex,
      mathml,
      start: match.index! + offset,
      end: match.index! + match[0].length + offset
    });

    result = result.replace(match[0], placeholder);
  }

  return {
    blocks,
    textWithPlaceholders: result
  };
}

/**
 * Check if text contains any LaTeX math
 */
export function containsMath(text: string): boolean {
  return DISPLAY_MATH_REGEX.test(text) || INLINE_MATH_REGEX.test(text);
}

/**
 * Extract LaTeX formulas from text
 */
export function extractLatexFormulas(text: string): string[] {
  const formulas: string[] = [];

  // Reset regex lastIndex
  DISPLAY_MATH_REGEX.lastIndex = 0;
  INLINE_MATH_REGEX.lastIndex = 0;

  const displayMatches = [...text.matchAll(DISPLAY_MATH_REGEX)];
  const inlineMatches = [...text.matchAll(INLINE_MATH_REGEX)];

  for (const match of displayMatches) {
    formulas.push(match[1]);
  }

  for (const match of inlineMatches) {
    formulas.push(match[1]);
  }

  return formulas;
}
