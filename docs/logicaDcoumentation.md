# 1) instauriamo la connessione

creiamo un websocket e gli diamo l'indirizzo del server

```
const ws = new WebSocket("ws://localhost:6767");
```

# 2) prepariamo le variabili che ci passa l'index 

```
const params = new URLSearchParams(window.location.search);
//come URLSearchParams cerca i parametri nel url, dato che il form passa i parametri con GET e window.location è la finestra corrente

const giocatore = params.get("giocatore")?.trim() || ""; 
// il ? serve in caso il parametro sia null o vuoto, || se il parametro è null da "" in output

const stanza = params.get("stanza")?.trim() || "";
```

poi dobbiamo anche controllare i valori

```
if(giocatore === ""){

    window.location.replace("/?msg=" + encodeURIComponent("inserire un username")); // + encodeURIComponent codifica la stringa in modo che sia più leggibili, params.get la decodifica senza problemi, replace serve a cambiare pagiina

}

if(giocatore.length>10){

    window.location.replace("/?msg=" + encodeURIComponent("lo username non può superare i 10 caratteri"));

}

document.getElementById("playerActive").innerText = giocatore; // qua stiamo inserendo il nome utente del giocatore dentro al suo contenitore
```

# 3) gestiamo la creazione e l'unione di una stanza

```
ws.addEventListener('open', () => {

    //qua controlliamo che azione hanno preso, quando si crea la stanza non sappiamo il codice ci basta il nome del giocatore.

    if(params.has("crea")){

        const Request = {

            type: "join",

            username: params.get("giocatore"),

            code: null

        };
        

    ws.send(JSON.stringify(Request));

    }

    else{
		//se la persona vuole unirsi ma non ha inserito un codice, dobbiamo rimandarlo indietro
        if(stanza === ""){

            window.location.replace("/?msg=" + encodeURIComponent("inserire un codice stanza"));

        }
		//altrimenti lo facciamo unire
        const Request = {

            type: "join",

            username: params.get("giocatore"),

            code: params.get("stanza")

        };

        ws.send(JSON.stringify(Request));

        document.getElementById("code").innerText = stanza; 

        document.title = "stanza "+ stanza; // con document.title possiamo leggere o modificare il titolo della scheda, quello che compare in alto

  

    }  

});
```

# 4) instanziamo variabili d'uso

```
let partitaFinita = false;

let tuoTurno; // se è il turno del cliente

let mioSegno; // il mio simbolo

let avvSegno; // segno avversario

let playerSimbol = document.getElementById("playerActiveSymbol");

let enemySymbol = document.getElementById("enemySymbol");

const rematchBtn = document.getElementById("requestBtn");

const codice = document.getElementById("code");

const result = document.querySelector("#result"); //div che mostra il risultato e il bottone per il rematch

const turnCount = document.getElementById("turn");

const playerBadge = document.getElementById("playerActiveBadge");

const playerWin = document.getElementById("playerActiveWin");

const enemyBadge = document.getElementById("enemyBadge");

const enemyUser = document.getElementById("enemy");

const enemyWin = document.getElementById("enemyWin");
```

# 5) creazione tabella

```
let table = "";

for(let i=0;i<3;i++){ // per creare le 3 righe

    table += "<tr>";

    for(let j=0;j<3;j++){ // per creare le 3 celle per ogni riga

        table += `

        <td>

            <div class="ratio ratio-4x3 my-centered">

                <span id="cella-${i*3+j+1}" class="cella"></span> //dobbiamo dare un id diverso ad ogni cella in modo da poter capire che mossa fa ogni giocatore e dove inserire la mossa del avversario

            </div>

        </td>`;

    }

    table += "</tr>";

}

document.querySelector(".table").innerHTML = table;
```

# 6) gestire dove l'utente inserisce il suo simbolo

dobbiamo asseganre ad ogni cella, un evento in modo che 

