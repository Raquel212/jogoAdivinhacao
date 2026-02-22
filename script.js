        // Configuração do Jogo
        let numeroSecreto;
        let tentativas = 0;
        const minimo = 1;
        const maximo = 10;
        const maxTentativas = 3;

        // Elementos do DOM
        const guessInput = document.getElementById('guess-input');
        const btnChutar = document.getElementById('btn-chutar');
        const btnNovoJogo = document.getElementById('btn-novo');
        const messageBox = document.getElementById('message-box');
        const statusImage = document.getElementById('status-image');

        // URLs das imagens dinâmicas 
        const imgPensando = "img/img02.png"; 
        const imgErrou = "img/perdeu.png"; 
        const imgAcertou = "img/ganhou.png"; 

        // Configuração da Voz
        const synth = window.speechSynthesis;

        function falar(texto) {
            if ('speechSynthesis' in window) {
                synth.cancel(); // Para falas anteriores
                const utterance = new SpeechSynthesisUtterance(texto);
                utterance.lang = 'pt-PT';
                utterance.rate = 1.05;
                synth.speak(utterance);
            }
        }

        // Exibe a mensagem e muda as cores da caixa de texto
        function exibirMensagem(texto, corBorda, corFundo, corTexto) {
            messageBox.textContent = texto;
            messageBox.style.borderLeftColor = corBorda;
            messageBox.style.backgroundColor = corFundo;
            messageBox.style.color = corTexto;
            falar(texto);
        }

        // Troca a imagem e gerencia as animações CSS
        function mudarImagem(urlImagem, classeAnimacao) {
            // Remove animações antigas para poder reiniciar
            statusImage.classList.remove('animacao-erro', 'animacao-vitoria');
            
            // Força o navegador a recalcular o DOM para reiniciar a animação
            void statusImage.offsetWidth; 
            
            statusImage.src = urlImagem;
            
            if (classeAnimacao) {
                statusImage.classList.add(classeAnimacao);
            }
        }

        // Função para disparar os confetes de vitória
        function choverConfetes() {
            var duration = 3 * 1000;
            var end = Date.now() + duration;

            (function frame() {
                confetti({
                    particleCount: 5,
                    angle: 60,
                    spread: 55,
                    origin: { x: 0 },
                    colors: ['#2ecc71', '#3498db', '#f1c40f', '#e74c3c']
                });
                confetti({
                    particleCount: 5,
                    angle: 120,
                    spread: 55,
                    origin: { x: 1 },
                    colors: ['#2ecc71', '#3498db', '#f1c40f', '#e74c3c']
                });

                if (Date.now() < end) {
                    requestAnimationFrame(frame);
                }
            }());
        }

        // Função Principal do Palpite
        function verificarPalpite() {
            const palpite = parseInt(guessInput.value);

            // Validação
            if (isNaN(palpite) || palpite < minimo || palpite > maximo) {
                exibirMensagem("Digite um número válido entre 1 e 10.", "#e74c3c", "#fad390", "#c0392b");
                mudarImagem(imgErrou, 'animacao-erro');
                guessInput.value = '';
                guessInput.focus();
                return;
            }

            tentativas++;
            const tentativasRestantes = maxTentativas - tentativas;

            if (palpite === numeroSecreto) {
                // ACERTOU
                exibirMensagem(`Parabéns! O número era ${numeroSecreto}. Você acertou!`, "#2ecc71", "#e8f8f5", "#27ae60");
                
                mudarImagem(imgAcertou, 'animacao-vitoria');
                choverConfetes(); // Dispara a animação
                
                // Desativa controles
                guessInput.disabled = true;
                btnChutar.disabled = true;
                
            } else if (tentativas >= maxTentativas) {
                // GAME OVER (Acabaram as chances)
                mudarImagem(imgErrou, 'animacao-erro');
                exibirMensagem(`Que pena, suas chances acabaram! O número era ${numeroSecreto}.`, "#e74c3c", "#fad390", "#c0392b");
                
                // Desativa controles
                guessInput.disabled = true;
                btnChutar.disabled = true;

            } else {
                // ERROU MAS AINDA TEM TENTATIVAS
                mudarImagem(imgErrou, 'animacao-erro');
                
                let dica = palpite < numeroSecreto ? "MAIOR" : "MENOR";
                let palavraChance = tentativasRestantes === 1 ? "chance" : "chances";

                exibirMensagem(`O número é ${dica} que ${palpite}. Restam ${tentativasRestantes} ${palavraChance}.`, "#e67e22", "#fdf2e9", "#d35400");
                
                guessInput.value = '';
                guessInput.focus();
            }
        }

        // Inicia ou Reinicia o jogo
        function iniciarJogo() {
            numeroSecreto = Math.floor(Math.random() * maximo) + minimo;
            tentativas = 0;
            
            // Reseta UI
            guessInput.value = '';
            guessInput.disabled = false;
            btnChutar.disabled = false;
            btnNovoJogo.textContent = "Novo Jogo";
            
            mudarImagem(imgPensando, '');
            exibirMensagem(`Jogo pronto! Você tem ${maxTentativas} chances. Dê o seu palpite.`, "#3498db", "#ebf5fb", "#2980b9");
            
            guessInput.focus();
        }

        // Eventos
        btnChutar.addEventListener('click', verificarPalpite);
        btnNovoJogo.addEventListener('click', iniciarJogo);

        guessInput.addEventListener('keypress', function(e) {
            if (e.key === 'Enter') {
                verificarPalpite();
            }
        });

        // Configuração Inicial da Tela (Sem iniciar automaticamente para permitir o áudio)
        guessInput.disabled = true;
        btnChutar.disabled = true;
        btnNovoJogo.textContent = "Iniciar Jogo";
        messageBox.textContent = "Clique em 'Iniciar Jogo' para ativar a voz e começar!";