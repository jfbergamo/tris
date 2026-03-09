/*
const WebSocket = require('ws');
const url = 'ws://locahost:6767';

const ws = new WebSocket(url);

to opren connection

ws.on('open', () => {
    console.log("connesione aperta");
});

 per inviare messaggi (ws.send(messagge));

per chiudere ws.onclose = () => {};
*/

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
                //ws.send(message = notice win);
            }, 200); 
            return;
        }

        if (controllaPareggio()) { 
            setTimeout(() => { 
                stampa_messaggio("pareggio","text-bg-warning");

                //ws.send(message = notice draw);
            }, 200); 
            return;
        }
        // ws.send(message = turn)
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
    if turn (no vittoria)
        let cella = message.celle
        document.getElementById(cella).innerText = avvSegno;
    if notice and lose
        partitaFinita = true;
        let cella = messge.celle
        document.getElementById(cella).innerText = avvSegno;
        stampa_messaggio("Hai Perso","text-bg-danger");
        document.getElementById("enemyWin").innerText = Number(document.getElementById("enemyWin").innerText) + 1;
    if notice and draw
        let cella = messge.celle
        document.getElementById(cella).innerText = avvSegno;
        stampa_messaggio("Pareggio","text-bg-warning");
    tuoTurno = true;
}

*/