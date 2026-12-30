const fs = require('fs');
const path = require('path');

function extractDocx(docxPath) {
  // Read word/document.xml from temp_inspect
  const baseName = path.basename(docxPath, '.docx');
  const xmlPath = path.join('temp_inspect', baseName, 'word', 'document.xml');
  if (!fs.existsSync(xmlPath)) return null;
  const content = fs.readFileSync(xmlPath, 'utf8');

  // Extract paragraphs
  const pMatches = content.match(/<w:p[\s>][\s\S]*?<\/w:p>/g) || [];
  const paras = [];
  for (const p of pMatches) {
    const tMatches = p.match(/<w:t[^>]*>([\s\S]*?)<\/w:t>/g) || [];
    const text = tMatches.map(t => t.replace(/<[^>]+>/g, '')).join('').trim();
    if (text) paras.push(text);
  }
  return paras;
}

const docs = [
  'SAC/Asset_Reliability_MRO_Dashboard_Documentation.docx',
  'SAC/O2C_Receivables_Intelligence_Dashboard_Documentation (2).docx',
  'SAC/Procure_to_Pay_Documentation.docx',
  'SAC/Revenue Analytics.docx'
];

docs.forEach(d => {
  const paras = extractDocx(d);
  if (!paras) {
    console.log('Could not find extracted XML for', d);
    return;
  }
  console.log(`\n======================================================`);
  console.log(`DOC: ${path.basename(d)} (${paras.length} paragraphs)`);
  console.log(`======================================================`);
  
  // Find paragraphs mentioning Card 1, Card 2, Card 3, Card 4, Card 5, Card 6
  paras.forEach((p, idx) => {
    if (/Card\s*[1-6]/i.test(p) || /^(Executive Summary|Business Problem|KPI|Key KPIs|Solution Approach)/i.test(p)) {
      console.log(`[P${idx}]:`, p.slice(0, 120));
    }
  });
});
