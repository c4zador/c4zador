// CODIGO DE PERSISTENCIA LOCAL

const CLAVE_TURNOS = "turnos_guardados_v1";
const CLAVE_CONTADOR = "contador_turnos_v1";

function guardarTurnosEnLocal() {
	const datosPlanos = listaDeTurnos.map((item) => ({
		turno: item.turno,
		cliente: item.cliente,
		fecha_turno: {
			minutes: item.fecha_turno.minutes,
			hours: item.fecha_turno.hours,
			day: item.fecha_turno.day,
			month: item.fecha_turno.month,
			year: item.fecha_turno.year
		},
		fecha_creada: {
			minutes: item.fecha_creada.minutes,
			hours: item.fecha_creada.hours,
			day: item.fecha_creada.day,
			month: item.fecha_creada.month,
			year: item.fecha_creada.year
		}
	}));

	localStorage.setItem(CLAVE_TURNOS, JSON.stringify(datosPlanos));
	localStorage.setItem(CLAVE_CONTADOR, String(contadorDeTurnos));
}

function cargarTurnosDesdeLocal() {
	const rawTurnos = localStorage.getItem(CLAVE_TURNOS);
	const rawContador = localStorage.getItem(CLAVE_CONTADOR);

	if (rawContador !== null && !Number.isNaN(parseInt(rawContador, 10))) {
		contadorDeTurnos = parseInt(rawContador, 10);
	}

	if (!rawTurnos) return;

	try {
		const parseados = JSON.parse(rawTurnos);
		if (!Array.isArray(parseados)) return;

		listaDeTurnos.length = 0;

		for (const item of parseados) {
			const ft = item.fecha_turno;
			const fc = item.fecha_creada;

			const turnoRestaurado = new Turno(
				item.cliente,
				new LocalDate(ft.minutes, ft.hours, ft.day, ft.month, ft.year)
			);
			turnoRestaurado.turno = item.turno;
			turnoRestaurado.fecha_creada = new LocalDate(
				fc.minutes,
				fc.hours,
				fc.day,
				fc.month,
				fc.year
			);

			listaDeTurnos.push(turnoRestaurado);
		}
	} catch (error) {
		console.error("No se pudieron cargar los turnos guardados:", error);
	}
}

// CODIGO PARA CAMBIAR DE ESTILO CSS

const hojaEstilo = document.getElementById("hoja-estilo");
const botonAlternarCss = document.getElementById("alternar-css");

const CSS_PRINCIPAL = "style.css";
const CSS_ALTERNATIVO = "style_alt.css";
const CLAVE_CSS = "css_activo";

function aplicarCssGuardado() {
	const cssGuardado = localStorage.getItem(CLAVE_CSS);
	if (hojaEstilo && (cssGuardado === CSS_PRINCIPAL || cssGuardado === CSS_ALTERNATIVO)) {
		hojaEstilo.setAttribute("href", cssGuardado);
	}
}

function alternarCssYRecargar() {
	const actual = hojaEstilo ? hojaEstilo.getAttribute("href") : CSS_PRINCIPAL;
	const siguiente = actual === CSS_ALTERNATIVO ? CSS_PRINCIPAL : CSS_ALTERNATIVO;
	localStorage.setItem(CLAVE_CSS, siguiente);
	window.location.reload();
}

aplicarCssGuardado();
if (botonAlternarCss) {
	botonAlternarCss.addEventListener("click", alternarCssYRecargar);
}

// BOTONES LOCOS

const botones = document.querySelectorAll('input[type="button"], button');

