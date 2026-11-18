/**
 * Ga South Municipal Assembly - Commercial Proposal PDF Generator
 * Pure Node.js standard library - zero external dependencies.
 * Generates an executive, print-ready PDF-1.4 document.
 */
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

class SimplePdfDoc {
  constructor() {
    this.pages = [];
    this.currentPage = null;
    this.pageWidth = 595.28; // A4 width in pt
    this.pageHeight = 841.89; // A4 height in pt
    this.margin = 50;
    this.contentWidth = this.pageWidth - (this.margin * 2);
    this.cursorY = 0;
    this.pageNumber = 0;
  }

  addPage() {
    this.pageNumber++;
    this.currentPage = {
      number: this.pageNumber,
      commands: [],
    };
    this.pages.push(this.currentPage);
    this.cursorY = this.pageHeight - this.margin - 10;
    this.drawPageHeaderFooter();
  }

  drawPageHeaderFooter() {
    if (this.pageNumber === 1) return; // Skip cover header

    // Top Header line
    this.currentPage.commands.push(
      `0.5 w 0.7 0.7 0.7 RG`,
      `${this.margin} ${this.pageHeight - 40} m ${this.pageWidth - this.margin} ${this.pageHeight - 40} l S`,
      `BT /F1 8 Tf 0.4 0.4 0.4 rg ${this.margin} ${this.pageHeight - 34} Td (GA SOUTH MUNICIPAL ASSEMBLY | COMMERCIAL & TECHNICAL PROPOSAL) Tj ET`,
      `0.5 w 0.7 0.7 0.7 RG`,
      `${this.margin} 45 m ${this.pageWidth - this.margin} 45 l S`,
      `BT /F1 8 Tf 0.4 0.4 0.4 rg ${this.pageWidth - this.margin - 50} 32 Td (Page ${this.pageNumber}) Tj ET`,
      `BT /F1 8 Tf 0.4 0.4 0.4 rg ${this.margin} 32 Td (CONFIDENTIAL - MMDA REVENUE CADASTRE SYSTEM) Tj ET`
    );
  }

  ensureSpace(neededPt) {
    if (this.cursorY - neededPt < this.margin + 50) {
      this.addPage();
    }
  }

  addTitle(text) {
    this.ensureSpace(40);
    const escaped = text.replace(/\\/g, '\\\\').replace(/\(/g, '\\(').replace(/\)/g, '\\)');
    this.currentPage.commands.push(
      `BT /F2 18 Tf 0.1 0.2 0.4 rg ${this.margin} ${this.cursorY} Td (${escaped}) Tj ET`
    );
    this.cursorY -= 26;
  }

  addHeading1(text) {
    this.ensureSpace(32);
    const escaped = text.replace(/\\/g, '\\\\').replace(/\(/g, '\\)').replace(/\)/g, '\\)');
    this.currentPage.commands.push(
      `0.75 w 0.2 0.35 0.65 RG`,
      `${this.margin} ${this.cursorY - 4} m ${this.pageWidth - this.margin} ${this.cursorY - 4} l S`,
      `BT /F2 13 Tf 0.12 0.24 0.45 rg ${this.margin} ${this.cursorY} Td (${escaped}) Tj ET`
    );
    this.cursorY -= 22;
  }

  addHeading2(text) {
    this.ensureSpace(24);
    const escaped = text.replace(/\\/g, '\\\\').replace(/\(/g, '\\(').replace(/\)/g, '\\)');
    this.currentPage.commands.push(
      `BT /F2 11 Tf 0.2 0.25 0.35 rg ${this.margin} ${this.cursorY} Td (${escaped}) Tj ET`
    );
    this.cursorY -= 17;
  }

