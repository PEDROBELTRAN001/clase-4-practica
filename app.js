const inputLimite = document.getElementById("limite");
const botonGenerar = document.getElementById("generar");
const salida = document.getElementById("salida");

const inputParrafo = document.getElementById("parrafo");
const inputPalabra = document.getElementById("palabra");

//criba
function workerPrimos(e) {
  const cantidad = e.data;
  let primos = [];
  let num = 2;
  while (primos.length < cantidad) {
    let esPrimo = true;
    for (let i = 2; i * i <= num; i++) {
      if (num % i === 0) {
        esPrimo = false;
        break;
      }
    }
    if (esPrimo) primos.push(num);
    num++;
  }
  postMessage(primos);
}

function crearWorker(fn) {
  const blob = new Blob(["onmessage = " + fn.toString()], { type: "application/javascript" }); 
  const url = URL.createObjectURL(blob);
  return new Worker(url);
}
//busqueda binaria del parrafo
function busquedaBinaria(arr, palabra) {
  let izq = 0, der = arr.length - 1;
  palabra = palabra.toLowerCase();
  while (izq <= der) {
    let mid = Math.floor((izq + der) / 2);
    let cmp = arr[mid].localeCompare(palabra);
    if (cmp === 0) return mid;
    if (cmp < 0) izq = mid + 1;
    else der = mid - 1;
  }
  return -1;
}

botonGenerar.addEventListener("click", () => {
  salida.textContent = "Calculando...\n";
  const limite = parseInt(inputLimite.value);
  const parrafo = inputParrafo.value;
  const palabra = inputPalabra.value.trim();

  const wPrimos = crearWorker(workerPrimos);
  wPrimos.onmessage = (e) => {
    const primos = e.data;
    let primosFormateados = "";
    for (let i = 0; i < primos.length; i++) {
      primosFormateados += primos[i];
      if ((i + 1) % 20 === 0) {
        primosFormateados += "\n";
      } else if (i < primos.length - 1) {
        primosFormateados += ", ";
      }
    }
    salida.textContent += `Numeros primos:\n${primosFormateados}\n`;
    let palabrasArr = parrafo
      .replace(/[.,;:!?¿¡()"]/g, " ")
      .split(/\s+/)
      .filter(w => w.length > 0)
      .map(w => w.toLowerCase())
      .sort();

    const idx = busquedaBinaria(palabrasArr, palabra);
    if (palabra === "") {
      salida.textContent += "\n\nno se ingreso palabra para buscar\n";
    } else if (idx !== -1) {
      salida.textContent += `\n\nsi esta en el parrafo\n`;
    } else {
      salida.textContent += `\n\nno esta en el parrafo\n`;
    }
  };
  wPrimos.postMessage(limite);
});

