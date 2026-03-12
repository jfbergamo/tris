import { WebSocketServer } from 'ws';

const PORT = 6767;
const server = new WebSocketServer({ port: PORT });

class Room { // Gestisce lo stato della partita e la connessione tra i client
    constructor() {
        this.code = generateCode();
        this.host =  { name: null, client: null };
        this.guest = { name: null, client: null };
        this.rematchRequested = false;
    }
    getEnemy(client) { // Restituisce il client avversario
        if (this.host.client === client) return this.guest.client;
        if (this.guest.client === client) return this.host.client;
        throw new Error("Unreachable");
    }
    sendStart() { // Invia ai client le variabili di partita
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
        console.log(`GAME: Room ${this.code} started a game.`);
    }
}

function getRoomByCode(rooms, code) { // Restituisce la stanza con il codice inserito
    const room = rooms.filter(x => x.code === code);
    console.assert(room.length <= 1);
    if (room.length > 0) return room[0];
    return null;
}

function getRoomByClient(rooms, client) { // Restituisce la stanza contenente il client
    const room = rooms.filter(x => [x.host.client, x.guest.client].includes(client));
    console.assert(room.length <= 1);
    if (room.length > 0) return room[0];
    return null;
}

function generateCode() { // Genera il codice identificativo della stanza
    const code = [];
    for (let i = 0; i < 6; i++) {
        code[i] = Math.floor(Math.random() * 10)
    }
    return code.join('');
}

const rooms = []; // Array vuoto per memorizzare stanze

server.on('connection', (client) => { // Logica del singolo client
    console.log('INFO: A client just connected.');

    ///////////////////////// METODI DEL CLIENT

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
    client.sendNotice = function(move, win) {
        this.send(JSON.stringify({
            type: 'notice',
            move: move,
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

    ///////////////////////// GESTIONE EVENTI CLIENT

    client.on('message', (data) => {
        const message = JSON.parse(data.toString());
        console.log(`INFO: Message received: ${data}`);
        switch (message.type) {
            case "join": {
                const code = message.code;
                if (code === null) { // Se il codice è null crea una nuova stanza
                    const room = new Room();
                    room.host.client = client;
                    room.host.name = message.username;
                    rooms.push(room);
                    client.sendRoomCreated(room.code);
                    console.log(`ROOM: User ${room.host.name} created new room with code ${room.code}`);
                } else { // Entra nella stanza
                    if (!code.match("^\\d{6}$")) { // Verfica se il codice è valido con una regexp
                        return client.sendError("Codice non valido.")
                    }
                    const room = getRoomByCode(rooms, code);
                    if (room === null) {
                        return client.sendError('Non è stata trovata una stanza con quel codice.');
                    }
                    if (room.guest.client !== null) {
                        return client.sendError('Un giocatore è già connessio alla partita.');
                    }
                    room.guest.client = client;
                    room.guest.name = message.username;
                    console.log(`ROOM: User ${room.guest.name} joined room with code ${room.code}`);
                    room.sendStart();
                }
            } break;
            case "move": {
                const room = getRoomByClient(rooms, client);
                room.getEnemy(client).sendMove(message.move);
            } break;
            case "notice": { // Avviso da un client della sua vittoria
                const room = getRoomByClient(rooms, client);
                room.getEnemy(client)
                    .sendNotice(message.move, message.win === "win" ? "lost" : message.win);
                console.log(`GAME: A user finished a game on room ${room.code}`);
            } break;
            case "rematch_request": {
                const room = getRoomByClient(rooms, client);
                if (!room.rematchRequested) {
                    room.rematchRequested = true;
                    room.getEnemy().sendRematchRequested();
                    console.log(`GAME: a player asked a rematch on room ${room.code}`);
                } else {
                    room.rematchRequested = false;
                    room.sendStart();
                    console.log(`GAME: A rematch has started on room ${room.code}`);
                }
            } break;
        }
    })

    client.on('close', () => {
        console.log('INFO: A client disconnected.');
        const room = getRoomByClient(rooms, client);
        if (room === null) return;
        if (client === room.guest.client) {
            room.guest.client.sendGuestDisconnected()
            room.guest.name   = null;
            room.guest.client = null;
            console.log(`ROOM: Guest disconnected from room ${room.code}`);
            return;
        }
        if (room.guest.client !== null) {
            room.guest.client.sendError("L'host si è disconnesso");
            room.guest.client.close();
        }
        console.log(`ROOM: Host disconnected from room ${room.code}, removing it...`);
        rooms.splice(rooms.indexOf(room), 1);
    });
});

console.log(`Listening on port ${PORT}...`);
