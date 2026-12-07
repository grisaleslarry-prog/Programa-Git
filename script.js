// =======================================
// PSICOCONECTA - SCRIPT PRINCIPAL UNIFICADO
// =======================================

// Firebase Imports
import { db } from "./firebase.js";
import {
    collection,
    addDoc,
    getDocs,
    query,
    where,
    orderBy
} from "https://www.gstatic.com/firebasejs/12.17.1/firebase-firestore.js";
import {
    getAuth,
    createUserWithEmailAndPassword,
    signInWithEmailAndPassword,
    onAuthStateChanged,
    signOut
} from "https://www.gstatic.com/firebasejs/12.17.1/firebase-auth.js";

// Inicializar Authentication
const auth = getAuth();

// =======================================
// MOSTRAR CONTRASEÑA
// =======================================
window.mostrarContrasena = function(){
    const campo = document.getElementById("contrasena");
    const iconoOjo = document.getElementById("icono-ojo");
    
    if(!campo) return;

    if (campo.type === "password") {
        campo.type = "text";
        if (iconoOjo) iconoOjo.setAttribute("name", "eye-off-outline");
    } else {
        campo.type = "password";
        if (iconoOjo) iconoOjo.setAttribute("name", "eye-outline");
    }
};

// =======================================
// INICIAR SESIÓN
// =======================================
window.iniciarSesion = async function () {
    const correo = document.getElementById("correo");
    const contrasena = document.getElementById("contrasena");

    if (!correo || !contrasena) return;

    if (correo.value.trim() === "") {
        alert("Por favor ingresa tu correo.");
        correo.focus();
        return;
    }

    if (contrasena.value.trim() === "") {
        alert("Por favor ingresa tu contraseña.");
        contrasena.focus();
        return;
    }

    try {
        const usuario = await signInWithEmailAndPassword(
            auth,
            correo.value.trim(),
            contrasena.value
        );

        console.log("Usuario inició sesión:", usuario.user);
        alert("✅ ¡Bienvenido a Psicoconecta!");
        window.location.href = "PANEL.html";

    } catch (error) {
        console.error("Error al iniciar sesión:", error);

        if (
            error.code === "auth/invalid-credential" ||
            error.code === "auth/user-not-found" ||
            error.code === "auth/wrong-password"
        ) {
            alert("❌ Correo o contraseña incorrectos.");
        } else if (error.code === "auth/invalid-email") {
            alert("❌ El correo electrónico no es válido.");
        } else {
            alert("❌ No se pudo iniciar sesión.");
        }
    }
};

// =======================================
// PROTEGER PÁGINAS PRIVADAS
// =======================================
window.protegerPagina = function () {
    onAuthStateChanged(auth, (usuario) => {
        if (!usuario) {
            alert("Debes iniciar sesión para acceder.");
            window.location.href = "PAGINA LOGIN.html";
        }
    });
};

// =======================================
// REGISTRAR USUARIO
// =======================================
window.registrarUsuario = async function () {
    const nombre = document.getElementById("nombre");
    const correo = document.getElementById("correo");
    const contrasena = document.getElementById("contrasena");
    const confirmar = document.getElementById("confirmar");

    if (!nombre || !correo || !contrasena || !confirmar) return;

    if (nombre.value.trim() === "") {
        alert("Por favor escribe tu nombre completo.");
        nombre.focus();
        return;
    }

    if (correo.value.trim() === "") {
        alert("Por favor escribe tu correo.");
        correo.focus();
        return;
    }

    if (contrasena.value.trim() === "") {
        alert("Por favor crea una contraseña.");
        contrasena.focus();
        return;
    }

    if (confirmar.value.trim() === "") {
        alert("Por favor confirma tu contraseña.");
        confirmar.focus();
        return;
    }

    if (contrasena.value !== confirmar.value) {
        alert("Las contraseñas no coinciden.");
        confirmar.focus();
        return;
    }

    if (contrasena.value.length < 6) {
        alert("La contraseña debe tener mínimo 6 caracteres.");
        contrasena.focus();
        return;
    }

    try {
        const usuario = await createUserWithEmailAndPassword(
            auth,
            correo.value.trim(),
            contrasena.value
        );

        console.log("Usuario creado:", usuario.user);
        alert("✅ Cuenta creada correctamente.");
        window.location.href = "PAGINA LOGIN.html";

    } catch (error) {
        console.error("Error al registrar:", error);

        if (error.code === "auth/email-already-in-use") {
            alert("❌ Este correo ya está registrado.");
        } else if (error.code === "auth/invalid-email") {
            alert("❌ El correo electrónico no es válido.");
        } else if (error.code === "auth/weak-password") {
            alert("❌ La contraseña es demasiado débil.");
        } else {
            alert("❌ No se pudo crear la cuenta.");
        }
    }
};