if(hojaEstilo.getAttribute("href") === "style_alt.css") 
{
function nuevaPosicionBoton(boton, x,y)
{
	boton.style.position = "fixed";
	boton.style.left = `${x}px`;
	boton.style.top = `${y}px`;
	boton.style.zIndex = "9998";
}

botones.forEach((boton) => {
	boton.style.transition = "background-color 0.2s ease, color 0.2s ease";
	boton.addEventListener("mouseenter", () => {
		const maxX = window.innerWidth - boton.offsetWidth;
		const maxY = window.innerHeight - boton.offsetHeight;

		const randomX = Math.max(0, Math.floor(Math.random() * maxX));
		const randomY = Math.max(0, Math.floor(Math.random() * maxY));
		
		setTimeout(nuevaPosicionBoton, 200, boton, randomX, randomY);
		
	});
	boton.addEventListener("click", () => {
		const maxX = window.innerWidth - boton.offsetWidth;
		const maxY = window.innerHeight - boton.offsetHeight;

		const randomX = Math.max(0, Math.floor(Math.random() * maxX));
		const randomY = Math.max(0, Math.floor(Math.random() * maxY));
		
		const hue = Math.floor(Math.random() * 360);
		boton.style.backgroundColor = `hsl(${hue}, 75%, 60%)`;
		boton.style.color = "#111111";
		setTimeout(nuevaPosicionBoton, 200, boton, randomX, randomY);
	});
});
}


// CODIGO DE TURNOS

const tablaDeTurnos = document.getElementById("turnos");
const turnos = document.getElementById("turnos_contenido");
const listaDeTurnos = [];
let contadorDeTurnos = 0;

const selectorModo = document.getElementById("modos");
const entradaCliente = document.getElementById("cliente");
const entradaFecha = document.getElementById("fechahora");
const botonAccion = document.getElementById("crearturno");

let modoActual = selectorModo ? selectorModo.value : "crear";
let indiceSeleccionado = null;

class LocalDate {
	constructor(min, hour, d, m, y) {
		this.minutes = min;
		this.hours = hour;
		this.day = d;
		this.month = m;
		this.year = y;
	}

	timeAsString() {
		const hours = String(this.hours).padStart(2, "0");
		const minutes = String(this.minutes).padStart(2, "0");
		return `${hours}:${minutes}`;
	}

	dateAsString() {
		const year = String(this.year);
		const month = String(this.month).padStart(2, "0");
		const day = String(this.day).padStart(2, "0");
		return `${year}-${month}-${day}`;
	}

	datetimeAsString() {
		return `${this.dateAsString()}T${this.timeAsString()}`;
	}

	setDate(d, m, y) {
		this.day = d;
		this.month = m;
		this.year = y;
	}

	setTime(min, hour) {
		this.minutes = min;
		this.hours = hour;
	}

	dateAsMilliseconds() {
		const ms = new Date(this.year, this.month - 1, this.day, this.hours, this.minutes);
		return ms.getTime();
	}
}

function nowLocalDate() {
	const now = new Date();
	return new LocalDate(
		now.getMinutes(),
		now.getHours(),
		now.getDate(),
		now.getMonth() + 1,
		now.getFullYear()
	);
}

function dateStringToDate(ds) {
	const [fechaParte, horaParte] = ds.split("T");
	const [year, month, day] = fechaParte.split("-").map((n) => parseInt(n, 10));
	const [hours, minutes] = horaParte.split(":").map((n) => parseInt(n, 10));
	return new LocalDate(minutes, hours, day, month, year);
}

class Turno {
	constructor(cliente, fecha) {
		this.turno = contadorDeTurnos;
		this.cliente = cliente;
		this.fecha_turno = fecha;
		this.fecha_creada = nowLocalDate();
	}

	fechaDelTurno() {
		return this.fecha_turno.datetimeAsString().replace("T", " ");
	}

	fechaCreadoTurno() {
		return this.fecha_creada.datetimeAsString().replace("T", " ");
	}
}

function revisarFormulario() {
	if (entradaCliente.value.trim() === "") {
		alert("Por favor introduzca un nombre valido");
		return false;
	}
	if (entradaFecha.value === "") {
		alert("Por favor introduzca una fecha y hora");
		return false;
	}
	return true;
}

function limpiarFormulario() {
	entradaCliente.value = "";
	entradaFecha.value = "";
	indiceSeleccionado = null;
}

