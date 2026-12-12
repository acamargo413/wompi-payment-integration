interface ConfiguracionWompi {
    currency: string;
    amountInCents: number;
    reference: string;
    publicKey: string;
    signature: {
        integrity: string;
    };
}

interface ResultadoWompi {
    transaction?: {
        id: string;
    };
}

declare class WidgetCheckout {
    constructor(config: ConfiguracionWompi);
    open(callback: (resultado: ResultadoWompi) => void): void;
}


interface SolicitudPago {
    moneda: string;
    montoCentavos: number;
    referencia: string;
    llavePublica: string;
    firmaIntegridad: string;
}

interface TransaccionConsultada {
    estado: string;
}

interface ErrorApi {
    error?: string;
}

const botonPagar = document.querySelector<HTMLButtonElement>("#btnPagar");
const cantidadInput = document.querySelector<HTMLInputElement>("#cantidad");
const estadoPago = document.querySelector<HTMLElement>("#estadoPago");
const apiUrl = "http://localhost:3000";

function mostrarEstado(mensaje: string): void {
    if (estadoPago) {
        estadoPago.textContent = mensaje;
    }
}

function mensajeEstado(estado: string): string {
    switch (estado) {
        case "APPROVED": return "Pago aprobado.";
        case "DECLINED": return "El pago fue rechazado.";
        case "PENDING": return "El pago está pendiente.";
        case "ERROR": return "Wompi informó un error al procesar el pago.";
        case "VOIDED": return "El pago fue anulado.";
        default: return "Estado de pago sin confirmar.";
    }
}

async function consultarPago(resultado: ResultadoWompi): Promise<void> {
    const id = resultado.transaction?.id;
    if (!id) {
        mostrarEstado("Checkout cerrado.");
        return;
    }

    mostrarEstado("Consultando el estado del pago…");

    try {
        const respuesta = await fetch(`${apiUrl}/transaccion/${encodeURIComponent(id)}`);
        if (!respuesta.ok) {
            const datos: ErrorApi = await respuesta.json();
            mostrarEstado(datos.error ?? "No se pudo consultar el pago.");
            return;
        }

        const datos: TransaccionConsultada = await respuesta.json();
        mostrarEstado(mensajeEstado(datos.estado));
    } catch {
        mostrarEstado("No se pudo consultar el estado del pago.");
    }
}

if (botonPagar && cantidadInput) {
    botonPagar.addEventListener("click", async () => {
        if (botonPagar.disabled) return;

        const cantidad = cantidadInput.valueAsNumber;
        if (!Number.isSafeInteger(cantidad) || cantidad <= 0) {
            mostrarEstado("Ingresa una cantidad entera mayor que cero.");
            return;
        }

        botonPagar.disabled = true;
        mostrarEstado("Preparando el pago…");

        try {
            const respuesta = await fetch(`${apiUrl}/pago`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ cantidad })
            });

            if (!respuesta.ok) {
                const datos: ErrorApi = await respuesta.json();
                mostrarEstado(datos.error ?? "No se pudo preparar el pago.");
                return;
            }

            const datos: SolicitudPago = await respuesta.json();
            if (typeof WidgetCheckout !== "function") {
                mostrarEstado("No se pudo cargar Wompi. Recarga la página e inténtalo de nuevo.");
                return;
            }

            const checkout = new WidgetCheckout({
                currency: datos.moneda,
                amountInCents: datos.montoCentavos,
                reference: datos.referencia,
                publicKey: datos.llavePublica,
                signature: { integrity: datos.firmaIntegridad }
            });
            mostrarEstado("");
            checkout.open(consultarPago);
        } catch {
            mostrarEstado("No se pudo iniciar el pago. Inténtalo de nuevo.");
        } finally {
            botonPagar.disabled = false;
        }
    });
}