// =======================================
// MÓDULO DE CITAS - FLATPICKR (COLOMBIA)
// =======================================
const festivosColombia2026 = [
    "2026-01-01", "2026-01-12", "2026-03-23", "2026-04-02", "2026-04-03",
    "2026-05-01", "2026-05-18", "2026-06-08", "2026-06-15", "2026-06-29",
    "2026-07-20", "2026-08-07", "2026-08-17", "2026-10-12", "2026-11-02",
    "2026-11-16", "2026-12-08", "2026-12-25"
];

document.addEventListener("DOMContentLoaded", function () {
    const inputFecha = document.getElementById("fecha");

    if (inputFecha) {
        flatpickr(inputFecha, {
            locale: "es",
            minDate: "today",
            dateFormat: "Y-m-d",
            disable: [
                function(date) {
                    return (date.getDay() === 0 || date.getDay() === 6);
                },
                function(date) {
                    const anio = date.getFullYear();
                    const mes = String(date.getMonth() + 1).padStart(2, '0');
                    const dia = String(date.getDate()).padStart(2, '0');
                    const fechaString = `${anio}-${mes}-${dia}`;
                    return festivosColombia2026.includes(fechaString);
                }
            ],
            onChange: function(selectedDates, dateStr) {
                consultarHorariosMySQL(dateStr);
            }
        });
    }
});

async function consultarHorariosMySQL(fechaSeleccionada) {
    const selectHora = document.getElementById("hora");
    if (!selectHora) return;

    try {
        const citasStorage = JSON.parse(localStorage.getItem("citasPsicoconecta")) || [];
        const horasOcupadas = citasStorage
            .filter(c => c.fecha === fechaSeleccionada)
            .map(c => c.hora);

        selectHora.innerHTML = '<option value="">Seleccione una hora</option>';

        const horariosTotales = [
            "07:00 AM", "08:00 AM", "09:00 AM", "10:00 AM",
            "02:00 PM", "03:00 PM", "04:00 PM", "08:00 PM"
        ];

        horariosTotales.forEach((hora) => {
            const opcion = document.createElement("option");
            opcion.value = hora;
            opcion.textContent = hora;

            if (horasOcupadas.includes(hora)) {
                opcion.textContent += " (Reservada)";
                opcion.disabled = true;
            }

            selectHora.appendChild(opcion);
        });

    } catch (error) {
        console.error("Error al consultar horarios:", error);
    }
}

window.guardarCita = async function () {
    const nombre = document.getElementById("nombrePaciente")?.value.trim();
    const correo = document.getElementById("correoPaciente")?.value.trim();
    const telefono = document.getElementById("telefonoPaciente")?.value.trim();
    const fecha = document.getElementById("fecha")?.value;
    const hora = document.getElementById("hora")?.value;
    const motivo = document.getElementById("motivo")?.value.trim();

    if (!nombre) { alert("Por favor escribe tu nombre."); return; }
    if (!correo) { alert("Por favor escribe tu correo."); return; }
    if (!telefono) { alert("Por favor escribe tu celular."); return; }
    if (!fecha) { alert("Selecciona una fecha."); return; }
    if (!hora) { alert("Selecciona una hora."); return; }
    if (!motivo) { alert("Escribe el motivo de la consulta."); return; }

    const datosCita = {
        nombre,
        correo,
        telefono,
        psicologo: "Larry Grisales",
        modalidad: "Consulta Virtual",
        fecha,
        hora,
        motivo,
        estado: "Pendiente"
    };

    try {
        let citasLocales = JSON.parse(localStorage.getItem("citasPsicoconecta")) || [];
        citasLocales.push(datosCita);
        localStorage.setItem("citasPsicoconecta", JSON.stringify(citasLocales));

        alert(`✅ ¡Cita agendada con éxito, ${nombre}! Te esperamos el ${fecha} a las ${hora}.`);
        window.location.href = 'PANEL.html';

    } catch (error) {
        console.error("Error al guardar cita:", error);
        alert("Hubo un problema al registrar tu cita.");
    }
};

