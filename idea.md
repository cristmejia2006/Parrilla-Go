# App Web para Gestión de Parrilladas

## 1. Objetivo

Crear una plataforma para que una persona u organización pueda:

- Crear eventos de parrillada.
- Vender tickets o platos.
- Controlar pagos.
- Elegir partes de la parrilla: pecho, ala, pierna, mixto, etc.
- Activar o desactivar delivery.
- Controlar cocina, despacho y entrega.
- Ver ventas e ingresos en tiempo real.

## 2. Usuarios de la app

### Administrador

Puede hacer todo:

- Crear eventos.
- Configurar precios.
- Activar delivery.
- Crear zonas de envío.
- Registrar partes disponibles.
- Ver ventas.
- Ver reportes.

### Vendedor

Puede:

- Registrar pedidos.
- Confirmar pagos.
- Emitir tickets.
- Ver pedidos pendientes.

### Cocina

Puede:

- Ver pedidos pagados.
- Ver qué parte pidió cada cliente.
- Marcar pedidos como "en preparación" o "listo".

### Delivery / Despacho

Puede:

- Ver pedidos para enviar.
- Asignar repartidor.
- Marcar como "en camino" o "entregado".

### Cliente

Puede:

- Ver el evento.
- Comprar ticket o plato.
- Elegir parte de la parrilla.
- Elegir recojo o delivery.
- Recibir QR de su pedido.

## 3. Módulos principales

### A. Gestión de eventos

Cada evento debe tener:

- Nombre del evento
- Fecha
- Hora de inicio
- Hora de fin
- Lugar
- Descripción
- Imagen/banner
- Precio base
- Stock total
- Estado: `borrador`, `activo`, `agotado`, `finalizado`

**Ejemplo:**

- Nombre: Gran Parrillada Pro Fondos
- Fecha: 15 de junio
- Lugar: San Juan, Iquitos
- Precio base: S/ 15
- Stock: 300 platos
- Estado: activo

### B. Configuración de delivery

Al crear el evento, el organizador puede activar o desactivar delivery.

- Delivery: sí / no
- Recojo en local: sí / no
- Costo base de delivery
- Horario de delivery
- Zonas disponibles

**Ejemplo de zonas:**

- Iquitos Centro: S/ 5
- Punchana: S/ 7
- San Juan: S/ 8
- Belén: S/ 6
- Moronacocha: S/ 6

Si el cliente elige delivery, debe completar:

- Nombre
- Celular
- Dirección
- Referencia
- Zona
- Hora aproximada de entrega

### C. Selección de parte de la parrilla

El organizador puede configurar qué partes estarán disponibles.

**Ejemplo para pollo:**

- Pecho
- Ala
- Pierna
- Encuentro
- Mixto

**Ejemplo para cerdo:**

- Costilla
- Chorizo
- Cecina
- Chuleta
- Mixto

Cada parte puede tener:

- Nombre
- Stock
- Precio extra
- Disponible: sí / no

**Ejemplo:**

- Pecho: 40 disponibles, +S/ 0
- Pierna: 60 disponibles, +S/ 0
- Ala: 30 disponibles, -S/ 2
- Mixto: 25 disponibles, +S/ 3
- Costilla: 20 disponibles, +S/ 5

### D. Venta de tickets / platos

El cliente puede comprar:

- 1 plato
- 2 platos
- Combo familiar
- Ticket simple
- Ticket con bebida
- Ticket VIP

Cada compra genera una orden con:

- Código único
- QR
- Datos del cliente
- Parte elegida
- Tipo de entrega
- Estado del pago
- Estado del pedido

## 4. Flujo completo del cliente

### Compra con recojo

1. Cliente entra al link del evento.
2. Ve la información de la parrillada.
3. Elige cantidad de platos.
4. Elige parte: pecho, ala, pierna, mixto.
5. Elige "Recojo en local".
6. Ingresa nombre y celular.
7. Elige método de pago.
8. Envía comprobante o paga presencial.
9. Recibe ticket con QR.
10. Va al evento.
11. Escanean su QR.
12. Recoge su plato.

### Compra con delivery

1. Cliente entra al link del evento.
2. Elige plato o combo.
3. Elige parte de la parrilla.
4. Selecciona "Delivery".
5. Ingresa dirección, referencia y zona.
6. Se calcula costo de envío.
7. Paga por Yape, Plin, transferencia o efectivo.
8. Recibe QR/código de pedido.
9. Cocina prepara el pedido.
10. Delivery lo lleva.
11. Pedido se marca como entregado.

## 5. Estados del sistema

### Estado del evento

- `borrador`
- `activo`
- `agotado`
- `finalizado`
- `cancelado`

### Estado del pago

- `pendiente`
- `comprobante_enviado`
- `confirmado`
- `rechazado`
- `devuelto`

### Estado del pedido

- `pendiente_pago`
- `pagado`
- `en_preparacion`
- `listo_para_recojo`
- `listo_para_delivery`
- `en_camino`
- `entregado`
- `cancelado`

### Estado del ticket

