const ts = require('typescript');
const fs = require('fs');
const path = require('path');

function walk(dir, out=[]) {
  for (const e of fs.readdirSync(dir, {withFileTypes:true})) {
    const p = path.join(dir, e.name);
    if (e.isDirectory()) walk(p, out);
    else if (/\.(tsx|ts)$/.test(e.name)) out.push(p);
  }
  return out;
}
function lits(file) {
  const src = fs.readFileSync(file, 'utf8');
  const sf = ts.createSourceFile(file, src, ts.ScriptTarget.Latest, true, file.endsWith('.tsx')?ts.ScriptKind.TSX:ts.ScriptKind.TS);
  const out = [];
  function visit(node) {
    if (ts.isStringLiteral(node) || ts.isNoSubstitutionTemplateLiteral(node)) {
      out.push(node.text);
    }
    ts.forEachChild(node, visit);
  }
  visit(sf);
  return out;
}
const map = {};
const files = walk('app').concat(walk('components')).concat(walk('utils'))
  .concat(['constants/copy.ts'], fs.readdirSync('constants').filter(f=>/Copy\.ts$/.test(f)).map(f=>'constants/'+f));
let compared=0, changed=0;
for (const f of files) {
  const backup = path.join('/tmp/zh/backup_src', f);
  if (!fs.existsSync(backup)) continue;
  const oldL = lits(backup);
  const newL = lits(f);
  compared++;
  if (oldL.length !== newL.length) { continue; }
  for (let i=0;i<oldL.length;i++) {
    if (oldL[i] !== newL[i] && oldL[i] && newL[i]) {
      map[oldL[i]] = newL[i];
      changed++;
    }
  }
}
fs.writeFileSync('/tmp/zh/ast_map.json', JSON.stringify(map, null, 0));
console.log('files compared', compared, 'mappings', Object.keys(map).length, 'changed lits', changed);
