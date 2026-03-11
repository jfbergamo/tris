import { WebSocketServer } from 'ws';

const PORT = 6767;

const server = new WebSocketServer({ port: PORT });

class Room {
    constructor() {
        this.code = null;
        this.host = { wins: 0, client: null };
        this.guest = { wins: 0, client: null };
        this.round = 0;
    }
}

server.on('connection', (client) => {
    console.log('Un client si è connesso.');

    client.on('message', (data) => {});

    client.on('close', () => {
        console.log('Un client si è disconnesso.');
    });
});

console.log(`Listening on port ${PORT}...`);
