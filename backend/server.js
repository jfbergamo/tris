const ws = require('ws');

const PORT = 6767;

const server = new WebSocket.Server({port: PORT});

const players = {
    x: null,
    o: null
};

server.on('connection', (client) => {
    console.log('Un client si è connesso.');

    if (!players.x) {
        players.x = client;
        client.player = 'X';
    } else if (!players.o) {
        players.o = client;
        client.player = 'O';
    } else {
        client.close();
    }

    client.on('message', (data) => {
        const {x, y} = JSON.parse(data.toString());
        for (const player of players) {
            player.send(JSON.stringify({
                player: client.player,
                point: {x: x, y: y}
            }));
        }
    })

    client.on('close', () => {
        if (players.x === client) {
            players.x = null;
        } else if (players.o === client) {
            players.o = null;
        }
        console.log('Un client si è disconnesso.');
    })
});

console.log(`Listening on port ${PORT}...`);