```
rematchBtn.addEventListener("click", rematchRequested); // aggiungiamo un event listner in modo che quando il bottone del rematch viene clicclato parte la funzione

document.querySelectorAll("td").forEach(td => { //questo serve a prendere tutti gli elementi il cui tag è td

    td.addEventListener("click", () => {

        const cella = td.querySelector(".cella");

        if (cella.innerText === "" && !partitaFinita && tuoTurno) { // ci assicuriamo che la cella scelta sia vuota, la partita non sia finita e sia il proprio turno

            tuoTurno = false; // per non poter fare altre mosse

            cella.innerText = mioSegno;

  

            const Request = {

                type: "move",

                move: cella.id

            }; // mandiamo al server la nostra mossa, che poi verrà inoltrata al altro client

            ws.send(JSON.stringify(Request));

  
			//inseriamo cosa fare nel caso di vittoria, creeremo dopo il controllo della vittoria
            if (controllaVittoria()) {

                partitaFinita = true;

                setTimeout(() => { // il settimeout serve a mostrare a video la mossa fatta, senza non funziona
					
					//dato che in base alla situazione stampiano un messaggio diverso e modifichiamo l'aspetto dopo creeremo uan funzione per non ripetere quelle righe altre volte in modo che in caso di errori modifichiamo solo1 riga
                    stampa_messaggio("Hai Vinto!", "text-bg-success");

                    playerWin.innerText = Number(playerWin.innerText) + 1; //aumentiamo di 1 la vittoria del client
					//inviamo al server che abbiamo vinto
                    const Request = {

                        type: "notice",

                        win: "win"

                    };
					
                    console.log(Request);

                    ws.send(JSON.stringify(Request));

                }, 400);

                return;

            }
			//stessa cosa della vittoria
            if (controllaPareggio()) {

                setTimeout(() => {

                    stampa_messaggio("pareggio", "text-bg-warning");

                    const Request = {

                        type: "notice",

                        win: "draw"

                    };

                    ws.send(JSON.stringify(Request));

                }, 400);

                return;

            }

            setUpTurno(); //per cambiare l'aspetto dei 2 banner in base a di chi è il turno, lo facciamo gestire da una funzione.

        }

    });

});
```


# 7) gestione del messaggio da parte del server

```
ws.addEventListener('message', (message) => {

  

    const msg = JSON.parse(message.data);

    switch(msg.type){ //filtriamo il messaggio in base al tipo, se è una mossa, una vittoria o un set up del tabellone

        case "error": // per prima cosa gestiamo un qualsiasi errore, lo rimandiamo al index

            window.location.replace("/?msg=" + decodeURIComponent(msg.message));

            break;

        case "guest_disconected": // nel caso il client si disconette, resettiamo tutto, per ricevere un altro client

            alert("il guest si è disconesso");

            enemyUser.innerText = "";

            enemyWin.innerText = "0";

            playerWin.innerText = "0";

            enemySymbol.innerText = "";

            playerSimbol.innerText = "";

  

        case "room_created":

            codice.innerText = msg.code; // lo mostriamo per poter dirlo ad un altro giocatore

            document.title = "stanza " + msg.code; //cambiamo il titolo della pagona

            break;

        case "start": //gestiamo il settaggio della pagina

            enemyUser.innerText = msg.setup.enemy_name;

            mioSegno = msg.setup.sign;

            playerSimbol.innerText = mioSegno;

            avvSegno = mioSegno == "X" ? "O" : "X"; //chiedigli se sanno cosa fa quello, se lo sanno bene altrimenti spiega

            enemySymbol.innerText = avvSegno;

            tuoTurno = msg.setup.your_turn;

            pulisci(); // serve a ressettare il tabellone

            setUpTurno();

            partitaFinita = false; //se hanno fatto il rematch questo fa sì che possano giocare di nuovo

            break;

  

        case "move":
			//gestiamo la mossa del avversario

            document.getElementById(msg.move).innerText = avvSegno;

            tuoTurno = true; // cambiamo il suo stato per poter giocare di nuovo

            setUpTurno();

            break;

  

        case "notice":
        //gestiamo il caso in cui il server ci invia un pareggio o che abbiamo perso

            console.log(msg);

            if(msg.win === "draw"){

                partitaFinita = true;

                stampa_messaggio("Pareggio","text-bg-warning");

            }

            else{

                partitaFinita = true;

                stampa_messaggio("Hai Perso","text-bg-danger");

                enemyWin.innerText = Number(enemyWin.innerText) + 1;

            }

            break;

  

        case "rematch_requested":
        //gestiamo il caso in cui l'avversario chieda una rematch per cambiare quello che vede il client

            rematchBtn.classList.add("btn-succes");

            rematchBtn.classList.remove("btn-primary");

            rematchBtn.innerText = "accetti il rematch?";

  

            break;

        default:

            console.log("non so cosa ho ricevuto " + msg); // per sicurezza

    }

});
```

