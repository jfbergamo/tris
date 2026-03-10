const ws = require('ws');

const PORT = 6767;

const server = new ws.Server({ port: PORT });

class Room {
    constructor() {
        this.code = generateCode();
        this.host = { wins: 0, name: null, client: null };
        this.guest = { wins: 0, name: null, client: null };
        this.round = 0;
    }
    sendMessage(msgObj) {
        const msg = JSON.stringify(msgObj);
        if (this.host.client) this.host.client.send(msg);
        if (this.guest.client) this.guest.client.send(msg);
    }
    getEnemy(client) {
        if (this.host.client === client) return this.guest.client;
        if (this.guest.client === client) return this.host.client;
        throw new Error("Unreachable");
    }
    sendStart() {
        console.assert(this.host.client !== null && this.guest.client !== null);
        const hostMsg = {
            type: "start",
            setup: {
                enemy_name: this.guest.name,
                sign: 'X',
                your_turn: false // parte l'ospite, per galateo
            }
        };
        const guestMsg = {
            type: "start",
            setup: {
                enemy_name: this.host.name,
                sign: 'O',
                your_turn: true // parte l'ospite, per galateo
            }
        };
        this.host.client.send(JSON.stringify(hostMsg));
        this.guest.client.send(JSON.stringify(guestMsg));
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

function getRoomByClient(rooms, client) {
    for (const room of rooms) {
        if ([room.host.client, room.guest.client].includes(client)) {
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

    client.sendError = function(errorMsg) {
        this.send(JSON.stringify({
            type: 'error',
            message: errorMsg
        }));
    }
    client.sendRoomCreated = function(code) {
        this.send(JSON.stringify({
            type: 'room_created',
            code: code
        }));
    };

    client.sendMove = function(move) {
        this.send(JSON.stringify({
            type: 'move',
            move: move
        }));
    };

    client.sendNotice = function(win) {
        this.send(JSON.stringify({
            type: 'notice',
            win: win
        }));
    }

    client.on('message', (data) => {
        const message = data.toString();
        switch (message.type) {
            case "join": {
                const code = message.code;
                if (code === null) {
                    const room = new Room();
                    room.host.client = client;
                    server.rooms.push(room);
                    client.sendRoomCreated(room.code);
                } else {
                    const room = getRoomByCode(server.rooms, code);
                    room.guest.client = client;
                    room.sendStart();
                }
            } break;
            case "move": {
                const room = getRoomByClient(client);
                if (room.host.client === client) {
                    room.guest.client.sendMove(message.move);
                } else if (room.guest.client === client) {
                    room.host.client.sendMove(message.move);
                } else {
                    throw new Error("Unreachable");
                }
            } break;
            case "notice": {
                const room = getRoomByClient(client);
                if (message.win === "win") {
                    room.getEnemy(client).sendNotice("lost");
                } else {
                    room.getEnemy(client).sendNotice(message.win);
                }
            } break;
        }
    })

    client.on('close', () => {
        console.log('Un client si è disconnesso.');
        // TODO: rimuovere un utente dalla stanza
    });
});

console.log(`Listening on port ${PORT}...`);