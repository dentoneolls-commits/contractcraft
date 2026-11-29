import { jsPDF } from 'jspdf';
import { ContractTemplate, DocumentClause } from '../data/templates';
import { formatCurrencyAmount } from '../data/currencies';
import type { DigitalSignatureData } from '../components/SignatureModal';

function escapeHtml(text: string): string {
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#039;');
}

export function downloadOfficialPdf(
  template: ContractTemplate,
  values: Record<string, string>,
  clauses: DocumentClause[],
  digitalSignature?: DigitalSignatureData | null
): void {
  const doc = new jsPDF({
    orientation: 'portrait',
    unit: 'mm',
    format: 'a4',
  });

  const pageWidth = doc.internal.pageSize.getWidth();
  const pageHeight = doc.internal.pageSize.getHeight();
  const margin = 20;
  const contentWidth = pageWidth - margin * 2;
  let y = 22;

  const checkPageBreak = (neededHeight: number) => {
    if (y + neededHeight > pageHeight - 22) {
      doc.addPage();
      y = 22;
    }
  };

  const parties = template.getPartiesSummary(values);

  // Header accent bar
  doc.setFillColor(15, 23, 42);
  doc.rect(margin, 14, contentWidth, 1.2, 'F');

  // Document Title
  doc.setFont('times', 'bold');
  doc.setFontSize(17);
  doc.setTextColor(15, 23, 42);
  const titleLines = doc.splitTextToSize(template.title.toUpperCase(), contentWidth);
  doc.text(titleLines, margin, y);
  y += titleLines.length * 7 + 2;

  // Subtitle / Effective Date & Jurisdiction
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9.5);
  doc.setTextColor(71, 85, 105);
  doc.text(`Effective Date: ${parties.effectiveDate}   |   Governing Jurisdiction: ${parties.jurisdiction}`, margin, y);
  y += 7;

  // Parties box
  doc.setDrawColor(203, 213, 225);
  doc.setFillColor(248, 250, 252);
  doc.roundedRect(margin, y, contentWidth, 20, 1.5, 1.5, 'FD');

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(9);
  doc.setTextColor(15, 23, 42);
  doc.text(`${template.partyALabel}:`, margin + 4, y + 7);
  doc.text(`${template.partyBLabel}:`, margin + 4, y + 14);

  doc.setFont('helvetica', 'normal');
  doc.setTextColor(51, 65, 85);
  doc.text(parties.partyA, margin + 42, y + 7);
  doc.text(parties.partyB, margin + 42, y + 14);
  y += 28;

  // Introductory Recital
  doc.setFont('times', 'italic');
  doc.setFontSize(10.5);
  doc.setTextColor(30, 41, 59);
  const introText = `This ${template.title} ("Agreement") is entered into as of ${parties.effectiveDate}, by and between ${parties.partyA} ("${template.partyALabel}") and ${parties.partyB} ("${template.partyBLabel}"), collectively referred to as the "Parties."`;
  const introLines = doc.splitTextToSize(introText, contentWidth);
  checkPageBreak(introLines.length * 5 + 6);
  doc.text(introLines, margin, y);
  y += introLines.length * 5 + 7;

  // Clauses
  for (const clause of clauses) {
    doc.setFont('times', 'bold');
    doc.setFontSize(11);
    doc.setTextColor(15, 23, 42);
    const headingText = `${clause.number}. ${clause.heading}`;
    const headingLines = doc.splitTextToSize(headingText, contentWidth);

    doc.setFont('times', 'normal');
    doc.setFontSize(10.5);
    const bodyLines = doc.splitTextToSize(clause.body, contentWidth);

    const blockHeight = headingLines.length * 5.2 + bodyLines.length * 4.8 + 6;
    checkPageBreak(Math.min(blockHeight, 36));

    doc.setFont('times', 'bold');
    doc.setFontSize(11);
    doc.setTextColor(15, 23, 42);
    doc.text(headingLines, margin, y);
    y += headingLines.length * 5.2 + 1.5;

    doc.setFont('times', 'normal');
    doc.setFontSize(10.5);
    doc.setTextColor(30, 41, 59);
    for (const line of bodyLines) {
      checkPageBreak(6);
      doc.text(line, margin, y);
      y += 4.8;
    }
    y += 4.5;
  }

  // Signature Block
  checkPageBreak(digitalSignature ? 76 : 50);
  y += 4;
  doc.setDrawColor(15, 23, 42);
  doc.line(margin, y, pageWidth - margin, y);
  y += 7;

  doc.setFont('times', 'bold');
  doc.setFontSize(11);
  doc.setTextColor(15, 23, 42);
  doc.text('IN WITNESS WHEREOF, the Parties have executed this Agreement as of the Effective Date.', margin, y);
  y += 10;

  const colWidth = (contentWidth - 14) / 2;
  const rightX = margin + colWidth + 14;

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(9.5);
  doc.text(template.partyALabel.toUpperCase(), margin, y);
  doc.text(template.partyBLabel.toUpperCase(), rightX, y);
  y += 4;

  // Stamp E-Signature Image on whichever party signed
  if (digitalSignature?.signatureImageDataUrl) {
    const sigX = digitalSignature.signerRole === 'partyA' ? margin : rightX;
    try {
      doc.addImage(digitalSignature.signatureImageDataUrl, 'PNG', sigX, y, 48, 14);
    } catch {
      // ignore if image fails
    }
  }
  y += 16;

  doc.setDrawColor(100, 116, 139);
  doc.line(margin, y, margin + colWidth, y);
  doc.line(rightX, y, rightX + colWidth, y);
  y += 5;

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9);
  doc.setTextColor(51, 65, 85);
  doc.text(`Signature · ${parties.partyA}`, margin, y);
  doc.text(`Signature · ${parties.partyB}`, rightX, y);
  y += 9;

  doc.line(margin, y, margin + colWidth, y);
  doc.line(rightX, y, rightX + colWidth, y);
  y += 5;

  if (digitalSignature?.signerRole === 'partyA') {
    doc.text(`${digitalSignature.signerName} (${digitalSignature.signerTitle})`, margin, y);
    doc.text('Printed Name, Title & Date', rightX, y);
  } else if (digitalSignature?.signerRole === 'partyB') {
    doc.text('Printed Name, Title & Date', margin, y);
    doc.text(`${digitalSignature.signerName} (${digitalSignature.signerTitle})`, rightX, y);
  } else {
    doc.text('Printed Name, Title & Date', margin, y);
    doc.text('Printed Name, Title & Date', rightX, y);
  }

  // Digital Signature Verification Footer Certificate
  if (digitalSignature) {
    y += 10;
    checkPageBreak(26);
    doc.setDrawColor(16, 185, 129);
    doc.setFillColor(240, 253, 244);
    doc.roundedRect(margin, y, contentWidth, 21, 1.5, 1.5, 'FD');

    doc.setFont('helvetica', 'bold');
    doc.setFontSize(8.5);
    doc.setTextColor(6, 95, 70);
    doc.text('DIGITAL SIGNATURE VERIFICATION CERTIFICATE', margin + 4, y + 6);

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8);
    doc.setTextColor(15, 23, 42);
    doc.text(
      `Signed By: ${digitalSignature.signerName} (${digitalSignature.signerTitle})   |   Timestamp: ${digitalSignature.signedAtDisplay}`,
      margin + 4,
      y + 12
    );
    doc.setFont('courier', 'bold');
    doc.text(
      `Document Verification ID: ${digitalSignature.verificationId}   |   ISO UTC: ${digitalSignature.signedAtIso}`,
      margin + 4,
      y + 17.5
    );
  }

  // Page Numbers Footer
  const totalPages = doc.getNumberOfPages();
  for (let i = 1; i <= totalPages; i++) {
    doc.setPage(i);
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8.5);
    doc.setTextColor(100, 116, 139);
    const verSuffix = digitalSignature ? `  ·  ID: ${digitalSignature.verificationId}` : '';
    doc.text(
      `${template.title}${verSuffix}  ·  Page ${i} of ${totalPages}`,
      pageWidth / 2,
      pageHeight - 10,
      { align: 'center' }
    );
  }

  doc.save(`${template.slug}.pdf`);
}

