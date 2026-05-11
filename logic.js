/**
 * Proiect: Tehnologii Web - Proiect 1
 * Studenți: Pricop Răzvan și Amarica Alexandra
 * Modul: Logica de procesare a datelor (Backend)
 */

/**
 * FUNCȚIA DE BAZĂ: Filtrează numerele pare dintr-un tablou.
 * Constrângere: Algoritm propriu, fără .filter().
 */
export function filterEvenNumbers(inputArray) {
    const evenNumbers = [];
    for (let i = 0; i < inputArray.length; i++) {
        const num = parseInt(inputArray[i], 10);
        if (!isNaN(num) && num % 2 === 0) {
            evenNumbers.push(num);
        }
    }
    return evenNumbers;
}

/**
 * Filtrare rânduri pare dintr-un conținut text (fișier).
 * Returnează rândurile cu index par (2, 4, 6...).
 */
export function filterEvenLines(textContent) {
    const lines = textContent.split(/\r?\n/);
    const evenLines = [];
    for (let i = 0; i < lines.length; i++) {
        if ((i + 1) % 2 === 0 && lines[i].trim() !== '') {
            evenLines.push(lines[i].trim());
        }
    }
    const totalLines = lines.filter(l => l.trim() !== '').length;
    return { evenLines, totalLines };
}

/**
 * Filtrare dintr-un obiect JSON.
 * Format așteptat: {"numbers": [1, 2, 3, 4]}
 */
export function filterFromJson(jsonString) {
    try {
        const data = JSON.parse(jsonString);
        if (data && Array.isArray(data.numbers)) {
            return filterEvenNumbers(data.numbers);
        }
        return [];
    } catch (e) {
        console.error('Format JSON invalid pentru filtrare');
        return [];
    }
}