- `activo`
- `usado`
- `anulado`
- `vencido`

## 6. Pantallas necesarias

### Panel administrador

Debe mostrar:

- Eventos creados
- Ventas totales
- Pedidos pendientes
- Pedidos pagados
- Pedidos con delivery
- Stock restante
- Partes más vendidas
- Ingresos por método de pago

### Crear evento

Campos:

- Nombre
- Fecha
- Hora
- Lugar
- Descripción
- Imagen
- Precio base
- Stock total
- Activar delivery
- Activar recojo
- Métodos de pago

### Configurar partes

Tabla editable:

| Parte | Stock | Precio extra | Disponible |
|-------|-------|--------------|------------|
| Pecho | 40    | S/ 0         | Sí         |
| Ala   | 30    | -S/ 2        | Sí         |
| Mixto | 25    | S/ 3         | Sí         |

### Configurar delivery

Campos:

- Zona
- Costo
- Disponible
- Tiempo estimado

**Ejemplo:**

| Zona     | Costo | Disponible | Tiempo estimado |
|----------|-------|------------|-----------------|
| San Juan | S/ 8  | Sí         | 40 min          |
| Centro   | S/ 5  | Sí         | 25 min          |
| Punchana | S/ 7  | Sí         | 35 min          |

### Página pública del evento

Debe mostrar:

- Imagen del evento
- Nombre
- Fecha
- Lugar
- Menú
- Precio
- Partes disponibles
- Botón comprar
- Opción recojo/delivery
- Métodos de pago

### Checkout

Campos:

- Nombre
- Celular
- Cantidad
- Parte elegida
- Tipo de entrega
- Dirección si es delivery
- Método de pago
- Subir comprobante

### Panel de cocina

Debe mostrar:

- Pedido
- Cliente
- Cantidad
- Parte elegida
- Observaciones
- Tipo de entrega
- Estado

Acciones:

- Marcar en preparación
- Marcar listo

### Panel de delivery

Debe mostrar:

- Pedido
- Cliente
- Celular
- Dirección
- Referencia
- Zona
- Repartidor
- Estado

Acciones:

- Asignar repartidor
- Marcar en camino
- Marcar entregado

### Validador QR

Debe permitir:

- Escanear QR
- Ver pedido
- Validar si está pagado
- Marcar como usado o entregado
- Evitar doble uso

## 7. Análisis de la Idea

### Fortalezas

- **Nicho claro**: resuelve un problema real para organizadores de parrilladas (eventos comunitarios, fundraisers, negocios informales) que hoy usan WhatsApp + Excel.
- **Flujo end-to-end**: cubre todo el ciclo (venta → pago → cocina → entrega) sin depender de herramientas externas.
- **Roles bien separados**: cada perfil tiene su vista específica, lo que reduce fricción y errores operativos.
- **QR como ticket**: facilita la validación en el punto de recojo y evita fraude de tickets duplicados.
- **Selección de partes**: diferenciador clave frente a plataformas genéricas de delivery (Rappi, PedidosYa no permiten "pecho/ala/pierna").

### Riesgos / puntos a resolver

- **Pagos**: integrar pasarela local (Yape, Plin, Mercado Pago, Stripe) — definir cuál desde el día 1.
- **Concurrencia de stock**: si hay 50 pechos y 100 personas intentan comprar, necesitas reservas con TTL para evitar sobreventa.
- **Delivery**: ¿repartidor propio o integración con terceros? Zonas y tarifas pueden complicarse rápido.
- **Impresión de comandas en cocina**: ¿pantalla (KDS) o impresora térmica? Define el hardware mínimo.
- **Modo offline**: en eventos con mala señal, el vendedor necesita registrar pedidos sin internet.

### MVP sugerido (orden de prioridad)

1. Admin crea evento + configura partes y precios.
2. Cliente compra online (1 pasarela), elige parte, recibe QR.
3. Vendedor registra venta presencial + confirma pago manual.
4. Cocina ve lista de pedidos pagados y cambia estado.
5. Reporte simple de ventas del evento.

Delivery, múltiples roles avanzados y reportes ricos quedan para v2.

### Stack elegido

- **Frontend**: Astro 6 + React 19 + TailwindCSS 4 (SSR para SEO de eventos públicos, islas interactivas con React).
- **Backend**: Astro endpoints / API routes (o servicio aparte si crece).
- **DB**: PostgreSQL (transacciones para stock/pagos).
- **Auth**: Clerk o Auth.js (roles multi-tenant).
- **Realtime**: Pusher / Supabase Realtime para pantalla de cocina.
- **Pagos**: MercadoPago o Culqi (si es Perú).

## 8. Preguntas clave antes de construir

1. ¿Un solo organizador o multi-tenant (SaaS para varios negocios)?
2. ¿País objetivo? Define pasarela de pago, moneda e impuestos.
3. ¿Eventos únicos (un día) o recurrentes (parrillada semanal)?
4. ¿Venta anticipada (pre-orden) o solo en el día?
5. ¿Necesitas facturación electrónica (SUNAT/SRI/AFIP)?
