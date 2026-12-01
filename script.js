document.addEventListener("DOMContentLoaded", () => {
  /* =========================================
     1. CONTROLE DE TEMA COM MEMÓRIA (LOCALSTORAGE)
  ========================================= */
  const btnTema = document.getElementById("btn-tema");
  const iconeTema = document.getElementById("icone-tema");

  function aplicarTema(modoClaro) {
    if (modoClaro) {
      document.body.classList.add("light-mode");
      if (iconeTema) {
        iconeTema.textContent = "toggle_off";
        iconeTema.style.color = "#121214";
      }
    } else {
      document.body.classList.remove("light-mode");
      if (iconeTema) {
        iconeTema.textContent = "toggle_on";
        iconeTema.style.color = "#ff2a5f";
      }
    }
  }

  const temaSalvo = localStorage.getItem("portfolio-tema");
  if (temaSalvo === "light") {
    aplicarTema(true);
  }

  if (btnTema && iconeTema) {
    btnTema.addEventListener("click", () => {
      const vaiParaClaro = !document.body.classList.contains("light-mode");
      aplicarTema(vaiParaClaro);
      localStorage.setItem("portfolio-tema", vaiParaClaro ? "light" : "dark");
    });
  }

  /* =========================================
     2. CONTROLE DO MENU FULL-SCREEN
  ========================================= */
  const iconeMenu = document.getElementById("icone-menu");
  const menuLateral = document.getElementById("menu-lateral");
  const btnFechar = document.getElementById("btn-fechar");

  if (iconeMenu && menuLateral) {
    iconeMenu.addEventListener("click", () => {
      menuLateral.classList.add("ativo");
    });
  }

  if (btnFechar && menuLateral) {
    btnFechar.addEventListener("click", () => {
      menuLateral.classList.remove("ativo");
    });
  }

  // Fecha o menu ao pressionar a tecla ESC
  document.addEventListener("keydown", (evento) => {
    if (evento.key === "Escape" && menuLateral?.classList.contains("ativo")) {
      menuLateral.classList.remove("ativo");
    }
  });

  // Fecha o menu automaticamente e centraliza a seção ao clicar em qualquer link
  const linksMenu = document.querySelectorAll(".menu-conteudo ul li a");
  linksMenu.forEach((link) => {
    link.addEventListener("click", (evento) => {
      evento.preventDefault();
      if (menuLateral) menuLateral.classList.remove("ativo");

      const destinoId = link.getAttribute("href");
      if (destinoId && destinoId.startsWith("#")) {
        const secaoDestino = document.querySelector(destinoId);
        if (secaoDestino) {
          secaoDestino.scrollIntoView({
            behavior: "smooth",
            block: "center",
          });
        }
      }
    });
  });

  /* =========================================
     3. ANIMAÇÃO DE SCROLL (HABILIDADES, PROJETOS E CONTATOS)
  ========================================= */
  const observador = new IntersectionObserver(
    (entradas) => {
      entradas.forEach((entrada) => {
        if (entrada.isIntersecting) {
          entrada.target.classList.add("mostrar");
        } else {
          entrada.target.classList.remove("mostrar");
        }
      });
    },
    {
      threshold: 0.1,
      rootMargin: "0px 0px -20px 0px",
    },
  );

  const elementosParaAnimar = document.querySelectorAll(
    ".habilidade-card, .contato-item, .link-contato",
  );

  elementosParaAnimar.forEach((elemento) => observador.observe(elemento));

  /* =========================================
     4. CARREGAR PROJETOS AUTOMATICAMENTE DO GITHUB
  ========================================= */
  const containerProjetos = document.getElementById("lista-projetos-github");
  const USUARIO_GITHUB = "Mbortiz88";

  async function carregarProjetosGitHub() {
    if (!containerProjetos) return;

    try {
      const resposta = await fetch(
        `https://api.github.com/users/${USUARIO_GITHUB}/repos?sort=updated&per_page=6`,
      );

      if (!resposta.ok) {
        throw new Error("Não foi possível carregar os repositórios.");
      }

      const repositorios = await resposta.json();

      // Filtra para esconder forks ou o repositório de perfil
      const reposFiltrados = repositorios.filter(
        (repo) =>
          !repo.fork &&
          repo.name.toLowerCase() !== USUARIO_GITHUB.toLowerCase(),
      );

      containerProjetos.innerHTML = "";

      if (reposFiltrados.length === 0) {
        containerProjetos.innerHTML =
          '<p class="carregando-projetos">Nenhum projeto público encontrado no momento.</p>';
        return;
      }

      reposFiltrados.forEach((repo) => {
        const nomeFormatado = repo.name.replace(/-/g, " ");
        const descricao =
          repo.description || "Projeto desenvolvido e publicado no GitHub.";
        const linguagem = repo.language || "Web";

        const linkOnlineHtml = repo.homepage
          ? `<a href="${repo.homepage}" target="_blank" title="Acessar Projeto Online">
               <span class="material-symbols-outlined">open_in_new</span>
             </a>`
          : "";

        const card = document.createElement("article");
        card.classList.add("projeto-card");

        card.innerHTML = `
          <div class="projeto-topo">
            <span class="material-symbols-outlined projeto-folder">folder_open</span>
            <div class="projeto-links">
              <a href="${repo.html_url}" target="_blank" title="Ver Código no GitHub">
                <i class="fa-brands fa-github"></i>
              </a>
              ${linkOnlineHtml}
            </div>
          </div>
          <h3>${nomeFormatado}</h3>
          <p>${descricao}</p>
          <div class="projeto-tags">
            <span>${linguagem}</span>
            <span>★ ${repo.stargazers_count}</span>
          </div>
        `;

        containerProjetos.appendChild(card);
        observador.observe(card);
      });
    } catch (erro) {
      console.error("Erro ao buscar GitHub:", erro);
      containerProjetos.innerHTML =
        '<p class="carregando-projetos">Erro ao carregar projetos do GitHub. Tente atualizar a página.</p>';
    }
  }

  carregarProjetosGitHub();

  /* =========================================
     5. COPIAR E-MAIL COM NOTIFICAÇÃO TOAST
  ========================================= */
  const btnCopiarEmail = document.getElementById("btn-copiar-email");
  const textoEmail = document.getElementById("texto-email");
  const toast = document.getElementById("toast-notificacao");

  if (btnCopiarEmail && textoEmail && toast) {
    btnCopiarEmail.addEventListener("click", async () => {
      try {
        await navigator.clipboard.writeText(textoEmail.textContent.trim());
        toast.classList.add("visivel");
        setTimeout(() => {
          toast.classList.remove("visivel");
        }, 3000);
      } catch (err) {
        console.error("Erro ao copiar e-mail:", err);
      }
    });
  }

  /* =========================================
     6. EFEITO DE DIGITAÇÃO (MÁQUINA DE ESCREVER)
  ========================================= */
  const elementoOla = document.getElementById("texto-ola");
  const elementoNome = document.getElementById("texto-nome");
  const elementoCargo = document.getElementById("texto-cargo");

  if (elementoOla && elementoNome && elementoCargo) {
    const textoOla = elementoOla.textContent;
    const textoNome = elementoNome.textContent;
    const textoCargo = elementoCargo.textContent;

    elementoOla.textContent = "";
    elementoNome.textContent = "";
    elementoCargo.textContent = "";

    function digitarTexto(elemento, texto, velocidade, callback) {
      let i = 0;
      elemento.classList.add("cursor-ativo");

      const intervalo = setInterval(() => {
        if (i < texto.length) {
          elemento.textContent += texto.charAt(i);
          i++;
        } else {
          clearInterval(intervalo);
          elemento.classList.remove("cursor-ativo");
          if (callback) callback();
        }
      }, velocidade);
    }

    setTimeout(() => {
      digitarTexto(elementoOla, textoOla, 100, () => {
        digitarTexto(elementoNome, textoNome, 130, () => {
          digitarTexto(elementoCargo, textoCargo, 90, () => {
            elementoCargo.classList.add("cursor-ativo");
          });
        });
      });
    }, 400);
  }

  /* =========================================
     7. FUNDO TECNOLÓGICO INTERATIVO (SUAVE)
  ========================================= */
  const canvas = document.getElementById("canvas-rede");
  if (canvas) {
    const ctx = canvas.getContext("2d");
    let largura, altura;
    let particulas = [];

    const mouse = {
      x: null,
      y: null,
      raio: 110,
    };

    window.addEventListener("mousemove", (evento) => {
      mouse.x = evento.x;
      mouse.y = evento.y;
    });

    window.addEventListener("mouseout", () => {
      mouse.x = null;
      mouse.y = null;
    });

    function redimensionarCanvas() {
      largura = canvas.width = window.innerWidth;
      altura = canvas.height = window.innerHeight;
      iniciarParticulas();
    }

    class Particula {
      constructor() {
        this.x = Math.random() * largura;
        this.y = Math.random() * altura;
        this.vx = (Math.random() - 0.5) * 0.5;
        this.vy = (Math.random() - 0.5) * 0.5;
        this.tamanho = Math.random() * 1.2 + 0.8;
      }

      atualizar() {
        this.x += this.vx;
        this.y += this.vy;

        if (this.x < 0 || this.x > largura) this.vx *= -1;
        if (this.y < 0 || this.y > altura) this.vy *= -1;

        if (mouse.x !== null && mouse.y !== null) {
          const dx = mouse.x - this.x;
          const dy = mouse.y - this.y;
          const distancia = Math.sqrt(dx * dx + dy * dy);

          if (distancia < 60) {
            const forca = (60 - distancia) / 60;
            this.x -= (dx / distancia) * forca * 1.5;
            this.y -= (dy / distancia) * forca * 1.5;
          }
        }
      }

      desenhar() {
        ctx.beginPath();
        ctx.arc(this.x, this.y, this.tamanho, 0, Math.PI * 2);
        ctx.fillStyle = "rgba(255, 42, 95, 0.65)";
        ctx.fill();
      }
    }

    function iniciarParticulas() {
      particulas = [];
      const quantidade = Math.min(Math.floor((largura * altura) / 28000), 45);
      for (let i = 0; i < quantidade; i++) {
        particulas.push(new Particula());
      }
    }

    function conectarParticulas() {
      const ehModoClaro = document.body.classList.contains("light-mode");

      for (let a = 0; a < particulas.length; a++) {
        for (let b = a + 1; b < particulas.length; b++) {
          const dx = particulas[a].x - particulas[b].x;
          const dy = particulas[a].y - particulas[b].y;
          const distancia = Math.sqrt(dx * dx + dy * dy);

          if (distancia < 100) {
            const opacidade =
              (1 - distancia / 100) * (ehModoClaro ? 0.15 : 0.25);
            ctx.strokeStyle = `rgba(255, 42, 95, ${opacidade})`;
            ctx.lineWidth = 0.7;
            ctx.beginPath();
            ctx.moveTo(particulas[a].x, particulas[a].y);
            ctx.lineTo(particulas[b].x, particulas[b].y);
            ctx.stroke();
          }
        }

        if (mouse.x !== null && mouse.y !== null) {
          const dxMouse = particulas[a].x - mouse.x;
          const dyMouse = particulas[a].y - mouse.y;
          const distMouse = Math.sqrt(dxMouse * dxMouse + dyMouse * dyMouse);

          if (distMouse < mouse.raio) {
            const opacidadeMouse = (1 - distMouse / mouse.raio) * 0.45;
            ctx.strokeStyle = `rgba(255, 123, 99, ${opacidadeMouse})`;
            ctx.lineWidth = 0.9;
            ctx.beginPath();
            ctx.moveTo(particulas[a].x, particulas[a].y);
            ctx.lineTo(mouse.x, mouse.y);
            ctx.stroke();
          }
        }
      }
    }

    function animarRede() {
      ctx.clearRect(0, 0, largura, altura);

      particulas.forEach((p) => {
        p.atualizar();
        p.desenhar();
      });

      conectarParticulas();
      requestAnimationFrame(animarRede);
    }

    window.addEventListener("resize", redimensionarCanvas);
    redimensionarCanvas();
    animarRede();
  }
});
