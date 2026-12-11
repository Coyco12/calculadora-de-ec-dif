const ayuda = document.getElementById("ayudaFracciones");

// Máximo Común Divisor para simplificar fracciones
function mcd(a, b) {
    a = Math.abs(a);
    b = Math.abs(b);
    while (b !== 0) {
        let temp = b;
        b = a % b;
        a = temp;
    }
    return a;
}

// Convierte entrada ("1/2", "-0.75", "3") a objeto fracción { n, d }
function aFraccionExacta(valor) {
    valor = valor.trim();
    if (valor === "") return { n: 0, d: 1 };
    
    let n, d;
    if (valor.includes("/")) {
        const partes = valor.split("/");
        n = parseFloat(partes[0]);
        d = parseFloat(partes[1]);
        if (d === 0 || isNaN(n) || isNaN(d)) return null;
    } else {
        const num = parseFloat(valor);
        if (isNaN(num)) return null;
        if (Number.isInteger(num)) {
            n = num; 
            d = 1;
        } else {
            const decimales = valor.split(".")[1].length;
            d = Math.pow(10, decimales);
            n = Math.round(num * d);
        }
    }
    if (d < 0) { 
        n = -n; 
        d = -d; 
    }
    const divisor = mcd(n, d);
    return { n: n / divisor, d: d / divisor };
}

// Formatea la ecuación característica en términos de m (ej. m^2 + 2m + 1 = 0)
function formatearEcuacionCaracteristica(f2, f1, f0) {
    const terminos = [
        { fraccion: f2, sufijo: "m<sup>2</sup>" },
        { fraccion: f1, sufijo: "m" },
        { fraccion: f0, sufijo: "" }
    ];

    let partes = [];

    terminos.forEach(({ fraccion, sufijo }) => {
        if (!fraccion || fraccion.n === 0) return;

        const negativo = fraccion.n < 0;
        const absN = Math.abs(fraccion.n);
        const esFraccion = fraccion.d !== 1;
        const valorTexto = esFraccion ? `${absN}/${fraccion.d}` : `${absN}`;

        let cuerpo = "";
        if (sufijo === "") {
            cuerpo = valorTexto;
        } else if (!esFraccion && absN === 1) {
            cuerpo = sufijo;
        } else {
            cuerpo = esFraccion ? `(${valorTexto})${sufijo}` : `${valorTexto}${sufijo}`;
        }

        if (partes.length === 0) {
            partes.push(negativo ? `-${cuerpo}` : cuerpo);
        } else {
            partes.push(negativo ? ` - ${cuerpo}` : ` + ${cuerpo}`);
        }
    });

    if (partes.length === 0) return "0 = 0";
    return `${partes.join("")} = 0`;
}

// Simplifica sqrt(N) en fuera * sqrt(dentro) (ej. sqrt(12) -> { fuera: 2, dentro: 3 })
function simplificarRadical(n) {
    if (n === 0) return { fuera: 0, dentro: 1 };
    let fuera = 1;
    let dentro = n;
    for (let i = 2; i * i <= dentro; i++) {
        while (dentro % (i * i) === 0) {
            fuera *= i;
            dentro /= (i * i);
        }
    }
    return { fuera, dentro };
}

// Formatea un término simbólico de la forma: (numParte1 ± radCoef * √radDentro) / den
function formatearSimbolico(numParte1, radCoef, radDentro, den, signoRad = 1) {
    if (den < 0) {
        numParte1 = -numParte1;
        radCoef = -radCoef;
        den = -den;
    }

    // Si la raíz es exacta (dentro === 1), se suma/resta directamente al numerador
    if (radDentro === 1) {
        const numTotal = numParte1 + (signoRad * radCoef);
        if (numTotal === 0) return "0";
        const div = mcd(numTotal, den);
        const nFinal = numTotal / div;
        const dFinal = den / div;
        return dFinal === 1 ? `${nFinal}` : `${nFinal}/${dFinal}`;
    }

    // Simplificar el máximo común divisor entre numParte1, radCoef y den
    const divComun = mcd(mcd(numParte1, radCoef), den);
    numParte1 /= divComun;
    radCoef /= divComun;
    den /= divComun;

    // Construir la parte del radical (ej. "2√3" o "√5")
    const absRadCoef = Math.abs(radCoef);
    const textoRad = `${absRadCoef === 1 ? "" : absRadCoef}√${radDentro}`;
    const signoFinal = (signoRad * radCoef) >= 0 ? "+" : "-";

    let numeradorStr = "";
    if (numParte1 === 0) {
        numeradorStr = `${signoFinal === "-" ? "-" : ""}${textoRad}`;
    } else {
        numeradorStr = `${numParte1} ${signoFinal} ${textoRad}`;
    }

    if (den === 1) return numeradorStr;
    return numParte1 === 0 ? `${numeradorStr}/${den}` : `(${numeradorStr})/${den}`;
}

