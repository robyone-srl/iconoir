import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import process from 'node:process';

const here = import.meta.dirname;
const root = path.join(here, '../..');
const dist = path.join(here, 'dist');
const plugin = path.join(dist, 'iconoir-picker');

const css = fs.readFileSync(path.join(root, 'css/iconoir.css'), 'utf8');

function listIcons(variant) {
  return fs
    .readdirSync(path.join(root, 'icons', variant))
    .filter((file) => file.endsWith('.svg'))
    .map((file) => path.basename(file, '.svg'))
    .sort();
}

const regular = listIcons('regular');
const solid = new Set(listIcons('solid'));

const missing = [
  ...regular,
  ...[...solid].map((name) => `${name}-solid`),
].filter((name) => !css.includes(`.iconoir-${name}::before{`));

if (missing.length) {
  throw new Error(
    `css/iconoir.css is outdated, run "pnpm run build css" first. Missing: ${missing.join(', ')}`,
  );
}

// The plugin prints these rules inside a <style> element.
if (/<\/style/i.test(css))
  throw new Error('css/iconoir.css contains "</style": check the SVG files.');

const metadata = new Map(
  [
    ...fs
      .readFileSync(path.join(root, 'iconoir.com/icons.csv'), 'utf8')
      .matchAll(/^"([^"]*)","([^"]*)","([^"]*)"/gm),
  ].map(([, name, category, tags]) => [name, [category, tags]]),
);

const icons = regular.map((name) => [
  name,
  ...(metadata.get(name) ?? ['Other', '']),
  solid.has(name) ? 1 : 0,
]);

fs.rmSync(dist, { recursive: true, force: true });
fs.cpSync(path.join(here, 'plugin'), plugin, { recursive: true });
fs.copyFileSync(path.join(here, 'LICENSE'), path.join(plugin, 'LICENSE'));
fs.writeFileSync(path.join(plugin, 'iconoir.css'), css);
fs.writeFileSync(path.join(plugin, 'icons.json'), JSON.stringify(icons));

// Iconoir version plus build date, so WordPress sees every rebuild as an update.
const { version } = JSON.parse(
  fs.readFileSync(path.join(root, 'package.json'), 'utf8'),
);

const date = new Date().toISOString().slice(0, 10).replaceAll('-', '');
const mainFile = path.join(plugin, 'iconoir-picker.php');

fs.writeFileSync(
  mainFile,
  fs
    .readFileSync(mainFile, 'utf8')
    .replace('Version: 0.0.0', `Version: ${version}.${date}`),
);

// Git writes the zip: no dependency, same result on every system.
const emptyTree = execFileSync('git', ['hash-object', '-t', 'tree', '--stdin'], {
  cwd: root,
  input: '',
  encoding: 'utf8',
}).trim();

const zip = path.join(dist, 'iconoir-picker.zip');

execFileSync(
  'git',
  [
    'archive',
    '--format=zip',
    `--output=${zip}`,
    '--prefix=iconoir-picker/',
    ...fs
      .readdirSync(plugin)
      .map((file) => `--add-file=${path.join(plugin, file)}`),
    emptyTree,
  ],
  { cwd: root },
);

process.stdout.write(`${icons.length + solid.size} icons, version ${version}.${date}\n${zip}\n`);
