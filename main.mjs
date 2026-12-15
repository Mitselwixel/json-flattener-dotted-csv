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

// Flatten one object into `pairs` as [columnName, renderedCell, ...],
// registering every column name the first time it appears anywhere.
function flatten(obj, prefix, pairs) {
  for (const key in obj) {
    const value = obj[key];
    const name = prefix === '' ? key : prefix + '.' + key;
    if (value !== null && typeof value === 'object') {
      if (Array.isArray(value)) {
        if (seen[name] === undefined) {
          seen[name] = 1;
          columns.push(name);
        }
        pairs.push(name, field(JSON.stringify(value)));
      } else {
        flatten(value, name, pairs);
      }
    } else {
      if (seen[name] === undefined) {
        seen[name] = 1;
        columns.push(name);
      }
      pairs.push(
        name,
        value === null
          ? ''
          : typeof value === 'string'
            ? field(value)
            : String(value),
      );
    }
  }
}

const inputName = readdirSync('/input')[0];
const rows = JSON.parse(readFileSync('/input/' + inputName, 'utf8'));

const flatRows = new Array(rows.length);
let totalCells = 0;
for (let i = 0; i < rows.length; i++) {
  const pairs = [];
  flatten(rows[i], '', pairs);
  flatRows[i] = pairs;
  totalCells += pairs.length / 2;
}

columns.sort();

const indexOfColumn = Object.create(null);
for (let i = 0; i < columns.length; i++) {
  indexOfColumn[columns[i]] = i;
  columns[i] = field(columns[i]);
}

const header = columns.join(',') + '\n';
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
      placed[k] = [indexOfColumn[pairs[j]], pairs[j + 1]];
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
      cells[indexOfColumn[pairs[j]]] = pairs[j + 1];
    }
    parts[i + 1] = cells.join(',') + '\n';
  }
  output = parts.join('');
}

writeFileSync('/output/' + inputName.replace(/\.in$/, '.out'), output);
