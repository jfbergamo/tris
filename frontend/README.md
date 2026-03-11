# gestione del layout
presenza di span con id in base all'elenco qui sotto, basterà settare l'inner html degli elementi con quegli id al valore desiderato

io intanto scrivo tutti gli span che potrebbero servire per tutte le funzionalità, poi in caso sistemiamo in base a cosa decidiamo di fare effettivamente e cosa serve effettivamente
# variabili
- `code` (string): il codice della stanza, nello stesso formato in cui viene confrontato nell'inserimento nella stanza
- `turn` (int): le mosse eseguite finora, quindi quando la pagina viene inizializzata sarà 0
- `playerActiveBadge` : id del div a cui applicare le classi per modificare il badge del playerActive
- `playerActive` (string): il nome utente del giocatore
    - bisogna aggiungere la classe `text-bg-secondary` all'oggetto .my-badge.playerActive nel momento in cui non è il giocatore che deve fare la mossa e aggiungere la classe `text-bg-success` nel momento in cui è il giocatore che deve fare la mossa
- `playerActiveWin` (int): le partite vinte dal giocatore nella stanza corrente
- `playerActiveSymbol` (char): il simbolo usato dal giocatore 
- `enemyBadge` : id del div a cui applicare le classi per modificare il badge del enemy
- `enemy` (string): il nome utente del giocatore nemico
    - bisogna aggiungere la classe `text-bg-secondary` all'oggetto .my-badge.enemy nel momento in cui non è il giocatore che deve fare la mossa e aggiungere la classe `text-bg-success` nel momento in cui è il giocatore che deve fare la mossa
- `enemyWin` (int): le partite vinte dal giocatore nemico nella stanza corrente
- `enemySymbol` (char): il simbolo usato dal giocatore nemico
- `cella-x` (char): sono le 9 celle che possono venire scritte, esiste una variabile per ogni cella dove x va da 1 a 9, si comincia a contare in alto a sinistra e poi si prosegue andando verso destra, per cui:

|1|2|3|
|:-:|:-:|:-:|
|4|5|6|
|7|8|9|
- `rematch` : bisogna aggiungere la classe `d-none` all'elemento `#rematch` quando la partita è ancora in corso, questa nasconderà la sezione con tutti i valori da comunicare a fine partita
- `result` (string): il risultato della partita dal punto di vista dal giocatore attivo