const fs = require('fs');
const path = require('path');

const xml = fs.readFileSync(path.join(__dirname, 'docs', 'ref_docx', 'word', 'document.xml'), 'utf8');

const pRegex = /<w:p\b[^>]*>([\s\S]*?)<\/w:p>/g;
let match;
let pIndex = 0;
while ((match = pRegex.exec(xml)) !== null) {
  if (pIndex < 35) {
    const pXml = match[1];
    const text = pXml.replace(/<[^>]+>/g, '').trim();
    const draws = pXml.match(/r:embed="([^"]+)"/g) || [];
    console.log(`P${pIndex}: [${draws.join(',')}] ${text}`);
  }
  pIndex++;
}
