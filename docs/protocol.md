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