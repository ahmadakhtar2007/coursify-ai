import { jsPDF } from 'jspdf';
import { Course } from '../types';

export function downloadCoursePDF(course: Course) {
  const doc = new jsPDF({
    orientation: 'portrait',
    unit: 'mm',
    format: 'a4'
  });

  const margin = 20;
  const pageWidth = 210;
  const pageHeight = 297;
  const contentWidth = pageWidth - margin * 2; // 170mm
  
  let y = margin;
  let pageNum = 1;

  // Helper to add a page and draw running header/footer
  function addNewPage() {
    doc.addPage();
    pageNum++;
    y = margin;
    drawPageHeaderFooter();
  }

  function drawPageHeaderFooter() {
    const originalFont = doc.getFont();
    const originalFontSize = doc.getFontSize();

    // Draw header line and text
    doc.setFont('Helvetica', 'normal');
    doc.setFontSize(8);
    doc.setTextColor(150, 150, 150);
    doc.text('Coursify AI - Bespoke Curriculum', margin, 12);
    doc.text(course.metadata.title, pageWidth - margin, 12, { align: 'right' });
    doc.setDrawColor(220, 220, 220);
    doc.line(margin, 14, pageWidth - margin, 14);

    // Draw footer line and page number
    doc.line(margin, pageHeight - 14, pageWidth - margin, pageHeight - 14);
    doc.text(`Page ${pageNum}`, pageWidth - margin, pageHeight - 10, { align: 'right' });
    doc.text('Generated instantly by Coursify AI', margin, pageHeight - 10);

    // Restore styling
    doc.setFont(originalFont.fontName, originalFont.fontStyle);
    doc.setFontSize(originalFontSize);
  }

  // Draw first page header and footer decoration
  drawPageHeaderFooter();

  // Helper to print text lines safely with wrap and pagination
  function printWrappedText(
    text: string, 
    fontSize: number, 
    fontStyle: 'normal' | 'bold' | 'italic' | 'bolditalic', 
    color: [number, number, number], 
    spacingAfter = 4, 
    indent = 0
  ) {
    doc.setFont('Helvetica', fontStyle);
    doc.setFontSize(fontSize);
    doc.setTextColor(color[0], color[1], color[2]);

    const usableWidth = contentWidth - indent;
    const lines: string[] = doc.splitTextToSize(text, usableWidth);
    
    const lineHeight = (fontSize * 0.3528) * 1.35;

    for (const line of lines) {
      if (y + lineHeight > pageHeight - margin - 15) {
        addNewPage();
      }
      doc.text(line, margin + indent, y + lineHeight);
      y += lineHeight;
    }
    y += spacingAfter;
  }

  // --- FIRST PAGE COVER HEADER ---
  printWrappedText('COURSIFY AI', 10, 'bold', [109, 40, 217], 2); // Violet accent
  printWrappedText('Bespoke Curriculum Document', 12, 'italic', [100, 116, 139], 6);

  // Main title
  printWrappedText(course.metadata.title, 20, 'bold', [15, 23, 42], 4);
  
  // Description
  printWrappedText(course.metadata.description, 10, 'normal', [71, 85, 105], 8);

  // Divider
  doc.setDrawColor(226, 232, 240);
  doc.line(margin, y, pageWidth - margin, y);
  y += 6;

  // Metadata block
  printWrappedText('CURRICULUM SPECIFICATIONS:', 9, 'bold', [100, 116, 139], 2);
  
  const specText = `• Difficulty: ${course.metadata.difficulty.toUpperCase()}  |  • Est. Effort: ${course.metadata.estimatedHours} Hours  |  • Duration style: ${course.metadata.duration.toUpperCase()}\n• Tone style: ${course.metadata.style.toUpperCase()}  |  • Total syllabus modules: ${course.metadata.modulesCount}`;
  printWrappedText(specText, 9.5, 'normal', [51, 65, 85], 8);

  // Divider
  doc.setDrawColor(109, 40, 217); // purple divider
  doc.setLineWidth(0.5);
  doc.line(margin, y, pageWidth - margin, y);
  doc.setLineWidth(0.2); // reset
  y += 8;

  // Render Modules
  course.modules.forEach((mod, index) => {
    // Check space before starting a module - we want a healthy spacing or even a page break if it's too low
    if (y > pageHeight - margin - 50) {
      addNewPage();
    } else {
      y += 4;
    }

    // Module index and Title
    printWrappedText(`MODULE ${index + 1}: ${mod.title.toUpperCase()}`, 13, 'bold', [109, 40, 217], 3);
    
    // Summary
    printWrappedText(`Summary: ${mod.summary}`, 10, 'italic', [71, 85, 105], 6);

    // Lesson Header
    printWrappedText('LESSON MATERIAL', 10, 'bold', [15, 23, 42], 3);

    // Process lesson content markdown line by line
    const mdLines = mod.content.split('\n');
    let insideCodeBlock = false;

    mdLines.forEach((line) => {
      const trimmed = line.trim();
      if (!trimmed) {
        y += 2; // spacing for blank lines
        return;
      }

      // Code blocks start or end
      if (trimmed.startsWith('```')) {
        insideCodeBlock = !insideCodeBlock;
        return;
      }

      // If inside code block, format text as mono style or gray block
      if (insideCodeBlock) {
        printWrappedText(trimmed, 8.5, 'normal', [100, 116, 139], 1, 6);
        return;
      }

      // Check header markdown
      if (trimmed.startsWith('#')) {
        const hashCount = (trimmed.match(/^#+/) || [''])[0].length;
        const text = trimmed.replace(/^#+\s*/, '');
        const size = hashCount === 1 ? 12 : hashCount === 2 ? 11 : 10;
        printWrappedText(text, size, 'bold', [15, 23, 42], 3);
      } 
      // Check blockquote
      else if (trimmed.startsWith('>')) {
        const text = trimmed.replace(/^>\s*/, '');
        printWrappedText(text, 9.5, 'italic', [100, 116, 139], 3, 6);
      }
      // Check bullet point
      else if (trimmed.startsWith('- ') || trimmed.startsWith('* ') || trimmed.startsWith('• ')) {
        const text = trimmed.replace(/^[-*•]\s*/, '');
        const cleanedText = text.replace(/\*\*/g, '').replace(/\*/g, '');
        printWrappedText(`•  ${cleanedText}`, 9.5, 'normal', [51, 65, 85], 2, 4);
      }
      // Check numbered list
      else if (/^\d+\.\s+/.test(trimmed)) {
        const text = trimmed.replace(/^\d+\.\s+/, '');
        const number = (trimmed.match(/^\d+/) || ['1'])[0];
        const cleanedText = text.replace(/\*\*/g, '').replace(/\*/g, '');
        printWrappedText(`${number}. ${cleanedText}`, 9.5, 'normal', [51, 65, 85], 2, 4);
      }
      // Normal paragraph line
      else {
        const cleanedText = trimmed.replace(/\*\*/g, '').replace(/\*/g, '');
        printWrappedText(cleanedText, 9.5, 'normal', [51, 65, 85], 3);
      }
    });

    y += 4;

    // Quiz Section
    if (mod.quiz && mod.quiz.length > 0) {
      if (y > pageHeight - margin - 40) {
        addNewPage();
      }
      printWrappedText('CONCEPT ASSESSMENT', 11, 'bold', [15, 23, 42], 3);

      mod.quiz.forEach((q, qIdx) => {
        if (y > pageHeight - margin - 35) {
          addNewPage();
        }
        printWrappedText(`Q${qIdx + 1}: ${q.question}`, 9.5, 'bold', [51, 65, 85], 2);
        
        q.options.forEach((opt, oIdx) => {
          const isCorrect = oIdx === q.correctAnswer;
          const bullet = isCorrect ? '   [x] ' : '   [ ] ';
          printWrappedText(`${bullet}${opt}`, 9, isCorrect ? 'bold' : 'normal', isCorrect ? [22, 163, 74] : [100, 116, 139], 1.5, 4);
        });

        printWrappedText(`Explanation: ${q.explanation}`, 8.5, 'italic', [100, 116, 139], 4, 4);
      });
    }

    y += 4;

    // Project Section
    if (mod.project && mod.project.title) {
      if (y > pageHeight - margin - 40) {
        addNewPage();
      }
      printWrappedText(`LAB CHALLENGE: ${mod.project.title}`, 11, 'bold', [15, 23, 42], 2.5);
      printWrappedText(mod.project.prompt, 9.5, 'normal', [51, 65, 85], 3);

      if (mod.project.hints && mod.project.hints.length > 0) {
        printWrappedText('Challenge Steps & Hints:', 9, 'bold', [71, 85, 105], 2);
        mod.project.hints.forEach((hint) => {
          printWrappedText(`- ${hint}`, 9, 'normal', [100, 116, 139], 1.5, 4);
        });
      }
    }

    y += 4;

    // Divider between modules
    if (index < course.modules.length - 1) {
      if (y > pageHeight - margin - 20) {
        addNewPage();
      } else {
        y += 4;
        doc.setDrawColor(226, 232, 240);
        doc.line(margin, y, pageWidth - margin, y);
        y += 6;
      }
    }
  });

  // Save PDF
  const filename = `${course.metadata.title.toLowerCase().replace(/[^a-z0-9]+/g, '-')}-syllabus.pdf`;
  doc.save(filename);
}

export function downloadCertificatePDF(studentName: string, course: Course, formattedDate: string, certificateId: string) {
  const doc = new jsPDF({
    orientation: 'landscape',
    unit: 'mm',
    format: 'a4'
  });

  const pageWidth = 297;
  const pageHeight = 210;
  const centerX = pageWidth / 2; // 148.5

  // Helper to draw a beautiful vector 5-point star
  function drawStar(doc: any, cx: number, cy: number, spikes: number, outerRadius: number, innerRadius: number) {
    let rot = (Math.PI / 2) * 3;
    const step = Math.PI / spikes;
    const points: [number, number][] = [];

    for (let i = 0; i < spikes; i++) {
      points.push([
        cx + Math.cos(rot) * outerRadius,
        cy + Math.sin(rot) * outerRadius
      ]);
      rot += step;

      points.push([
        cx + Math.cos(rot) * innerRadius,
        cy + Math.sin(rot) * innerRadius
      ]);
      rot += step;
    }

    // Draw 10 triangles from center to boundary to draw the star
    for (let i = 0; i < points.length; i++) {
      const p1 = points[i];
      const p2 = points[(i + 1) % points.length];
      doc.triangle(cx, cy, p1[0], p1[1], p2[0], p2[1], 'F');
    }
  }

  // Helper to fill convex polygons (like diamond or trapezoid) using triangle fans
  function fillConvexPolygon(doc: any, points: [number, number][], style: string = 'F') {
    if (points.length < 3) return;
    for (let i = 1; i < points.length - 1; i++) {
      doc.triangle(
        points[0][0], points[0][1],
        points[i][0], points[i][1],
        points[i + 1][0], points[i + 1][1],
        style
      );
    }
  }

  // Helpers to draw smooth bezier curves in the PDF
  function drawBezier(doc: any, x1: number, y1: number, cp1x: number, cp1y: number, cp2x: number, cp2y: number, x2: number, y2: number, steps: number = 20) {
    let prevX = x1;
    let prevY = y1;
    for (let i = 1; i <= steps; i++) {
      const t = i / steps;
      const mt = 1 - t;
      const x = mt * mt * mt * x1 + 3 * mt * mt * t * cp1x + 3 * mt * t * t * cp2x + t * t * t * x2;
      const y = mt * mt * mt * y1 + 3 * mt * mt * t * cp1y + 3 * mt * t * t * cp2y + t * t * t * y2;
      doc.line(prevX, prevY, x, y);
      prevX = x;
      prevY = y;
    }
  }

  function drawQuadraticBezier(doc: any, x1: number, y1: number, cpx: number, cpy: number, x2: number, y2: number, steps: number = 15) {
    let prevX = x1;
    let prevY = y1;
    for (let i = 1; i <= steps; i++) {
      const t = i / steps;
      const mt = 1 - t;
      const x = mt * mt * x1 + 2 * mt * t * cpx + t * t * x2;
      const y = mt * mt * y1 + 2 * mt * t * cpy + t * t * y2;
      doc.line(prevX, prevY, x, y);
      prevX = x;
      prevY = y;
    }
  }

  // 1. Dark/Slate elegant outer frame
  doc.setDrawColor(15, 23, 42); // slate-900
  doc.setLineWidth(3);
  doc.rect(10, 10, 277, 190);

  // 2. Double borders inside (Indigo and Emerald Jade)
  doc.setDrawColor(79, 70, 229); // indigo-600
  doc.setLineWidth(0.6);
  doc.rect(13, 13, 271, 184);

  doc.setDrawColor(16, 185, 129); // emerald-500
  doc.setLineWidth(0.3);
  doc.rect(15, 15, 267, 180);

  // 3. Corner Brackets / Flourishes (Indigo)
  doc.setDrawColor(99, 102, 241); // indigo-500
  doc.setLineWidth(0.5);
  // Top Left
  doc.line(18, 18, 28, 18);
  doc.line(18, 18, 18, 28);
  // Top Right
  doc.line(279, 18, 269, 18);
  doc.line(279, 18, 279, 28);
  // Bottom Left
  doc.line(18, 192, 28, 192);
  doc.line(18, 192, 18, 182);
  // Bottom Right
  doc.line(279, 192, 269, 192);
  doc.line(279, 192, 279, 182);

  // 4. Subtle watermark circle or lines in center (Indigo tint)
  doc.setDrawColor(241, 245, 249);
  doc.setLineWidth(0.15);
  doc.circle(centerX, 110, 42, 'S');
  doc.circle(centerX, 110, 38, 'S');

  // Let's add COURSIFY AI text in a delicate arc or line inside the watermark
  doc.setTextColor(230, 235, 243);
  doc.setFont('Helvetica', 'bold');
  doc.setFontSize(10);
  doc.text('COURSIFY AI', centerX, 134, { align: 'center' });
  doc.setFontSize(6);
  doc.text('GLOBAL LEARNING ACADEMY', centerX, 138, { align: 'center' });

  // A large delicate graduation cap in the very center of the watermark
  doc.setFillColor(241, 245, 249);
  const wmCapTop: [number, number][] = [
    [centerX, 94],
    [centerX + 18, 102],
    [centerX, 110],
    [centerX - 18, 102]
  ];
  fillConvexPolygon(doc, wmCapTop, 'F');

  const wmCapBase: [number, number][] = [
    [centerX - 11, 106.5],
    [centerX + 11, 106.5],
    [centerX + 8, 117],
    [centerX - 8, 117]
  ];
  fillConvexPolygon(doc, wmCapBase, 'F');

  // 5. Coursify AI Brand Header (centered top)
  // Indigo rounded icon square
  doc.setFillColor(79, 70, 229); // indigo-600
  doc.roundedRect(centerX - 6, 20, 12, 12, 2.5, 2.5, 'F');

  // White Vector Graduation Cap inside the rounded rect
  doc.setFillColor(255, 255, 255);
  // Cap top diamond
  const capTop: [number, number][] = [
    [centerX, 22.5],
    [centerX + 4, 24.5],
    [centerX, 26.5],
    [centerX - 4, 24.5]
  ];
  fillConvexPolygon(doc, capTop, 'F');

  // Cap base
  const capBase: [number, number][] = [
    [centerX - 2.5, 25.5],
    [centerX + 2.5, 25.5],
    [centerX + 1.8, 28],
    [centerX - 1.8, 28]
  ];
  fillConvexPolygon(doc, capBase, 'F');

  // Tassel (Emerald/Teal)
  doc.setDrawColor(16, 185, 129); // emerald-500 tassel
  doc.setLineWidth(0.35);
  doc.line(centerX, 24.5, centerX + 3.5, 26);
  doc.line(centerX + 3.5, 26, centerX + 3.5, 28.5);
  // Tassel small dot
  doc.setFillColor(16, 185, 129);
  doc.circle(centerX + 3.5, 29, 0.4, 'F');

  // Main Brand Name
  doc.setTextColor(15, 23, 42); // slate-900
  doc.setFont('Helvetica', 'bold');
  doc.setFontSize(14);
  doc.text('COURSIFY AI', centerX, 39.5, { align: 'center' });

  // Brand Sub-heading
  doc.setTextColor(148, 163, 184); // slate-400
  doc.setFont('Helvetica', 'bold');
  doc.setFontSize(7);
  doc.text('GLOBAL LEARNING ACADEMY', centerX, 43, { align: 'center' });

  // Fine divider
  doc.setDrawColor(99, 102, 241); // indigo-500
  doc.setLineWidth(0.25);
  doc.line(centerX - 15, 46.5, centerX + 15, 46.5);

  // 6. Main Certificate Title
  doc.setTextColor(15, 23, 42); // slate-900
  doc.setFont('Times', 'bold');
  doc.setFontSize(26);
  doc.text('CERTIFICATE OF COMPLETION', centerX, 60, { align: 'center' });

  // Subtitle (Emerald / Teal)
  doc.setTextColor(5, 150, 105); // emerald-600
  doc.setFont('Helvetica', 'bold');
  doc.setFontSize(8.5);
  doc.text('HONORING ACADEMIC MASTERY & AI-GUIDED LEARNING', centerX, 65.5, { align: 'center' });

  // 7. Recipient Details
  doc.setTextColor(100, 116, 139); // slate-500
  doc.setFont('Times', 'italic');
  doc.setFontSize(11);
  doc.text('This credential is proudly awarded to', centerX, 79, { align: 'center' });

  // Recipient Name
  doc.setTextColor(15, 23, 42); // slate-900
  doc.setFont('Times', 'bolditalic');
  doc.setFontSize(25);
  doc.text(studentName, centerX, 92, { align: 'center' });

  // Elegant Separator Line with Diamond icon under name
  doc.setDrawColor(99, 102, 241); // indigo-500
  doc.setLineWidth(0.35);
  doc.line(centerX - 50, 97, centerX + 50, 97);
  
  // Emerald Diamond
  doc.setFillColor(16, 185, 129); // emerald-500
  doc.triangle(centerX, 95.5, centerX - 1.5, 97, centerX + 1.5, 97, 'F');
  doc.triangle(centerX, 98.5, centerX - 1.5, 97, centerX + 1.5, 97, 'F');

  // Course Description Text
  doc.setTextColor(100, 116, 139); // slate-500
  doc.setFont('Times', 'italic');
  doc.setFontSize(10.5);
  doc.text('for successful mastery and overall completion of the custom-designed, premium curriculum', centerX, 105, { align: 'center' });

  // Course Title
  doc.setTextColor(30, 27, 75); // indigo-950
  doc.setFont('Helvetica', 'bold');
  doc.setFontSize(15);
  const titleLines = doc.splitTextToSize(course.metadata.title, 190);
  let currentY = 113;
  titleLines.forEach((tLine: string) => {
    doc.text(tLine, centerX, currentY, { align: 'center' });
    currentY += 6.5;
  });

  // Modules Details
  doc.setTextColor(148, 163, 184); // slate-400
  doc.setFont('Helvetica', 'bold');
  doc.setFontSize(7.5);
  doc.text(`A BESPOKE PROGRAM COMPRISING ${course.metadata.modulesCount} MODULES, STRUCTURED INSTRUCTIONS, PASSED QUIZZES, AND LABS.`, centerX, currentY + 1, { align: 'center' });

  // 8. Signatures & Dates
  const sigY = 153;

  // Signature 1: M. Ahmad Akhtar (CEO & Founder of Courify AI)
  doc.setDrawColor(0, 0, 0); // black pen
  doc.setLineWidth(0.45);

  const sigStartX = 34;
  const sigStartY = sigY - 8;
  const s = 0.24; // scale factor to fit exactly above the name line

  const mapX = (x: number) => sigStartX + x * s;
  const mapY = (y: number) => sigStartY + y * s;

  // Draw the tall vertical main spike
  doc.setLineWidth(0.55);
  doc.line(mapX(58), mapY(74), mapX(52), mapY(14));
  doc.line(mapX(52), mapY(14), mapX(60), mapY(72));

  // Draw loops on left
  doc.setLineWidth(0.4);
  drawBezier(doc, mapX(14), mapY(62), mapX(6), mapY(58), mapX(18), mapY(46), mapX(38), mapY(48));
  drawBezier(doc, mapX(38), mapY(48), mapX(50), mapY(50), mapX(52), mapY(58), mapX(42), mapY(62));
  drawBezier(doc, mapX(42), mapY(62), mapX(26), mapY(68), mapX(12), mapY(58), mapX(30), mapY(52));
  drawBezier(doc, mapX(30), mapY(52), mapX(44), mapY(48), mapX(52), mapY(50), mapX(58), mapY(54));

  // h loop
  drawQuadraticBezier(doc, mapX(58), mapY(54), mapX(63), mapY(36), mapX(65), mapY(52));
  drawQuadraticBezier(doc, mapX(65), mapY(52), mapX(67), mapY(44), mapX(70), mapY(52));

  // m loops
  drawQuadraticBezier(doc, mapX(70), mapY(52), mapX(73), mapY(45), mapX(76), mapY(52));
  drawQuadraticBezier(doc, mapX(76), mapY(52), mapX(79), mapY(45), mapX(82), mapY(52));

  // a loop
  drawQuadraticBezier(doc, mapX(82), mapY(52), mapX(85), mapY(46), mapX(88), mapY(48));
  drawQuadraticBezier(doc, mapX(88), mapY(48), mapX(91), mapY(52), mapX(88), mapY(54));
  drawQuadraticBezier(doc, mapX(88), mapY(54), mapX(85), mapY(52), mapX(87), mapY(48));
  doc.line(mapX(87), mapY(48), mapX(89), mapY(52));

  // d loop
  drawQuadraticBezier(doc, mapX(89), mapY(52), mapX(92), mapY(46), mapX(95), mapY(48));
  drawQuadraticBezier(doc, mapX(95), mapY(48), mapX(97), mapY(52), mapX(94), mapY(54));
  drawQuadraticBezier(doc, mapX(94), mapY(54), mapX(91), mapY(52), mapX(93), mapY(48));
  doc.line(mapX(93), mapY(48), mapX(94), mapY(34));
  doc.line(mapX(94), mapY(34), mapX(95), mapY(52));

  // Underline swoosh
  doc.setLineWidth(0.5);
  drawQuadraticBezier(doc, mapX(18), mapY(64), mapX(50), mapY(54), mapX(90), mapY(54));
  drawQuadraticBezier(doc, mapX(90), mapY(54), mapX(121), mapY(53), mapX(152), mapY(52));

  // Elegant dot on the right side
  doc.setFillColor(0, 0, 0);
  doc.circle(mapX(128), mapY(42), 0.5, 'F');

  // Line
  doc.setDrawColor(226, 232, 240); // slate-200
  doc.setLineWidth(0.3);
  doc.line(30, sigY + 9, 85, sigY + 9);

  // Name & Role
  doc.setTextColor(15, 23, 42); // slate-900 / black-ish
  doc.setFont('Helvetica', 'bold');
  doc.setFontSize(7);
  doc.text('M. AHMAD AKHTAR', 30, sigY + 13);
  doc.setFont('Helvetica', 'normal');
  doc.setFontSize(6.2);
  doc.text('CEO & Founder of Courify AI', 30, 169);

  // Center Premium Indigo/Teal Seal
  doc.setFillColor(79, 70, 229); // indigo-600
  doc.setDrawColor(16, 185, 129); // emerald-500
  doc.setLineWidth(0.8);
  doc.circle(centerX, sigY + 7, 11, 'FD');

  // Vector star in seal
  doc.setFillColor(255, 255, 255);
  drawStar(doc, centerX, sigY + 7, 5, 4, 1.8);

  // Ribbon details under seal (Emerald/Teal)
  doc.setFillColor(4, 120, 87); // emerald-700
  doc.triangle(centerX - 5, sigY + 16, centerX - 7, sigY + 24, centerX - 2, sigY + 23, 'F');
  doc.triangle(centerX + 5, sigY + 16, centerX + 2, sigY + 23, centerX + 7, sigY + 24, 'F');

  // Signature 2: Verified (Digital Verification)
  doc.setTextColor(5, 150, 105); // emerald-600
  doc.setFont('Times', 'italic');
  doc.setFontSize(15);
  doc.text('Verified', 230, sigY + 5);

  // Line
  doc.setDrawColor(226, 232, 240); // slate-200
  doc.setLineWidth(0.3);
  doc.line(210, sigY + 9, 265, sigY + 9);

  // Date & Role
  doc.setTextColor(15, 23, 42); // slate-900
  doc.setFont('Helvetica', 'bold');
  doc.setFontSize(7);
  doc.text(formattedDate, 265, sigY + 13, { align: 'right' });
  doc.setFont('Helvetica', 'normal');
  doc.setFontSize(6.2);
  doc.text('Date of Issuance', 265, 169, { align: 'right' });

  // 9. Bottom Security & Verification
  doc.setDrawColor(241, 245, 249); // slate-50
  doc.setLineWidth(0.2);
  doc.line(30, 183, 265, 183);

  doc.setTextColor(148, 163, 184); // slate-400
  doc.setFont('Courier', 'normal');
  doc.setFontSize(7.2);
  doc.text(`CREDENTIAL ID: ${certificateId}`, 30, 188);
  doc.text('VERIFY SECURELY AT: COURSIFY.AI/VERIFY', 265, 188, { align: 'right' });

  // 10. Save/Download the PDF file
  const certFilename = `certificate-${course.id.split('_')[1]?.toLowerCase() || 'coursify'}.pdf`;
  doc.save(certFilename);
}