function chicharroneraSimbolica(f2, f1, f0) {
    // Eliminamos fracciones anidadas multiplicando por el común denominador
    const denComun = f2.d * f1.d * f0.d;
    const A = f2.n * (denComun / f2.d);
    const B = f1.n * (denComun / f1.d);
    const C = f0.n * (denComun / f0.d);

    // Discriminante entero: Δ = B² - 4AC
    const discriminante = (B * B) - (4 * A * C);
    const den = 2 * A;
    let solucion = "";
    let textoRaices = "";
    let textoSolucionesLI = "";

    if (discriminante > 0) {
        const rad = simplificarRadical(discriminante);
        const r1 = formatearSimbolico(-B, rad.fuera, rad.dentro, den, 1);
        const r2 = formatearSimbolico(-B, rad.fuera, rad.dentro, den, -1);

        textoRaices = `m<sub>1</sub> = ${r1} &nbsp;&nbsp;|&nbsp;&nbsp; m<sub>2</sub> = ${r2}`;
        textoSolucionesLI = `y<sub>1</sub> = e<sup>(${r1})x</sup> &nbsp;&nbsp;|&nbsp;&nbsp; y<sub>2</sub> = e<sup>(${r2})x</sup>`;
        solucion = `y<sub>h</sub> = C<sub>1</sub>e<sup>(${r1})x</sup> + C<sub>2</sub>e<sup>(${r2})x</sup>`;
    } 
    else if (discriminante === 0) {
        const r = formatearSimbolico(-B, 0, 1, den, 1);

        textoRaices = `m<sub>1</sub> = ${r} &nbsp;&nbsp;|&nbsp;&nbsp; m<sub>2</sub> = ${r} &nbsp;(raíz real repetida)`;
        textoSolucionesLI = `y<sub>1</sub> = e<sup>(${r})x</sup> &nbsp;&nbsp;|&nbsp;&nbsp; y<sub>2</sub> = xe<sup>(${r})x</sup>`;
        solucion = `y<sub>h</sub> = C<sub>1</sub>e<sup>(${r})x</sup> + C<sub>2</sub>xe<sup>(${r})x</sup>`;
    } 
    else {
        // Raíces complejas: alfa ± beta * i
        const rad = simplificarRadical(-discriminante);
        const alfa = formatearSimbolico(-B, 0, 1, den, 1);
        const beta = formatearSimbolico(0, rad.fuera, rad.dentro, den, 1);

        const coefBeta = beta === "1" ? "" : (beta.includes("√") && beta.includes("/") ? `(${beta})` : beta);
        const m1Texto = alfa === "0" ? `${coefBeta}i` : `${alfa} + ${coefBeta}i`;
        const m2Texto = alfa === "0" ? `-${coefBeta}i` : `${alfa} - ${coefBeta}i`;

        textoRaices = `m<sub>1</sub> = ${m1Texto} &nbsp;&nbsp;|&nbsp;&nbsp; m<sub>2</sub> = ${m2Texto}`;

        const parteExp = alfa === "0" ? "" : `e<sup>(${alfa})x</sup>`;
        textoSolucionesLI = `y<sub>1</sub> = ${parteExp}cos(${coefBeta}x) &nbsp;&nbsp;|&nbsp;&nbsp; y<sub>2</sub> = ${parteExp}sin(${coefBeta}x)`;
        solucion = `y<sub>c</sub> = ${parteExp ? parteExp + " " : ""}[ C<sub>1</sub>cos(${coefBeta}x) + C<sub>2</sub>sin(${coefBeta}x) ]`;
    }

    return { textoRaices, textoSolucionesLI, solucion };
}

document.getElementById("submit").addEventListener("click", () => {
    const f2 = aFraccionExacta(document.getElementById("c2").value);
    const f1 = aFraccionExacta(document.getElementById("c1").value);
    const f0 = aFraccionExacta(document.getElementById("c0").value);
    
    const caracteristicaDiv = document.getElementById("ecuacion-caracteristica");
    const raicesDiv = document.getElementById("raices");
    const solucionesLiDiv = document.getElementById("soluciones-li");
    const salidaDiv = document.getElementById("salida");

    if (!f2 || !f1 || !f0 || f2.n === 0) {
        caracteristicaDiv.style.display = "none";
        raicesDiv.style.display = "none";
        solucionesLiDiv.style.display = "none";
        salidaDiv.style.display = "block";
        salidaDiv.innerHTML = "Ingresa coeficientes válidos (y el coeficiente de y'' debe ser distinto de 0).";
        return;
    }

    const ecuacionCaracteristica = formatearEcuacionCaracteristica(f2, f1, f0);
    caracteristicaDiv.style.display = "block";
    caracteristicaDiv.innerHTML = `<strong>Ecuación Característica:</strong><br><br> ${ecuacionCaracteristica}`;

    const { textoRaices, textoSolucionesLI, solucion } = chicharroneraSimbolica(f2, f1, f0);

    raicesDiv.style.display = "block";
    raicesDiv.innerHTML = `<strong>Raíces de la Ecuación:</strong><br><br> ${textoRaices}`;

    solucionesLiDiv.style.display = "block";
    solucionesLiDiv.innerHTML = `<strong>Soluciones Linealmente Independientes (L.I.):</strong><br><br> ${textoSolucionesLI}`;

    salidaDiv.style.display = "block";
    salidaDiv.innerHTML = `<strong>Solución Homogénea (Y<sub>c</sub>):</strong><br><br> ${solucion}`;
});