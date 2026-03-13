import express from 'express';

const __dirname = import.meta.dirname;

const PORT = 8080;
const app = express();

app.get('/', (_, res) => {
    res.sendFile('./index.html', { root: __dirname });
});

app.get('/partita', (_, res) => {
    res.sendFile('./partita.html', { root: __dirname });
});


app.use(express.static(__dirname + '/public'));

app.listen(PORT, () => {
    console.log(`In ascolto su http://localhost:${PORT}/`)
})