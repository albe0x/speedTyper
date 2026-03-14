const express = require('express');
const cors = require('cors');
const { addEntry, getAll } = require('./db');

const app = express();
app.use(cors());
app.use(express.json());
app.use(express.text());

const port = 3000;


app.post('/print', (req, res) => {
    const body = req.body;
    
    // Stampa a console per debug
    console.log("--- Nuova richiesta ricevuta ---");

    addEntry(body)
    
    res.send({ status: "Dati ricevuti e inviati alla stampa" });
});

app.get('/', async (req, res) => {
    try {
        const scores = await getAll();
        res.json(scores);             
    } catch (err) {
        res.status(500).send({ error: err.message });
    }
});

app.listen(port, () => {
    console.log(`Server in ascolto su http://localhost:${port}`);
});
