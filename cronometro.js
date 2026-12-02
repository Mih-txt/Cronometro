let intervalo = null;
let rodando = false;
let encerrado = true;  
let totalPausas = 0;

const display = document.getElementById("display");
const startStop = document.getElementById("startStop");
const reset = document.getElementById("reset");
const historico = document.getElementById("historico");

function pad(n) {
    return n < 10 ? "0" + n : String(n);
}

function formatar(ms) {
    const minutos = Math.floor(ms / 60000);
    const segundos = Math.floor(ms / 1000) % 60;
    const centesimos = Math.floor(ms / 10) % 100;

    return `${pad(minutos)}:${pad(segundos)}:${pad(centesimos)}`;
}

function formatarHora(data) {
    return `${pad(data.getHours())}:${pad(data.getMinutes())}:${pad(data.getSeconds())}`;
}

function tempoDecorrido() {
    if (!rodando) {
        return acumulado;
    }
    return acumulado + Math.max(0, Date.now() - inicio);
}

function atualizarDisplay() {
    display.textContent = formatar(tempoDecorrido());
}

function atualizarBotao() {
    if (rodando) {
        startStop.textContent = "Pausar";
    } else {
        startStop.textContent = encerrado ? "Iniciar" : "Continuar";
    }
}

function registrarPausa() {
    totalPausas++;

    const timestamp = formatar(acumulado);
    const item = document.createElement("li");
    item.textContent = `Pausa ${totalPausas}: ${timestamp}`;
    item.title = `Pausado às ${formatarHora(new Date())}`;
    historico.prepend(item); 

    console.log("Tempo registrado: " + timestamp);
}

function iniciar() {
    if (rodando) {
        return;
    }

    if (encerrado) {
        acumulado = 0;
        totalPausas = 0;
        historico.innerHTML = "";
        encerrado = false;
    }

    inicio = Date.now();
    intervalo = setInterval(atualizarDisplay, 10);
    rodando = true;
    atualizarBotao();
}

function pausar() {
    if (!rodando) {
        return;
    }

    clearInterval(intervalo);
    intervalo = null;
    acumulado += Math.max(0, Date.now() - inicio);
    rodando = false;

    atualizarDisplay();
    registrarPausa();
    atualizarBotao();
}

function parar() {
    if (encerrado) {
        return;
    }

    clearInterval(intervalo);
    intervalo = null;
    acumulado = 0;
    rodando = false;
    encerrado = true;

    atualizarDisplay();
    atualizarBotao();
}

startStop.addEventListener("click", function () {
    if (rodando) {
        pausar();
    } else {
        iniciar();
    }
});

reset.addEventListener("click", parar);

document.addEventListener("keydown", function (event) {
    if (event.ctrlKey || event.metaKey || event.altKey || event.repeat) {
        return;
    }

    const tecla = event.key.toLowerCase();

    if (event.target.tagName === "BUTTON" && (tecla === " " || tecla === "enter")) {
        return;
    }

    if (tecla === "i") {
        iniciar();
    } else if (tecla === "p") {
        pausar();
    } else if (tecla === "s" || tecla === "escape") {
        parar();
    } else if (tecla === " ") {
        if (rodando) {
            pausar();
        } else {
            iniciar();
        }
    } else {
        return;
    }

    event.preventDefault();
});

document.addEventListener("visibilitychange", atualizarDisplay);

atualizarDisplay();
atualizarBotao();