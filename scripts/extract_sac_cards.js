const fs = require('fs');
const path = require('path');

function extractSections(xmlRelPath) {
  const xmlPath = path.join('temp_inspect', xmlRelPath, 'word', 'document.xml');
  if (!fs.existsSync(xmlPath)) return null;
  const content = fs.readFileSync(xmlPath, 'utf8');

  const pMatches = content.match(/<w:p[\s>][\s\S]*?<\/w:p>/g) || [];
  const paras = [];
  for (const p of pMatches) {
    const tMatches = p.match(/<w:t[^>]*>([\s\S]*?)<\/w:t>/g) || [];
    const text = tMatches.map(t => t.replace(/<[^>]+>/g, '')).join('').trim();
    if (text) paras.push(text);
  }
  return paras;
}

['Asset_Reliability_MRO_Dashboard_Documentation', 'O2C_Receivables_Intelligence_Dashboard_Documentation (2)', 'Procure_to_Pay_Documentation'].forEach(folder => {
  const paras = extractSections(folder);
  console.log(`\n======================================================`);
  console.log(`ANALYSIS: ${folder}`);
  console.log(`======================================================`);
  let currentCard = 'Intro';
  const cardMap = {};
  
  for (let i = 0; i < paras.length; i++) {
    const p = paras[i];
    const cardMatch = p.match(/Card\s*([1-6])\s*[–-]\s*(.*)/i);
    if (cardMatch) {
      currentCard = `Card ${cardMatch[1]}: ${cardMatch[2].trim()}`;
      if (!cardMap[currentCard]) cardMap[currentCard] = [];
    } else if (cardMap[currentCard]) {
      cardMap[currentCard].push(p);
    }
  }

  Object.keys(cardMap).forEach(c => {
    console.log(`\n>>> ${c} (${cardMap[c].length} paras)`);
    console.log(cardMap[c].slice(0, 5).join('\n'));
  });
});