export function downloadEditableWord(
  template: ContractTemplate,
  values: Record<string, string>,
  clauses: DocumentClause[],
  digitalSignature?: DigitalSignatureData | null
): void {
  const parties = template.getPartiesSummary(values);

  const clausesHtml = clauses
    .map(
      (c) => `
      <div style="margin-bottom: 14pt;">
        <p style="font-family: Georgia, 'Times New Roman', serif; font-size: 11.5pt; font-weight: bold; color: #0F172A; margin: 0 0 4pt 0;">
          ${escapeHtml(c.number)}. ${escapeHtml(c.heading)}
        </p>
        <p style="font-family: Georgia, 'Times New Roman', serif; font-size: 11pt; line-height: 1.55; color: #1E293B; margin: 0;">
          ${escapeHtml(c.body)}
        </p>
      </div>
    `
    )
    .join('\n');

  const sigImgHtml = (role: 'partyA' | 'partyB') =>
    digitalSignature && digitalSignature.signerRole === role && digitalSignature.signatureImageDataUrl
      ? `<img src="${digitalSignature.signatureImageDataUrl}" alt="Digital Signature" style="height: 36pt; margin-bottom: 4pt;" />`
      : `<div style="height: 28pt;"></div>`;

  const certHtml = digitalSignature
    ? `
    <div style="margin-top: 22pt; border: 1px solid #10B981; background-color: #F0FDF4; padding: 10pt 12pt; font-family: Arial, sans-serif;">
      <p style="font-size: 8.5pt; font-weight: bold; color: #065F46; margin: 0 0 4pt 0;">
        DIGITAL SIGNATURE VERIFICATION CERTIFICATE
      </p>
      <p style="font-size: 8.5pt; color: #0F172A; margin: 0 0 2pt 0;">
        Signed By: ${escapeHtml(digitalSignature.signerName)} (${escapeHtml(digitalSignature.signerTitle)}) &nbsp;|&nbsp; Timestamp: ${escapeHtml(digitalSignature.signedAtDisplay)}
      </p>
      <p style="font-size: 8pt; font-family: 'Courier New', monospace; color: #0F172A; margin: 0;">
        Verification ID: ${escapeHtml(digitalSignature.verificationId)} &nbsp;|&nbsp; UTC: ${escapeHtml(digitalSignature.signedAtIso)}
      </p>
    </div>`
    : '';

  const html = `
<html xmlns:o="urn:schemas-microsoft-com:office:office"
      xmlns:w="urn:schemas-microsoft-com:office:word"
      xmlns="http://www.w3.org/TR/REC-html40">
<head>
  <meta charset="utf-8" />
  <title>${escapeHtml(template.title)}</title>
  <style>
    @page {
      size: A4;
      margin: 1in;
    }
    body {
      font-family: Georgia, 'Times New Roman', serif;
      color: #0F172A;
      line-height: 1.5;
    }
  </style>
</head>
<body>
  <div style="border-top: 3px solid #0F172A; padding-top: 12pt; margin-bottom: 16pt;">
    <h1 style="font-family: Georgia, 'Times New Roman', serif; font-size: 18pt; font-weight: bold; color: #0F172A; margin: 0 0 6pt 0; text-transform: uppercase;">
      ${escapeHtml(template.title)}
    </h1>
    <p style="font-family: Arial, sans-serif; font-size: 9.5pt; color: #475569; margin: 0;">
      Effective Date: ${escapeHtml(parties.effectiveDate)} &nbsp;|&nbsp; Governing Jurisdiction: ${escapeHtml(parties.jurisdiction)}
    </p>
  </div>

  <table style="width: 100%; border-collapse: collapse; border: 1px solid #CBD5E1; background-color: #F8FAFC; margin-bottom: 18pt;">
    <tr>
      <td style="padding: 8pt 10pt; font-family: Arial, sans-serif; font-size: 9.5pt; font-weight: bold; width: 30%; border-bottom: 1px solid #E2E8F0;">
        ${escapeHtml(template.partyALabel)}:
      </td>
      <td style="padding: 8pt 10pt; font-family: Arial, sans-serif; font-size: 9.5pt; border-bottom: 1px solid #E2E8F0;">
        ${escapeHtml(parties.partyA)}
      </td>
    </tr>
    <tr>
      <td style="padding: 8pt 10pt; font-family: Arial, sans-serif; font-size: 9.5pt; font-weight: bold; width: 30%;">
        ${escapeHtml(template.partyBLabel)}:
      </td>
      <td style="padding: 8pt 10pt; font-family: Arial, sans-serif; font-size: 9.5pt;">
        ${escapeHtml(parties.partyB)}
      </td>
    </tr>
  </table>

  <p style="font-family: Georgia, 'Times New Roman', serif; font-size: 11pt; font-style: italic; color: #1E293B; margin-bottom: 18pt;">
    This ${escapeHtml(template.title)} (&ldquo;Agreement&rdquo;) is entered into as of ${escapeHtml(parties.effectiveDate)}, by and between ${escapeHtml(parties.partyA)} (&ldquo;${escapeHtml(template.partyALabel)}&rdquo;) and ${escapeHtml(parties.partyB)} (&ldquo;${escapeHtml(template.partyBLabel)}&rdquo;), collectively referred to as the &ldquo;Parties.&rdquo;
  </p>

  ${clausesHtml}

  <hr style="border: none; border-top: 1px solid #0F172A; margin: 22pt 0 14pt 0;" />

  <p style="font-family: Georgia, 'Times New Roman', serif; font-size: 11pt; font-weight: bold; margin-bottom: 18pt;">
    IN WITNESS WHEREOF, the Parties have executed this Agreement as of the Effective Date.
  </p>

  <table style="width: 100%; border-collapse: collapse;">
    <tr>
      <td style="width: 46%; vertical-align: top; padding-right: 20pt;">
        <p style="font-family: Arial, sans-serif; font-size: 9.5pt; font-weight: bold; margin: 0 0 8pt 0;">
          ${escapeHtml(template.partyALabel.toUpperCase())}
        </p>
        ${sigImgHtml('partyA')}
        <p style="border-top: 1px solid #475569; padding-top: 4pt; font-family: Arial, sans-serif; font-size: 9pt; color: #334155; margin: 0 0 22pt 0;">
          Signature &middot; ${escapeHtml(parties.partyA)}
        </p>
        <p style="border-top: 1px solid #475569; padding-top: 4pt; font-family: Arial, sans-serif; font-size: 9pt; color: #334155; margin: 0;">
          ${
            digitalSignature?.signerRole === 'partyA'
              ? escapeHtml(`${digitalSignature.signerName} (${digitalSignature.signerTitle})`)
              : 'Printed Name, Title &amp; Date'
          }
        </p>
      </td>
      <td style="width: 8%;"></td>
      <td style="width: 46%; vertical-align: top;">
        <p style="font-family: Arial, sans-serif; font-size: 9.5pt; font-weight: bold; margin: 0 0 8pt 0;">
          ${escapeHtml(template.partyBLabel.toUpperCase())}
        </p>
        ${sigImgHtml('partyB')}
        <p style="border-top: 1px solid #475569; padding-top: 4pt; font-family: Arial, sans-serif; font-size: 9pt; color: #334155; margin: 0 0 22pt 0;">
          Signature &middot; ${escapeHtml(parties.partyB)}
        </p>
        <p style="border-top: 1px solid #475569; padding-top: 4pt; font-family: Arial, sans-serif; font-size: 9pt; color: #334155; margin: 0;">
          ${
            digitalSignature?.signerRole === 'partyB'
              ? escapeHtml(`${digitalSignature.signerName} (${digitalSignature.signerTitle})`)
              : 'Printed Name, Title &amp; Date'
          }
        </p>
      </td>
    </tr>
  </table>
  ${certHtml}
</body>
</html>`;

  const blob = new Blob(['\ufeff', html], { type: 'application/msword' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = `${template.slug}.doc`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export type InvoiceDocumentType = 'deposit_50' | 'full_100' | 'receipt';

export interface MatchingInvoiceData {
  docType: InvoiceDocumentType;
  invoiceNumber: string;
  issueDate: string;
  dueDate: string;
  billTo: string;
  billFrom: string;
  contractTitle: string;
  scopeDescription: string;
  currencyCode: string;
  fullContractFee: number;
  subtotal: number;
  taxLabel: string;
  taxRatePercent: number;
  taxAmount: number;
  grandTotal: number;
  paymentInstructions: string;
  jurisdiction: string;
}

export function downloadMatchingInvoicePdf(data: MatchingInvoiceData): void {
  const doc = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' });
  const pageWidth = doc.internal.pageSize.getWidth();
  const margin = 20;
  const contentWidth = pageWidth - margin * 2;

  const isReceipt = data.docType === 'receipt';
  const headingTitle = isReceipt ? 'OFFICIAL PAYMENT RECEIPT' : 'INVOICE';

  // Top Executive Header Banner
  doc.setFillColor(15, 23, 42);
  doc.rect(0, 0, pageWidth, 38, 'F');

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(20);
  doc.setTextColor(255, 255, 255);
  doc.text(headingTitle, margin, 19);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9.5);
  doc.setTextColor(148, 163, 184);
  doc.text(`Issued by ${data.billFrom}`, margin, 27);

  // Invoice Number & Status Badge on top right
  doc.setFont('courier', 'bold');
  doc.setFontSize(11);
  doc.setTextColor(16, 185, 129);
  doc.text(data.invoiceNumber, pageWidth - margin, 19, { align: 'right' });

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(9);
  doc.setTextColor(isReceipt ? 16 : 255, isReceipt ? 185 : 255, isReceipt ? 129 : 255);
  doc.text(
    isReceipt
      ? 'STATUS: PAID IN FULL'
      : data.docType === 'deposit_50'
      ? '50% UPFRONT DEPOSIT'
      : '100% FULL PAYMENT',
    pageWidth - margin,
    27,
    { align: 'right' }
  );

  let y = 50;

  // Bill To / Dates Row
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(8.5);
  doc.setTextColor(100, 116, 139);
  doc.text('BILL TO', margin, y);
  doc.text('ISSUE DATE', 120, y);
  doc.text(isReceipt ? 'PAYMENT DATE' : 'DUE DATE', 160, y);
  y += 5.5;

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(11);
  doc.setTextColor(15, 23, 42);
  doc.text(data.billTo, margin, y);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(10);
  doc.text(data.issueDate, 120, y);
  doc.text(isReceipt ? data.issueDate : data.dueDate, 160, y);
  y += 7;

  doc.setFontSize(9);
  doc.setTextColor(71, 85, 105);
  doc.text(`Reference Agreement: ${data.contractTitle} (${data.jurisdiction})`, margin, y);
  y += 12;

  // Table Header
  doc.setFillColor(241, 245, 249);
  doc.rect(margin, y, contentWidth, 9, 'F');
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(8.5);
  doc.setTextColor(15, 23, 42);
  doc.text('DESCRIPTION & SCOPE', margin + 4, y + 6);
  doc.text('AMOUNT', pageWidth - margin - 4, y + 6, { align: 'right' });
  y += 14;

  // Line Item
  const itemLabel =
    data.docType === 'deposit_50'
      ? `50% Upfront Kickoff Deposit — ${data.contractTitle}`
      : isReceipt
      ? `Payment Received — ${data.contractTitle}`
      : `Full Project / Agreement Fee — ${data.contractTitle}`;

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(10);
  doc.setTextColor(15, 23, 42);
  doc.text(itemLabel, margin + 4, y);
  doc.setFont('courier', 'bold');
  doc.text(`${formatCurrencyAmount(data.subtotal, data.currencyCode)}`, pageWidth - margin - 4, y, {
    align: 'right',
  });
  y += 5.5;

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9);
  doc.setTextColor(71, 85, 105);
  const scopeLines = doc.splitTextToSize(data.scopeDescription, contentWidth - 45);
  doc.text(scopeLines, margin + 4, y);
  y += scopeLines.length * 4.5 + 10;

  doc.setDrawColor(226, 232, 240);
  doc.line(margin, y, pageWidth - margin, y);
  y += 8;

  // Totals Block
  const labelX = 122;
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9.5);
  doc.setTextColor(71, 85, 105);
  doc.text('Subtotal:', labelX, y);
  doc.text(`${formatCurrencyAmount(data.subtotal, data.currencyCode)}`, pageWidth - margin - 4, y, {
    align: 'right',
  });
  y += 6;

  if (data.taxRatePercent > 0) {
    doc.text(`${data.taxLabel} (${data.taxRatePercent}%):`, labelX, y);
    doc.text(`${formatCurrencyAmount(data.taxAmount, data.currencyCode)}`, pageWidth - margin - 4, y, {
      align: 'right',
    });
    y += 7;
  }

  doc.setFillColor(15, 23, 42);
  doc.roundedRect(labelX - 4, y - 4, pageWidth - margin - labelX + 4, 12, 1.5, 1.5, 'F');
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(10);
  doc.setTextColor(255, 255, 255);
  doc.text(isReceipt ? 'TOTAL PAID:' : 'TOTAL DUE:', labelX, y + 3.5);
  doc.setTextColor(16, 185, 129);
  doc.text(
    `${formatCurrencyAmount(data.grandTotal, data.currencyCode)} ${data.currencyCode}`,
    pageWidth - margin - 4,
    y + 3.5,
    { align: 'right' }
  );
  y += 22;

  // Payment Instructions Box
  doc.setDrawColor(203, 213, 225);
  doc.setFillColor(248, 250, 252);
  doc.roundedRect(margin, y, contentWidth, 24, 1.5, 1.5, 'FD');
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(8.5);
  doc.setTextColor(15, 23, 42);
  doc.text(isReceipt ? 'PAYMENT CONFIRMATION NOTES' : 'PAYMENT INSTRUCTIONS', margin + 4, y + 6.5);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9);
  doc.setTextColor(51, 65, 85);
  const instrLines = doc.splitTextToSize(data.paymentInstructions, contentWidth - 8);
  doc.text(instrLines, margin + 4, y + 12.5);

  doc.save(`${data.invoiceNumber.toLowerCase()}.pdf`);
}

