const fs = require('fs');
const zlib = require('zlib');

function extractPdfText(pdfPath) {
  const buf = fs.readFileSync(pdfPath);
  console.log(`\n========================================`);
  console.log(`Parsing: ${pdfPath} (${buf.length} bytes)`);
  console.log(`========================================`);

  // Find all streams
  let textFound = [];
  const streamRegex = /stream[\r\n]+([\s\S]*?)[\r\n]+endstream/g;
  let match;

  // Also extract plain text inside parentheses (BT ... ET)
  const contentStr = buf.toString('latin1');
  const btRegex = /BT[\s\S]*?ET/g;
  let btMatch;
  while ((btMatch = btRegex.exec(contentStr)) !== null) {
    const textMatches = btMatch[0].match(/\((.*?)\)/g);
    if (textMatches) {
      const line = textMatches.map(t => t.slice(1, -1)).join(' ');
      if (line.trim().length > 3) textFound.push(line);
    }
  }

  // Also check compressed streams
  let offset = 0;
  while ((offset = buf.indexOf('stream', offset)) !== -1) {
    const start = offset + 6;
    // skip \r\n
    let dataStart = start;
    while (dataStart < buf.length && (buf[dataStart] === 10 || buf[dataStart] === 13)) dataStart++;
    const end = buf.indexOf('endstream', dataStart);
    if (end !== -1) {
      const slice = buf.slice(dataStart, end);
      try {
        const unzipped = zlib.inflateSync(slice).toString('utf-8');
        const strMatches = unzipped.match(/\((.*?)\)/g);
        if (strMatches) {
          const line = strMatches.map(t => t.slice(1, -1)).join(' ');
          if (line.trim().length > 3) textFound.push(line);
        }
        // Also look for TJ / Tj arrays
        const tjMatches = unzipped.match(/\[(.*?)\]\s*TJ/g);
        if (tjMatches) {
          tjMatches.forEach(tj => {
            const parts = tj.match(/\((.*?)\)/g);
            if (parts) {
              const line = parts.map(t => t.slice(1, -1)).join('');
              if (line.trim().length > 2) textFound.push(line);
            }
          });
        }
      } catch (e) {
        // not a zlib stream or image stream
      }
      offset = end + 9;
    } else {
      break;
    }
  }

  const unique = Array.from(new Set(textFound)).filter(t => !/^[0-9a-fA-F\s\/\\:\.\,\-_]+$/.test(t));
  console.log(`Found ${unique.length} text fragments.`);
  console.log(unique.slice(0, 40).join('\n'));
}

extractPdfText('BTP/MDR.pdf');
extractPdfText('BTP/RECONLY 1.pdf');