  addParagraph(text, isBold = false) {
    const font = isBold ? '/F2' : '/F1';
    const fontSize = 9.5;
    const lineHeight = 13.5;
    const words = text.split(' ');
    let line = '';

    words.forEach((word) => {
      const testLine = line ? `${line} ${word}` : word;
      // Rough width estimate: ~5.2 pt per character for 9.5pt font
      if (testLine.length * 5.1 > this.contentWidth) {
        this.ensureSpace(lineHeight);
        const escaped = line.replace(/\\/g, '\\\\').replace(/\(/g, '\\(').replace(/\)/g, '\\)');
        this.currentPage.commands.push(
          `BT ${font} ${fontSize} Tf 0.15 0.15 0.15 rg ${this.margin} ${this.cursorY} Td (${escaped}) Tj ET`
        );
        this.cursorY -= lineHeight;
        line = word;
      } else {
        line = testLine;
      }
    });

    if (line) {
      this.ensureSpace(lineHeight);
      const escaped = line.replace(/\\/g, '\\\\').replace(/\(/g, '\\(').replace(/\)/g, '\\)');
      this.currentPage.commands.push(
        `BT ${font} ${fontSize} Tf 0.15 0.15 0.15 rg ${this.margin} ${this.cursorY} Td (${escaped}) Tj ET`
      );
      this.cursorY -= lineHeight;
    }

    this.cursorY -= 4; // spacing after paragraph
  }

  addBullet(text, boldPrefix = '') {
    const fontSize = 9.5;
    const lineHeight = 13.5;
    this.ensureSpace(lineHeight + 2);

    const bulletSymbol = '- ';
    const fullText = boldPrefix ? `${boldPrefix}: ${text}` : text;
    const words = fullText.split(' ');
    let line = '';
    let isFirstLine = true;

    words.forEach((word) => {
      const testLine = line ? `${line} ${word}` : word;
      const maxW = isFirstLine ? this.contentWidth - 14 : this.contentWidth - 14;

      if (testLine.length * 5.1 > maxW) {
        this.ensureSpace(lineHeight);
        const escaped = line.replace(/\\/g, '\\\\').replace(/\(/g, '\\(').replace(/\)/g, '\\)');
        const indent = isFirstLine ? this.margin : this.margin + 12;
        const prefix = isFirstLine ? '(•  ' : '(';
        this.currentPage.commands.push(
          `BT /F1 ${fontSize} Tf 0.2 0.2 0.2 rg ${indent} ${this.cursorY} Td ${prefix}${escaped}) Tj ET`
        );
        this.cursorY -= lineHeight;
        line = word;
        isFirstLine = false;
      } else {
        line = testLine;
      }
    });

    if (line) {
      this.ensureSpace(lineHeight);
      const escaped = line.replace(/\\/g, '\\\\').replace(/\(/g, '\\(').replace(/\)/g, '\\)');
      const indent = isFirstLine ? this.margin : this.margin + 12;
      const prefix = isFirstLine ? '(•  ' : '(';
      this.currentPage.commands.push(
        `BT /F1 ${fontSize} Tf 0.2 0.2 0.2 rg ${indent} ${this.cursorY} Td ${prefix}${escaped}) Tj ET`
      );
      this.cursorY -= lineHeight;
    }
  }

