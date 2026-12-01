function criarCronometro() {
    let acumulado = 0;      
    let inicio = null;      
    let rodando = false;
    let voltas = [];        
    let ultimaVolta = 0; 
    let expressao = "";

    const tempoAtual = () => {
        return rodando ? acumulado + (performance.now() - inicio) : acumulado;
    };

    const estado = () => ({
        visor: tempoAtual(),
        expressao: expressao,
        rodando: rodando,
        voltas: voltas
    });

    const alternar = () => {
        if (rodando) {
            acumulado += performance.now() - inicio;
            inicio = null;
            rodando = false;
        } else {
            inicio = performance.now();
            rodando = true;
        }
        return estado();
    };

    const volta = () => {
        if (!rodando) {
            return estado();
        }

        const total = tempoAtual();
        const parcial = total - ultimaVolta;

        voltas.unshift({ numero: voltas.length + 1, parcial: parcial, total: total });
        ultimaVolta = total;
        expressao = `Volta ${voltas.length} · ${formatar(parcial)}`;
        return estado();
    };

    const zerar = () => {
        acumulado = 0;
        inicio = null;
        rodando = false;
        voltas = [];
        ultimaVolta = 0;
        expressao = "";
        return estado();
    };

    return { alternar, volta, zerar, estado };
}

const pad = (n, tamanho = 2) => String(n).padStart(tamanho, "0");

function formatar(ms) {
    const centesimos = Math.floor(ms / 10) % 100;
    const totalSegundos = Math.floor(ms / 1000);
    const segundos = totalSegundos % 60;
    const minutos = Math.floor(totalSegundos / 60) % 60;
    const horas = Math.floor(totalSegundos / 3600);

    const base = `${pad(minutos)}:${pad(segundos)},${pad(centesimos)}`;
    return horas > 0 ? `${horas}:${base}` : base;
}

const cronometro = criarCronometro();
const visor = document.getElementById("visor");
const expressao = document.getElementById("expressao");
const listaVoltas = document.getElementById("voltas");
const vazio = document.getElementById("vazio");
const botaoAlternar = document.getElementById("btn-alternar");
const botaoVolta = document.getElementById("btn-volta");
const botoes = document.querySelectorAll(".tecla");

let quadro = null;
let totalVoltasDesenhadas = -1;

const desenharVoltas = (voltas) => {
    if (voltas.length === totalVoltasDesenhadas) {
        return;
    }
    totalVoltasDesenhadas = voltas.length;

    listaVoltas.innerHTML = "";
    voltas.forEach((v) => {
        const item = document.createElement("li");
        item.innerHTML =
            `<span class="numero">Volta ${v.numero}</span>` +
            `<span>${formatar(v.parcial)}</span>` +
            `<span class="total">${formatar(v.total)}</span>`;
        listaVoltas.appendChild(item);
    });
    vazio.hidden = voltas.length > 0;
};

const desenhar = (estado) => {
    visor.textContent = formatar(estado.visor);
    expressao.textContent = estado.expressao;

    visor.classList.toggle("pequeno", estado.visor >= 3600000);
    visor.classList.toggle("pausado", !estado.rodando && estado.visor > 0);

    botaoAlternar.textContent = estado.rodando
        ? "Pausar"
        : (estado.visor > 0 ? "Continuar" : "Iniciar");
    botaoVolta.disabled = !estado.rodando;

    desenharVoltas(estado.voltas);
};

const atualizar = () => {
    const estado = cronometro.estado();
    desenhar(estado);
    quadro = estado.rodando ? requestAnimationFrame(atualizar) : null;
};

const executar = (acao) => {
    switch (acao) {
        case "alternar":
            cronometro.alternar();
            break;
        case "volta":
            cronometro.volta();
            break;
        case "zerar":
            cronometro.zerar();
            break;
    }

    if (quadro !== null) {
        cancelAnimationFrame(quadro);
    }
    atualizar();
};

botoes.forEach((botao) => {
    botao.addEventListener("click", () => {
        executar(botao.dataset.acao);
    });
});

document.addEventListener("keydown", (event) => {
    const tecla = event.key.toLowerCase();

    if (event.target.tagName === "BUTTON" && (tecla === " " || tecla === "enter")) {
        return; 
    }

    if (tecla === " " || tecla === "enter") {
        executar("alternar");
    } else if (tecla === "l") {
        executar("volta");
    } else if (tecla === "escape" || tecla === "c" || tecla === "backspace") {
        executar("zerar");
    } else {
        return;
    }

    event.preventDefault();
});

atualizar();