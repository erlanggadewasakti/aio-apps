/**
 * LaTeX to OMML (Office Math Markup Language) Converter
 *
 * Converts LaTeX math expressions to OMML format that Microsoft Word understands.
 * Uses temml for LaTeX → MathML conversion, then transforms to OMML.
 */

import temml from 'temml';

/**
 * Convert LaTeX to MathML string
 */
export function latexToMathML(latex: string, displayMode: boolean = false): string {
  try {
    const result = temml.renderToString(latex, {
      displayMode,
      throwOnError: false,
      xml: true
    });

    // Extract the math element from the result
    // temml wraps in <math> tags
    return result;
  } catch (error) {
    console.error('LaTeX parsing error:', error);
    // Return a fallback text representation
    return `<math xmlns="http://www.w3.org/1998/Math/MathML"><mtext>${escapeXml(latex)}</mtext></math>`;
  }
}

function escapeXml(text: string): string {
  return text.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&apos;');
}

/**
 * Convert MathML to OMML (Office Math Markup Language)
 *
 * This is a simplified converter that handles common math elements.
 * For full compatibility, we use a different approach: embedding MathML
 * in a way that Word can process.
 */
export function mathMLToOMML(mathml: string): string {
  // Parse MathML
  const parser = new DOMParser();
  const doc = parser.parseFromString(mathml, 'application/xml');
  const mathElement = doc.querySelector('math');

  if (!mathElement) {
    return `<m:oMath xmlns:m="http://schemas.openxmlformats.org/officeDocument/2006/math"><m:r><m:t>Error</m:t></m:r></m:oMath>`;
  }

  // Convert MathML tree to OMML
  return convertMathMLNode(mathElement);
}

function convertMathMLNode(node: Element): string {
  const tagName = node.tagName.toLowerCase().replace('m:', '');
  const children = Array.from(node.children);

  switch (tagName) {
    case 'math':
      // Root math element
      const content = children.map((c) => convertMathMLNode(c)).join('');
      return `<m:oMath xmlns:m="http://schemas.openxmlformats.org/officeDocument/2006/math">${content}</m:oMath>`;

    case 'semantics':
      // Just process children, skip annotation
      const firstChild = children.find((c) => c.tagName.toLowerCase() !== 'annotation');
      return firstChild ? convertMathMLNode(firstChild) : '';

    case 'mrow':
      return children.map((c) => convertMathMLNode(c)).join('');

    case 'mi': // identifier
    case 'mn': // number
    case 'mo': // operator
    case 'mtext': // text
      return `<m:r><m:t>${escapeXml(node.textContent || '')}</m:t></m:r>`;

    case 'msup': // superscript
      if (children.length >= 2) {
        return `<m:sSup><m:e>${convertMathMLNode(children[0])}</m:e><m:sup>${convertMathMLNode(children[1])}</m:sup></m:sSup>`;
      }
      return children.map((c) => convertMathMLNode(c)).join('');

    case 'msub': // subscript
      if (children.length >= 2) {
        return `<m:sSub><m:e>${convertMathMLNode(children[0])}</m:e><m:sub>${convertMathMLNode(children[1])}</m:sub></m:sSub>`;
      }
      return children.map((c) => convertMathMLNode(c)).join('');

    case 'msubsup': // subscript and superscript
      if (children.length >= 3) {
        return `<m:sSubSup><m:e>${convertMathMLNode(children[0])}</m:e><m:sub>${convertMathMLNode(children[1])}</m:sub><m:sup>${convertMathMLNode(children[2])}</m:sup></m:sSubSup>`;
      }
      return children.map((c) => convertMathMLNode(c)).join('');

    case 'mfrac': // fraction
      if (children.length >= 2) {
        return `<m:f><m:num>${convertMathMLNode(children[0])}</m:num><m:den>${convertMathMLNode(children[1])}</m:den></m:f>`;
      }
      return children.map((c) => convertMathMLNode(c)).join('');

    case 'msqrt': // square root
      return `<m:rad><m:radPr><m:degHide m:val="1"/></m:radPr><m:deg/><m:e>${children.map((c) => convertMathMLNode(c)).join('')}</m:e></m:rad>`;

    case 'mroot': // nth root
      if (children.length >= 2) {
        return `<m:rad><m:deg>${convertMathMLNode(children[1])}</m:deg><m:e>${convertMathMLNode(children[0])}</m:e></m:rad>`;
      }
      return children.map((c) => convertMathMLNode(c)).join('');

    case 'mover': // overscript (like limits)
      if (children.length >= 2) {
        return `<m:limUpp><m:e>${convertMathMLNode(children[0])}</m:e><m:lim>${convertMathMLNode(children[1])}</m:lim></m:limUpp>`;
      }
      return children.map((c) => convertMathMLNode(c)).join('');

    case 'munder': // underscript
      if (children.length >= 2) {
        return `<m:limLow><m:e>${convertMathMLNode(children[0])}</m:e><m:lim>${convertMathMLNode(children[1])}</m:lim></m:limLow>`;
      }
      return children.map((c) => convertMathMLNode(c)).join('');

    case 'munderover': // under and over scripts
      if (children.length >= 3) {
        // Use nary for sum/product with limits
        const baseText = children[0].textContent || '';
        if (['∑', '∏', '∫'].includes(baseText)) {
          return `<m:nary><m:naryPr><m:chr m:val="${baseText}"/><m:limLoc m:val="undOvr"/></m:naryPr><m:sub>${convertMathMLNode(children[1])}</m:sub><m:sup>${convertMathMLNode(children[2])}</m:sup><m:e/></m:nary>`;
        }
        return `<m:limLow><m:e><m:limUpp><m:e>${convertMathMLNode(children[0])}</m:e><m:lim>${convertMathMLNode(children[2])}</m:lim></m:limUpp></m:e><m:lim>${convertMathMLNode(children[1])}</m:lim></m:limLow>`;
      }
      return children.map((c) => convertMathMLNode(c)).join('');

    case 'mtable': // matrix/table
      const rows = children.filter((c) => c.tagName.toLowerCase() === 'mtr');
      const matrixContent = rows
        .map((row) => {
          const cells = Array.from(row.children).filter((c) => c.tagName.toLowerCase() === 'mtd');
          return `<m:mr>${cells
            .map(
              (cell) =>
                `<m:e>${Array.from(cell.children)
                  .map((c) => convertMathMLNode(c))
                  .join('')}</m:e>`
            )
            .join('')}</m:mr>`;
        })
        .join('');
      return `<m:m><m:mPr><m:mcs><m:mc><m:mcPr><m:count m:val="${rows[0]?.children.length || 1}"/><m:mcJc m:val="center"/></m:mcPr></m:mc></m:mcs></m:mPr>${matrixContent}</m:m>`;

    case 'mfenced': // parentheses, brackets, etc.
      const open = node.getAttribute('open') || '(';
      const close = node.getAttribute('close') || ')';
      return `<m:d><m:dPr><m:begChr m:val="${open}"/><m:endChr m:val="${close}"/></m:dPr><m:e>${children.map((c) => convertMathMLNode(c)).join('')}</m:e></m:d>`;

    default:
      // For unknown elements, just process children
      return (
        children.map((c) => convertMathMLNode(c)).join('') ||
        (node.textContent ? `<m:r><m:t>${escapeXml(node.textContent)}</m:t></m:r>` : '')
      );
  }
}

/**
 * Convert LaTeX directly to OMML
 */
export function latexToOMML(latex: string, displayMode: boolean = false): string {
  const mathml = latexToMathML(latex, displayMode);
  return mathMLToOMML(mathml);
}
