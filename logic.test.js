import { filterEvenNumbers, filterEvenLines, filterFromJson } from './logic.js';

// ── filterEvenNumbers ─────────────────────────────────────────

test('returnează doar numerele pare din lista mixtă', () => {
    expect(filterEvenNumbers(['1', '2', '3', '4', '5', '6'])).toEqual([2, 4, 6]);
});

test('ignoră valorile care nu sunt numere', () => {
    expect(filterEvenNumbers(['2', 'abc', '10', 'xyz'])).toEqual([2, 10]);
});

test('returnează array gol dacă nu există numere pare', () => {
    expect(filterEvenNumbers(['1', '3', '5'])).toEqual([]);
});

test('acceptă numere deja de tip number (nu doar string)', () => {
    expect(filterEvenNumbers([2, 4, 7])).toEqual([2, 4]);
});

// ── filterEvenLines ───────────────────────────────────────────

test('returnează rândurile pare (2, 4, ...) dintr-un text', () => {
    const text = 'linia1\nlinia2\nlinia3\nlinia4';
    const { evenLines, totalLines } = filterEvenLines(text);
    expect(evenLines).toEqual(['linia2', 'linia4']);
    expect(totalLines).toBe(4);
});

test('ignoră rândurile goale la numărarea totalului', () => {
    const text = 'linia1\n\nlinia3\nlinia4\n';
    const { totalLines } = filterEvenLines(text);
    expect(totalLines).toBe(3);
});

// ── filterFromJson ────────────────────────────────────────────

test('filtrează numerele pare dintr-un JSON valid', () => {
    expect(filterFromJson('{"numbers":[1,2,3,4,5,6]}')).toEqual([2, 4, 6]);
});

test('returnează array gol la JSON invalid', () => {
    expect(filterFromJson('not-json')).toEqual([]);
});