  addTable(headers, rows, colWidths) {
    const rowHeight = 18;
    const totalTableHeight = (rows.length + 1) * rowHeight + 10;
    this.ensureSpace(Math.min(totalTableHeight, 80));

    // Header Background
    const tableTop = this.cursorY;
    this.currentPage.commands.push(
      `0.15 0.25 0.45 rg`,
      `${this.margin} ${tableTop - 14} ${this.contentWidth} 16 re f`
    );

    // Header Text
    let currentX = this.margin + 6;
    headers.forEach((h, idx) => {
      const escaped = h.replace(/\\/g, '\\\\').replace(/\(/g, '\\(').replace(/\)/g, '\\)');
      this.currentPage.commands.push(
        `BT /F2 8.5 Tf 1 1 1 rg ${currentX} ${tableTop - 10} Td (${escaped}) Tj ET`
      );
      currentX += colWidths[idx];
    });

    this.cursorY -= 16;

    // Rows
    rows.forEach((row, rIdx) => {
      this.ensureSpace(rowHeight);
      const isAlt = rIdx % 2 === 1;

      if (isAlt) {
        this.currentPage.commands.push(
          `0.96 0.97 0.98 rg`,
          `${this.margin} ${this.cursorY - 12} ${this.contentWidth} ${rowHeight} re f`
        );
      }

      // Border line under row
      this.currentPage.commands.push(
        `0.25 w 0.85 0.85 0.85 RG`,
        `${this.margin} ${this.cursorY - 12} m ${this.pageWidth - this.margin} ${this.cursorY - 12} l S`
      );

      let x = this.margin + 6;
      row.forEach((cell, cIdx) => {
        const escaped = String(cell).replace(/\\/g, '\\\\').replace(/\(/g, '\\(').replace(/\)/g, '\\)');
        this.currentPage.commands.push(
          `BT /F1 8 Tf 0.15 0.15 0.15 rg ${x} ${this.cursorY - 8} Td (${escaped}) Tj ET`
        );
        x += colWidths[cIdx];
      });

      this.cursorY -= rowHeight;
    });

    this.cursorY -= 8;
  }

  addCoverBox(meta) {
    this.ensureSpace(180);
    this.currentPage.commands.push(
      `0.94 0.96 0.99 rg`,
      `${this.margin} ${this.cursorY - 130} ${this.contentWidth} 140 re f`,
      `1 w 0.25 0.45 0.75 RG`,
      `${this.margin} ${this.cursorY - 130} ${this.contentWidth} 140 re S`
    );

    const startY = this.cursorY - 16;
    let y = startY;
    meta.forEach(([k, v]) => {
      this.currentPage.commands.push(
        `BT /F2 8.5 Tf 0.2 0.3 0.5 rg ${this.margin + 12} ${y} Td (${k}:) Tj ET`,
        `BT /F1 8.5 Tf 0.1 0.1 0.1 rg ${this.margin + 120} ${y} Td (${v}) Tj ET`
      );
      y -= 16;
    });

    this.cursorY -= 150;
  }

  buildPdf() {
    let output = '%PDF-1.4\n';
    const objectOffsets = [];

    const addObject = (content) => {
      objectOffsets.push(output.length);
      output += content + '\n';
    };

    // 1: Catalog
    addObject(`1 0 obj\n<< /Type /Catalog /Pages 2 0 R >>\nendobj`);

    // 2: Pages container (forward reference, populated later)
    const pageObjIds = this.pages.map((_, idx) => idx + 4);
    const pagesRefs = pageObjIds.map((id) => `${id} 0 R`).join(' ');
    addObject(`2 0 obj\n<< /Type /Pages /Kids [${pagesRefs}] /Count ${this.pages.length} >>\nendobj`);

    // 3: Fonts (F1=Helvetica, F2=Helvetica-Bold)
    addObject(
      `3 0 obj\n<< /Font << /F1 << /Type /Font /Subtype /Type1 /BaseFont /Helvetica >> /F2 << /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold >> >> >>\nendobj`
    );

    // Page objects & Content Streams
    this.pages.forEach((page, idx) => {
      const pageObjId = idx + 4;
      const contentObjId = pageObjId + this.pages.length;

      // Page Object
      addObject(
        `${pageObjId} 0 obj\n<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${this.pageWidth} ${this.pageHeight}] /Contents ${contentObjId} 0 R /Resources 3 0 R >>\nendobj`
      );
    });

    this.pages.forEach((page, idx) => {
      const pageObjId = idx + 4;
      const contentObjId = pageObjId + this.pages.length;
      const streamContent = page.commands.join('\n');
      const streamLength = Buffer.byteLength(streamContent, 'utf8');

      addObject(
        `${contentObjId} 0 obj\n<< /Length ${streamLength} >>\nstream\n${streamContent}\nendstream\nendobj`
      );
    });

    // Cross Reference Table
    const startXref = output.length;
    const totalObjects = 3 + (this.pages.length * 2);
    output += `xref\n0 ${totalObjects + 1}\n0000000000 65535 f \n`;

    objectOffsets.forEach((offset) => {
      output += `${String(offset).padStart(10, '0')} 00000 n \n`;
    });

    output += `trailer\n<< /Size ${totalObjects + 1} /Root 1 0 R >>\nstartxref\n${startXref}\n%%EOF`;
    return Buffer.from(output, 'utf8');
  }
}

