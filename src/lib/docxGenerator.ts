/**
 * DOCX Generator Service
 * Converts markdown with LaTeX formulas to DOCX format
 * Uses docx-math-converter for proper LaTeX to OMML conversion
 */
import { convertLatex2Math, mathJaxReady } from '@hungknguyen/docx-math-converter';
import { Document, HeadingLevel, Packer, Paragraph, TextRun } from 'docx';

// Regex patterns for LaTeX math
const DISPLAY_MATH_REGEX = /\$\$([\s\S]*?)\$\$/g;
const INLINE_MATH_REGEX = /(?<!\$)\$(?!\$)([^\$\n]+?)\$(?!\$)/g;

interface ContentBlock {
  type: 'paragraph' | 'heading' | 'list' | 'code' | 'math-display';
  content: string;
  level?: number;
  listType?: 'bullet' | 'number';
  items?: string[];
}

// Initialize MathJax once
let mathJaxInitialized = false;

async function ensureMathJaxReady(): Promise<void> {
  if (!mathJaxInitialized) {
    await mathJaxReady();
    mathJaxInitialized = true;
  }
}

/**
 * Parse markdown content into blocks
 */
function parseMarkdown(markdown: string): ContentBlock[] {
  const blocks: ContentBlock[] = [];
  const lines = markdown.split('\n');
  let codeBlockOpen = false;
  let codeContent = '';
  let currentListType: 'bullet' | 'number' | null = null;
  let currentListItems: string[] = [];

  // First, extract display math blocks
  let processedMarkdown = markdown;
  const displayMathBlocks: string[] = [];
  processedMarkdown = processedMarkdown.replace(DISPLAY_MATH_REGEX, (match, latex) => {
    displayMathBlocks.push(latex.trim());
    return `%%DISPLAY_MATH_${displayMathBlocks.length - 1}%%`;
  });

  const processedLines = processedMarkdown.split('\n');

  for (let i = 0; i < processedLines.length; i++) {
    const line = processedLines[i];

    // Handle code blocks
    if (line.startsWith('```')) {
      if (codeBlockOpen) {
        blocks.push({
          type: 'code',
          content: codeContent.trim()
        });
        codeContent = '';
        codeBlockOpen = false;
      } else {
        // Flush current list
        if (currentListItems.length > 0) {
          blocks.push({
            type: 'list',
            content: '',
            listType: currentListType!,
            items: currentListItems
          });
          currentListItems = [];
          currentListType = null;
        }
        codeBlockOpen = true;
      }
      continue;
    }

    if (codeBlockOpen) {
      codeContent += line + '\n';
      continue;
    }

    // Check for display math placeholder
    const mathPlaceholderMatch = line.match(/^%%DISPLAY_MATH_(\d+)%%$/);
    if (mathPlaceholderMatch) {
      // Flush current list
      if (currentListItems.length > 0) {
        blocks.push({
          type: 'list',
          content: '',
          listType: currentListType!,
          items: currentListItems
        });
        currentListItems = [];
        currentListType = null;
      }
      const mathIndex = parseInt(mathPlaceholderMatch[1]);
      blocks.push({
        type: 'math-display',
        content: displayMathBlocks[mathIndex]
      });
      continue;
    }

    // Handle headings
    const headingMatch = line.match(/^(#{1,6})\s+(.+)$/);
    if (headingMatch) {
      // Flush current list
      if (currentListItems.length > 0) {
        blocks.push({
          type: 'list',
          content: '',
          listType: currentListType!,
          items: currentListItems
        });
        currentListItems = [];
        currentListType = null;
      }
      blocks.push({
        type: 'heading',
        content: headingMatch[2],
        level: headingMatch[1].length
      });
      continue;
    }

    // Handle bullet lists
    const bulletMatch = line.match(/^[\s]*[-*]\s+(.+)$/);
    if (bulletMatch) {
      if (currentListType !== 'bullet' && currentListItems.length > 0) {
        blocks.push({
          type: 'list',
          content: '',
          listType: currentListType!,
          items: currentListItems
        });
        currentListItems = [];
      }
      currentListType = 'bullet';
      currentListItems.push(bulletMatch[1]);
      continue;
    }

    // Handle numbered lists
    const numberMatch = line.match(/^[\s]*\d+\.\s+(.+)$/);
    if (numberMatch) {
      if (currentListType !== 'number' && currentListItems.length > 0) {
        blocks.push({
          type: 'list',
          content: '',
          listType: currentListType!,
          items: currentListItems
        });
        currentListItems = [];
      }
      currentListType = 'number';
      currentListItems.push(numberMatch[1]);
      continue;
    }

    // Handle paragraphs
    if (line.trim()) {
      // Flush current list
      if (currentListItems.length > 0) {
        blocks.push({
          type: 'list',
          content: '',
          listType: currentListType!,
          items: currentListItems
        });
        currentListItems = [];
        currentListType = null;
      }
      blocks.push({
        type: 'paragraph',
        content: line
      });
    } else {
      // Empty line - flush current list
      if (currentListItems.length > 0) {
        blocks.push({
          type: 'list',
          content: '',
          listType: currentListType!,
          items: currentListItems
        });
        currentListItems = [];
        currentListType = null;
      }
    }
  }

  // Flush any remaining list
  if (currentListItems.length > 0) {
    blocks.push({
      type: 'list',
      content: '',
      listType: currentListType!,
      items: currentListItems
    });
  }

  return blocks;
}

/**
 * Create text runs with inline math and formatting
 */
async function createTextRunsWithMath(text: string): Promise<(TextRun | ReturnType<typeof convertLatex2Math>)[]> {
  const runs: (TextRun | ReturnType<typeof convertLatex2Math>)[] = [];
  let lastIndex = 0;

  // Reset regex
  INLINE_MATH_REGEX.lastIndex = 0;

  let match;
  while ((match = INLINE_MATH_REGEX.exec(text)) !== null) {
    // Add text before the math
    if (match.index > lastIndex) {
      const beforeText = text.substring(lastIndex, match.index);
      runs.push(...processFormattedText(beforeText));
    }

    // Add the math
    try {
      const mathObj = convertLatex2Math(match[1].trim());
      runs.push(mathObj);
    } catch (e) {
      // If math conversion fails, add as text
      runs.push(new TextRun({ text: `$${match[1]}$`, italics: true }));
    }

    lastIndex = match.index + match[0].length;
  }

  // Add remaining text
  if (lastIndex < text.length) {
    runs.push(...processFormattedText(text.substring(lastIndex)));
  }

  return runs.length > 0 ? runs : [new TextRun(text)];
}

/**
 * Process text for bold/italic formatting
 */
function processFormattedText(text: string): TextRun[] {
  const runs: TextRun[] = [];

  // Pattern for bold and italic combinations
  const patterns = [
    { regex: /\*\*\*(.+?)\*\*\*/g, bold: true, italics: true },
    { regex: /\*\*(.+?)\*\*/g, bold: true, italics: false },
    { regex: /\*(.+?)\*/g, bold: false, italics: true },
    { regex: /__(.+?)__/g, bold: true, italics: false },
    { regex: /_(.+?)_/g, bold: false, italics: true },
    { regex: /`(.+?)`/g, code: true }
  ];

  let remaining = text;
  let foundMatch = true;

  while (foundMatch && remaining.length > 0) {
    foundMatch = false;
    let earliestMatch: { index: number; length: number; content: string; style: Record<string, boolean> } | null = null;

    for (const pattern of patterns) {
      pattern.regex.lastIndex = 0;
      const match = pattern.regex.exec(remaining);
      if (match && (!earliestMatch || match.index < earliestMatch.index)) {
        earliestMatch = {
          index: match.index,
          length: match[0].length,
          content: match[1],
          style: {
            bold: pattern.bold || false,
            italics: pattern.italics || false,
            code: (pattern as { code?: boolean }).code || false
          }
        };
        foundMatch = true;
      }
    }

    if (earliestMatch) {
      // Add text before the match
      if (earliestMatch.index > 0) {
        runs.push(new TextRun(remaining.substring(0, earliestMatch.index)));
      }

      // Add the formatted text
      if (earliestMatch.style.code) {
        runs.push(
          new TextRun({
            text: earliestMatch.content,
            font: 'Consolas',
            shading: { fill: 'F0F0F0' }
          })
        );
      } else {
        runs.push(
          new TextRun({
            text: earliestMatch.content,
            bold: earliestMatch.style.bold,
            italics: earliestMatch.style.italics
          })
        );
      }

      remaining = remaining.substring(earliestMatch.index + earliestMatch.length);
    }
  }

  // Add any remaining text
  if (remaining.length > 0) {
    runs.push(new TextRun(remaining));
  }

  return runs.length > 0 ? runs : [new TextRun(text)];
}

/**
 * Get heading level for docx
 */
function getHeadingLevel(level: number): (typeof HeadingLevel)[keyof typeof HeadingLevel] {
  const levels: Record<number, (typeof HeadingLevel)[keyof typeof HeadingLevel]> = {
    1: HeadingLevel.HEADING_1,
    2: HeadingLevel.HEADING_2,
    3: HeadingLevel.HEADING_3,
    4: HeadingLevel.HEADING_4,
    5: HeadingLevel.HEADING_5,
    6: HeadingLevel.HEADING_6
  };
  return levels[level] || HeadingLevel.HEADING_1;
}

/**
 * Create paragraphs from content blocks
 */
async function createParagraphs(blocks: ContentBlock[]): Promise<Paragraph[]> {
  const paragraphs: Paragraph[] = [];

  for (const block of blocks) {
    switch (block.type) {
      case 'heading':
        paragraphs.push(
          new Paragraph({
            children: await createTextRunsWithMath(block.content),
            heading: getHeadingLevel(block.level || 1),
            spacing: { before: 240, after: 120 }
          })
        );
        break;

      case 'paragraph':
        paragraphs.push(
          new Paragraph({
            children: await createTextRunsWithMath(block.content),
            spacing: { after: 120 }
          })
        );
        break;

      case 'math-display':
        try {
          const mathObj = convertLatex2Math(block.content);
          paragraphs.push(
            new Paragraph({
              children: [mathObj],
              spacing: { before: 200, after: 200 },
              alignment: 'center' as any
            })
          );
        } catch (e) {
          // If math conversion fails, add as formatted text
          paragraphs.push(
            new Paragraph({
              children: [new TextRun({ text: `$$${block.content}$$`, italics: true })],
              spacing: { before: 200, after: 200 }
            })
          );
        }
        break;

      case 'list':
        if (block.items) {
          for (let i = 0; i < block.items.length; i++) {
            const itemRuns = await createTextRunsWithMath(block.items[i]);
            paragraphs.push(
              new Paragraph({
                children: [new TextRun({ text: block.listType === 'bullet' ? '• ' : `${i + 1}. ` }), ...itemRuns],
                indent: { left: 720 },
                spacing: { after: 60 }
              })
            );
          }
        }
        break;

      case 'code':
        paragraphs.push(
          new Paragraph({
            children: [
              new TextRun({
                text: block.content,
                font: 'Consolas',
                size: 20
              })
            ],
            spacing: { before: 120, after: 120 },
            shading: {
              fill: 'F5F5F5'
            }
          })
        );
        break;
    }
  }

  return paragraphs;
}

/**
 * Generate DOCX document from markdown content
 */
export async function generateDocx(markdownContent: string, title?: string): Promise<Blob> {
  // Ensure MathJax is ready
  await ensureMathJaxReady();

  const blocks = parseMarkdown(markdownContent);
  const paragraphs = await createParagraphs(blocks);

  // Add title if provided
  if (title) {
    paragraphs.unshift(
      new Paragraph({
        children: [new TextRun({ text: title, bold: true, size: 32 })],
        heading: HeadingLevel.TITLE,
        spacing: { after: 240 }
      })
    );
  }

  const doc = new Document({
    sections: [
      {
        properties: {},
        children: paragraphs
      }
    ]
  });

  const blob = await Packer.toBlob(doc);
  return blob;
}

/**
 * Download DOCX file
 */
export function downloadDocx(blob: Blob, filename: string = 'document.docx'): void {
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

export { createTextRunsWithMath, parseMarkdown };
