# gestione del layout
uso di "variabili" in html in modo che da js basta prendere l'outerHtml dell'elemento #container e eseguire tutti i replace di ${variabile} con il suo contenuto.

io intanto scrivo tutte le variabili che potrebbero servire per tutte le funzionalità, poi in caso sistemiamo in base a cosa decidiamo di fare effettivamente e cosa serve effettivamente
# variabili
- `code` (string): il codice della stanza, nello stesso formato in cui viene confrontato nell'inserimento nella stanza
- `turn` (int): le mosse eseguite finora, quindi quando la pagina viene inizializzata sarà 0
- `playerActive` (string): il nome utente del giocatore
- `playerActiveWin` (int): le partite vinte dal giocatore nella stanza corrente
- `playerActiveSymbol` (char): il simbolo usato dal giocatore 
- `enemy` (string): il nome utente del giocatore nemico
- `enemyWin` (int): le partite vinte dal giocatore nemico nella stanza corrente
- `enemySymbol` (char): il simbolo usato dal giocatore nemico
- `cella-x` (char): sono le 9 celle che possono venire scritte, esiste una variabile per ogni cella dove x va da 1 a 9, si comincia a contare in alto a sinistra e poi si prosegue andando verso destra, per cui:
|1|2|3|
|:-:|:-:|:-:|
|4|5|6|
|7|8|9|