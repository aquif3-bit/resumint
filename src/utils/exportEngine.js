import { Document, Packer, Paragraph, TextRun, HeadingLevel, AlignmentType, BorderStyle } from 'docx';
import { ATS_ENGINE } from './atsEngine';

function downloadBlob(blob, filename) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

function safeFileSlug(name) {
  return (name || 'ResuMint-Resume')
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

/**
 * True text-selectable PDF generation via native @media print CSS
 */
export function exportPrintablePDF(pageSize = 'A4') {
  if (pageSize === 'Letter') {
    document.body.classList.add('print-letter');
  } else {
    document.body.classList.remove('print-letter');
  }
  window.print();
}

/**
 * Plain-Text (.txt) export using ATS_ENGINE linear reading order
 */
export function exportPlainText(resume, templateMeta = {}) {
  const { text } = ATS_ENGINE.generatePlainTextPreview(resume, templateMeta);
  const blob = new Blob([text], { type: 'text/plain;charset=utf-8' });
  downloadBlob(blob, `${safeFileSlug(resume.fullName)}-ats.txt`);
}

/**
 * Native Microsoft Word (.docx) export using `docx`
 */
export async function exportDOCX(resume) {
  const children = [];

  children.push(
    new Paragraph({
      alignment: AlignmentType.LEFT,
      spacing: { after: 60 },
      children: [
        new TextRun({
          text: (resume.fullName || 'YOUR NAME').toUpperCase(),
          bold: true,
          size: 32,
          font: 'Calibri',
          color: '0F172A',
        }),
      ],
    })
  );

  if (resume.title) {
    children.push(
      new Paragraph({
        spacing: { after: 80 },
        children: [
          new TextRun({
            text: resume.title,
            size: 22,
            font: 'Calibri',
            color: '059669',
            bold: true,
          }),
        ],
      })
    );
  }

  const contactLine = [
    resume.location,
    resume.phone ? `Phone: ${resume.phone}` : null,
    resume.email ? `Email: ${resume.email}` : null,
    resume.linkedin ? `LinkedIn: ${resume.linkedin}` : null,
    resume.portfolio ? `Portfolio: ${resume.portfolio}` : null,
  ]
    .filter(Boolean)
    .join('  |  ');

  if (contactLine) {
    children.push(
      new Paragraph({
        spacing: { after: 180 },
        border: {
          bottom: { color: 'CBD5E1', space: 6, style: BorderStyle.SINGLE, size: 6 },
        },
        children: [
          new TextRun({
            text: contactLine,
            size: 19,
            font: 'Calibri',
            color: '334155',
          }),
        ],
      })
    );
  }

  for (const section of resume.sections || []) {
    if (section.hidden) continue;

    children.push(
      new Paragraph({
        heading: HeadingLevel.HEADING_2,
        spacing: { before: 180, after: 80 },
        border: {
          bottom: { color: '059669', space: 3, style: BorderStyle.SINGLE, size: 6 },
        },
        children: [
          new TextRun({
            text: (section.title || '').toUpperCase(),
            bold: true,
            size: 22,
            font: 'Calibri',
            color: '0F172A',
          }),
        ],
      })
    );

    if (section.type === 'summary' && section.content) {
      children.push(
        new Paragraph({
          spacing: { after: 100 },
          children: [
            new TextRun({
              text: section.content.trim(),
              size: 21,
              font: 'Calibri',
              color: '1E293B',
            }),
          ],
        })
      );
    } else if (section.type === 'skills' && Array.isArray(section.items)) {
      children.push(
        new Paragraph({
          spacing: { after: 100 },
          children: [
            new TextRun({
              text: section.items.join(' • '),
              size: 21,
              font: 'Calibri',
              color: '1E293B',
            }),
          ],
        })
      );
    } else if (Array.isArray(section.items)) {
      for (const item of section.items) {
        if (typeof item === 'string') {
          children.push(
            new Paragraph({
              bullet: { level: 0 },
              spacing: { after: 50 },
              children: [new TextRun({ text: item, size: 21, font: 'Calibri', color: '1E293B' })],
            })
          );
          continue;
        }

        const primary = item.role || item.degree || item.name || '';
        const secondary = item.company || item.school || item.issuer || '';
        const dates = [item.startDate, item.endDate].filter(Boolean).join(' - ');

        children.push(
          new Paragraph({
            spacing: { before: 80, after: 30 },
            children: [
              new TextRun({ text: primary, bold: true, size: 22, font: 'Calibri', color: '0F172A' }),
              secondary ? new TextRun({ text: `  —  ${secondary}`, size: 21, font: 'Calibri', color: '334155' }) : new TextRun(''),
              dates ? new TextRun({ text: `   (${dates})`, size: 19, font: 'Calibri', color: '64748B' }) : new TextRun(''),
            ],
          })
        );

        if (Array.isArray(item.bullets)) {
          for (const b of item.bullets) {
            if (!b || !b.trim()) continue;
            children.push(
              new Paragraph({
                bullet: { level: 0 },
                spacing: { after: 40 },
                children: [new TextRun({ text: b.trim(), size: 20, font: 'Calibri', color: '1E293B' })],
              })
            );
          }
        } else if (item.description) {
          children.push(
            new Paragraph({
              spacing: { after: 60 },
              children: [new TextRun({ text: item.description.trim(), size: 20, font: 'Calibri', color: '1E293B' })],
            })
          );
        }
      }
    }
  }

  const doc = new Document({
    sections: [
      {
        properties: {},
        children,
      },
    ],
  });

  const blob = await Packer.toBlob(doc);
  downloadBlob(blob, `${safeFileSlug(resume.fullName)}-resumint.docx`);
}
