const ws = require('ws');

const PORT = 6767;

const server = new WebSocket.Server({port: PORT});

class Room {
    constructor() {
        this.code = generateCode();
        this.host = { wins: 0, client: null };
        this.guest = { wins: 0, client: null };
        this.round = 0;
    }
}

function getRoomByCode(rooms, code) {
    for (const room of rooms) {
        if (room.code === code) {
            return room;
        }
    }
    return null;
}

function generateCode() {
    return Date.now()
           .toString()
           .split('')
           .reverse()
           .slice(0,6)
           .reverse()
           .join('');
}

server.on('connection', (client) => {
    console.log('Un client si è connesso.');

    server.rooms = [];

    client.on('message', (data) => {
        const message = data.toString();
        switch (message.type) {
            case "join": //| "turn" | "notice" | "rematch_request"
                const code = message.code;
                if (code === null) {
                    const room = new Room();
                    room.host.client = client;
                    server.rooms.push(room);
                } else {
                    const room = getRoomByCode(server.rooms, code);
                    room.guest.client = client;
                    // TODO start game
                }
            break;
        }
    })

    client.on('close', () => {
        console.log('Un client si è disconnesso.');
        // TODO: logica di rimozione dalla stanza
    })
});

console.log(`Listening on port ${PORT}...`);