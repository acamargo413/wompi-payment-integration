import express from "express";
import "dotenv/config";
import { randomUUID, createHash } from "node:crypto";
import cors from "cors";

const app = express();

app.use(cors({
    origin: "http://localhost:5173"
}));

app.use(express.json());

const puerto = 3000;
const producto = "Shampoo";
const precioUnitario = 10000;
const moneda = "COP";

// Variables de entorno
const llavePublica = process.env.WOMPI_PUBLIC_KEY;
const secretoIntegridad = process.env.WOMPI_INTEGRITY_SECRET;
const apiUrl = process.env.WOMPI_API_URL;

// Validación de credenciales
if (!llavePublica || !secretoIntegridad || !apiUrl) {
    throw new Error("Faltan las credenciales de Wompi.");
}

// Ruta principal
app.get("/", (req, res) => {
    res.json({
        mensaje: "API de pagos Wompi funcionando correctamente"
    });
});

// Consultar producto
app.get("/producto", (req, res) => {

    const montoCentavos = precioUnitario * 100;

    res.json({
        producto,
        precio: precioUnitario,
        moneda,
        montoCentavos
    });
});

// Consultar transacción en Wompi
app.get("/transaccion/:id", async (req, res) => {

    try {
        const id = req.params.id;

        const respuesta = await fetch(
            `${apiUrl}/transactions/${encodeURIComponent(id)}`,
            { signal: AbortSignal.timeout(10_000) }
        );

        if (!respuesta.ok) {
            return res.status(respuesta.status === 404 ? 404 : 502).json({
                error: "No se pudo consultar la transacción"
            });
        }

        const { data } = await respuesta.json();

        if (
            !data ||
            data.id !== id ||
            typeof data.status !== "string" ||
            typeof data.reference !== "string" ||
            !Number.isSafeInteger(data.amount_in_cents) ||
            typeof data.currency !== "string"
        ) {
            return res.status(502).json({
                error: "Wompi devolvió una transacción con datos incompletos"
            });
        }

        res.json({
            id: data.id,
            estado: data.status,
            referencia: data.reference,
            montoCentavos: data.amount_in_cents,
            moneda: data.currency
        });

    } catch (error) {

        console.error(error);

        res.status(502).json({
            error: "Error al consultar Wompi"
        });
    }
});
// Generar orden de pago
app.post("/pago", (req, res) => {

    const cantidad: unknown = req.body?.cantidad;

    if (typeof cantidad !== "number" || !Number.isSafeInteger(cantidad) || cantidad <= 0) {
        return res.status(400).json({
            error: "La cantidad debe ser un entero positivo"
        });
    }

    const total = cantidad * precioUnitario;
    const montoCentavos = total * 100;

    if (!Number.isSafeInteger(montoCentavos)) {
        return res.status(400).json({
            error: "La cantidad excede el monto máximo que podemos calcular"
        });
    }

    const referencia: string = `ACM-${randomUUID()}`;

    const cadenaIntegridad: string =
        `${referencia}${montoCentavos}${moneda}${secretoIntegridad}`;

    const firmaIntegridad: string = createHash("sha256")
        .update(cadenaIntegridad)
        .digest("hex");

    res.json({
        producto,
        cantidad,
        precioUnitario,
        total,
        montoCentavos,
        moneda,
        referencia,
        firmaIntegridad,
        llavePublica
    });
});

// Iniciar servidor
app.listen(puerto, () => {
    console.log(`Servidor ejecutándose en el puerto: ${puerto}`);
});
