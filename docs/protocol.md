# Note sul protocollo

### Dati della richiesta (dal client al server)
```typescript
interface Request {
    type: "join" | "turn" | "notice" | "rematch_request",
    code: string | null, // Se type === "join", se 'null' crea nuova stanza
    move: { x: number, y: number } // Se type === "turn"
    winner: "X" | "O" | "draft", // Se type === "notice"
}
```
#### type = Standard di comunicazione per i messaggi
- Definisce l'azione richiesta. Come il server interpreta i campi.
#### code = Identificatore univoco della stanza
#### move = Oggetto contenente le coordinate x e y della mossa
#### winner = Identifica l'esito della partita


### Dati della richiesta (dal server al client)
```typescript
// Server -> Client
interface Message {
    type: "error" | "start" | "move" | "notice" | "rematch_requested",
    message: string, // Se type === "error"
    move: { x: number, y: number}, // Se type === "move"
    winner: "X" | "O" | "draft", // Se type === "notice"
}
```
#### type = Il tipo di evento notificato dal server
- Come il client interpreta i campi.
#### message = Contiene il testo descrittivo dell'errore
#### move = Coordinate dell'ultima mossa valida effettuata
#### winner = Indica chi ha vinto la partita o se è finita in pareggio