# 8) funzioni di appoggio

## 8.1) controlloVittoria

```
function controllaVittoria() {

  const celle = document.querySelectorAll(".cella"); // prendiamo tutte le celle

  

  const combinazioni = [ //scriviamo tutte le combinazioni in modo che sia più facile verificare

    [0,1,2], [3,4,5], [6,7,8], // righe

    [0,3,6], [1,4,7], [2,5,8], // colonne

    [0,4,8], [2,4,6]           // diagonali

  ];

  

  return combinazioni.some(([a, b, c]) => // some è una funzione di javascript che passatagli una funzione lui verifica se l'array soddisfa il requisito in questo caso noi gli passiamo le 3 celle che danno il putno

    celle[a].innerText !== "" && //ci accertiamo che non sia vuota altrimenti potrebbe dare la vittoria al vuoto

    celle[a].innerText === celle[b].innerText &&

    celle[b].innerText === celle[c].innerText

  );

}
```

## 8.2) controlloPareggio

```
function controllaPareggio() {

    const celle = document.querySelectorAll(".cella");

    for (let cella of celle) { // se almeno 1 cella è vuota allora ci sono mosse da fare e non è ancora pareggio

            if( cella.textContent === "")

                return false;

    }

    return true;

}
```

## 8.3) stampaMessaggio

```
function stampa_messaggio(msg, addclass) { // fai vedere un chiamata di questa funzione prima di scrivere così sanno cosa sono i parametri in input

    document.getElementById("result").innerText = msg;

    document.getElementById("result").classList.add(addclass);

    document.getElementById("rematch").classList.remove("d-none");

}
```

## 8.4) pulisci

```
function pulisci(){

//rimuoviamo le classi in modo che sia neutro
    result.classList.remove("text-bg-success");

    result.classList.remove("text-bg-danger");

    result.classList.remove("text-bg-warning");

    document.getElementById("rematch").classList.add("d-none"); //la classe d-none è come mettere displa: none in css

    rematchBtn.classList.remove("disabled");

    rematchBtn.innerText = "Rematch";

  

    document.querySelectorAll(".cella").forEach(cella =>{

        cella.innerText = ""; //svuotiamo ogni cella

    })

  

    rematchBtn.innerText = "rematch";

    turnCount.innerText = "0";

}
```

## 8.5) setUpTurno

```
function setUpTurno(){

    turnCount.innerText = Number(turnCount.innerText) +1;

    if(tuoTurno){

        playerBadge.classList.remove("text-bg-secondary");

        playerBadge.classList.add("text-bg-success");

        enemyBadge.classList.remove("text-bg-success");

        enemyBadge.classList.add("text-bg-secondary");

    }

    else{

        playerBadge.classList.add("text-bg-secondary");

        playerBadge.classList.remove("text-bg-success");

        enemyBadge.classList.add("text-bg-success");

        enemyBadge.classList.remove("text-bg-secondary");

    }

}
```

## 8.6) rematchRequested

```
function rematchRequested(){

    const Request = { //inviamo che vogliamo fare un rematch

        type: "rematch_request"

    };

  

    rematchBtn.classList.add("disabled");

    rematchBtn.innerText = "richiesta inviata";

  

    ws.send(JSON.stringify(Request));

}
```