// ─────────────────────────────────────────────────────────────────────────────
// Build the Ga South Proposal Document
// ─────────────────────────────────────────────────────────────────────────────
console.log('Generating Ga South Commercial Proposal PDF...');
const doc = new SimplePdfDoc();

// ── PAGE 1: COVER & EXECUTIVE SUMMARY ───────────────────────────────────────
doc.addPage();
doc.addTitle('COMMERCIAL & TECHNICAL PROPOSAL');
doc.addHeading2('Enterprise Revenue Mobilization, Property Cadastre & Field GPS Geocoding System');

doc.addCoverBox([
  ['PROJECT TITLE', 'Automated Digital Cadastre, Field GPS Capture & Revenue Mobilization System'],
  ['SUBMITTED TO', 'The Municipal Chief Executive (MCE) & Municipal Coordinating Director (MCD)'],
  ['CLIENT INSTITUTION', 'Ga South Municipal Assembly (GSMA), Ngleshie Amanfro, Greater Accra'],
  ['PREPARED BY', 'Lead Technical Consultant & Systems Architecture Team'],
  ['DATE / STATUS', 'November 2026 | Official Commercial Proposal (v1.0)'],
  ['LIVE APPLICATION', 'https://gasouth-data-app.onrender.com'],
]);

doc.addHeading1('1. Executive Summary & Problem Statement');
doc.addParagraph(
  'Ga South Municipal Assembly (GSMA) oversees one of the fastest-growing peri-urban economic corridors in the Greater Accra Region, encompassing bustling commercial hubs such as Ngleshie Amanfro, Galilea Market, Bortianor, Tuba, Broadcasting, Kokrobite, and Ashalaja.'
);
doc.addParagraph(
  'Despite this rapid economic expansion, municipal revenue mobilization across Ghanaian assemblies historically suffers from systemic bottlenecks: unmapped taxable assets, revenue leakage from paper receipt books, duplicate billings, and the inability to verify whether field revenue collectors physically inspect assigned properties.'
);
doc.addParagraph(
  'To eliminate these bottlenecks, we engineered and successfully piloted the Ga South Municipal Data Collection & Revenue Cadastre System (DCS). This production-grade digital platform integrates modern geospatial intelligence (PostGIS) with municipal ledger workflows to expand internally generated funds (IGF) while providing complete management transparency.'
);

doc.addHeading1('2. Proven Results from Live Pilot Deployment');
doc.addBullet('2,371+ Active Records: Complete digital migration of ratepayer properties and commercial accounts.', 'Verified Cadastre');
doc.addBullet('100% Duplicate Free: Strict 3-tier validation engine maintaining zero duplicate bill numbers.', 'Integrity Engine');
doc.addBullet('12 Municipal Zones Geofenced: Automated boundary containment and collector allocation.', 'Zonal Geofencing');
doc.addBullet('Offline-First Mobile PWA: Continuous collection in remote zones with photo watermarking.', 'Zero Data Loss');
doc.addBullet('Supervisor Route Tracer: Step-by-step route auditing tracking officer distance, stops, and pace.', 'Audit Verification');

// ── PAGE 2: TECHNICAL MODULES & DELIVERABLES ────────────────────────────────
doc.addPage();
doc.addHeading1('3. Scope of Technical Modules');

