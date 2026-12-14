let preguntas = [];
let indiceActual = 0;
let respuestasUsuario = {};
let tiempoRestante = 15 * 60;
let intervaloReloj = null;

const pantallaExamen = document.getElementById("pantalla-examen");
const pantallaResultados = document.getElementById("pantalla-resultados");

async function cargarPreguntas() {
  try {
    const respuesta = await fetch("preguntas.json");
    if (!respuesta.ok) {
      throw new Error("No se encontró preguntas.json");
    }
    preguntas = await respuesta.json();
    document.getElementById("total-preguntas").textContent = preguntas.length;
    mostrarPregunta();
    iniciarReloj();
  } catch (error) {
    document.getElementById("enunciado-pregunta").textContent =
      "Error al cargar preguntas. Asegúrate de abrir la web con Live Server y revisar preguntas.json.";
    console.error(error);
  }
}

function mostrarPregunta() {
  const p = preguntas[indiceActual];
  document.getElementById("num-actual").textContent = indiceActual + 1;
  document.getElementById("curso-pregunta").textContent = p.curso;
  document.getElementById("enunciado-pregunta").textContent = p.enunciado;
  const imgElemento = document.getElementById("imagen-pregunta");
  if (p.imagen) {
  imgElemento.src = p.imagen;
  imgElemento.classList.remove("oculto");
  } else {
  imgElemento.src = "";
  imgElemento.classList.add("oculto");
  }

  const contenedor = document.getElementById("opciones-contenedor");
  contenedor.innerHTML = "";

  for (const letra in p.opciones) {
    const label = document.createElement("label");
    label.className = "opcion";

    const radio = document.createElement("input");
    radio.type = "radio";
    radio.name = "opcion";
    radio.value = letra;
    radio.checked = respuestasUsuario[p.id] === letra;

    radio.addEventListener("change", () => {
      respuestasUsuario[p.id] = letra;
    });

    label.appendChild(radio);
    label.appendChild(document.createTextNode(` ${letra}) ${p.opciones[letra]}`));
    contenedor.appendChild(label);
  }

  document.getElementById("btn-anterior").disabled = indiceActual === 0;
  document.getElementById("btn-siguiente").disabled = indiceActual === preguntas.length - 1;
}

document.getElementById("btn-anterior").addEventListener("click", () => {
  if (indiceActual > 0) {
    indiceActual--;
    mostrarPregunta();
  }
});

document.getElementById("btn-siguiente").addEventListener("click", () => {
  if (indiceActual < preguntas.length - 1) {
    indiceActual++;
    mostrarPregunta();
  }
});

document.getElementById("btn-finalizar").addEventListener("click", finalizarExamen);

function iniciarReloj() {
  intervaloReloj = setInterval(() => {
    tiempoRestante--;
    const minutos = Math.floor(tiempoRestante / 60);
    const segundos = tiempoRestante % 60;
    document.getElementById("reloj").textContent =
      `${String(minutos).padStart(2, "0")}:${String(segundos).padStart(2, "0")}`;

    if (tiempoRestante <= 0) {
      finalizarExamen();
    }
  }, 1000);
}

function finalizarExamen() {
  clearInterval(intervaloReloj);
  pantallaExamen.classList.add("oculto");
  pantallaResultados.classList.remove("oculto");

  let puntaje = 0;
  let correctas = 0;
  let incorrectas = 0;
  let enBlanco = 0;
  let detalleHTML = "";

  preguntas.forEach((p, i) => {
    const marcada = respuestasUsuario[p.id];
    let estado = "";

    if (!marcada) {
      enBlanco++;
      estado = "En blanco (0 pts)";
    } else if (marcada === p.respuesta_correcta) {
      correctas++;
      puntaje += 10;
      estado = "Correcta (+10 pts)";
    } else {
      incorrectas++;
      puntaje -= 2;
      estado = `Incorrecta (-2 pts) | Correcta: ${p.respuesta_correcta}`;
    }

    detalleHTML += `<p><strong>Pregunta ${i + 1}:</strong> Tu respuesta: ${marcada || "Ninguna"} — ${estado}</p>`;
  });

  document.getElementById("resumen-puntaje").textContent =
    `Puntaje total: ${puntaje} | Correctas: ${correctas} | Incorrectas: ${incorrectas} | En blanco: ${enBlanco}`;
  document.getElementById("detalle-preguntas").innerHTML = detalleHTML;
}

cargarPreguntas();