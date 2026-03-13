# Note sul protocollo

### Dati della richiesta (dal client al server)
```typescript
interface Request {
    type: "join" | "move" | "notice" | "rematch_request",
    code: string | null, // Se type === "join", se 'null' crea nuova stanza
    name: string,
    move: string // Se type === "turn"
    win: "win" | "draw", // Se type === "notice"
}
```
- `type` = Standard di comunicazione per i messaggi
    - Definisce l'azione richiesta. Come il server interpreta i campi.
- `code` = Identificatore univoco della stanza (solo se `type` è `join`)
- `name` = Nome del giocatore (solo se `type` è `join`)
- `move` = ID della cella selezionata (solo se `type` è `move`)
- `win` = Lo invia il vincitore per identificargli che ha vinto (solo se `type` è `notice`)
    - In caso di vittoria il valore sarà `win`, in caso di pareggio sarà `draft`
    - Il server invierà in automatico il messaggio di riposta solo all'avversario per notificarlo del risultato
- Il valore di `type` impostato a `rematch_request` notifica il server che il giocatore vuole la rivincità
    - Il server avvierà la rivincita quando entrambi i giocatori l'avranno richiesta


### Dati della richiesta (dal server al client)
```typescript
// Server -> Client
interface Message {
    type: "error" | "room_created" | "start" | "move" | "notice" | "rematch_requested" | "guest_disconnected",
    message: string, // Se type === "error"
    code: string, // Se type === "room_created"
    setup: {
        enemy_name: string,
        sign: "X" | "O",
        your_turn: boolean,
    },
    move: string, // Se type === "move"
    win: "lost" | "draw", // Se type === "notice"
}
```
- `type` = Standard di comunicazione per i messaggi
- `message` = Contiene il testo descrittivo dell'errore (solo se `type` è `error`)
- `code` = Codice della stanza creata (solo se `type` è `room_created`)
- `setup` = Dati inviati a inizio partita (solo se `type` è `start`)
    - `enemy_name`: nome dell'avversario
    - `sign`: il segno del giocatore
    - `your_turn`: booleano che indica se il turno di inizio è quello del giocatore oppure no
- `move` = ID della cella selezionata (solo se `type` è `move`)
    - Il server invierà questo messaggio solo all'avversario dell'utente che ha effettuato la mossa per notificarlo della sua selezione
- `win` = Messaggio inviato nel caso in cui l'avversario abbia notificato al server di aver vinto o pareggiato (solo se `type` è `notice`)
    - Se l'avversario ha vinto il valore sarà `lost`, in caso di pareggio il valore sarà `draw`
- Il valore di `type` impostato a `guest_disconnected` notifica l'host che il suo guest si è disconnesso

### Altre note
- La partita inizia appena l'ospite entra nella partita dell'host, in questo modo non sono necessarie lobby o altre interfacce
- Il giocatore non deve poter fare una mossa subito dopo averne fatta una, ma deve aspettare il messaggio `move` da parte dell'avversario