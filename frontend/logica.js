const ws = new WebSocket("ws://localhost:6767");

const params = new URLSearchParams(window.location.search);
const giocatore = params.get("giocatore")?.trim() || ""; // il ? serve in caso il parametro sia null o vuoto, || se il parametro è null da "" in output
const stanza = params.get("stanza")?.trim() || "";

ws.addEventListener('open', () => {
    if(params.has("crea")){
        const Request = {
            type: "join",
            username: params.get("giocatore"),
            code: null
        };
    ws.send(JSON.stringify(Request));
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
        ws.send(JSON.stringify(Request));
        document.getElementById("code").innerText = stanza;
        document.title = "stanza "+ stanza;

    }   
});

if(giocatore === ""){
    window.location.replace("index.html?msg=" + encodeURIComponent("inserire un username")); // + encodeURIComponent codifica la stringa in modo che sia più leggibili, params.get la decodifica senza problemi
}
if(giocatore.length>10){
    window.location.replace("index.html?msg=" + encodeURIComponent("lo username non può superare i 10 caratteri"));
}
document.getElementById("playerActive").innerText = giocatore;
//document.getElementById("playerActive").innerText = giocatore;

let partitaFinita = false;
let mioSegno; // il mio simbolo
let avvSegno; // segno avversario
let tuoTurno; // se è il turno del cliente
const rematchBtn = document.getElementById("requestBtn");
const playerBadge = document.getElementById("playerActiveBadge");
const enemyBadge = document.getElementById("enemyBadge");
const turnCount = document.getElementById("turn");
const enemyUser = document.getElementById("enemy");
let playerSimbol = document.getElementById("playerActiveSymbol");
const enemyWin = document.getElementById("enemyWin");
let enemySymbol = document.getElementById("enemySymbol");
const playerWin = document.getElementById("playerActiveWin");
const codice = document.getElementById("code");

// crea tabella
let table = "";
for(let i=0;i<3;i++){
    table += "<tr>";
    for(let j=0;j<3;j++){
        table += `
        <td>
            <div class="ratio ratio-4x3 my-centered">
                <span id="cella-${i*3+j+1}" class="cella"></span>
            </div>
        </td>`;
    }
    table += "</tr>";
}
document.querySelector(".table").innerHTML = table;

document.querySelectorAll("td").forEach(td => {
    td.addEventListener("click", () => {
        const cella = td.querySelector(".cella");
        if (cella.innerText === "" && !partitaFinita && tuoTurno) {
            tuoTurno = false;
            cella.innerText = mioSegno;

            
            const Request = { 
                type: "move", 
                move: cella.id
            };
            ws.send(JSON.stringify(Request));
            console.log("messaggio inviato");

            if (controllaVittoria()) {
                partitaFinita = true;
                setTimeout(() => {
                    stampa_messaggio("Hai Vinto!", "text-bg-success");
                    playerWin.innerText = Number(playerWin.innerText) + 1;
                    const Request = { 
                        type: "notice",
                        win: "win"
                    };
                    console.log(Request);
                    ws.send(JSON.stringify(Request));
                }, 400);
                return;
            }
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
            if( cella.textContent === "")
                return false; 
    }
    return true; 
}

function stampa_messaggio(msg, addclass) { 
    document.getElementById("result").innerText = msg;
    document.getElementById("result").classList.add(addclass);
    document.getElementById("rematch").classList.remove("d-none");
}

rematchBtn.addEventListener("click", rematchRequested);

function pulisci(){
    let result = document.querySelector("#result");
    result.classList.remove("text-bg-success");
    result.classList.remove("text-bg-danger");
    result.classList.remove("text-bg-warning");
    document.getElementById("rematch").classList.add("d-none");
    rematchBtn.classList.remove("disabled");
    rematchBtn.innerText = "Rematch";

    document.querySelectorAll(".cella").forEach(cella =>{
        cella.innerText = "";
    })

    rematchBtn.innerText = "rematch";
    turnCount.innerText = "0";
}

function rematchRequested(){
    const Request = {
        type: "rematch_request"
    };

    rematchBtn.classList.add("disabled");
    rematchBtn.innerText = "richiesta inviata";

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

ws.addEventListener('message', (message) => {

    const msg = JSON.parse(message.data);
    switch(msg.type){
        case "error":
            window.location.replace("index.html?msg=" + decodeURIComponent(msg.message));
            break;
        
        case "guest_disconected":
            alert("il guest si è disconesso");
            enemyUser.innerText = "";
            enemyWin.innerText = "0";
            playerWin.innerText = "0";
            enemySymbol.innerText = "";
            playerSimbol.innerText = "";

        case "room_created":
            codice.innerText = msg.code;
            document.title = "stanza " + msg.code;
            break;
        case "start":
            enemyUser.innerText = msg.setup.enemy_name;
            mioSegno = msg.setup.sign;
            playerSimbol.innerText = mioSegno;
            avvSegno = mioSegno == "X" ? "O" : "X";
            enemySymbol.innerText = avvSegno;
            tuoTurno = msg.setup.your_turn;
            pulisci();
            setUpTurno();
            partitaFinita = false;
            break;

        case "move":
            console.log("messaggio ricevuto");
            document.getElementById(msg.move).innerText = avvSegno;
            tuoTurno = true;
            setUpTurno();
            break;

        case "notice":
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
            rematchBtn.classList.add("btn-succes");
            rematchBtn.classList.remove("btn-primary");
            rematchBtn.innerText = "accetti il rematch?";

            break;
        default:
            console.log("non so cosa ho ricevuto " + msg.type);
    }
});