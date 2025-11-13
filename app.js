document.addEventListener("DOMContentLoaded", () => {
  const thoughtInput = document.getElementById("thoughtInput");
  const saveBtn = document.getElementById("saveBtn");
  const emotionResult = document.getElementById("emotionResult");
  const thoughtList = document.getElementById("thoughtList");
  const chartCanvas = document.getElementById("emotionChart"); // para la gráfica

  const emociones = {
    alegria: [
      "feliz", "contento", "alegría", "sonrisa", "entusiasmo", "agradecido",
      "genial", "fantástico", "increíble", "divertido", "emocionado",
      "buen día", "me fue bien", "todo bien", "positivo", "buen humor", "maravilloso"
    ],
    tristeza: ["triste", "solo", "deprimido", "llorando", "melancolía", "vacío", "mal", "desanimado"],
    enojo: ["enojado", "molesto", "furioso", "rabia", "irritado", "fastidiado"],
    miedo: ["miedo", "asustado", "ansioso", "nervioso", "preocupado", "temor"],
    amor: ["amor", "querer", "cariño", "te amo", "aprecio", "corazón", "mi crush", "encantado", "amoroso"],
    sorpresa: ["sorprendido", "impresionado", "inesperado", "wow", "asombroso", "no me lo esperaba"]
  };

  function analizarEmocion(texto) {
    const textoMin = texto.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");
    let resultados = new Set();

    const emocionesDict = {
      alegria: [
        "feliz", "content", "alegr", "emocion", "sonrisa", "divertid", "entusias",
        "agradec", "genial", "maravill", "increibl", "positivo", "bien", "tranquil"
      ],
      tristeza: [
        "triste", "solo", "sola", "llor", "deprim", "melancol", "vac", "mal", "nostalg", "cansad"
      ],
      enojo: ["enoj", "molest", "furios", "rabia", "irrit", "fastidi", "odio"],
      miedo: ["miedo", "asust", "ansios", "nervios", "preocup", "temor", "panico"],
      amor: ["amor", "quier", "cariñ", "te amo", "aprec", "corazon", "crush", "encant"],
      sorpresa: ["sorprend", "impresion", "inesperad", "wow", "asomb", "no me lo esperaba"],
      aburrimiento: ["aburr", "tedio", "monoton", "interes", "cansancio", "rutina"],
      ansiedad: ["ansiedad", "estres", "angust", "preocup", "nervios", "tension", "inquiet"]
    };

    for (let emocion in emocionesDict) {
      for (let palabra of emocionesDict[emocion]) {
        if (textoMin.includes(palabra)) {
          resultados.add(emocion);
          break;
        }
      }
    }

    if (typeof Sentiment !== "undefined") {
      const sentiment = new Sentiment();
      const analisis = sentiment.analyze(texto);
      if (analisis.score > 0) resultados.add("alegría");
      else if (analisis.score < 0) resultados.add("tristeza");
    }

    if (resultados.size === 0)
      return "No se detectaron emociones claras en el texto.";
    return "Emociones detectadas: " + [...resultados].join(", ");
  }

  function guardarPensamiento() {
    const texto = thoughtInput.value.trim();
    if (!texto) {
      alert("Por favor, escribe algo antes de guardar.");
      return;
    }

    const resultado = analizarEmocion(texto);
    emotionResult.textContent = resultado;

    const pensamiento = {
      texto,
      resultado,
      fecha: new Date().toLocaleString()
    };

    let pensamientos = JSON.parse(localStorage.getItem("pensamientos")) || [];
    pensamientos.push(pensamiento);
    localStorage.setItem("pensamientos", JSON.stringify(pensamientos));

    mostrarPensamientos();
    actualizarGrafica();
    thoughtInput.value = "";
  }

  function mostrarPensamientos() {
    const pensamientos = JSON.parse(localStorage.getItem("pensamientos")) || [];
    thoughtList.innerHTML = "";

    pensamientos.forEach(p => {
      const li = document.createElement("li");
      li.innerHTML = `<strong>${p.fecha}</strong><br>${p.texto}<br><em>${p.resultado}</em>`;
      thoughtList.prepend(li);
    });
  }

  let emotionChart;
  if (chartCanvas) {
    const ctx = chartCanvas.getContext("2d");
    emotionChart = new Chart(ctx, {
      type: "bar",
      data: {
        labels: ["Alegría", "Tristeza", "Enojo", "Miedo", "Amor", "Sorpresa", "Aburrimiento", "Ansiedad"],
        datasets: [{
          label: "Emociones detectadas",
          data: [0, 0, 0, 0, 0, 0, 0, 0],
          backgroundColor: [
            "#FFD93D", "#6BCB77", "#FF6B6B", "#4D96FF", "#FFB5E8", "#C9BBCF", "#A0AEC0", "#90CDF4"
          ],
          borderWidth: 1
        }]
      },
      options: {
        scales: {
          y: {
            beginAtZero: true,
            ticks: { stepSize: 1 }
          }
        },
        plugins: {
          legend: { display: false }
        }
      }
    });
  }

    function actualizarGrafica() {
        if (!emotionChart) return;

        const pensamientos = JSON.parse(localStorage.getItem("pensamientos")) || [];
        const conteos = { 
        alegria: 0, tristeza: 0, enojo: 0, miedo: 0, amor: 0, sorpresa: 0, 
        aburrimiento: 0, ansiedad: 0 
        };

        pensamientos.forEach(p => {
        for (let emocion in conteos) {
            if (p.resultado.toLowerCase().includes(emocion)) conteos[emocion]++;
        }
        });

        emotionChart.data.datasets[0].data = [
        conteos.alegria, conteos.tristeza, conteos.enojo, conteos.miedo,
        conteos.amor, conteos.sorpresa, conteos.aburrimiento, conteos.ansiedad
        ];
        emotionChart.update();

        const total = Object.values(conteos).reduce((a,b)=>a+b,0);
        const maxEmocion = Object.keys(conteos).reduce((a,b) => conteos[a] > conteos[b] ? a : b);
        const recomendacionBox = document.getElementById("recommendation");
        let mensaje = "";

        if (total === 0) {
        mensaje = "Aún no hay suficientes datos para dar una recomendación.";
        } else {
        switch (maxEmocion) {
            case "alegria":
            mensaje = "Se nota que estás pasando buenos momentos. Sigue disfrutando y comparte tu alegría con los demás. Aprovecha esta energía para hacer cosas nuevas, conectar con tus amigos o empezar un proyecto que te entusiasme.";
            break;

            case "tristeza":
            mensaje = "Has estado algo triste últimamente. Recuerda que está bien sentirse así, no tienes que ocultarlo. Intenta escuchar música que te relaje, escribir lo que sientes o salir a caminar un poco. Hablar con alguien de confianza puede ayudarte a sentirte mejor.";
            if (conteos.tristeza >= 3) mensaje += "<br><strong>Si la tristeza se mantiene varios días, considera hablar con un psicólogo o consejero.</strong>";
            break;

            case "enojo":
            mensaje = "Has expresado enojo recientemente. Es una emoción válida, pero puedes canalizarla de forma sana: da un paseo, escribe lo que te molesta o haz algo de ejercicio. Practicar respiración profunda o darte unos minutos de calma también puede ayudarte a tranquilizarte.";
            break;

            case "miedo":
            mensaje = "Has mostrado señales de miedo o preocupación. Intenta hacer respiraciones profundas (inhalar 4 segundos, mantener 4, exhalar 4). Hablar con alguien de confianza o escribir tus pensamientos puede ayudarte a liberar esa tensión. Recuerda que el miedo se reduce cuando lo enfrentas poco a poco.";
            break;

            case "amor":
            mensaje = "El amor está presente en tus pensamientos. Valora a las personas que te hacen sentir bien y exprésales tu cariño. También recuerda darte amor a ti misma: descansar, cuidarte y reconocer tus logros.";
            break;

            case "sorpresa":
            mensaje = "Has experimentado situaciones inesperadas. Disfruta de lo nuevo y mantén una mente abierta. A veces lo desconocido puede traer oportunidades positivas si lo enfrentas con curiosidad y calma.";
            break;

            case "aburrimiento":
            mensaje = "Parece que te has sentido aburrida o sin motivación. Prueba cambiar de rutina: juega algo, escucha música nueva, sal a caminar, aprende una receta o mira una película distinta. Un pequeño cambio puede ayudarte a recuperar el ánimo.";
            break;

            case "ansiedad":
            mensaje = "Has mostrado señales de ansiedad o estrés. Haz pausas breves durante el día para respirar profundamente, estirarte o meditar un minuto. Evita saturarte con redes sociales y procura dormir bien. Escribir lo que te preocupa también puede ayudarte a liberar tensión.";
            if (conteos.ansiedad >= 3) mensaje += "<br><strong>Si esto persiste o afecta tu descanso, hablar con un profesional puede ser de gran ayuda.</strong>";
            break;
        }
        }

        recomendacionBox.innerHTML = mensaje;
    }

    saveBtn.addEventListener("click", guardarPensamiento);
    mostrarPensamientos();
    actualizarGrafica();
    });

