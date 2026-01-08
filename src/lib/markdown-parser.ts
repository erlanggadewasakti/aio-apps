/**
 * Markdown Parser for LLM Output
 * Parses markdown text and extracts content blocks including LaTeX formulas
 */

export type ContentType = 'heading1' | 'heading2' | 'heading3' | 'paragraph' | 'bulletList' | 'numberedList' | 'blockMath' | 'codeBlock';

export interface TextRun {
  text: string;
  bold?: boolean;
  italic?: boolean;
  code?: boolean;
  math?: boolean; // inline math
}

export interface ContentBlock {
  type: ContentType;
  runs?: TextRun[];
  items?: TextRun[][]; // for lists
  code?: string; // for code blocks
  language?: string; // for code blocks
  latex?: string; // for block math
}

/**
 * Parse inline formatting (bold, italic, code, inline math)
 */
function parseInlineFormatting(text: string): TextRun[] {
  const runs: TextRun[] = [];

  // Combined regex for inline elements
  // Order matters: bold before italic to handle ** vs *
  const inlineRegex = /(\$[^$\n]+\$)|(`[^`]+`)|(\*\*[^*]+\*\*)|(\*[^*]+\*)/g;

  let lastIndex = 0;
  let match;

  while ((match = inlineRegex.exec(text)) !== null) {
    // Add text before match
    if (match.index > lastIndex) {
      const beforeText = text.slice(lastIndex, match.index);
      if (beforeText) {
        runs.push({ text: beforeText });
      }
    }

    const matchedText = match[0];

    if (matchedText.startsWith('$') && matchedText.endsWith('$')) {
      // Inline math
      runs.push({
        text: matchedText.slice(1, -1),
        math: true
      });
    } else if (matchedText.startsWith('`') && matchedText.endsWith('`')) {
      // Inline code
      runs.push({
        text: matchedText.slice(1, -1),
        code: true
      });
    } else if (matchedText.startsWith('**') && matchedText.endsWith('**')) {
      // Bold
      runs.push({
        text: matchedText.slice(2, -2),
        bold: true
      });
    } else if (matchedText.startsWith('*') && matchedText.endsWith('*')) {
      // Italic
      runs.push({
        text: matchedText.slice(1, -1),
        italic: true
      });
    }

    lastIndex = match.index + matchedText.length;
  }

  // Add remaining text
  if (lastIndex < text.length) {
    runs.push({ text: text.slice(lastIndex) });
  }

  // If no formatting found, return the whole text
  if (runs.length === 0 && text) {
    runs.push({ text });
  }

  return runs;
}

/**
 * Parse markdown content into structured blocks
 */
export function parseMarkdown(content: string): ContentBlock[] {
  const blocks: ContentBlock[] = [];
  const lines = content.split('\n');

  let i = 0;
  while (i < lines.length) {
    const line = lines[i];
    const trimmedLine = line.trim();

    // Skip empty lines
    if (!trimmedLine) {
      i++;
      continue;
    }

    // Block math ($$...$$)
    if (trimmedLine.startsWith('$$')) {
      let mathContent = '';

      // Check if it's single line $$formula$$
      if (trimmedLine.endsWith('$$') && trimmedLine.length > 4) {
        mathContent = trimmedLine.slice(2, -2).trim();
      } else {
        // Multi-line block math
        i++;
        while (i < lines.length && !lines[i].trim().endsWith('$$')) {
          mathContent += lines[i] + '\n';
          i++;
        }
        // Remove the closing $$
        if (i < lines.length) {
          const lastLine = lines[i].trim();
          if (lastLine !== '$$') {
            mathContent += lastLine.slice(0, -2);
          }
        }
      }

      blocks.push({
        type: 'blockMath',
        latex: mathContent.trim()
      });
      i++;
      continue;
    }

    // Code block
    if (trimmedLine.startsWith('```')) {
      const language = trimmedLine.slice(3).trim();
      let codeContent = '';
      i++;

      while (i < lines.length && !lines[i].trim().startsWith('```')) {
        codeContent += lines[i] + '\n';
        i++;
      }

      blocks.push({
        type: 'codeBlock',
        code: codeContent.trimEnd(),
        language: language || undefined
      });
      i++;
      continue;
    }

    // Headings
    if (trimmedLine.startsWith('### ')) {
      blocks.push({
        type: 'heading3',
        runs: parseInlineFormatting(trimmedLine.slice(4))
      });
      i++;
      continue;
    }

    if (trimmedLine.startsWith('## ')) {
      blocks.push({
        type: 'heading2',
        runs: parseInlineFormatting(trimmedLine.slice(3))
      });
      i++;
      continue;
    }

    if (trimmedLine.startsWith('# ')) {
      blocks.push({
        type: 'heading1',
        runs: parseInlineFormatting(trimmedLine.slice(2))
      });
      i++;
      continue;
    }

    // Bullet list
    if (trimmedLine.startsWith('- ') || trimmedLine.startsWith('* ')) {
      const items: TextRun[][] = [];

      while (i < lines.length) {
        const listLine = lines[i].trim();
        if (listLine.startsWith('- ') || listLine.startsWith('* ')) {
          items.push(parseInlineFormatting(listLine.slice(2)));
          i++;
        } else if (!listLine) {
          i++;
          break;
        } else {
          break;
        }
      }

      blocks.push({
        type: 'bulletList',
        items
      });
      continue;
    }

    // Numbered list
    if (/^\d+\.\s/.test(trimmedLine)) {
      const items: TextRun[][] = [];

      while (i < lines.length) {
        const listLine = lines[i].trim();
        const numMatch = listLine.match(/^\d+\.\s(.*)$/);
        if (numMatch) {
          items.push(parseInlineFormatting(numMatch[1]));
          i++;
        } else if (!listLine) {
          i++;
          break;
        } else {
          break;
        }
      }

      blocks.push({
        type: 'numberedList',
        items
      });
      continue;
    }

    // Regular paragraph
    blocks.push({
      type: 'paragraph',
      runs: parseInlineFormatting(trimmedLine)
    });
    i++;
  }

  return blocks;
}
