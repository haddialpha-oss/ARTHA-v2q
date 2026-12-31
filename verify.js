// Simple try/catch balance check for saveKesiapanFaseSkor function
const fs = require('fs');
const content = fs.readFileSync('D:\\APP ADM GURU 2025\\ARTHA_V2q\\ArundaModules.gs', 'utf8');

// Find lines around saveKesiapanFaseSkor
const lines = content.split('\n');
let inFunc = false;
let tryCount = 0;
let catchCount = 0;
let braceCount = 0;
let lastTryLine = -1;

for (let i = 0; i < lines.length; i++) {
  const line = lines[i];
  if (line.includes('function saveKesiapanFaseSkor')) {
    inFunc = true;
  }
  if (inFunc) {
    // Count try and catch
    const tryMatches = line.match(/try\s*\{/g);
    if (tryMatches) tryCount += tryMatches.length;
    
    const catchMatches = line.match(/catch\s*\(/g);
    if (catchMatches) catchCount += catchMatches.length;
    
    // Count braces outside strings
    const outsideStringBraces = (line.match(/\{/g) || []).length - (line.match(/"[^"]*\{[^"]*"*/g) || []).length;
    braceCount += outsideStringBraces;
    
    const closeBraces = (line.match/\}/g) || []).length - (line.match/"[^"]*\}[^"]*"*/g) || []).length;
    braceCount -= closeBraces;
    
    if (tryCount > 0 || catchCount > 0) {
      lastTryLine = i + 1;
    }
    
    // Stop after function ends (next function or comment block)
    if (line && !line.startsWith(' ') && line.includes('/*') && i > 800) {
      // Might be end of function area
    }
  }
}

console.log('try count:', tryCount);
console.log('catch count:', catchCount);
console.log('brace net:', braceCount);
console.log('last relevant line:', lastTryLine);

if (tryCount === catchCount && braceCount === 0) {
  console.log('✅ BALANCED: try/catch balanced, braces balanced');
} else {
  console.log('❌ UNBALANCED');
}