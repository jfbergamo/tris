document.getElementById("rematchRequest").addEventListener("click", rematchRequested());

const WebSocket = new WebSocket("ws://localhost:6767");

const params = new URLSearchParams(window.location.search);
const giocatore = params.get("giocatore")?.trim() || ""; // il ? serve in caso il parametro sia null o vuoto, || se il parametro è null da "" in output
const stanza = params.get("stanza")?.trim() || "";

WebSocket.on('open', () => {
    console.log("connesione aperta");
    if(params.has("crea")){
        const Request = {
            type: "join",
            username: params.get("giocatore"),
            code: null
        };
    WebSocket.send(JSON.stringify(Request));
    }
    else{
        if(stanza === ""){
            window.location.replace("index.html?msg=" + encodeURIComponent("inserire un codice stanza"));
        }
        const Request = {
            type: "join",
            username: params.get("giocatore"),
            code: params.get("stanza")
        };
        WebSocket.send(JSON.stringify(Request));
        document.getElementById("code").innerText = stanza;
    }   
});

if(giocatore === ""){
    window.location.replace("index.html?msg=" + encodeURIComponent("inserire un username")); // + encodeURIComponent codifica la stringa in modo che sia più leggibili, params.get la decodifica senza problemi
}
if(giocatore.length>10){
    window.location.replace("index.html?msg=" + encodeURIComponent("lo username non può superare i 10 caratteri"));
}
document.getElementById("playerActive").innerText = giocatore;

let partitaFinita = false;
let mioSegno; // il mio simbolo
let avvSegno; // segno avversario
let tuoTurno; // se è il turno del cliente
const rematchBtn = document.getElementById("requestBtn");
const playerBadge = document.getElementById("playerActiveBadge");
const enemyBadge = document.getElementById("enemyActiveBadge");
const turnCount = document.getElementById("turno");
const enemyUser = document.getElementById("enemy");
const playerSimbol = document.getElementById("playerActiveSymbol");
const enemyWin = document.getElementById("enemyWin");
const enemySimbol = document.getElementById("enemySimbol");
const playerWin = document.getElementById("playerActiveWin");
const codice = document.getElementById("code");

document.querySelectorAll(".cella").forEach(cella => {
  cella.addEventListener("click", () => {
    if (cella.innerText === "" && !partitaFinita && tuoTurno) {
        tuoTurno = false;
        cella.innerText = mioSegno;

        if (controllaVittoria()) {
            partitaFinita = true;
            setTimeout(() => { 
                stampa_messaggio("Hai Vinto!","text-bg-success");
                playerWin.innerText = Number(playerWin.innerText) + 1;

                const Request = {
                    type : "notice",
                    move : cella.id,
                    winner : "win"
                };
                WebSocket.send(JSON.stringify(Request));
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
                WebSocket.send(JSON.stringify(Request));
            }, 200); 
            return;
        }
        const Request = {
            type : "turn",
            move : cella.id,
        };
        WebSocket.send(JSON.stringify(Request));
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
            return cella.textContent === ""; 
    }
    return true; 
}

function stampa_messaggio(msg, addclass) { 
    document.getElementById("result").innerText = msg;
    document.getElementById("result").classList.add(addclass);
    document.getElementById("rematch").classList.remove("d_none");
}

function pulisci(){
    document.getElementById("rematch").classList.add("d_none");

    document.querySelectorAll(".cella").forEach(cella =>{
        cella.innerText = "";
    })

    rematchBtn.classList.remove("btn-succes");
    rematchBtn.classList.add("btn-primary");
    rematchBtn.innerText = "rematch";
    turnCount.innerText = "0";
}

function rematchRequested(){
    const Request = {
        type: "rematch_request"
    };

    WebSocket.send(JSON.stringify(Request));
}

function setUpTurno(){
    turnCount.innerText = number(turnCount.innerText) +1;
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

WebSocket.on('message', (message) => {

    const msg = JSON.parse(message);
    switch(msg.type){
        case "error":
            window.location.replace("index.html?msg=" + new decodeURIComponent(msg.message));
            break;
        
        case "guest_disconected":
            alert("il guest si è disconesso");
            enemyUser.innerText = "";
            enemyWin.innerText = "0";
            playerWin.innerText = "0";
            enemySimbol = "";
            playerSimbol = "";

        case "roomCreated":
            codice.innerText = msg.code;
            break;
        case "start":
            enemyUser.innerText = msg.setup.enemyuser;
            mioSegno = msg.setup.yoursign;
            playerSimbol.innerText = mioSegno;
            avvSegno = mioSegno == "X" ? "O" : "X";
            enemySimbol.innerText = avvSegno;
            tuoTurno = msg.setup.yourturn === "true";
            pulisci();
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
                partitaFinita = true;
                stampa_messaggio("Pareggio","text-bg-warning");
            }
            else{
                partitaFinita = true;
                stampa_messaggio("Hai Perso","text-bg-danger");
                enemyWin.innerText = Number(enemyWin.innerText) + 1;
            }
            break;

        case "rematch":
            rematchBtn.classList.add("btn-succes");
            rematchBtn.classList.remove("btn-primary");
            rematchBtn.innerText = "accetti il rematch?";

            break;
        default:
            console.log("non so cosa ho ricevuto " + msg.type);
    }
});