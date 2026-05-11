/**
 * Proiect: Tehnologii Web - Proiect 1
 * Studenți: Pricop Răzvan și Amarica Alexandra
 * Modul: Server Express (Backend API)
 *
 * Pornire: node backend/server.js
 * API rulează pe: http://localhost:3000
 */

import express from 'express';
import multer from 'multer';
import cors from 'cors';
import { filterEvenNumbers, filterEvenLines } from './logic.js';

const app = express();
const PORT = 3000;

// ── Middleware ────────────────────────────────────────────────
app.use(cors());                        // permite cereri din frontend
app.use(express.json());                // parsează body JSON
app.use(express.static('../frontend')); // servește fișierele frontend

// multer: fișiere în memorie (fără a le scrie pe disc)
const storage = multer.memoryStorage();
const upload = multer({
    storage,
    limits: { fileSize: 1 * 1024 * 1024 }, // max 1 MB
    fileFilter: (_req, file, cb) => {
        if (file.mimetype === 'text/plain' || file.originalname.endsWith('.txt')) {
            cb(null, true);
        } else {
            cb(new Error('Sunt acceptate doar fișiere .txt'));
        }
    }
});

// ── Rute API ─────────────────────────────────────────────────

/**
 * POST /api/filter-manual
 * Body: { "numbers": ["1", "2", "3"] }
 * Response: { evenNumbers, totalNumbers, evenCount }
 */
app.post('/api/filter-manual', (req, res) => {
    const { numbers } = req.body;

    if (!numbers || !Array.isArray(numbers) || numbers.length === 0) {
        return res.status(400).json({ error: 'Trimite un array "numbers" nevid.' });
    }

    const evenNumbers = filterEvenNumbers(numbers);

    res.json({
        evenNumbers,
        totalNumbers: numbers.length,
        evenCount: evenNumbers.length
    });
});

/**
 * POST /api/filter-file
 * multipart/form-data cu câmpul "file" (fișier .txt)
 * Response: { evenLines, totalLines, evenCount }
 */
app.post('/api/filter-file', upload.single('file'), (req, res) => {
    if (!req.file) {
        return res.status(400).json({ error: 'Niciun fișier primit.' });
    }

    const textContent = req.file.buffer.toString('utf-8');
    const { evenLines, totalLines } = filterEvenLines(textContent);

    res.json({
        fileName: req.file.originalname,
        evenLines,
        totalLines,
        evenCount: evenLines.length
    });
});

// ── Erori multer ──────────────────────────────────────────────
app.use((err, _req, res, _next) => {
    res.status(400).json({ error: err.message });
});

// ── Start ─────────────────────────────────────────────────────
app.listen(PORT, () => {
    console.log(`✅ Server pornit: http://localhost:${PORT}`);
    console.log(`   Frontend:       http://localhost:${PORT}/index.html`);
    console.log(`   API manual:     POST http://localhost:${PORT}/api/filter-manual`);
    console.log(`   API fișier:     POST http://localhost:${PORT}/api/filter-file`);
});
