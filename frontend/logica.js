
const WebSocket = require("ws");

const ws = new WebSocket("ws://localhost:6767");

ws.on('open', () => {
    console.log("connesione aperta");
});

// per inviare messaggi (ws.send(messagge));

// per chiudere ws.onclose = () => {};

let partitaFinita = false;
let mioSegno // il mio simbolo
let avvSegno // segno avversario
let tuoTurno // se è il turno del cliente

document.querySelectorAll(".cella").forEach(cella => {
  cella.addEventListener("click", () => {
    if (cella.innerText === "" && !partitaFinita && tuoTurno) {
        tuoTurno = false;
        cella.innerText = mioSegno;

        if (controllaVittoria()) {
            partitaFinita = true;
            setTimeout(() => { 
                stampa_messaggio("Hai Vinto!","text-bg-success");
                document.getElementById("playerActiveWin").innerText = Number(document.getElementById("playerActiveWin").innerText) + 1;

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

function stampa_messaggio(msg, addclass) {  // messaggio da inserire , classe da inserire a rematch
    document.getElementById("result").innerText = msg;
    document.getElementById("result").classList.add(addclass);
    document.getElementById("rematch").classList.remove("d_none");
}

function pulisci(){
    document.getElementById("rematch").classList.add("d_none");

    document.querySelectorAll(".cella").forEach(cella =>{
        cella.innerText = "";
    })
}

// TODO: aggiungere una funzione che settuppi tutto appena la persona si unisce alla partita, e il controllo del codice della stanza

/* 
ws.on('message', (message) => {

    const msg = JSON.parse(message)
    switch(msg.type){
        case"error":
            console.log("e mo so cazzi");
            break;
        case "start":
            document.getElementById("enemy").innerText = msg.setup.enemyuser;
            mioSegno = msg.setup.yoursign;
            document.getElementById("playerActiveSymbol") = mioSegno;
            avvSegno = mioSegno == "X" ? "O" , "X";
            document.getElementById("enemySimbol") = avvSegno;
            tuoTurno = msg.setup.yourturn === "true";
            partitaFinita = false;
            break;
        case "turn":
            document.getElementById(msg.move) = avvSegno;
            tuoTurno = true;
            break;
        case "notice":
            document.getElementById(msg.move) = avvSegno;
            if(msg.winner === "draw"){
                stampa_messaggio("Pareggio","text-bg-warning");
            }
            else{
                partitaFinita = true;
                stampa_messaggio("Hai Perso","text-bg-danger");
                document.getElementById("enemyWin").innerText = Number(document.getElementById("enemyWin").innerText) + 1;
            }
    }
}

*/