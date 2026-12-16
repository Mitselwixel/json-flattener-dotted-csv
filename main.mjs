// Fastest Nested JSON Flattener to Dotted CSV
// Reads the single JSON file in /input, flattens each row object into
// dotted column names, and writes the CSV table to /output.
// Arrays stay compact JSON text, null/missing cells are empty, the
// header is every column name in JavaScript's default string order,
// and a field is quoted exactly when it holds a comma, a double
// quote, a line feed or a carriage return (inner quotes doubled).
import { readFileSync, writeFileSync, readdirSync } from 'node:fs';

const NEEDS_QUOTE = /[,"\n\r]/;

// Quote one already-rendered cell or header name, but only if needed.
function field(text) {
  return NEEDS_QUOTE.test(text)
    ? '"' + text.replaceAll('"', '""') + '"'
    : text;
}

// Column bookkeeping: a prototype-free object so keys such as
// "__proto__" and "constructor" behave like any other name.
const seen = Object.create(null);
const columns = [];

// Flatten one object into `pairs` as [columnId, renderedCell, ...],
// where columnId is the column's registration index in `columns`.
// Registering every column name the first time it appears anywhere,
// and carrying the small integer id instead of the name, lets the
// row layout below place each cell through an integer remap array
// rather than a string-keyed hash lookup per cell.
function flatten(obj, prefix, pairs) {
  for (const key in obj) {
    const value = obj[key];
    const name = prefix === '' ? key : prefix + '.' + key;
    if (value !== null && typeof value === 'object') {
      if (Array.isArray(value)) {
        let id = seen[name];
        if (id === undefined) {
          id = columns.length;
          seen[name] = id;
          columns.push(name);
        }
        pairs.push(id, field(JSON.stringify(value)));
      } else {
        flatten(value, name, pairs);
      }
    } else {
      let id = seen[name];
      if (id === undefined) {
        id = columns.length;
        seen[name] = id;
        columns.push(name);
      }
      pairs.push(
        id,
        value === null
          ? ''
          : typeof value === 'string'
            ? field(value)
            : String(value),
      );
    }
  }
}

// The grader mounts /input and /output; grade-local's process driver
// hands the same directories over as environment variables instead.
const inputDir = process.env.MAKEFUN_INPUT_DIR || '/input';
const outputDir = process.env.MAKEFUN_OUTPUT_DIR || '/output';
const inputName = readdirSync(inputDir)[0];
const rows = JSON.parse(readFileSync(inputDir + '/' + inputName, 'utf8'));

const flatRows = new Array(rows.length);
let totalCells = 0;
for (let i = 0; i < rows.length; i++) {
  const pairs = [];
  flatten(rows[i], '', pairs);
  flatRows[i] = pairs;
  totalCells += pairs.length / 2;
}

// Sort a copy so `columns` stays in registration order; remap[id]
// is then the sorted position of the column registered as `id`,
// resolved with one hash lookup per column instead of per cell.
const sortedColumns = columns.slice().sort();
const indexOfColumn = Object.create(null);
for (let i = 0; i < sortedColumns.length; i++) {
  indexOfColumn[sortedColumns[i]] = i;
  sortedColumns[i] = field(sortedColumns[i]);
}
const remap = new Array(columns.length);
for (let i = 0; i < columns.length; i++) {
  remap[i] = indexOfColumn[columns[i]];
}

const header = sortedColumns.join(',') + '\n';
let output;

// Two ways to lay out a row. Normally one reusable cell array is
// filled, this row's cells are placed in it, and it is joined. But
// when the table is very wide and sparse (far more columns than a
// typical row has cells), filling and joining a mostly empty array
// per row costs more than sorting the row's few cells by column and
// emitting the comma gaps between them directly.
if (rows.length > 0 && columns.length > 64 * (totalCells / rows.length)) {
  const lastColumn = columns.length - 1;
  output = header;
  for (let i = 0; i < flatRows.length; i++) {
    const pairs = flatRows[i];
    const placed = new Array(pairs.length / 2);
    for (let j = 0, k = 0; j < pairs.length; j += 2, k++) {
      placed[k] = [remap[pairs[j]], pairs[j + 1]];
    }
    placed.sort((a, b) => a[0] - b[0]);
    let line = '';
    let previous = 0;
    for (let k = 0; k < placed.length; k++) {
      line += ','.repeat(placed[k][0] - previous) + placed[k][1];
      previous = placed[k][0];
    }
    output += line + ','.repeat(lastColumn - previous) + '\n';
  }
} else {
  const cells = new Array(columns.length);
  const parts = new Array(rows.length + 1);
  parts[0] = header;
  for (let i = 0; i < flatRows.length; i++) {
    cells.fill('');
    const pairs = flatRows[i];
    for (let j = 0; j < pairs.length; j += 2) {
      cells[remap[pairs[j]]] = pairs[j + 1];
    }
    parts[i + 1] = cells.join(',') + '\n';
  }
  output = parts.join('');
}

writeFileSync(outputDir + '/' + inputName.replace(/\.in$/, '.out'), output);
