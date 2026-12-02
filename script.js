
// =========================================
// 01. INICIALIZAÇÃO DO SITE
// =========================================

document.addEventListener('DOMContentLoaded', () => {

    'use strict';

    console.log('Portfólio Railene Santos iniciado.');

    iniciarMenu();
    atualizarAno();
    iniciarCarrossel();
    iniciarVideos();
    iniciarAnimacoes();

});


// =========================================
// 02. MENU MOBILE
// =========================================

function iniciarMenu() {

    const menuToggle = document.getElementById('menuToggle');
    const navMenu = document.getElementById('navMenu');

    if (!menuToggle || !navMenu) return;

    function setMenu(open) {

        navMenu.classList.toggle('active', open);

        menuToggle.setAttribute(
            'aria-expanded',
            String(open)
        );

        menuToggle.setAttribute(
            'aria-label',
            open ? 'Fechar menu' : 'Abrir menu'
        );

    }

    menuToggle.addEventListener('click', () => {

        const isOpen = navMenu.classList.contains('active');

        setMenu(!isOpen);

    });


    // Fecha o menu ao selecionar uma seção

    navMenu.querySelectorAll('a').forEach(link => {

        link.addEventListener('click', () => {

            setMenu(false);

        });

    });


    // Fecha o menu ao clicar fora

    document.addEventListener('click', event => {

        if (
            navMenu.classList.contains('active') &&
            !navMenu.contains(event.target) &&
            !menuToggle.contains(event.target)
        ) {

            setMenu(false);

        }

    });


    // Fecha o menu com ESC

    document.addEventListener('keydown', event => {

        if (event.key === 'Escape') {

            setMenu(false);

        }

    });


    // Fecha o menu ao retornar para desktop

    window.addEventListener('resize', () => {

        if (window.innerWidth > 768) {

            setMenu(false);

        }

    });

}


// =========================================
// 03. ANO AUTOMÁTICO DO RODAPÉ
// =========================================

function atualizarAno() {

    const year = document.getElementById('year');

    if (year) {

        year.textContent = new Date().getFullYear();

    }

}


// =========================================
// 04. CARROSSEL DE PROJETOS
// =========================================

