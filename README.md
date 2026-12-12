
# 💳 Integración de pagos con Wompi

Proyecto práctico de integración de la pasarela de pagos Wompi Colombia, desarrollado con TypeScript, Node.js, Express y Vite.

El proyecto permite generar solicitudes de pago, calcular montos desde el servidor, generar firmas de integridad SHA-256, abrir el Widget Checkout de Wompi y consultar el estado de las transacciones.

![TypeScript](https://img.shields.io/badge/TypeScript-3178C6?style=for-the-badge&logo=typescript&logoColor=white)
![Node.js](https://img.shields.io/badge/Node.js-339933?style=for-the-badge&logo=nodedotjs&logoColor=white)
![Express](https://img.shields.io/badge/Express-000000?style=for-the-badge&logo=express&logoColor=white)
![Vite](https://img.shields.io/badge/Vite-646CFF?style=for-the-badge&logo=vite&logoColor=white)
![pnpm](https://img.shields.io/badge/pnpm-F69220?style=for-the-badge&logo=pnpm&logoColor=white)

## 📌 Características

- Integración del Widget Checkout de Wompi.
- Procesamiento de pagos en ambiente Sandbox.
- Generación de referencias únicas mediante UUID.
- Generación de firmas de integridad SHA-256.
- Cálculo de precios desde el backend.
- Conversión de pesos colombianos a centavos.
- Validación de cantidades.
- API REST con Express.
- Comunicación mediante Fetch API.
- Configuración de CORS.
- Consulta de transacciones directamente a Wompi.
- Verificación automática del estado de los pagos.
- Manejo de errores HTTP.
- Interfaz responsive con HTML y CSS.
- Gestión de credenciales mediante variables de entorno.

## 🛠️ Tecnologías utilizadas

| Tecnología | Función |
|---|---|
| TypeScript | Lenguaje principal |
| Node.js | Entorno de ejecución |
| Express | Servidor y API REST |
| Vite | Entorno de desarrollo frontend |
| HTML5 | Estructura de la interfaz |
| CSS3 | Diseño visual |
| Wompi | Pasarela de pagos |
| Crypto | Firmas SHA-256 y UUID |
| Dotenv | Variables de entorno |
| CORS | Comunicación entre orígenes |
| pnpm | Gestor de dependencias |

## 📂 Estructura del proyecto

```text
pagos-wompi/
├── frontend/
│   ├── src/
│   │   ├── main.ts
│   │   └── style.css
│   ├── index.html
│   ├── package.json
│   ├── pnpm-lock.yaml
│   └── tsconfig.json
├── src/
│   └── server.ts
├── .env.example
├── .gitignore
├── package.json
├── pnpm-lock.yaml
├── tsconfig.json
└── README.md
```

## ⚙️ Requisitos previos

- Node.js 22.12 o superior compatible con Vite.
- pnpm.
- Git.
- Cuenta de comercio en Wompi.
- Credenciales del ambiente Sandbox.

## 🚀 Instalación

### 1. Clonar el repositorio

```bash
git clone https://github.com/acamargo413/pagos-wompi.git
cd pagos-wompi
```

### 2. Instalar pnpm

Si no se encuentra instalado:

```bash
npm install -g pnpm
```

### 3. Instalar dependencias del backend

```bash
pnpm install
```

### 4. Instalar dependencias del frontend

```bash
cd frontend
pnpm install
cd ..
```

## 🔐 Variables de entorno

Copia `.env.example` como `.env` en la raíz y completa los valores de Sandbox:

```env
WOMPI_PUBLIC_KEY=pub_test_TU_LLAVE_PUBLICA
WOMPI_INTEGRITY_SECRET=test_integrity_TU_SECRETO
WOMPI_API_URL=https://sandbox.wompi.co/v1
```

Las credenciales se obtienen desde el panel de comercios de Wompi.

**Importante:** no publicar credenciales privadas ni archivos `.env` en el repositorio.

## ▶️ Ejecutar el proyecto

Se requieren dos terminales independientes.

### Terminal 1 — Backend

Desde la raíz del proyecto:

```bash
pnpm dev
```

Servidor disponible en:

http://localhost:3000

### Terminal 2 — Frontend

```bash
cd frontend
pnpm dev
```

Interfaz disponible en:

http://localhost:5173

Desde la raíz, `pnpm start` ejecuta el backend sin recarga automática y `pnpm typecheck` comprueba sus tipos. Dentro de `frontend/`, `pnpm build` comprueba los tipos y genera la compilación.

## 🔗 Endpoints de la API

| Método | Endpoint | Descripción |
|---|---|---|
| GET | `/` | Comprobar el funcionamiento de la API |
| GET | `/producto` | Consultar información del producto |
| POST | `/pago` | Generar los datos de una solicitud de pago |
| GET | `/transaccion/:id` | Consultar una transacción en Wompi |

### Generar una solicitud de pago

**POST /pago**

Cuerpo de la solicitud:

```json
{
    "cantidad": 2
}
```

Respuesta de ejemplo:

```json
{
    "producto": "Shampoo",
    "cantidad": 2,
    "precioUnitario": 10000,
    "total": 20000,
    "montoCentavos": 2000000,
    "moneda": "COP",
    "referencia": "ACM-UUID",
    "firmaIntegridad": "HASH_SHA256",
    "llavePublica": "pub_test_..."
}
```

### Consultar una transacción

**GET /transaccion/:id**

Respuesta de ejemplo:

```json
{
    "id": "ID_TRANSACCION",
    "estado": "APPROVED",
    "referencia": "ACM-UUID",
    "montoCentavos": 1000000,
    "moneda": "COP"
}
```

## 🏗️ Arquitectura del sistema

```mermaid
flowchart TD
    A[Cliente] --> B[Frontend TypeScript]
    B -->|POST /pago| C[Backend Express]
    C --> D[Validación de cantidad]
    D --> E[Cálculo del precio]
    E --> F[Generación de referencia UUID]
    F --> G[Firma SHA-256]
    G --> B
    B --> H[Widget Checkout Wompi]
    H --> I[Procesamiento del pago]
    I --> J[Resultado de la transacción]
    J --> B
    B -->|GET /transaccion/:id| C
    C --> K[API de Wompi]
    K --> C
    C --> B
```

## 🔒 Firma de integridad

La firma de integridad permite proteger los datos enviados a Wompi.

Se construye concatenando los siguientes valores:

```text
Referencia + Monto en centavos + Moneda + Secreto de integridad
```

Posteriormente se aplica el algoritmo SHA-256:

```typescript
const cadenaIntegridad =
    `${referencia}${montoCentavos}${moneda}${secretoIntegridad}`;

const firmaIntegridad = createHash("sha256")
    .update(cadenaIntegridad)
    .digest("hex");
```

El secreto de integridad permanece exclusivamente en el backend.

## 💳 Pagos de prueba

El proyecto utiliza el ambiente Sandbox de Wompi, por lo que no genera cobros reales.

Para simular un pago aprobado mediante tarjeta:

| Campo | Valor |
|---|---|
| Número de tarjeta | 4242 4242 4242 4242 |
| Fecha de vencimiento | Fecha futura |
| CVC | 123 |
| Titular | Usuario de prueba |

No utilizar información de tarjetas bancarias reales.

## 📊 Estados de las transacciones

| Estado | Descripción |
|---|---|
| APPROVED | Pago aprobado |
| DECLINED | Pago rechazado |
| PENDING | Pago pendiente |
| ERROR | Error durante el procesamiento |
| VOIDED | Pago anulado |

El frontend consulta nuestro backend para obtener el estado directamente desde la API de Wompi.

## 🎨 Interfaz de usuario

La interfaz está inspirada en ACMOTORS, una marca de productos para el cuidado automotriz.

Incluye:

- Diseño oscuro con detalles amarillos.
- Información del producto.
- Selector de cantidad.
- Botón de pago.
- Integración del Checkout de Wompi.
- Diseño adaptable a diferentes dispositivos.

## 🛡️ Seguridad

Actualmente el proyecto implementa:

- Generación de firmas desde el servidor.
- Validación de cantidades.
- Cálculo del precio desde el backend.
- Referencias únicas.
- Configuración de CORS.
- Manejo de errores.
- Consulta independiente de transacciones.

## 📋 Roadmap

- [x] Configuración de TypeScript.
- [x] Configuración del backend.
- [x] Generación de firmas SHA-256.
- [x] Generación de referencias UUID.
- [x] Creación del frontend.
- [x] Integración del Widget Checkout.
- [x] Transacciones aprobadas en Sandbox.
- [x] Consulta de transacciones.
- [x] Verificación automática.
- [x] Diseño de la interfaz.
- [ ] Validación de webhooks.
- [ ] Persistencia de órdenes en PostgreSQL.
- [ ] Idempotencia de transacciones.
- [ ] Autorización de consultas.
- [ ] Verificación del pago contra la orden original.
- [ ] Rotación de credenciales expuestas.
- [ ] Pruebas automatizadas.
- [ ] Despliegue en producción.

## 📚 Documentación oficial

- [Wompi Colombia](https://wompi.com/es/co)
- [Documentación de Wompi](https://docs.wompi.co/)
- [Panel de comercios](https://comercios.wompi.co/)
- [TypeScript](https://www.typescriptlang.org/)
- [Express](https://expressjs.com/)
- [Vite](https://vite.dev/)

## 👨‍💻 Autor

**Andrés Camargo**

Estudiante de Ingeniería de Sistemas.

- GitHub: [acamargo413](https://github.com/acamargo413)

## 📄 Propósito del proyecto

Proyecto desarrollado con fines educativos para comprender la integración de pasarelas de pagos, la comunicación entre frontend y backend, la seguridad de las transacciones y el consumo de servicios externos.

El proyecto demuestra una integración funcional en Sandbox. No debe utilizarse en producción sin completar las medidas de seguridad y persistencia pendientes.

---

Desarrollado con TypeScript y Node.js.
