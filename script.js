// 1. Configuração da Roleta (Winwheel)
let theWheel = new Winwheel({
    'canvasId': 'canvas',
    'numSegments': 8, // Ex: 10%, 1%, 5%, 2%, 10%, 3%, 8%, 1%
    'outerRadius': 150,
    'textFontSize': 20,
    'textAlignment': 'center',
    'segments': [
        {'backgroundColor': '#005697', 'text': '1%', 'task': 1},
        {'backgroundColor': '#FFCB05', 'text': '5%', 'task': 5},
        {'backgroundColor': '#E31D2B', 'text': '2%', 'task': 2},
        {'backgroundColor': '#005697', 'text': '1%', 'task': 1},
        {'backgroundColor': '#FFCB05', 'text': '10%', 'task': 10}, // RARO
        {'backgroundColor': '#E31D2B', 'text': '3%', 'task': 3},
        {'backgroundColor': '#005697', 'text': '1%', 'task': 1},
        {'backgroundColor': '#FFCB05', 'text': '8%', 'task': 8}
    ],
    'animation': {
        'type': 'spinToStop',
        'duration': 5, // Duração em segundos
        'spins': 8,     // Número de voltas
        'callbackFinished': 'finalizarSorteio()',
        'callbackSound': playSound, // Som de tick (Opcional)
        'soundTrigger': 'pin'
    },
    'pins': {
        'number': 16, // Número de pinos para o som
        'fillStyle': '#fff',
        'outerRadius': 3,
    }
});

// Som de tick da roleta (Precisa de um arquivo tick.mp3 na mesma pasta)
let audio = new Audio('tick.mp3');
function playSound() {
    audio.pause();
    audio.currentTime = 0;
    audio.play();
}

const btnGirar = document.getElementById('btnGirar');

// 2. Lógica de Clique e Probabilidade
btnGirar.addEventListener('click', () => {
    btnGirar.disabled = true; // Desativa para não clicar duas vezes
    btnGirar.innerText = 'SORTEANDO...';
    btnGirar.classList.add('opacity-50', 'cursor-not-allowed');

    // SISTEMA DE PROBABILIDADE AVANÇADO
    const sorteio = Math.random() * 100;
    let stopAt;

    if (sorteio < 3) { // 3% de chance de ganhar 10%
        stopAt = theWheel.getRandomSegment(5); // Pega o segmento '10%' (índice 5)
    } else if (sorteio < 15) { // 12% de chance de ganhar 8%
        stopAt = theWheel.getRandomSegment(8);
    } else {
        // 85% de chance de ganhar 1%, 2%, 3% ou 5% (Sorteio randomico simples entre os outros)
        stopAt = theWheel.getRandomSegment(1, 2, 3, 4, 6, 7); 
    }

    theWheel.startAnimation(stopAt); // Inicia a animação focada no resultado
});

// 3. Callback quando a roleta para
function finalizarSorteio() {
    const segmentoGanhador = theWheel.getIndicatedSegment();
    const desconto = segmentoGanhador.task;

    // Salva no localStorage (Trava o desconto no navegador)
    localStorage.setItem('cupomHavaianas', desconto);

    // Esconde a roleta e mostra o catálogo com animação
    document.getElementById('roleta-section').classList.add('hidden');
    document.getElementById('catalogo').classList.remove('hidden');
    
    // Atualiza o valor do desconto na interface
    document.getElementById('valorDesconto').innerText = desconto;

    // APLICA O DESCONTO NOS PREÇOS
    document.querySelectorAll('.preco-final').forEach(el => {
        const precoOriginal = parseFloat(el.getAttribute('data-original'));
        const novoPreco = precoOriginal - (precoOriginal * (desconto / 100));
        
        // Formata para Real (R$ 00,00)
        el.innerText = novoPreco.toFixed(2).replace('.', ',');
    });
}