
# 1) creazione socket

```
import { WebSocketServer } from 'ws';

  

const PORT = 6767;

const server = new WebSocketServer({ port: PORT });
```


# 2) creiamo la classe Room per gestire le connessioni tra i client

per facilitare lo smistamento dei player e l'iinvio dei messaggi , così ci possono essere più stanze creiamo una classe stanza.

```
class Room { // Gestisce lo stato della partita e la connessione tra i client

    constructor() {

        this.code = generateCode(); //salviamo il codice che verrà generato automaticamente

        this.host =  { name: null, client: null }; // chi crea la stanza

        this.guest = { name: null, client: null }; // chi si unisce

        this.rematchRequested = false; //se qualcuno ha chiesto il rematch

    }

    getEnemy(client) { // Restituisce il client avversario

        if (this.host.client === client) return this.guest.client;

        if (this.guest.client === client) return this.host.client;

        throw new Error("Unreachable");

    }

    sendStart() { // Invia ai client le variabili di partita

        console.assert(this.host.client !== null && this.guest.client !== null); //contralla che ci siano i 2 player

        const hostStarts = Math.random() * 2 > 1; // per scegliere un player a random che inizia

        const hostMsg = { //crea il messaggio da inviare al host

            type: "start",

            setup: {

                enemy_name: this.guest.name,

                sign: 'X',

                your_turn: hostStarts

            }

        };

        const guestMsg = { // crea il messaggio da inviare al guest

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

//infine creiamo un array in cui salvare tutte le stanze
```


# 3) funzioni per le stanze

## 3.1) getRoomByCode

```
function getRoomByCode(rooms, code) { // Restituisce la stanza dato il codice

    const room = rooms.filter(x => x.code === code); //filtra le stanze e prende solo quelle che hanno quel codice

    console.assert(room.length <= 1);

    if (room.length > 0) return room[0];

    return null;

}
```

## 3.2) getRoomByClient

```
function getRoomByClient(rooms, client) { // Restituisce la stanza contenente il client

    const room = rooms.filter(x => [x.host.client, x.guest.client].includes(client));

    console.assert(room.length <= 1);

    if (room.length > 0) return room[0];

    return null;

}
```

## 3.3) generateCode

```
function generateCode() { // Genera il codice identificativo della stanza

    const code = [];

    for (let i = 0; i < 6; i++) {

        code[i] = Math.floor(Math.random() * 10) //restituissce un numero da 0 a 9

    }

    return code.join(''); // poi lo uniamo in 1 stringa

}
```

# 4 big ass code

```
server.on('connection', (client) => { // Logica del singolo client

    console.log('INFO: A client just connected.');

  

    ///////////////////////// METODI DEL CLIENT (dopo)

  

    client.sendError = function(errorMsg) { // metodo che gestisce l'errore, quello che sta facendo è assegnare a client.sendError una funzione con i parametri e il corpo della funzione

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

  

    ///////////////////////// GESTIONE EVENTI CLIENT (questo)

  

    client.on('message', (data) => { 

        const message = JSON.parse(data.toString());

        console.log(`INFO: Message received: ${data}`); // prendiamo il messaggio e in base al tipo ci lavoriamo su

        switch (message.type) {

            case "join": {

                const code = message.code;

                if (code === null) { // Se il codice è null crea una nuova stanza

                    const room = new Room(); // crea una stanza

                    room.host.client = client; // assegna l'host

                    room.host.name = message.username; //username

                    rooms.push(room); //la metto dentro al arrya delle stanze

                    client.sendRoomCreated(room.code); //invia il codide al host in modo che lo possa condividere

                    console.log(`ROOM: User ${room.host.name} created new room with code ${room.code}`);

                } else { // Entra nella stanza già creata

                    if (!code.match("^\\d{6}$")) { // Verfica se il codice è valido con una regexp

                        return client.sendError("Codice non valido.")

                    }

                    const room = getRoomByCode(rooms, code);

                    if (room === null) {

                        return client.sendError('Non è stata trovata una stanza con quel codice.');

                    }

                    if (room.guest.client !== null) { // se il guest è presente non fa entrare il 3

                        return client.sendError('Un giocatore è già connessio alla partita.');

                    }

                    room.guest.client = client; //assegna le varie variabili

                    room.guest.name = message.username;

                    console.log(`ROOM: User ${room.guest.name} joined room with code ${room.code}`);

                    room.sendStart(); //innvia i dati per far iniziare la partita

                }

            } break;

            case "move": { //gestisce la mossa di 1 client

                const room = getRoomByClient(rooms, client); // cerca la stanza

                room.getEnemy(client).sendMove(message.move); //getEnemy restituisce l'opponente e poi gli invia la mossa, sendMove è una funzione che creeremo dopo

            } break;

            case "notice": { // Avviso da un client della sua vittoria

                const room = getRoomByClient(rooms, client);

                room.getEnemy(client) // come caso sopra

                    .sendNotice(message.win === "win" ? "lost" : message.win);

                console.log(`GAME: A user finished a game on room ${room.code}`);

            } break;

            case "rematch_request": {

                const room = getRoomByClient(rooms, client);

                if (!room.rematchRequested) { // se nessun client ha richiesto il rematch notifica l'altro

                    room.rematchRequested = true; // si segna che è satto richiesto

                    room.getEnemy(client).sendRematchRequested(); //invia il messaggio al opponente, anche qusta è uan funzione che creeremo dopo

                    console.log(`GAME: a player asked a rematch on room ${room.code}`);

                } else { // alltrimenti se qualcuno ha già chiesto il rematch, invia il messaggio direttamente

                    room.rematchRequested = false;

                    room.sendStart();

                    console.log(`GAME: A rematch has started on room ${room.code}`);

                }

            } break;

        }

    })

  //adesso gestiamo se un cliente abbandona la partita

    client.on('close', () => {

        console.log('INFO: A client disconnected.');

        const room = getRoomByClient(rooms, client); // cerca la stanza da cui si è disconnesso il client

        if (room === null) return; // nel caso in cui non trovi la stanza

        if (client === room.guest.client) { // se è il client a essersi disconnesso

            room.guest.client.sendGuestDisconnected() //notifica l'host

            room.guest.name   = null;

            room.guest.client = null;

            console.log(`ROOM: Guest disconnected from room ${room.code}`);

            return;

        }

        if (room.guest.client !== null) { // se invece si scollega l'host chiude la stanza

            room.guest.client.sendError("L'host si è disconnesso");

            room.guest.client.close();

        }

        console.log(`ROOM: Host disconnected from room ${room.code}, removing it...`);

        rooms.splice(rooms.indexOf(room), 1); // toglie la stanza dal array

    });

});
```