export interface ContractRedFlagItem {
  id: string;
  severity: 'high' | 'medium';
  category: string;
  clauseExcerpt: string;
  explanation: string;
  saferCounterClause: string;
}

export function downloadCounterClausesPdf(
  overallRiskScore: string,
  summary: string,
  redFlags: ContractRedFlagItem[]
): void {
  const doc = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' });
  const pageWidth = doc.internal.pageSize.getWidth();
  const pageHeight = doc.internal.pageSize.getHeight();
  const margin = 20;
  const contentWidth = pageWidth - margin * 2;
  let y = 22;

  const checkBreak = (h: number) => {
    if (y + h > pageHeight - 20) {
      doc.addPage();
      y = 22;
    }
  };

  doc.setFillColor(15, 23, 42);
  doc.rect(margin, 14, contentWidth, 1.5, 'F');

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(16);
  doc.setTextColor(15, 23, 42);
  doc.text('CONTRACT RISK AUDIT & COUNTER-CLAUSES', margin, y);
  y += 7;

  doc.setFontSize(10);
  doc.setTextColor(180, 83, 9);
  doc.text(`Overall Assessment: ${overallRiskScore}`, margin, y);
  y += 7;

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(10);
  doc.setTextColor(51, 65, 85);
  const sumLines = doc.splitTextToSize(summary, contentWidth);
  doc.text(sumLines, margin, y);
  y += sumLines.length * 5 + 8;

  redFlags.forEach((flag, idx) => {
    checkBreak(42);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(11);
    doc.setTextColor(flag.severity === 'high' ? 185 : 180, flag.severity === 'high' ? 28 : 83, 28);
    doc.text(
      `${idx + 1}. [${flag.severity.toUpperCase()} RISK] ${flag.category}`,
      margin,
      y
    );
    y += 5.5;

    doc.setFont('times', 'italic');
    doc.setFontSize(9.5);
    doc.setTextColor(71, 85, 105);
    const exLines = doc.splitTextToSize(`Detected Clause: "${flag.clauseExcerpt}"`, contentWidth);
    doc.text(exLines, margin, y);
    y += exLines.length * 4.5 + 2;

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(9.5);
    doc.setTextColor(30, 41, 59);
    const expLines = doc.splitTextToSize(`Why It Is Risky: ${flag.explanation}`, contentWidth);
    doc.text(expLines, margin, y);
    y += expLines.length * 4.5 + 3;

    doc.setFont('helvetica', 'bold');
    doc.setFontSize(9.5);
    doc.setTextColor(6, 95, 70);
    const safeLines = doc.splitTextToSize(
      `Safer Counter-Clause: ${flag.saferCounterClause}`,
      contentWidth
    );
    checkBreak(safeLines.length * 4.5 + 8);
    doc.text(safeLines, margin, y);
    y += safeLines.length * 4.5 + 8;
  });

  doc.save('contract-risk-counter-clauses.pdf');
}
