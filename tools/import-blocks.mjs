// Orders every file's imports into named blocks — and a component's
// `imports: [...]` the same way. The standard:
//
//   // Globals              Angular itself: @angular/core, /common, /router, …
//   // Forms                @angular/forms
//   // Material             @angular/material
//   // CDK                  @angular/cdk
//   // Angular Components   this library, by its package name
//   // Library              every other package: rxjs, shiki, …
//   // Core                 shared services and utilities: a `core` folder
//   // Components           the library's own files, by path
//   // App                  the dev app's own files, by path
//
// In that order, a blank line between blocks, alphabetical by path inside
// one.
//
//   npm run imports         rewrites what is out of order, then formats
//   npm run imports:check   says what is, and fails — for CI
import { readFileSync, readdirSync, statSync, writeFileSync } from 'node:fs';
import { dirname, join, relative, resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';

import ts from 'typescript';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const source = join(root, 'src');
const BLOCKS = [
  'Globals',
  'Forms',
  'Material',
  'CDK',
  'Angular Components',
  'Library',
  'Core',
  'Components',
  'App',
];

/** The block an import belongs to: by its package, or — for a path — by
    where in the repository it leads. */
function blockOf(specifier, file) {
  if (!specifier.startsWith('.')) {
    if (specifier.startsWith('@angular/forms')) return 'Forms';
    if (specifier.startsWith('@angular/material')) return 'Material';
    if (specifier.startsWith('@angular/cdk')) return 'CDK';
    if (specifier.startsWith('@angular/')) return 'Globals';
    if (specifier.startsWith('@h-k-dev/angular-components')) return 'Angular Components';
    return 'Library';
  }
  const target = relative(source, resolve(dirname(file), specifier))
    .split(sep)
    .join('/');
  if (target.startsWith('components/core/') || target.startsWith('dev-app/src/app/core/')) {
    return 'Core';
  }
  return target.startsWith('components/') ? 'Components' : 'App';
}

/** The comments right above a node, without the block names this tool
    writes itself. */
function ownComments(text, node, sourceFile) {
  return (ts.getLeadingCommentRanges(text, node.getFullStart()) ?? [])
    .map((range) => text.slice(range.pos, range.end))
    .filter((comment) => !BLOCKS.includes(comment.replace(/^\/\/\s*/, '').trim()));
}

function rewrite(file) {
  const text = readFileSync(file, 'utf8');
  const sourceFile = ts.createSourceFile(file, text, ts.ScriptTarget.Latest, true);
  const imports = sourceFile.statements.filter(ts.isImportDeclaration);
  if (!imports.length) return false;
  if (imports.some((node, at) => sourceFile.statements[at] !== node)) {
    throw new Error(`${file}: imports are not all at the top`);
  }

  // What stands above the first import — a file's opening comment — stays.
  const header = ownComments(text, imports[0], sourceFile).join('\n');
  const blockOfName = new Map();
  const groups = new Map(BLOCKS.map((name) => [name, []]));
  imports.forEach((node, at) => {
    const specifier = node.moduleSpecifier.text;
    const block = blockOf(specifier, file);
    const comments = at ? ownComments(text, node, sourceFile) : [];
    groups.get(block).push({ specifier, code: [...comments, node.getText(sourceFile)].join('\n') });
    const clause = node.importClause;
    if (clause?.name) blockOfName.set(clause.name.text, block);
    const bindings = clause?.namedBindings;
    if (bindings && ts.isNamedImports(bindings)) {
      for (const element of bindings.elements) blockOfName.set(element.name.text, block);
    } else if (bindings) blockOfName.set(bindings.name.text, block);
  });

  const written = BLOCKS.filter((name) => groups.get(name).length)
    .map((name) => {
      const lines = groups
        .get(name)
        .sort((a, b) => (a.specifier < b.specifier ? -1 : a.specifier > b.specifier ? 1 : 0))
        .map((entry) => entry.code);
      return [`// ${name}`, ...lines].join('\n');
    })
    .join('\n\n');
  const last = imports[imports.length - 1];
  let rest = text.slice(last.getEnd());

  // A component's (or directive's) own `imports: [...]`, in the same blocks.
  const edits = [];
  const visit = (node) => {
    if (
      ts.isPropertyAssignment(node) &&
      node.name.getText(sourceFile) === 'imports' &&
      ts.isArrayLiteralExpression(node.initializer) &&
      node.initializer.elements.length &&
      ts.isDecorator(node.parent.parent.parent)
    ) {
      const byBlock = new Map(BLOCKS.map((name) => [name, []]));
      for (const element of node.initializer.elements) {
        const name = element.getText(sourceFile);
        // With the comment written above it, if any — but not a block's name.
        const code = text
          .slice(element.getFullStart(), element.getEnd())
          .split('\n')
          .filter((line) => !BLOCKS.some((block) => line.trim() === `// ${block}`))
          .join('\n')
          .trim();
        byBlock.get(blockOfName.get(name.split(/[.(]/)[0]) ?? 'App').push(code);
      }
      // Indented as prettier would: a second run changes nothing.
      const { character } = sourceFile.getLineAndCharacterOfPosition(node.getStart(sourceFile));
      const outer = ' '.repeat(character);
      const body = BLOCKS.filter((name) => byBlock.get(name).length)
        .map((name) =>
          [
            `// ${name}`,
            ...byBlock
              .get(name)
              .sort()
              .map((item) => `${item},`),
          ]
            .map((line) => `${outer}  ${line}`)
            .join('\n'),
        )
        .join('\n\n');
      edits.push({
        start: node.initializer.getStart(sourceFile) - last.getEnd(),
        end: node.initializer.getEnd() - last.getEnd(),
        code: `[\n${body}\n${outer}]`,
      });
    }
    ts.forEachChild(node, visit);
  };
  sourceFile.statements.filter((node) => !ts.isImportDeclaration(node)).forEach(visit);
  for (const edit of edits.sort((a, b) => b.start - a.start)) {
    rest = rest.slice(0, edit.start) + edit.code + rest.slice(edit.end);
  }

  const next = (header ? `${header}\n` : '') + written + rest;
  if (next === text) return false;
  if (!check) writeFileSync(file, next);
  return true;
}

function files(directory) {
  return readdirSync(directory).flatMap((name) => {
    const path = join(directory, name);
    if (statSync(path).isDirectory()) return files(path);
    return name.endsWith('.ts') && !name.endsWith('.d.ts') ? [path] : [];
  });
}

const check = process.argv.includes('--check');
const changed = files(source).filter(rewrite);
console.log(`import blocks: ${changed.length} file(s) ${check ? 'out of order' : 'rewritten'}`);
for (const file of changed) console.log(`  ${relative(root, file)}`);
if (check && changed.length) process.exit(1);
