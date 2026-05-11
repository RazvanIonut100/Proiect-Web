/**
 * Proiect: Tehnologii Web - Proiect 1
 * Studenți: Pricop Răzvan și Amarica Alexandra
 * Modul: Frontend – comunică cu backend-ul prin fetch()
 *
 * Toate calculele sunt făcute de server (backend/server.js).
 * Acest fișier doar trimite date și afișează răspunsul.
 */

const API_BASE = 'http://localhost:3000/api';

document.addEventListener('DOMContentLoaded', () => {
    const filterBtn      = document.getElementById('filterBtn');
    const inputField     = document.getElementById('numberInput');
    const fileInput      = document.getElementById('fileInput');
    const displayArea    = document.getElementById('resultArea');
    const clearBtn       = document.getElementById('clearHistoryBtn');

    // ── Istoric LocalStorage ──────────────────────────────────

    const updateHistoryUI = () => {
        const history = JSON.parse(localStorage.getItem('filterHistory')) || [];
        const tbody = document.getElementById('historyBody');
        if (!tbody) return;

        if (history.length === 0) {
            tbody.innerHTML = `<tr><td colspan="5">Nicio înregistrare.</td></tr>`;
            return;
        }

        tbody.innerHTML = history.map((item, index) => `
            <tr>
                <td>${history.length - index}</td>
                <td>${item.time}</td>
                <td>${item.source}</td>
                <td>${item.result}</td>
                <td class="status-${item.status === 'Reușită' ? 'ok' : 'fail'}">
                    ${item.status === 'Reușită' ? '✅ Reușită' : '❌ Eșuată'}
                </td>
            </tr>
        `).join('');
    };

    const saveToHistory = (sursa, rezultat, status) => {
        const history = JSON.parse(localStorage.getItem('filterHistory')) || [];
        history.unshift({
            time: new Date().toLocaleTimeString(),
            source: sursa,
            result: rezultat,
            status
        });
        localStorage.setItem('filterHistory', JSON.stringify(history.slice(0, 10)));
        updateHistoryUI();
    };

    updateHistoryUI();

    // ── Helpers UI ────────────────────────────────────────────

    const showError = (msg) => {
        displayArea.innerHTML = `
            <div class="msg-error">⚠️ ${msg}</div>`;
    };

    const showLoading = () => {
        displayArea.innerHTML = `<p class="loading">⏳ Se procesează...</p>`;
    };

    const buildStatsBox = (stats) =>
        `<div class="stats-box">
            ${stats.map(s => `
                <div class="stat-item">
                    <span class="stat-label">${s.label}</span>
                    <span class="stat-value ${s.cls || ''}">${s.value}</span>
                </div>`).join('')}
        </div>`;

    // ── FILTRARE MANUALĂ → POST /api/filter-manual ────────────

    filterBtn.addEventListener('click', async () => {
        const rawValue = inputField.value.trim();
        if (!rawValue) {
            showError('Scrieți numere în căsuța de sus pentru filtrare manuală!');
            return;
        }

        const numbers = rawValue.split(/\s+/).filter(x => x !== '');
        showLoading();

        try {
            const response = await fetch(`${API_BASE}/filter-manual`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ numbers })
            });

            const data = await response.json();

            if (!response.ok) {
                showError(data.error || 'Eroare server.');
                return;
            }

            const { evenNumbers, totalNumbers, evenCount } = data;
            const outputText = evenCount > 0 ? evenNumbers.join(' ') : 'Nu există numere pare.';

            displayArea.innerHTML = `
                <div class="msg-success-blue">
                    <p>✅ <strong>Rezultat Manual:</strong> ${outputText}</p>
                    ${buildStatsBox([
                        { label: 'Total numere introduse', value: totalNumbers },
                        { label: 'Numere pare găsite',     value: evenCount,               cls: 'stat-even' },
                        { label: 'Numere impare / invalide', value: totalNumbers - evenCount, cls: 'stat-odd' }
                    ])}
                </div>`;

            saveToHistory('Manual', `${evenCount} pare din ${totalNumbers}`,
                evenCount > 0 ? 'Reușită' : 'Eșuată');

        } catch (err) {
            showError('Nu s-a putut contacta serverul. Asigură-te că backend-ul rulează pe portul 3000.');
            console.error(err);
        }
    });

    // ── FILTRARE FIȘIER → POST /api/filter-file ───────────────

    fileInput.addEventListener('change', async (e) => {
        const file = e.target.files[0];
        if (!file) return;

        const fileName = file.name.toLowerCase();
        if (!fileName.endsWith('.txt') && file.type !== 'text/plain') {
            showError(`Fișier incompatibil: "${file.name}".<br>
                Sunt acceptate doar fișiere <strong>.txt</strong>.<br>
                Tip detectat: <code>${file.type || 'necunoscut'}</code>`);
            fileInput.value = '';
            return;
        }

        showLoading();

        const formData = new FormData();
        formData.append('file', file);

        try {
            const response = await fetch(`${API_BASE}/filter-file`, {
                method: 'POST',
                body: formData   // fără Content-Type manual; browser îl setează corect
            });

            const data = await response.json();

            if (!response.ok) {
                showError(data.error || 'Eroare server.');
                return;
            }

            const { fileName: name, evenLines, totalLines, evenCount } = data;
            const resultText = evenCount > 0
                ? evenLines.join(' | ')
                : 'Nu am găsit rânduri pare valide.';

            displayArea.innerHTML = `
                <div class="msg-success-green">
                    <p>📄 <strong>Rânduri pare din "${name}":</strong></p>
                    <code class="result-code">${resultText}</code>
                    ${buildStatsBox([
                        { label: 'Total rânduri nevide', value: totalLines },
                        { label: 'Rânduri pare găsite',  value: evenCount,              cls: 'stat-even' },
                        { label: 'Rânduri impare',        value: totalLines - evenCount, cls: 'stat-odd' }
                    ])}
                </div>`;

            saveToHistory('Fișier', `${evenCount} rânduri pare găsite`,
                evenCount > 0 ? 'Reușită' : 'Eșuată');

        } catch (err) {
            showError('Nu s-a putut contacta serverul. Asigură-te că backend-ul rulează pe portul 3000.');
            console.error(err);
        }
    });

    // ── ȘTERGERE ISTORIC ──────────────────────────────────────

    clearBtn.addEventListener('click', () => {
        localStorage.removeItem('filterHistory');
        updateHistoryUI();
        displayArea.innerHTML = '<p>Rezultatul va apărea aici...</p>';
    });
});
