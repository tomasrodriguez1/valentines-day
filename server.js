import 'dotenv/config';
import express from 'express';
import path from 'path';
import fetch from 'node-fetch';

const app = express();
const PORT = process.env.PORT || 3000;
const WEBHOOK_URL = process.env.WEBHOOK_URL;
if (!WEBHOOK_URL) {
    console.error('Falta definir WEBHOOK_URL en el archivo .env');
    process.exit(1);
}
const staticDir = path.join(process.cwd(), 'public');

app.use(express.json());
app.use(express.static(staticDir));

app.post('/confirm', async (req, res) => {
    try {
        const payload = {
            source: 'render',
            confirmed: true,
            timestamp: new Date().toISOString(),
            ...(req.body || {})
        };

        const response = await fetch(WEBHOOK_URL, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(payload)
        });

        if (!response.ok) {
            const text = await response.text();
            return res.status(502).json({
                error: 'Webhook remota falló',
                detail: text
            });
        }

        return res.status(200).json({ status: 'enviado' });
    } catch (error) {
        return res.status(500).json({
            error: 'Error interno',
            detail: error.message
        });
    }
});

app.get('*', (req, res) => {
    res.sendFile(path.join(staticDir, 'index.html'));
});

app.listen(PORT, () => {
    console.log(`Servidor iniciado en http://localhost:${PORT}`);
});