function iniciarCarrossel() {

    const track = document.getElementById('portfolioTrack');
    const prev = document.getElementById('portfolioPrev');
    const next = document.getElementById('portfolioNext');
    const counter = document.getElementById('portfolioCounter');

    if (!track || !prev || !next) {

        console.warn('Elementos do carrossel não encontrados.');

        return;

    }

    const cards = Array.from(
        track.querySelectorAll('.project-card')
    );

    if (!cards.length) return;


    // =====================================
    // CALCULAR POSIÇÃO REAL DOS PROJETOS
    // =====================================

    function getCardPosition(card) {

        const trackRect = track.getBoundingClientRect();
        const cardRect = card.getBoundingClientRect();

        return (
            cardRect.left -
            trackRect.left +
            track.scrollLeft
        );

    }


    // =====================================
    // LIMITE DA ROLAGEM
    // =====================================

    function getMaxScroll() {

        return Math.max(
            0,
            track.scrollWidth - track.clientWidth
        );

    }


    // =====================================
    // POSIÇÕES DISPONÍVEIS
    // =====================================

    function getPositions() {

        const maxScroll = getMaxScroll();

        const positions = cards.map(card => {

            return Math.max(
                0,
                Math.min(
                    getCardPosition(card),
                    maxScroll
                )
            );

        });

        positions.push(0, maxScroll);

        return positions
            .sort((a, b) => a - b)
            .filter((position, index, array) => {

                return (
                    index === 0 ||
                    Math.abs(position - array[index - 1]) > 2
                );

            });

    }


    // =====================================
    // ATUALIZAR SETAS E CONTADOR
    // =====================================

    function updateCarousel() {

        const maxScroll = getMaxScroll();

        const currentScroll = Math.max(
            0,
            track.scrollLeft
        );

        const tolerance = 3;

        prev.disabled = currentScroll <= tolerance;

        next.disabled =
            currentScroll >= maxScroll - tolerance;


        // Quando todos os projetos estão visíveis

        if (maxScroll <= tolerance) {

            prev.disabled = true;
            next.disabled = true;

            if (counter) {

                counter.textContent =
                    `1–${cards.length} / ${cards.length}`;

            }

            return;

        }


        // Identifica os projetos visíveis

        const trackRect = track.getBoundingClientRect();

        const visibleCards = [];

        cards.forEach((card, index) => {

            const cardRect = card.getBoundingClientRect();

            const visibleWidth = Math.max(
                0,
                Math.min(cardRect.right, trackRect.right) -
                Math.max(cardRect.left, trackRect.left)
            );

            const visiblePercentage =
                cardRect.width > 0
                    ? visibleWidth / cardRect.width
                    : 0;

            if (visiblePercentage >= 0.5) {

                visibleCards.push(index + 1);

            }

        });


        // Atualiza o contador

        if (counter && visibleCards.length) {

            const first = visibleCards[0];

            const last =
                visibleCards[visibleCards.length - 1];

            counter.textContent = first === last
                ? `${first} / ${cards.length}`
                : `${first}–${last} / ${cards.length}`;

        }

    }


    // =====================================
    // ROLAGEM SUAVE
    // =====================================

    function scrollToPosition(position) {

        const reducedMotion = window.matchMedia(
            '(prefers-reduced-motion: reduce)'
        ).matches;

        track.scrollTo({

            left: position,

            behavior: reducedMotion
                ? 'instant'
                : 'smooth'

        });

    }


    // =====================================
    // SETA PRÓXIMO
    // =====================================

    next.addEventListener('click', event => {

        event.preventDefault();

        const positions = getPositions();

        const currentScroll = track.scrollLeft;

        const nextPosition = positions.find(position => {

            return position > currentScroll + 5;

        });

        if (nextPosition !== undefined) {

            scrollToPosition(nextPosition);

        } else {

            scrollToPosition(getMaxScroll());

        }

    });


    // =====================================
    // SETA ANTERIOR
    // =====================================

    prev.addEventListener('click', event => {

        event.preventDefault();

        const positions = getPositions();

        const currentScroll = track.scrollLeft;

        const previousPosition = positions
            .slice()
            .reverse()
            .find(position => {

                return position < currentScroll - 5;

            });

        if (previousPosition !== undefined) {

            scrollToPosition(previousPosition);

        } else {

            scrollToPosition(0);

        }

    });


    // =====================================
    // ATUALIZAR DURANTE A ROLAGEM
    // =====================================

    let animationFrame = null;

    track.addEventListener('scroll', () => {

        if (animationFrame !== null) return;

        animationFrame = requestAnimationFrame(() => {

            updateCarousel();

            animationFrame = null;

        });

    }, { passive: true });


    // =====================================
    // ATUALIZAR AO REDIMENSIONAR
    // =====================================

    window.addEventListener('resize', updateCarousel);

    window.addEventListener('load', updateCarousel);

    window.addEventListener(
        'orientationchange',
        updateCarousel
    );


    // Observa mudanças no tamanho do carrossel

    if (typeof ResizeObserver !== 'undefined') {

        const observer = new ResizeObserver(() => {

            updateCarousel();

        });

        observer.observe(track);

        cards.forEach(card => {

            observer.observe(card);

        });

    }


    // Atualiza após o carregamento das fontes

    if (document.fonts && document.fonts.ready) {

        document.fonts.ready.then(updateCarousel);

    }


    // Inicialização

    updateCarousel();

    console.log(
        `Carrossel iniciado com ${cards.length} projetos.`
    );

}


// =========================================
// 05. REPRODUÇÃO DOS VÍDEOS
// =========================================

