const { PDFParse } = require('pdf-parse');
const fs = require('fs');

async function analyze() {
  const parser = new PDFParse({ data: fs.readFileSync('PROJECT_REPORT.pdf') });
  const info = await parser.getText();
  console.log('Total pages:', info.total);
  const blankPages = [];
  const lowContentPages = [];

  for (let i = 1; i <= info.total; i++) {
    const pageObj = await parser.getPageText(i);
    const text = (pageObj && pageObj.text ? pageObj.text : '').trim();
    const len = text.length;
    const preview = text.substring(0, 70).replace(/\s+/g, ' ');
    console.log(`Page ${i.toString().padStart(2, ' ')}: [len: ${len.toString().padStart(4, ' ')}] | ${preview}`);
    if (len === 0) {
      blankPages.push(i);
    } else if (len < 120) {
      lowContentPages.push({ page: i, len, text });
    }
  }

  console.log('\n================ SUMMARY ================');
  console.log('Blank pages:', blankPages.length > 0 ? blankPages : 'NONE');
  console.log('Pages with < 120 chars:', lowContentPages.length > 0 ? lowContentPages : 'NONE');
}

analyze().catch(console.error);
