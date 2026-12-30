const fs = require('fs');
const path = require('path');

function readXmlText(filePath) {
  if (!fs.existsSync(filePath)) return '';
  const content = fs.readFileSync(filePath, 'utf8');
  // Match <w:t> for docx or <a:t> for pptx
  const matches = content.match(/<[wa]:t[^>]*>([\s\S]*?)<\/[wa]:t>/g) || [];
  return matches.map(m => m.replace(/<[^>]+>/g, '')).join(' ');
}

// 1. Revenue Analytics
console.log('=== REVENUE ANALYTICS ===');
const revText = readXmlText('temp_inspect/Revenue Analytics/word/document.xml');
console.log(revText);

// 2. Asset Reliability MRO
console.log('\n=== ASSET RELIABILITY MRO ===');
const mroText = readXmlText('temp_inspect/Asset_Reliability_MRO_Dashboard_Documentation/word/document.xml');
// print first 2000 chars and headings
const mroParas = mroText.split(/(?=Card \d|Overview|Business Problem|KPI|Data Sources|Drill-Down|Insights)/i);
mroParas.slice(0, 10).forEach(p => console.log('--- SECTION --- \n', p.slice(0, 300)));

// 3. Procure to Pay
console.log('\n=== PROCURE TO PAY ===');
const p2pText = readXmlText('temp_inspect/Procure_to_Pay_Documentation/word/document.xml');
const p2pParas = p2pText.split(/(?=Card \d|Executive Summary|Business Questions|KPIs|Perspective)/i);
p2pParas.slice(0, 10).forEach(p => console.log('--- SECTION --- \n', p.slice(0, 300)));

// 4. O2C Receivables Intelligence
console.log('\n=== O2C RECEIVABLES INTELLIGENCE ===');
const o2cText = readXmlText('temp_inspect/O2C_Receivables_Intelligence_Dashboard_Documentation (2)/word/document.xml');
const o2cParas = o2cText.split(/(?=Card \d|Dashboard Overview|Business Problem|KPIs|Perspective)/i);
o2cParas.slice(0, 10).forEach(p => console.log('--- SECTION --- \n', p.slice(0, 300)));
