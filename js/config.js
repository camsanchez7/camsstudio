/* ==========================================================================
   CONFIG.JS · Comportamiento de los componentes
   ========================================================================== */
window.SITE_CONFIG = {
  /* Tema de color: "claro" (fondo blanco) u "oscuro" (fondo negro).
     Los colores de cada tema se editan en css/config.css */
  theme: "claro",

  /* Formulario de Tally (lo que va después de tally.so/r/) */
  tally: { formId: "xX846o", hideTitle: true, transparentBackground: true },

  /* Cursiva de puntos (efecto punto cruz). No está aplicada a nada por ahora:
     agregá data-pixel a cualquier texto para usarla (data-pixel="fill" = rellena).
     font: cualquier fuente caligráfica de Google Fonts cargada en el <head>. */
  pixel: {
    enabled: true,
    font: "Dancing Script",
    style: "outline",      // "outline" = contorno bordado · "fill" = letra rellena
    cell: 0.03,           // tamaño del punto, relativo al tamaño de letra (más chico = más definido)
    weight: 1.2,           // grosor extra del trazo, en puntos
    threshold: 90,         // 0 a 255: más bajo = trazo más grueso
    lineHeight: 0.95,
  },

  /* Portada: objetos alrededor del nombre que se pueden arrastrar.
     x / y: posición inicial en % de la portada (centro del objeto)
     mx / my: posición en celulares (opcional)
     w:     ancho (cualquier medida CSS) · r: rotación inicial en grados
     Para sumar uno, agregá una línea con su imagen en assets/objetos/.          */
  desk: {
    enabled: true,
    tiltOnDrag: 8,         // grados que se inclina mientras lo arrastrás
    throwRotate: true,     // al soltar queda con una leve rotación nueva
    /* Entrada: al cargar, los objetos arrancan juntos sobre el nombre y se reparten.
       x / y: punto de partida en % · scale: tamaño inicial · duration y stagger en ms
       (stagger = demora entre un objeto y el siguiente) · enabled: false para sacarla */
    intro: { enabled: true, x: 50, y: 45, scale: 0.55, delay: 350, duration: 1100, stagger: 60 },
    items: [
      { src: "assets/objetos/corazon.webp",    alt: "Botón de corazón",  x: 12, y: 20, w: "clamp(80px, 11vw, 170px)", r: -12, mx: 14, my: 12 },
      { src: "assets/objetos/megafono.webp",   alt: "Megáfono",          x: 86, y: 24, w: "clamp(110px, 15vw, 230px)", r: 8, mx: 80, my: 14 },
      { src: "assets/objetos/reloj.webp",      alt: "Reloj despertador", x: 20, y: 74, w: "clamp(100px, 13vw, 200px)", r: -6, mx: 18, my: 82 },
      { src: "assets/objetos/estrella.webp",   alt: "Parche de estrella", x: 66, y: 78, w: "clamp(70px, 8vw, 120px)", r: 14, mx: 55, my: 8 },
      { src: "assets/objetos/concha.webp",     alt: "Concha iridiscente", x: 38, y: 16, w: "clamp(70px, 8vw, 125px)", r: -8, mx: 36, my: 22 },
      { src: "assets/objetos/caramelo.webp",   alt: "Caramelo",          x: 80, y: 70, w: "clamp(80px, 10vw, 150px)", r: 20, mx: 72, my: 78 },
      { src: "assets/objetos/cafe.webp",       alt: "Café helado",       x: 92, y: 50, w: "clamp(60px, 7vw, 110px)", r: 4, mx: 88, my: 64 },
      { src: "assets/objetos/etiqueta.webp",   alt: "Etiqueta de precio", x: 47, y: 80, w: "clamp(90px, 10vw, 150px)", r: -10, mx: 50, my: 84 },
      { src: "assets/objetos/encendedor.webp", alt: "Encendedor",        x: 6,  y: 50, w: "clamp(28px, 3.2vw, 48px)", r: -18, mx: 12, my: 64 },
      { src: "assets/objetos/chinche.webp",    alt: "Chinche roja",      x: 40, y: 84, w: "clamp(50px, 5.5vw, 85px)", r: 12, mx: 88, my: 86 },
      { src: "assets/objetos/mariposa.png",    alt: "Mariposa",          x: 62, y: 20, w: "clamp(60px, 6.5vw, 100px)", r: -10, mx: 64, my: 26 },
    ],
  },

  /* Carrusel automático de proyectos (home) */
  carousel: {
    speed: 40,             // segundos por vuelta completa (más alto = más lento)
    pauseOnHover: true,
  },

  /* Cursor con imagen. enabled: false para usar el cursor normal */
  cursor: { enabled: true, image: "assets/img/cursor-estrella.png", size: 40, smoothing: 0.35 },

  /* Aparición suave al hacer scroll */
  reveal: { enabled: true, stagger: 0.08, threshold: 0.15 },

  /* Nav: al bajar se convierte en una barra flotante redondeada (estilos en css/config.css) */
  nav: { floating: true, floatAfter: 40 },   // px de scroll antes de que flote
};

document.documentElement.dataset.theme = window.SITE_CONFIG.theme || "claro";