function iniciarVideos() {

    const videoModal = document.getElementById('videoModal');
    const modalVideo = document.getElementById('modalVideo');
    const videoClose = document.getElementById('videoClose');
    const videoError = document.getElementById('videoError');

    const projectPhones = document.querySelectorAll(
        '.project-phone'
    );

    if (!videoModal || !modalVideo || !videoClose) {

        console.error(
            'Elementos do player não encontrados.'
        );

        return;

    }

    let previousOverflow = '';
    let activeProject = null;
    let currentSource = '';
    let playbackSession = 0;


    // =====================================
    // CONFIGURAÇÕES DO PLAYER
    // =====================================

    modalVideo.controls = true;
    modalVideo.playsInline = true;
    modalVideo.preload = 'metadata';

    modalVideo.setAttribute('playsinline', '');
    modalVideo.setAttribute('webkit-playsinline', '');


    // =====================================
    // EXIBIR MENSAGEM DE ERRO
    // =====================================

    function showError(message) {

        if (videoError) {

            videoError.textContent = message;
            videoError.hidden = false;

        }

        console.error(message);

    }


    // =====================================
    // LIMPAR MENSAGEM DE ERRO
    // =====================================

    function clearError() {

        if (videoError) {

            videoError.textContent = '';
            videoError.hidden = true;

        }

    }


    // =====================================
    // ABRIR PLAYER
    // =====================================

    function openVideo(project) {

        const videoSource = project.dataset.video;

        if (!videoSource) {

            console.error(
                'O projeto não possui um caminho de vídeo.'
            );

            return;

        }

        const session = ++playbackSession;

        activeProject = project;
        currentSource = videoSource;

        clearError();

        console.log('Abrindo vídeo:', videoSource);


        // Salva a rolagem anterior

        if (!videoModal.open) {

            previousOverflow =
                document.body.style.overflow;

        }


        // Interrompe qualquer reprodução anterior

        modalVideo.pause();

        modalVideo.src = videoSource;

        modalVideo.controls = true;
        modalVideo.muted = false;
        modalVideo.defaultMuted = false;
        modalVideo.volume = 1;
        modalVideo.playsInline = true;


        // Abre a janela de reprodução

        if (!videoModal.open) {

            if (typeof videoModal.showModal === 'function') {

                videoModal.showModal();

            } else {

                videoModal.setAttribute('open', '');

            }

        }


        // Bloqueia a rolagem da página

        document.body.style.overflow = 'hidden';


        // Carrega o vídeo

        modalVideo.load();


        // Tenta reproduzir diretamente após o clique

        const playPromise = modalVideo.play();

        if (playPromise !== undefined) {

            playPromise
                .then(() => {

                    if (session !== playbackSession) return;

                    console.log(
                        'Vídeo reproduzido com sucesso.'
                    );

                })
                .catch(error => {

                    if (session !== playbackSession) return;

                    if (!videoModal.open) return;

                    if (error.name === 'AbortError') return;


                    // Alguns navegadores bloqueiam
                    // a reprodução automática com som

                    if (error.name === 'NotAllowedError') {

                        console.warn(
                            'Reprodução automática bloqueada.'
                        );

                        if (videoError) {

                            videoError.textContent =
                                'Toque no botão Play do vídeo para iniciar.';

                            videoError.hidden = false;

                        }

                        return;

                    }


                    // Formato ou codec incompatível

                    if (error.name === 'NotSupportedError') {

                        showError(
                            'Não foi possível reproduzir este vídeo. ' +
                            'Verifique se o arquivo está em MP4 ' +
                            'com codec H.264.'
                        );

                        return;

                    }

                    showError(
                        'Não foi possível iniciar o vídeo. ' +
                        'Tente utilizar os controles do player.'
                    );

                    console.warn(error);

                });

        }

    }


    // =====================================
    // LIMPAR PLAYER AO FECHAR
    // =====================================

    function resetVideo() {

        playbackSession++;

        currentSource = '';

        modalVideo.pause();

        modalVideo.removeAttribute('src');

        modalVideo.load();

        clearError();

        document.body.style.overflow =
            previousOverflow;


        // Retorna o foco ao projeto selecionado

        if (activeProject) {

            activeProject.focus({
                preventScroll: true
            });

        }

        activeProject = null;

    }


    // =====================================
    // FECHAR PLAYER
    // =====================================

    function closeVideo() {

        if (!videoModal.open) return;

        modalVideo.pause();

        if (typeof videoModal.close === 'function') {

            videoModal.close();

        } else {

            videoModal.removeAttribute('open');

            resetVideo();

        }

    }


    // =====================================
    // CLIQUE NOS PROJETOS
    // =====================================

    projectPhones.forEach(project => {

        project.addEventListener('click', event => {

            event.preventDefault();

            openVideo(project);

        });

    });


    // =====================================
    // BOTÃO FECHAR
    // =====================================

    videoClose.addEventListener('click', event => {

        event.preventDefault();

        closeVideo();

    });


    // =====================================
    // FECHAR AO CLICAR FORA DO VÍDEO
    // =====================================

    videoModal.addEventListener('click', event => {

        if (event.target === videoModal) {

            closeVideo();

        }

    });


    // =====================================
    // FECHAR COM A TECLA ESC
    // =====================================

    videoModal.addEventListener('cancel', event => {

        event.preventDefault();

        closeVideo();

    });

    document.addEventListener('keydown', event => {

        if (
            event.key === 'Escape' &&
            videoModal.open
        ) {

            event.preventDefault();

            closeVideo();

        }

    });


    // =====================================
    // EVENTO DE FECHAMENTO
    // =====================================

    videoModal.addEventListener('close', () => {

        if (!videoModal.open) {

            resetVideo();

        }

    });


    // =====================================
    // VÍDEO PRONTO PARA REPRODUZIR
    // =====================================

    modalVideo.addEventListener('loadedmetadata', () => {

        console.log(
            'Vídeo carregado:',
            modalVideo.videoWidth,
            'x',
            modalVideo.videoHeight
        );

    });


    // =====================================
    // VÍDEO EM REPRODUÇÃO
    // =====================================

    modalVideo.addEventListener('playing', () => {

        clearError();

    });


    // =====================================
    // TRATAMENTO DE ERROS DO VÍDEO
    // =====================================

    modalVideo.addEventListener('error', () => {

        if (
            !currentSource ||
            !videoModal.open ||
            !modalVideo.error
        ) {

            return;

        }

        const errorCode = modalVideo.error.code;

        console.error(
            'Erro no vídeo:',
            currentSource,
            errorCode,
            modalVideo.error.message
        );

        switch (errorCode) {

            case 1:

                showError(
                    'O carregamento do vídeo foi interrompido.'
                );

                break;

            case 2:

                showError(
                    'Erro ao carregar o vídeo. ' +
                    'Verifique o caminho do arquivo e a conexão.'
                );

                break;

            case 3:

                showError(
                    'O navegador não conseguiu decodificar ' +
                    'o vídeo. Converta para MP4 com H.264.'
                );

                break;

            case 4:

                showError(
                    'Vídeo não encontrado ou formato incompatível. ' +
                    'Verifique o arquivo na pasta assets/videos.'
                );

                break;

            default:

                showError(
                    'Ocorreu um erro durante a reprodução.'
                );

        }

    });



    console.log(
        `Player iniciado com ${projectPhones.length} vídeos.`
    );

}