// =======================================
// CARGAR DATOS DEL PERFIL
// =======================================
function cargarPerfil() {
    onAuthStateChanged(auth, (usuario) => {
        if (!usuario) return;
        const correoPerfil = document.getElementById("correoPerfil");
        if (correoPerfil) {
            correoPerfil.value = usuario.email;
        }
    });
}

window.addEventListener("load", function () {
    cargarPerfil();
    cargarGraficaEmocional();
});

// =======================================
// DIARIO EMOCIONAL & GRÁFICA (UNIFICADO)
// =======================================
window.guardarDiario = async function () {
    const emocion = document.getElementById("emocion");
    const intensidad = document.getElementById("intensidad");
    const situacion = document.getElementById("situacion");
    const pensamiento = document.getElementById("pensamiento");
    const conducta = document.getElementById("conducta");
    const estrategia = document.getElementById("estrategia");
    const necesidad = document.getElementById("necesidad");

    const usuario = auth.currentUser;

    if (!usuario) {
        alert("Debes iniciar sesión para guardar una entrada.");
        return;
    }

    if (!emocion || !intensidad || !situacion) {
        alert("Faltan campos obligatorios en el diario.");
        return;
    }

    if (emocion.value === "") {
        alert("Por favor selecciona cómo te sientes.");
        emocion.focus();
        return;
    }

    if (situacion.value.trim() === "") {
        alert("Por favor describe qué ocurrió hoy.");
        situacion.focus();
        return;
    }

    try {
        await addDoc(collection(db, "diario"), {
            usuarioId: usuario.uid,
            correoUsuario: usuario.email,
            emocion: emocion.value,
            intensidad: Number(intensidad.value),
            situacion: situacion.value.trim(),
            pensamiento: pensamiento ? pensamiento.value.trim() : "",
            conducta: conducta ? conducta.value.trim() : "",
            estrategia: estrategia ? estrategia.value.trim() : "",
            necesidad: necesidad ? necesidad.value.trim() : "",
            fechaRegistro: new Date()
        });

        const fechaHoy = new Date().toLocaleDateString("es-CO", { month: 'short', day: 'numeric' });
        const nuevaEntradaLocal = {
            fecha: fechaHoy,
            emocion: emocion.value,
            intensidad: parseInt(intensidad.value),
            situacion: situacion.value.trim()
        };

        let historial = JSON.parse(localStorage.getItem("historialEmocional")) || [];
        historial.push(nuevaEntradaLocal);
        localStorage.setItem("historialEmocional", JSON.stringify(historial));

        alert("✅ Tu entrada emocional fue guardada correctamente en tu diario y nube. 💙");

        emocion.value = "";
        intensidad.value = 5;
        situacion.value = "";
        if (pensamiento) pensamiento.value = "";
        if (conducta) conducta.value = "";
        if (estrategia) estrategia.value = "";
        if (necesidad) necesidad.value = "";

        const valorIntensidad = document.getElementById("valorIntensidad");
        if (valorIntensidad) {
            valorIntensidad.textContent = "Intensidad: 5/10";
        }

        cargarGraficaEmocional();

    } catch (error) {
        console.error("Error al guardar diario:", error);
        alert("❌ No se pudo guardar la entrada.");
    }
};

let miGrafica = null;

