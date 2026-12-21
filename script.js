
// Logica para buscar a cidade e exibir a previsão do tempo 

// [X] 1- Saber quando o Botão for clicado
// [X] 2- Pegar o valor digitado no input
// [X] 3- Fazer a requisição para a API do OpenWeather
// [X] 4- Pegar os dados da API e exibir na tela




let chaveIA = CHAVE_IA


async function buscaCidade() {
    let inputCidade = document.querySelector('.input-cidade').value
    let caixa_menor = document.querySelector('.caixa-menor');
    let chave_key = CHAVE_KEY



    let endereco = `https://api.openweathermap.org/data/2.5/weather?q=${inputCidade}&appid=${chave_key}&lang=pt_br&units=metric`
    let respostaServidor = await fetch(endereco)
    let dadosJSON = await respostaServidor.json()

    caixa_menor.innerHTML = `
        <h2 class="cidade">${dadosJSON.name}</h2>
        <p class="temperatura">${dadosJSON.main.temp}°C</p>
        <img class="icone" src="http://openweathermap.org/img/wn/${dadosJSON.weather[0].icon}.png" alt="icone do tempo">
        <p class="umidade">Umidade: ${dadosJSON.main.humidity}%</p>
        <button onclick="sugestaoRoupa()" class="botao-sugestao">Sugestão de Roupa</button>
        <p class="resposta-ia"></p>
    `
}

function detectarVoz() {
    // OBs: new window.webkitSpeechRecognition() Não funciona no Google Chromium, apenas no Google Chrome !
    let reconhecimento = new window.webkitSpeechRecognition();
    reconhecimento.lang = 'pt-BR'
    reconhecimento.start();

    reconhecimento.onresult = function (evento) {
        let resultado = evento.results[0][0].transcript;
        document.querySelector('.input-cidade').value = resultado;

        buscaCidade();
    };
}


async function sugestaoRoupa() {
    let temperatura = document.querySelector('.temperatura').textContent;
    let umidade = document.querySelector('.umidade').textContent;
    let cidade = document.querySelector('.cidade').textContent;

    let resposta = await fetch("https://api.groq.com/openai/v1/chat/completions", {
        method: "POST",
        headers: {
            "Content-Type": "application/json",
            "Authorization": "Bearer " + chaveIA
        },

        body: JSON.stringify({
            model: "openai/gpt-oss-20b",
            messages: [
                {
                    role: "user",
                    content: `Estou em ${cidade}, a temperatura é ${temperatura} e a umidade é ${umidade}. Sugira uma roupa em no máximo 2 frases curtas, sem listas e sem formatação.`
                }
            ]
        })
    })

    let dados = await resposta.json();

    document.querySelector('.resposta-ia').textContent = dados.choices[0].message.content;
}