// =========================================
// 06. ANIMAÇÕES DE SCROLL REVEAL
// =========================================

function iniciarAnimacoes() {

    if (!('IntersectionObserver' in window)) return;

    if (
        window.matchMedia(
            '(prefers-reduced-motion: reduce)'
        ).matches
    ) return;

    const elementos = document.querySelectorAll(`
        .about-visual,
        .about-information,
        .specialty-item,
        .why-heading,
        .why-card,
        .why-footer,
        .services-heading,
        .service-card,
        .portfolio-heading
    `);

    const observer = new IntersectionObserver(
        (entries) => {

            entries.forEach(entry => {

                if (entry.isIntersecting) {

                    entry.target.classList.add(
                        'reveal-visible'
                    );

                    observer.unobserve(entry.target);

                }

            });

        },
        {
            threshold: 0.08
        }
    );

    elementos.forEach(elemento => {

        // Preserva elementos já visíveis na tela.

        if (
            elemento.getBoundingClientRect().top <
            window.innerHeight
        ) return;

        elemento.classList.add('reveal');

        observer.observe(elemento);

        elemento.addEventListener('focusin', () => {
            elemento.classList.add('reveal-visible');
            observer.unobserve(elemento);
        });

    });

    document.documentElement.classList.add(
        'reveal-ready'
    );

}