doc.addHeading2('Module 1: Mobile Field Cadastre PWA (Field Officers)');
doc.addBullet('Native IndexedDB offline caching allows continuous surveys with zero cellular connectivity.', 'Offline Operation');
doc.addBullet('Non-repudiable photographic proof with coordinates, accuracy, and timestamp burnt into pixels.', 'Camera Watermark');
doc.addBullet('Continuous satellite GPS tracking ensuring high-precision coordinates before position lock.', 'Satellite Warmup');
doc.addBullet('Direct coordinate typing allowing officers to jump pins directly to known cadastral markers.', 'Manual Coordinate Pin');

doc.addHeading2('Module 2: Anti-Duplicate & Idempotent Sync Engine');
doc.addBullet('Device-generated UUID tokens prevent double-submissions caused by cellular network timeouts.', 'Idempotent Token');
doc.addBullet('Enforces unique bill numbers and automatically enriches imported drafts with live GPS.', 'Draft Auto-Merge');
doc.addBullet('Spatial Proximity scans 25m radius with trigram fuzzy name checks to prevent officer collisions.', 'Spatial Proximity');

doc.addHeading2('Module 3: Field Route Tracer & Spatial Auditing (Supervisors)');
doc.addBullet('Traces daily collector paths with Haversine distance, active time span, and average speed (km/h).', 'Route Telemetry');
doc.addBullet('Visual Start and End landmark badges with clickable stop-by-stop photo audit popups.', 'Visual Route Pins');

doc.addHeading2('Module 4: Valuation, Ledger & Review Portal (Budget Directorate)');
doc.addBullet('Multi-tier governance: Collector (Draft) -> Supervisor (Review) -> Budget Director (Approval).', 'Workflow Security');
doc.addBullet('Configures fee-fixing tariffs, rateable values, arrears, and collectible fees prior to approval.', 'Rate Valuation');

doc.addHeading2('Module 5: Executive Business Intelligence & GIS Explorer (MCE / MCD / MFO)');
doc.addBullet('Interactive high-resolution Google Satellite Hybrid and Street maps with 3D tilt perspective.', 'Interactive Map');
doc.addBullet('Real-time tracking of revenue targets vs. actuals across all 12 municipal administrative zones.', 'Revenue Analytics');

doc.addHeading2('Module 6: Enterprise Interoperability & ZebraRMS Export');
doc.addBullet('Standard 43-column CSV/Excel export compatible with national local-government billing databases.', 'ZebraRMS Integration');
doc.addBullet('Comprehensive municipal ledger export containing bill IDs, rateable values, and coordinates.', 'Financial Ledger');

// ── PAGE 3: FINANCIAL PROPOSAL & PRICING MODELS ─────────────────────────────
doc.addPage();
doc.addHeading1('4. Commercial & Financial Proposal');
doc.addParagraph(
  'To align with Ghanaian public procurement standards (Public Procurement Act, Act 663 as amended by Act 914) and MMDA composite budgeting guidelines, we present three flexible pricing options:'
);

doc.addHeading2('OPTION A: Outright Enterprise License & Implementation (Recommended)');
doc.addParagraph(
  'Recommended for Assemblies seeking full institutional asset ownership funded through DACF or IGF capital expenditure votes. Includes Year 1 cloud hosting, complete training, and lifetime system license.'
);

doc.addTable(
  ['Item', 'Deliverable Description', 'Amount (GHS)'],
  [
    ['1.0', 'Enterprise Software License & Assembly Customization (6 Modules, Unlimited Users)', 'GHS 95,000'],
    ['2.0', 'Legacy Data Cleansing, Geocoding & Migration of 2,371+ Billing Accounts', 'GHS 20,000'],
    ['3.0', 'Field Officer Training, Supervisor Workshops & Bound Manual Deliverables', 'GHS 15,000'],
    ['TOTAL', 'TOTAL INITIAL CAPITAL INVESTMENT (CapEx)', 'GHS 130,000'],
    ['SLA', 'Annual Service Level Agreement, Dedicated Cloud Hosting & Backups (From Year 2)', 'GHS 28,000 / yr'],
  ],
  [50, 320, 125]
);

