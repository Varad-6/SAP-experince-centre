const fs = require('fs');
const path = require('path');

function extractJpegsFromPdf(pdfPath, outDir) {
  if (!fs.existsSync(outDir)) fs.mkdirSync(outDir, { recursive: true });
  const buf = fs.readFileSync(pdfPath);
  console.log(`Extracting from ${pdfPath}...`);

  let count = 0;
  let pos = 0;

  // Search for JPEG markers FF D8 FF ... FF D9
  while (pos < buf.length - 4) {
    if (buf[pos] === 0xFF && buf[pos + 1] === 0xD8 && buf[pos + 2] === 0xFF) {
      // found JPEG start
      let endPos = pos + 2;
      while (endPos < buf.length - 1) {
        if (buf[endPos] === 0xFF && buf[endPos + 1] === 0xD9) {
          // found JPEG end
          break;
        }
        endPos++;
      }
      if (endPos < buf.length - 1) {
        const jpegBuf = buf.slice(pos, endPos + 2);
        // Only keep images larger than 10KB (ignore tiny icons)
        if (jpegBuf.length > 10000) {
          count++;
          const outName = path.join(outDir, `img_${count.toString().padStart(2, '0')}.jpg`);
          fs.writeFileSync(outName, jpegBuf);
          console.log(`  Saved ${outName} (${jpegBuf.length} bytes)`);
        }
        pos = endPos + 2;
      } else {
        pos += 2;
      }
    } else {
      pos++;
    }
  }
  console.log(`Total extracted from ${pdfPath}: ${count} images.`);
}

extractJpegsFromPdf('BTP/MDR.pdf', 'temp_inspect/mdr_images');
extractJpegsFromPdf('BTP/RECONLY 1.pdf', 'temp_inspect/reconly_images');