function cargarGraficaEmocional() {
    const canvas = document.getElementById("graficaEmociones");
    if (!canvas) return;

    const historial = JSON.parse(localStorage.getItem("historialEmocional")) || [];
    const etiquetasFechas = historial.map(item => item.fecha);
    const valoresIntensidad = historial.map(item => item.intensidad);

    if (miGrafica) {
        miGrafica.destroy();
    }

    const ctx = canvas.getContext("2d");
    miGrafica = new Chart(ctx, {
        type: 'line',
        data: {
            labels: etiquetasFechas.length > 0 ? etiquetasFechas : ["Sin datos aún"],
            datasets: [{
                label: 'Intensidad de la emoción (1-10)',
                data: valoresIntensidad.length > 0 ? valoresIntensidad : [0],
                borderColor: '#3a5a40',
                backgroundColor: 'rgba(58, 90, 64, 0.1)',
                borderWidth: 3,
                tension: 0.3,
                fill: true,
                pointRadius: 5,
                pointBackgroundColor: '#3a5a40'
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            scales: {
                y: {
                    min: 1,
                    max: 10,
                    ticks: { stepSize: 1 }
                }
            }
        }
    });
}

// =======================================
// MASCOTAS VIRTUALES - INTERACCIÓN INTELIGENTE & FRASES
// =======================================
const frasesMascotas = {
    gato: {
        "Muy bien": "Hm. Supongo que hoy estuvo... aceptable. No te emociones tanto. 😏",
        "Bien": "...Te voy a dejar que me rasques detrás de la oreja. Solo hoy. 🐱",
        "Neutral": "Estoy aquí. No porque me importes. Solo porque quiero. ...Bueno, sí me importas. 🤍",
        "Triste": "Ven. Me voy a sentar encima de ti un rato. No es un abrazo. Es que tengo frío. 🐱🤍",
        "Ansioso": "Para. Respira. Mírame a los ojos. Yo nunca me altero... casi nunca. Hazme caso. 😒",
        "Enojado": "Entiendo ese enojo. Yo también tiro cosas cuando me molesto. Pero respiremos... las cosas se rompen. 😂🐱",
        "Muy triste": "...Me quedo aquí. No me voy. Aunque finja que no me importa, sí me importa. Mucho. 🤍"
    },
    capibara: {
        "Muy bien": "Qué bien... qué tranqui... qué rico ese día. Así me gusta. 😌",
        "Bien": "Todo fluye... todo pasa... todo está bien. Respira y disfruta. 🦫",
        "Neutral": "Ni fu ni fa... y eso también está bien. Aquí sentaditos los dos. 😌",
        "Triste": "Ven, siéntate a mi lado sin decir nada. A veces solo hay que estar. 🤍",
        "Ansioso": "Shhh... respira... mira cómo yo no me altero por nada. Aprende del capibara. 😌🦫",
        "Enojado": "Mmm... interesante esa emoción... pero yo no me altero. Exhala despacito conmigo. 🦫",
        "Muy triste": "Aquí estoy. Sin afán. Sin prisa. El tiempo que necesites. 🤍😌"
    },
    cerebro: {
        "Muy bien": "¡Datos confirmados! Hoy tu rendimiento es excepcional. ¡Los números no mienten! 📊",
        "Bien": "Análisis completado: día positivo. Tus neuronas están funcionando de maravilla. 🔬",
        "Neutral": "Hmm... estado estable. Recopilando información para optimizar el resto del día. 🧪",
        "Triste": "Detectando tristeza... ¿sabías que llorar libera oxitocina? Es científicamente válido sentir. 🤍",
        "Ansioso": "¡Interesante! Tu amígdala está muy activa hoy. Respiremos para regular el cortisol juntos. 🧬",
        "Enojado": "Activación del lóbulo frontal requerida. Analicemos la situación antes de reaccionar. La lógica es tu aliada. 🔭",
        "Muy triste": "Emoción compleja detectada. Recuerda: pedir apoyo es lo más inteligente que puedes hacer. Aquí estoy. 🧠🤍"
    },
    perro: {
        "Muy bien": "¡GUAU GUAU GUAU! ¡Sabía que podías! ¡Estoy tan feliz por ti que no me caben más saltos! 🐾",
        "Bien": "¡Qué día tan bueno! ¡Muevo la colita nada más de verte así! 🐾",
        "Neutral": "Aquí estoy meneando la cola esperando que me cuentes todo. ¡Soy todo oídos! 🐶",
        "Triste": "Ven, te lamo la carita y te hago cosquillas hasta que sonrías. ¡No te rindas! 🤍",
        "Ansioso": "¡Ey ey ey! Respira conmigo. Uno... two... ¡y un abrazo perruno de regalo! 🐶",
        "Enojado": "¡Guau! Entiendo que estás molesto, pero mira mi carita... ¿ya te dieron ganas de sonreír? 😂🐾",
        "Muy triste": "No me voy a ningún lado. Me quedo aquí moviendo la colita hasta que te sientas mejor. Siempre. 🤍🐶"
    },
    oso: {
        "Muy bien": "¡Así se hace! Hoy demostraste toda tu fuerza. Estoy orgulloso de ti 💪",
        "Bien": "Buen día, lo estás manejando con solidez. Sigue adelante, yo te respaldo.",
        "Neutral": "Aquí estoy, firme a tu lado. No importa cómo sea el día, no te dejo solo.",
        "Triste": "Ven, te cubro con mis brazos. Nada te va a hacer daño mientras estés aquí 🤍",
        "Ansioso": "Respira conmigo, despacio y profundo. Estoy aquí y nada malo va a pasarte.",
        "Enojado": "Siento tu fuerza y la entiendo. Canalízala conmigo, juntos la transformamos en algo bueno 🐻",
        "Muy triste": "No me muevo de tu lado. Te protejo, te acompaño y esperamos juntos a que pase la tormenta 🤍🐻"
    },
    pinguino: {
        "Muy bien": "¡Pasos firmes y corazón contento! Hoy brillas muchísimo.",
        "Bien": "Qué día tan lindo, caminemos juntos con paso seguro y feliz.",
        "Neutral": "Aquí estoy a tu lado, con mi barriguita y todo, acompañándote.",
        "Triste": "Ven, te doy un abrazo pingüinesco bien apretadito. Todo va a estar bien.",
        "Ansioso": "Respira conmigo, despacito. Un pasito pequeño a la vez, que tú puedes.",
        "Enojado": "Sé que estás molesto y está bien. Sopla fuerte y suéltalo, yo aquí te espero.",
        "Muy triste": "No te suelto. Me quedo aquí contigo todo el tiempo que necesites. 🤍"
    },
    zorro: {
        "Muy bien": "¡Mente brillante y día ganado! Hoy todo está fluyendo a tu favor.",
        "Bien": "Buen día, lo estás manejando con inteligencia y calma.",
        "Neutral": "Observando el panorama con cautela... a veces la pausa también es estrategia.",
        "Triste": "Incluso el zorro más astuto necesita descansar. Date ese permiso hoy.",
        "Ansioso": "Enfoca esa mente tan ágil en el aquí y ahora, un pensamiento a la vez.",
        "Enojado": "Esa energía tiene poder, canalízala con inteligencia y no la desperdicies.",
        "Muy triste": "Recárgate en silencio, que mañana vuelves más fuerte. Aquí estoy contigo."
    },
    conejo: {
        "Muy bien": "¡Saltando de felicidad por ti! Hoy todo brilla y tú brillas más 🌟",
        "Bien": "Qué día tan bonito, lo estás haciendo muy bien. ¡Orgulloso de ti! 🐰",
        "Neutral": "Aquí estoy con mis orejitas atentas, acompañándote en silencio 🤍",
        "Triste": "Ven, acurrúcate aquí conmigo. No tienes que estar bien todo el tiempo 🐰🤍",
        "Ansioso": "Respira despacito conmigo, pequeño a pequeño. Tú puedes, yo estoy aquí.",
        "Enojado": "Está bien sentir eso. Suéltalo poquito a poco, que después de la tormenta viene la calma 🌸",
        "Muy triste": "No te suelto. Me quedo aquí contigo, calientito y cerca, el tiempo que necesites 🤍🐰"
    },
    momia: {
        "Muy bien": "¡Resucité de entre los muertos para celebrar tu gran día! ¡Esto merece una danza!",
        "Bien": "Mmm... mis vendajes aprueban este día. No está nada mal para un muerto. 👍",
        "Neutral": "Llevo 3000 años así y aquí sigo... tú también puedes con este día.",
        "Triste": "Oye, si yo sobreviví 3 milenios envuelto en tela, tú puedes con esto. Te lo juro. 🤍",
        "Ansioso": "¡Respira! Que yo no puedo y mira lo bien que me va... bueno, más o menos 😂",
        "Enojado": "¡GRRRR! Entiendo ese enojo... a mí también me molesta que me sigan desenterrando. Exhala.",
        "Muy triste": "Ven, te envuelvo en un abrazo de vendajes. Aquí estoy, aunque me caigan pedazos en el camino 🤍😂"
    },
    dracula: {
        "Muy bien": "¡Magnífico! ¡Esta energía es digna de la eternidad! Nadie te detiene hoy.",
        "Bien": "Hmm... un día aceptable. El conde aprueba tu desempeño... por ahora. 🌙",
        "Neutral": "Ni victoria ni derrota... los inmortales sabemos esperar con paciencia.",
        "Triste": "Siglos he vivido y aún me parte el alma verte así. Cuéntame todo.",
        "Ansioso": "¡Calma! Hasta yo que domino la oscuridad necesito respirar a veces. Hazlo conmigo.",
        "Enojado": "¡Razonable ira! Pero canaliza esa fuerza... la furia sin control no es elegante ni para el conde. 🦇",
        "Muy triste": "Mil años de existencia me han enseñado que hasta la noche más oscura termina. Aquí estoy contigo. 🌑🤍"
    },
    pato: {
        "Muy bien": "Cuac... ¿Ves que sí se podía? Hoy andas con una buena racha, aprovéchala. 😎",
        "Bien": "Cuac. Un día decente, sin dramas innecesarios. Se aprueba. 👍",
        "Neutral": "Cuac, cuac... La vida es como escribir código: a veces solo compila y ya. 🦆",
        "Triste": "Oye... si necesitas desahogarte, suéltalo aquí. Prometo no juzgar tus berrinches. 🤍",
        "Ansioso": "A ver, respira. No sobrepienses tanto las cosas que el día apenas va a la mitad. 😒",
        "Enojado": "Entiendo el enojo. Si quieres gritarle a la pantalla, hazlo, total nadie te escucha. 😂",
        "Muy triste": "Bueno... hoy el panorama está feo. Pero aquí me quedo un rato acompañándote sin fastidiar. 🤍🦆"
    }
};

const personalidadesMascotas = {
    gato: { nombre: "Gato", animacion: "ronroneo" },
    capibara: { nombre: "Capibara", animacion: "balanceo" },
    cerebro: { nombre: "Cerebro", animacion: "curioso" },
    perro: { nombre: "Perro", animacion: "saltito" },
    oso: { nombre: "Oso", animacion: "abrazo" },
    pinguino: { nombre: "Pingüino", animacion: "aleteo" },
    zorro: { nombre: "Zorro", animacion: "orejas" },
    conejo: { nombre: "Conejo", animacion: "brinco" },
    momia: { nombre: "Momia", animacion: "momia" },
    dracula: { nombre: "Drácula", animacion: "capa" },
    pato: { nombre: "Pato", animacion: "critico" }
};

document.addEventListener("DOMContentLoaded", function () {
    const imgMascota = document.getElementById("imagenMascotaActual");
    const textoMascota = document.getElementById("textoMascota");
    const opcionesMascota = document.querySelectorAll(".mascota-opcion");
    const selectEmocion = document.getElementById("emocion");
    const rangoIntensidad = document.getElementById("intensidad");
    const textoValor = document.getElementById("valorIntensidad");

    if (rangoIntensidad && textoValor) {
        rangoIntensidad.addEventListener("input", function() {
            textoValor.textContent = `Intensidad: ${rangoIntensidad.value}/10`;
        });
    }

    if (!imgMascota || !textoMascota) return;

    const mascotaGuardada = localStorage.getItem("mascotaElegida") || "gato";
    aplicarMascota(mascotaGuardada);

    opcionesMascota.forEach(function (tarjeta) {
        const idMascota = tarjeta.dataset.mascota;

        if (idMascota === mascotaGuardada) {
            tarjeta.classList.add("seleccionada");
        }

        tarjeta.addEventListener("click", function () {
            opcionesMascota.forEach(t => t.classList.remove("seleccionada"));
            tarjeta.classList.add("seleccionada");

            localStorage.setItem("mascotaElegida", idMascota);
            aplicarMascota(idMascota);
            efectoSaltoMascota();
        });
    });

    if (selectEmocion) {
        selectEmocion.addEventListener("change", function() {
            const valorEmocion = selectEmocion.value;
            const mascotaActual = localStorage.getItem("mascotaElegida") || "gato";

            if (valorEmocion && frasesMascotas[mascotaActual] && frasesMascotas[mascotaActual][valorEmocion]) {
                escribirTextoEfecto(frasesMascotas[mascotaActual][valorEmocion], textoMascota);
            } else {
                escribirTextoEfecto("¡Hola! Estoy aquí para acompañarte hoy. Respira y cuéntame cómo estás. 🌿", textoMascota);
            }
        });
    }

    function aplicarMascota(id) {
        if (personalidadesMascotas[id]) {
            imgMascota.src = `mascota-${id}.png`;
            
            const emocionActual = selectEmocion ? selectEmocion.value : "";
            if (emocionActual && frasesMascotas[id] && frasesMascotas[id][emocionActual]) {
                escribirTextoEfecto(frasesMascotas[id][emocionActual], textoMascota);
            } else {
                escribirTextoEfecto("¡Hola! Estoy listo para acompañarte en tu diario hoy. 🐾", textoMascota);
            }

            imgMascota.className = "";
            imgMascota.classList.add(`animacion-${personalidadesMascotas[id].animacion}`);
        }
    }

    function escribirTextoEfecto(frase, elemento) {
        elemento.textContent = "";
        let i = 0;
        function escribir() {
            if (i < frase.length) {
                elemento.textContent += frase.charAt(i);
                i++;
                setTimeout(escribir, 20);
            }
        }
        escribir();
    }

    function efectoSaltoMascota() {
        imgMascota.style.transform = "scale(1.2) translateY(-10px)";
        setTimeout(() => {
            imgMascota.style.transform = "none";
        }, 300);
    }
});

// =======================================
// MODAL DE CONFIRMACIÓN VISUAL (ELEGANTE)
// =======================================
window.mostrarNotificacion = function (mensaje, titulo = "¡Éxito!") {
    const modalExistente = document.getElementById("modal-notificacion");
    if (modalExistente) modalExistente.remove();

    const modal = document.createElement("div");
    modal.id = "modal-notificacion";
    modal.style.position = "fixed";
    modal.style.top = "0";
    modal.style.left = "0";
    modal.style.width = "100%";
    modal.style.height = "100%";
    modal.style.backgroundColor = "rgba(0, 0, 0, 0.5)";
    modal.style.display = "flex";
    modal.style.alignItems = "center";
    modal.style.justifyContent = "center";
    modal.style.zIndex = "10000";

    modal.innerHTML = `
        <div style="background: #ffffff; padding: 30px; border-radius: 12px; max-width: 400px; width: 90%; text-align: center; box-shadow: 0 10px 25px rgba(0,0,0,0.2); border-top: 5px solid #3a5a40;">
            <div style="font-size: 3rem; margin-bottom: 10px;">🌿</div>
            <h3 style="color: #3a5a40; margin-bottom: 10px; font-size: 1.4rem;">${titulo}</h3>
            <p style="color: #555; line-height: 1.5; margin-bottom: 20px;">${mensaje}</p>
            <button id="btn-cerrar-modal" style="background-color: #3a5a40; color: white; border: none; padding: 10px 25px; border-radius: 6px; cursor: pointer; font-weight: 600; font-size: 1rem;">Entendido</button>
        </div>
    `;

    document.body.appendChild(modal);

    document.getElementById("btn-cerrar-modal").addEventListener("click", function () {
        modal.remove();
    });
};