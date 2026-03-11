document.getElementById("rematchRequest").addEventListener("click", rematchRequested);

const ws = new WebSocket("ws://localhost:6767");
// il crea viene gestito qui perché if/else è sincrono e potrebbe essere eseguito prima dell'apertura della connessione che avviene ascincrona
ws.addEventListener("open", (event) => {
    console.log("connessione aperta");

    if(params.has("crea")){
        const Request = {
            type: "join",
            username: giocatore
        }
        ws.send(JSON.stringify(Request));
    } else {
        const Request = {
            type: "join",
            username: giocatore,
            code: stanza
        }
        ws.send(JSON.stringify(Request));
    }
});

// TODO gestire il codice sbagliato
const params = new URLSearchParams(window.location.search);

const giocatore = params.get("giocatore")?.trim() || ""; // il ? serve in caso il parametro sia null o vuoto, || se il parametro è null da "" in output
const stanza = params.get("stanza")?.trim() || "";

if(giocatore === ""){
    window.location.replace("index.html?msg=" + encodeURIComponent("inserire un username")); // + encodeURIComponent codifica la stringa in modo che sia più leggibili, params.get la decodifica senza problemi
}
if(giocatore.length>10){
    window.location.replace("index.html?msg=" + encodeURIComponent("lo username non può superare i 10 caratteri"));
}

let partitaFinita = false;
let mioSegno; // il mio simbolo
let avvSegno; // segno avversario
let tuoTurno; // se è il turno del cliente

const rematchBtn = document.getElementById("requestBtn");
const playerBadge = document.getElementById("playerActiveBadge");
const enemyBadge = document.getElementById("enemyActiveBadge");
const turnCount = document.getElementById("turno");
const playerActiveWin = document.getElementById("playerActiveWin");
const resultMsg = document.getElementById("resultMsg");
const resultDiv = document.getElementById("rematch");
const enemyWin = document.getElementById("enemyWin");

document.querySelectorAll(".cella").forEach(cella => {
  cella.addEventListener("click", () => {
    if (cella.innerText === "" && !partitaFinita && tuoTurno) {
        tuoTurno = false;
        cella.innerText = mioSegno;

        if (controllaVittoria()) {
            partitaFinita = true;
            setTimeout(() => { 
                stampa_messaggio("Hai Vinto!","text-bg-success");
                playerActiveWin.innerText = Number(playerActiveWin.innerText) + 1;

                const Request = {
                    type : "notice",
                    move : cella.id,
                    winner : "win"
                };
                ws.send(JSON.stringify(Request));
            }, 200); 
            return;
        }

        if (controllaPareggio()) { 
            setTimeout(() => { 
                stampa_messaggio("pareggio","text-bg-warning");
                const Request = {
                    type : "notice",
                    move : cella.id,
                    winner : "draw"
                };
                ws.send(JSON.stringify(Request));
            }, 200); 
            return;
        }
        const Request = {
            type : "turn",
            move : cella.id,
        };
        ws.send(JSON.stringify(Request));
        setUpTurno();
    }
  });
});

function controllaVittoria() {
  const celle = document.querySelectorAll(".cella");

  const combinazioni = [
    [0,1,2], [3,4,5], [6,7,8], // righe
    [0,3,6], [1,4,7], [2,5,8], // colonne
    [0,4,8], [2,4,6]           // diagonali
  ];

  return combinazioni.some(([a, b, c]) =>
    celle[a].innerText !== "" &&
    celle[a].innerText === celle[b].innerText &&
    celle[b].innerText === celle[c].innerText
  );
}

function controllaPareggio() { 
    const celle = document.querySelectorAll(".cella");
    for (let cella of celle) { 
        if (cella.textContent === "") {
            return false; // c'è ancora almeno una cella vuota, non è pareggio
        }
    }
    return true; 
}

function stampa_messaggio(msg, addclass) { 
    resultMsg.innerText = msg;
    resultMsg.classList.add(addclass);
    resultDiv.classList.remove("d_none");
}

function setNewGame(){
    resultDiv.classList.add("d_none");

    document.querySelectorAll(".cella").forEach(cella =>{
        cella.innerText = "";
    })

    rematchBtn.classList.remove("btn-success");
    rematchBtn.classList.add("btn-primary");
    rematchBtn.innerText = "rematch";
    turnCount.innerText = "0";
}

function rematchRequested(){
    const Request = {
        type: "rematch_request"
    };

    ws.send(JSON.stringify(Request));
}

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

ws.addEventListener("message", (event) => {

    const msg = JSON.parse(message);
    switch(msg.type){
        case"error":
            console.log(msg.message);
            break;

        case "start":
            document.getElementById("enemy").innerText = msg.setup.enemyuser;
            mioSegno = msg.setup.yoursign;
            document.getElementById("playerActiveSymbol").innerText = mioSegno;
            avvSegno = mioSegno == "X" ? "O" : "X";
            document.getElementById("enemySimbol").innerText = avvSegno;
            tuoTurno = msg.setup.yourturn === "true";
            setNewGame();
            setUpTurno();
            partitaFinita = false;
            break;

        case "turn":
            document.getElementById(msg.move).innerText = avvSegno;
            tuoTurno = true;
            setUpTurno();
            break;

        case "notice":
            document.getElementById(msg.move).innerText = avvSegno;
            if(msg.winner === "draw"){
                stampa_messaggio("Pareggio","text-bg-warning");
            }
            else{
                partitaFinita = true;
                stampa_messaggio("Hai Perso","text-bg-danger");
                enemyWin.innerText = Number(enemyWin.innerText) + 1;
            }
            break;

        case "rematch":
            //todo cambiare roba
            rematchBtn.classList.add("btn-succes");
            rematchBtn.classList.remove("btn-primary");
            rematchBtn.innerText = "accetti il rematch?";

            break;
        default:
            console.log("non so cosa ho ricevuto " + msg.type);
    }
});