doc.addHeading2('OPTION B: Annual Managed Service / SaaS Subscription');
doc.addParagraph(
  'Best for operational expenditure (OpEx) funded directly from the Assembly recurrent IGF budget.'
);
doc.addBullet('Annual Subscription Fee: GHS 96,000 / year (Equivalent to GHS 8,000 / month billed annually).', 'Annual Retainer');
doc.addBullet('Includes dedicated cloud hosting (Render), PostgreSQL PostGIS database, updates, and ongoing support.', 'All-Inclusive');
doc.addBullet('Zero setup fee; legacy database cleansing and initial officer onboarding included.', 'Zero Setup');

doc.addHeading2('OPTION C: Public-Private Partnership (Setup + Performance Commission)');
doc.addParagraph(
  'Low-barrier performance model where ongoing costs are linked directly to mobilized revenue expansion.'
);
doc.addBullet('Initial Mobilization & Deployment Fee: GHS 45,000 (one-off).', 'Mobilization');
doc.addBullet('Performance Commission: 4.5% of verified incremental IGF mobilized through the cadastre system.', 'Commission');

// ── PAGE 4: PAYMENT SCHEDULE & SIGNATURES ───────────────────────────────────
doc.addPage();
doc.addHeading1('5. Milestone-Based Payment Schedule (For Option A)');
doc.addParagraph(
  'To ensure complete public sector accountability, all disbursements are tied directly to verified operational milestones:'
);

doc.addTable(
  ['Milestone', 'Operational Trigger & Deliverable', 'Percent', 'Amount (GHS)'],
  [
    ['1.0', 'Contract Signing, Mobilization & Infrastructure Allocation', '40%', 'GHS 52,000'],
    ['2.0', 'Collector Training, Zone Boundary Setup & Field Rollout', '40%', 'GHS 52,000'],
    ['3.0', '30-Day Live UAT, Full Sign-off & Institutional Handover', '20%', 'GHS 26,000'],
    ['TOTAL', 'Complete Contract Value', '100%', 'GHS 130,000'],
  ],
  [65, 260, 65, 105]
);

doc.addHeading1('6. Service Level Agreement (SLA) & Guarantees');
doc.addBullet('12-Month Defect Warranty: Comprehensive technical support and bug fixes at zero additional cost.', 'Defect Warranty');
doc.addBullet('99.9% Uptime Guarantee: Multi-region cloud servers with continuous monitoring and zero data loss.', 'High Availability');
doc.addBullet('Daily Disaster Recovery: Automated encrypted database backups stored securely off-site.', 'Encrypted Backups');
doc.addBullet('4-Hour SLA Response: Dedicated technical escalation channel for all municipal field operations.', 'Rapid Support');

doc.addHeading1('7. Institutional Acceptance & Signatures');
doc.addParagraph(
  'By signing below, the parties confirm formal acceptance of the technical scope, commercial terms, and implementation schedule.'
);

doc.addParagraph('FOR GA SOUTH MUNICIPAL ASSEMBLY (GSMA):', true);
doc.addParagraph('Hon. Municipal Chief Executive (MCE): _______________________  Date: ________________');
doc.addParagraph('Municipal Coordinating Director (MCD): ____________________  Date: ________________');
doc.addParagraph('Municipal Finance Officer (MFO): __________________________  Date: ________________');

doc.cursorY -= 8;
doc.addParagraph('FOR TECHNICAL CONSULTANCY & SYSTEMS ARCHITECTURE TEAM:', true);
doc.addParagraph('Lead Systems Architect / Technical Consultant: ______________  Date: ________________');

// Write out the PDF to docs/GSMA_Commercial_Proposal.pdf
const outPath = path.resolve(__dirname, '../../docs/GSMA_Commercial_Proposal.pdf');
const pdfBuffer = doc.buildPdf();
fs.writeFileSync(outPath, pdfBuffer);

const stats = fs.statSync(outPath);
console.log(`✅ Successfully generated: ${outPath} (${Math.round(stats.size / 1024)} KB, ${doc.pages.length} pages)`);