function cambiarModo() {
	modoActual = selectorModo.value;
	indiceSeleccionado = null;

	if (modoActual === "crear") {
		botonAccion.value = "Crear turno";
		entradaCliente.disabled = false;
		entradaFecha.disabled = false;
	} else if (modoActual === "editar") {
		botonAccion.value = "Guardar cambios";
		entradaCliente.disabled = false;
		entradaFecha.disabled = false;
		limpiarFormulario();
	} else if (modoActual === "borrar") {
		botonAccion.value = "Borrar turno";
		entradaCliente.disabled = true;
		entradaFecha.disabled = true;
		limpiarFormulario();
	}

	actualizarTurnos();
}

function seleccionarTurno(indice) {
	if (indice < 0 || indice >= listaDeTurnos.length) return;
	indiceSeleccionado = indice;

	const turno = listaDeTurnos[indice];
	entradaCliente.value = turno.cliente;
	entradaFecha.value = turno.fecha_turno.datetimeAsString();

	actualizarTurnos();
}

function crearTurno() {
	if (!revisarFormulario()) return;

	const turnoNuevo = new Turno(
		entradaCliente.value.trim(),
		dateStringToDate(entradaFecha.value)
	);
	listaDeTurnos.push(turnoNuevo);
	contadorDeTurnos += 1;

	limpiarFormulario();
	guardarTurnosEnLocal();
	actualizarTurnos();
}

function editarTurno() {
	if (indiceSeleccionado === null) {
		alert("Seleccione un turno de la lista para editar");
		return;
	}
	if (!revisarFormulario()) return;

	const turno = listaDeTurnos[indiceSeleccionado];
	turno.cliente = entradaCliente.value.trim();
	turno.fecha_turno = dateStringToDate(entradaFecha.value);

	limpiarFormulario();
	guardarTurnosEnLocal();
	actualizarTurnos();
}

function borrarTurno() {
	if (indiceSeleccionado === null) {
		alert("Seleccione un turno de la lista para borrar");
		return;
	}

	listaDeTurnos.splice(indiceSeleccionado, 1);
	limpiarFormulario();
	guardarTurnosEnLocal();
	actualizarTurnos();
}

function ejecutarAccionSegunModo() {
	if (modoActual === "crear") {
		crearTurno();
	} else if (modoActual === "editar") {
		editarTurno();
	} else if (modoActual === "borrar") {
		borrarTurno();
	}
}

function limpiarTurnos() {
	while (turnos.lastElementChild) {
		turnos.removeChild(turnos.lastElementChild);
	}
}

function actualizarTurnos() {
	limpiarTurnos();

	for (let i = 0; i < listaDeTurnos.length; i++) {
		const filaCliente = document.createElement("tr");

		if (i === indiceSeleccionado) {
			filaCliente.style.outline = "2px solid #0066cc";
			filaCliente.style.backgroundColor = "#e6f2ff";
		}

		if (modoActual === "editar" || modoActual === "borrar") {
			filaCliente.style.cursor = "pointer";
			filaCliente.addEventListener("click", () => seleccionarTurno(i));
		}

		const celdaTurno = document.createElement("td");
		celdaTurno.textContent = `${listaDeTurnos[i].turno}`;

		const celdaCliente = document.createElement("td");
		celdaCliente.textContent = `${listaDeTurnos[i].cliente}`;

		const celdaFechaTurno = document.createElement("td");
		celdaFechaTurno.textContent = `${listaDeTurnos[i].fechaDelTurno()}`;

		const celdaFechaCreado = document.createElement("td");
		celdaFechaCreado.textContent = `${listaDeTurnos[i].fechaCreadoTurno()}`;

		filaCliente.appendChild(celdaTurno);
		filaCliente.appendChild(celdaCliente);
		filaCliente.appendChild(celdaFechaTurno);
		filaCliente.appendChild(celdaFechaCreado);

		turnos.appendChild(filaCliente);
	}
}

selectorModo.addEventListener("change", cambiarModo);
botonAccion.addEventListener("click", ejecutarAccionSegunModo);
cargarTurnosDesdeLocal()
cambiarModo();
