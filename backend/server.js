import { WebSocketServer } from "ws";

const PORT = 6767;
const server = new WebSocketServer({ port: PORT });

class Room { //gestisce la connessione tra i client
    constructor() {
        this.code = generateCode();
        this.host =  { name: null, client: null };
        this.guest = { name: null, client: null };
        this.rematchRequested = false;
    }
    getEnemy(client) { //chiamato quando entra un 2 client
        if (this.host.client === client) return this.guest.client;
        if (this.guest.client === client) return this.host.client;
        throw new Error("Unreachable");
    }
    sendStart() { //metodo che invia ai client le variabili di aprtita
        console.assert(this.host.client !== null && this.guest.client !== null);
        const hostStarts = Math.random() * 2 > 1;
        const hostMsg = {
            type: "start",
            setup: {
                enemy_name: this.guest.name,
                sign: 'X',
                your_turn: hostStarts
            }
        };
        const guestMsg = {
            type: "start",
            setup: {
                enemy_name: this.host.name,
                sign: 'O',
                your_turn: !hostStarts
            }
        };
        this.host.client.send(JSON.stringify(hostMsg));
        this.guest.client.send(JSON.stringify(guestMsg));
    }
}

function getRoomByCode(rooms, code) { // restituisce la stanza con il codice inserito
    const room = rooms.filter(x => x.code === code);
    console.assert(room.length <= 1);
    if (room.length > 0) return room[0];
    return null;
}

function getRoomByClient(rooms, client) {
    const room = rooms.filter(x => [x.host.client, x.guest.client].includes(client));
    console.assert(room.length <= 1);
    if (room.length > 0) return room[0];
    return null;
}

function generateCode() {
    const code = [];
    for (let i = 0; i < 6; i++) {
        code[i] = Math.floor(Math.random() * 10)
    }
    return code.join('');
}

server.on('connection', (client) => { //event listener che cerca connessioni
    console.log('Un client si è connesso.');

    server.rooms = []; //istanzia array vuoto per memorrizare stanze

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
    client.sendRematchRequested = function() {
        this.send(JSON.stringify({
            type: 'rematch_requested',
        }));
    }
    client.sendGuestDisconnected = function() {
        this.send(JSON.stringify({
            type: 'guest_disconnected',
        }));
    }

    client.on('message', (data) => {
        const message = data.toString();
        switch (message.type) {
            case "join": {
                const code = message.code;
                if (code === null) { //se codice null crea nuova stanza
                    const room = new Room();
                    room.host.client = client;
                    server.rooms.push(room);
                    client.sendRoomCreated(room.code);
                } else { //entra nella stanza
                    const room = getRoomByCode(server.rooms, code);
                    room.guest.client = client;
                    room.sendStart();
                }
            } break;
            case "move": {
                const room = getRoomByClient(server.rooms, client);
                if (room.host.client === client) { //
                    room.guest.client.sendMove(message.move);
                } else if (room.guest.client === client) {
                    room.host.client.sendMove(message.move);
                } else {
                    throw new Error("Unreachable");
                }
            } break;
            case "notice": { //messaggio da un client al server che lo dirà all'avversario
                const room = getRoomByClient(server.rooms, client);
                if (message.win === "win") {
                    room.getEnemy(client).sendNotice("lost");
                } else {
                    room.getEnemy(client).sendNotice(message.win);
                }
            } break;
            case "rematch_request": {
                const room = getRoomByClient(server.rooms, client);
                if (!room.rematchRequested) {
                    room.rematchRequested = true;
                    room.getEnemy().sendRematchRequested();
                } else {
                    room.rematchRequested = false;
                    room.sendStart();
                }
            } break;
        }
    })

    client.on('close', () => {
        console.log('Un client si è disconnesso.');
        // TODO: rimuovere un utente dalla stanza
        const room = getRoomByClient(rooms, client);
        if (room === null) return;
        if (client === room.guest.client) {
            room.guest.client.sendGuestDisconnected()
            room.guest.client = { name: null, client: null };
            return;
        }
        if (room.guest.client !== null) {
            room.guest.client.sendError("L'host si è disconnesso");
            room.guest.client.close();
        }
        rooms.splice(rooms.indexOf(room), 1);
    });
});

console.log(`Listening on port ${PORT}...`);