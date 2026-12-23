# Gamma Market Intelligence

[🇺🇸 English](README.md) · [🇪🇸 Español](README.es.md)

Un entorno de trabajo de código abierto para el análisis de estructura de mercado en opciones financieras: dealer gamma (GEX), interés abierto (OI), volatilidad implícita, niveles clave y escenarios condicionales alrededor del precio spot.

[![Python 3.11+](https://img.shields.io/badge/Python-3.11%2B-blue.svg)](pyproject.toml)
[![React + Vite](https://img.shields.io/badge/UI-React%20%2B%20Vite-61dafb.svg)](frontend/package.json)

El terminal combina una interfaz interactiva de alto rendimiento en React con un motor cuantitativo en Python para cálculo de datos de mercado. Todos los valores están estrictamente etiquetados por origen y frescura: las cadenas públicas de opciones tienen retardo, las fuentes locales dependen de la configuración del proveedor, y la ausencia de flujo se reporta explícitamente en lugar de ser sintetizada.

> Las capturas mostradas a continuación son representativas de sesiones de desarrollo locales. Los valores de mercado fluctúan dinámicamente y no constituyen una garantía de datos en tiempo real.

---

## 1. Terminal Overview & Decision Workspace (Panel Principal)

El centro de mando principal integra una gráfica interactiva de velas japonesas de alto rendimiento con capas de gamma en tiempo real, seguimiento del precio spot, niveles de soporte/resistencia institucional y flujo de opciones en vivo.

![Visión general del terminal Gamma Market Intelligence con precio de ES, niveles clave y estado de la fuente](docs/screenshots/01-overview.png)

- **Gráfica Principal de Precios:** Gráfica interactiva desarrollada con TradingView Lightweight Charts, que proyecta la acción del precio histórica y actual junto a overlays analíticos.
- **Capas Estructurales:** Proyección visual directa del *Call Wall*, *Put Wall* y el nivel de transición *Gamma Flip* respecto al precio Spot activo.
- **Panel Lateral de Niveles Clave (Derecha):** Monitorización en tiempo real de los anclajes de liquidez institucional con cotizaciones exactas y estados de mercado.
- **Panel de Pulso de Flujo (Flow Pulse):** Flujo en vivo de las transacciones de opciones más recientes con tipo de contrato (Call/Put), strike, prima total pagada y marca temporal.
- **Barra de Métricas y Estado:** Cabecera con precio de referencia, sesión activa (`REGULAR`, `OVERNIGHT`, `CLOSED`), antigüedad de los datos y sincronización del motor.

---

## 2. Market Map & Strike Concentration (Mapa de Mercado)

Visualiza la distribución de liquidez e interés abierto agrupado directamente al lado de los niveles clave de la estructura de mercado.

![Mapa de mercado con barras de interés abierto por strike y niveles estructurales](docs/screenshots/02-market-map.png)

- **Barras de OI a Escala Compartida:** Comparativa horizontal directa de Interés Abierto en Calls (cian) frente a Puts (rosa), normalizadas en una escala unificada en todos los strikes cercanos al Spot.
- **Anclajes de Niveles Clave:** Identificación visual de muros de gamma e interés abierto dentro del propio ladder de strikes, facilitando detectar acumulaciones institucionales.
- **Lectura Numérica Compacta:** Cantidad exacta de contratos por strike para una evaluación cuantitativa rápida.

---

## 3. Strike × Expiration Exposure Heatmap (Mapa de Calor Strike × Vencimiento)

Una matriz bidimensional que revela con precisión dónde se concentra el gamma de los creadores de mercado (dealers) y la liquidez a lo largo de los vencimientos del calendario.

![Mapa de calor de exposición GEX por strike y vencimiento](docs/screenshots/03-expiry-exposure.png)

- **Matriz Bidimensional:** Cruza strikes en el eje vertical (Y) contra las fechas sucesivas de vencimiento en el eje horizontal (X).
- **Selector GEX / OI:** Permite alternar al instante entre exposición de gamma firmada ($) e interés abierto total en número de contratos.
- **Gradiente de Liquidez en Color:** Señala de inmediato los mayores cúmulos de gamma y zonas de riesgo de "pinning" en cada expiración.
- **Tabla Numérica Accesible:** Incluye una tabla de datos completa debajo del mapa para verificar valores exactos celda por celda.

---

## 4. Dealer Gamma Profile (Perfil de Exposición GEX por Strike)

Descomposición analítica de la exposición de gamma de los creadores de mercado strike por strike.

![Perfil de exposición de gamma de dealers por strike](docs/screenshots/04-gex-profile.png)

- **Barras de Gamma en Calls y Puts:** Barras cian para gamma positiva en calls (estabilizadora / amortiguadora de volatilidad) y barras rosas para gamma negativa en puts (aceleradora / expansora de volatilidad).
- **Curva de GEX Neto:** Línea dorada que traza el balance neto de gamma por strike, indicando con exactitud dónde se invierte la presión de cobertura.
- **Contexto del Precio Spot:** Línea vertical de referencia que sitúa el precio actual respecto a los picos de gamma positiva y negativa.

---

## 5. Mirrored Open Interest Distribution (Distribución de Posicionamiento)

Gráfico simétrico bidireccional diseñado para contrastar el posicionamiento institucional de forma visual e intuitiva.

![Distribución de interés abierto en calls y puts](docs/screenshots/05-positioning.png)

- **Diseño en Ejes Opuestos:** Las puts se proyectan hacia la izquierda y las calls hacia la derecha sobre un eje central de strikes.
- **Asimetría de Posicionamiento:** Revela desbalances entre la demanda de cobertura a la baja (puts) y la especulación alcista (calls).
- **Distancia al Spot:** Muestra con claridad qué tan lejos del dinero (OTM) se ubica la mayor concentración de contratos.

---

## 6. Conditional Scenarios & Price Level Map (Escenarios Condicionales)

Marco de toma de decisiones analítico que vincula el precio spot con niveles estructurales observados y condiciones algorítmicas, sin formular predicciones sin sustento.

![Niveles de escenarios condicionales con detonantes e invalidaciones](docs/screenshots/06-scenarios.png)

- **Escala Horizontal de Precios:** Ubica el precio Spot activo junto a los marcadores estructurales clave (Call Wall, Put Wall, Gamma Flip, detonantes de volatilidad).
- **Escenarios de Motor:** Rutas condicionales basadas en reglas que detallan nivel de disparo (*trigger*), comportamiento esperado (expansión, compresión, rebote) y cotización de invalidación.
- **Neutralidad Analítica:** Enfocado en la mecánica de inventario y flujos de cobertura de los dealers, no en pronósticos direccionales subjetivos.

---

## 7. Implied Volatility Smile & Skew (Sonrisa y Sesgo de Volatilidad)

Representación gráfica de la volatilidad implícita a lo largo de los strikes para identificar el sentimiento del mercado y el costo de cobertura ante eventos de cola.

![Sonrisa y sesgo de volatilidad implícita en calls y puts](docs/screenshots/07-volatility-smile.png)

- **Curvas de IV Calls vs. Puts:** Compara las curvas de volatilidad implícita observada entre calls y puts para evaluar el sesgo (*skew*) y la curvatura de la sonrisa (*smile*).
- **Pendiente de Protección en Puts:** Permite dimensionar la prima exigida por protección a la baja ante correcciones del mercado.
- **Alineación con Spot:** Marca la cotización actual para distinguir con precisión la volatilidad At-The-Money (ATM) frente a Out-Of-The-Money (OTM).

---

## 8. Full-Width Intraday Liquidity Heatmap (Mapa de Calor Intradiario)

Visualización de alta resolución a ancho completo que proyecta la evolución temporal de la liquidez y la exposición de los dealers durante la jornada bursátil.

![Mapa de calor intradiario a ancho completo](docs/screenshots/08-intraday-heatmap.png)

- **Lienzo a Ancho Completo:** Espacio horizontal óptimo para evaluar la evolución temporal strike por strike sin compresión de elementos.
- **Evolución de la Sesión:** Refleja en tiempo real desplazamientos de muros de calls y puts a medida que ingresa volumen durante el día.
- **Trayectoria del Spot Superpuesta:** Muestra las velas de precio sobre la superficie de liquidez para analizar reacciones ante niveles institucionales.

---

## 9. Term Structure Heatmap Matrix (Estructura Temporal de Gamma)

Mapa de calor multiexpiración que analiza el posicionamiento de los creadores de mercado a lo largo de toda la curva de vencimientos.

![Mapa de calor de estructura temporal de gamma ampliado](docs/screenshots/09-term-structure.png)

- **Horizonte Temporal Completo:** Evalúa desde contratos inmediatos (0DTE y semanales) hasta vencimientos mensuales y LEAPS.
- **Inversiones de Signo:** Identifica visualmente en qué vencimientos el gamma neto cambia de régimen de positivo a negativo.
- **Muros Estructurales Multivencimiento:** Detecta niveles de atracción de precio que persisten a través de múltiples fechas de expiración.

---

## 10. Deep Options Chain Matrix (Matriz Profunda de la Cadena de Opciones)

Matriz tabular institucional detallada con cotizaciones por strike, desglose de griegas y banderas algorítmicas de mercado.

![Matriz completa de la cadena de opciones con strikes, interés abierto y GEX neto](docs/screenshots/10-options-chain.png)

- **Granularidad Strike por Strike:** Tabla completa con Strike, Interés Abierto en Calls, GEX Calls ($), Interés Abierto en Puts, GEX Puts ($) y GEX Neto ($).
- **Banderas Algorítmicas de Mercado:** Identifica strikes clave con etiquetas automáticas como `HIGH IV`, `ATM`, `CALL WALL`, `VOLUME NODE` y `LARGE GEX`.
- **Codificación por Colores:** Resaltado cromático inmediato para cifras positivas y negativas facilitando la lectura analítica.

---

## 11. Key Market Levels & Structural Status (Niveles Clave y Estado)

Monitor unificado de niveles estructurales que combina los algoritmos del motor GEX con los perfiles de sesión.

![Niveles de mercado clave con anclajes de precio y condiciones de estado](docs/screenshots/11-key-levels.png)

- **Anclajes de Precio (Izquierda):** Identifica umbrales institucionales esenciales: Call Wall, Put Wall, Gamma Flip, High Gamma, Low Gamma y GEX Walls.
- **Estado Dinámico del Nivel (Derecha):** Rastrea la relación en vivo del precio Spot respecto al nivel (`ABOVE LEVEL`, `BELOW LEVEL`, `RECLAIMED`, `TESTING`) junto con la fuente del cálculo.

---

## 12. Second-Order Greeks: Vanna & Charm Exposure (Griegas de Segundo Orden)

Desglose strike por strike del riesgo de segundo orden, explicando cómo se ajustan las coberturas de delta de los dealers ante cambios en volatilidad y paso del tiempo.

![Griegas de segundo orden con exposición Vanna y Charm por strike](docs/screenshots/12-vanna-charm.png)

- **Exposición Vanna (Panel Izquierdo):** Mide el cambio en dólares de delta por cada punto porcentual (1%) de variación en la volatilidad implícita ($/punto IV), anticipando compras o ventas forzadas ante picos de volatilidad.
- **Exposición Charm (Panel Derecho):** Mide el decaimiento de delta en dólares por cada día natural transcurrido ($/día), cuantificando la presión de rebalanceo durante fines de semana y cierre de sesión.
- **Resaltado de Spot:** Marca visual del strike más próximo al precio actual para contextualizar la sensibilidad del riesgo.

---

## 13. Volatility Surface & Expiry Structure Suite (Superficie de Volatilidad y Vencimientos)

Suite cuantitativa de cuatro cuadrantes que proporciona una perspectiva multidimensional del sesgo de volatilidad, la estructura de plazos y el posicionamiento por expiración.

![Superficie de volatilidad con skew multiexpiración y estructura temporal](docs/screenshots/13-volatility-surface.png)

- **Skew de IV por Expiración (Superior Izquierda):** Superposición de sonrisas de volatilidad implícita a través de distintos vencimientos con referencia de Spot.
- **Estructura Temporal de IV ATM (Superior Derecha):** Curva de volatilidad implícita At-The-Money en función de los días al vencimiento (contango vs. backwardation).
- **GEX Neto por Expiración (Inferior Izquierda):** Gráfico de barras de exposición de gamma en dólares por cada movimiento del 1% del subyacente por fecha de expiración.
- **Interés Abierto por Expiración (Inferior Derecha):** Desglose del volumen total de contratos Call vs. Put con vencimiento en cada fecha del calendario.

---

## 14. Expiration Profiles & Delta Exposure (DEX) Suite (Perfiles de Expiración y DEX)

Panel de modelado de riesgo institucional que analiza desplazamientos hipotéticos del precio spot, sensibilidad de griegas y Delta Exposure.

![Curvas de perfil por expiración y suite DEX por strike](docs/screenshots/14-dex-profile.png)

- **Perfil por Expiración (Superior Izquierda):** Curvas de gamma neta ante desplazamientos simulados del precio spot desglosadas en 0DTE, Semanal, Mensual y Total.
- **Exposiciones Vanna y Charm (Superior Derecha e Inferior Izquierda):** Sensibilidad en dólares por strike ante volatilidad y decaimiento temporal.
- **Delta Exposure por Strike - DEX (Inferior Derecha):** Posicionamiento neto de delta de los market makers por strike, revelando dónde los flujos de cobertura impulsan la tendencia direccional.

---

## 15. Spot vs. Gamma Flip Dynamics & Unified Levels (Dinámica Spot vs. Gamma Flip)

Monitor de régimen histórico que rastrea el movimiento del precio del activo frente a la frontera dinámica de transición de gamma cero.

![Seguimiento de spot versus línea de gamma flip y niveles unificados](docs/screenshots/15-spot-gamma-flip.png)

- **Mapa Unificado de Niveles (Izquierda):** Gráfico de dispersión que organiza los niveles institucionales y concentraciones de volumen en torno al eje de cotización Spot.
- **Spot vs. Gamma Flip (Derecha):** Seguimiento histórico multitemporal que compara el precio real del subyacente (línea blanca) contra el umbral de Gamma Flip (línea dorada discontinua).
- **Identificación de Régimen:** Permite distinguir periodos en los que el mercado entra en gamma positiva (compresión de volatilidad / reversión a la media) frente a gamma negativa (expansión de volatilidad / movimientos tendenciales).

---

## Capacidades de Exploración del Terminal

- **Overview:** Velas interactivas, precio de referencia, gamma flip, call/put walls, frescura de datos y niveles cercanos en un panel unificado.
- **Mapa de mercado:** Interés abierto en calls y puts por strike con niveles ancla estructurales.
- **Cadena de opciones:** Matriz profunda de posicionamiento de contratos por strike con GEX de calls/puts, GEX neto y banderas de mercado.
- **Niveles clave:** Anclajes unificados de la estructura de precios, niveles del motor GEX y seguimiento del estado en vivo (*reclaimed*, *testing*, etc.).
- **Mapas de calor:** Exposición neta y firmada a través de strikes y vencimientos, gráficas intradiarias a ancho completo y tablas numéricas accesibles.
- **GEX y gamma:** Perfil de gamma de creadores de mercado, exposición por vencimiento y griegas de segundo orden.
- **Posicionamiento:** Distribución simétrica de interés abierto y registro histórico donde haya datos almacenados.
- **Volatilidad y Griegas:** Skew de volatilidad implícita, superficie de volatilidad por vencimiento, estructura temporal ATM y Vanna & Charm por strike.
- **Perfiles de expiración y DEX:** Curvas de modelado en horizontes 0DTE, semanal y mensual junto a perfiles de Delta Exposure (DEX).
- **Escenarios y dinámica de flip:** Disparadores analíticos condicionales, referencias de invalidación y seguimiento histórico de Spot vs. Gamma Flip.
- **Flujo de opciones:** Eventos con marca temporal y actividad del tape cuando la fuente lo provee, con reporte transparente de ausencia de datos.

---

## Datos y Frescura

Los instrumentos disponibles y la latencia varían de acuerdo al entorno de ejecución y proveedores configurados:

| Modo de Ejecución | Comportamiento de Datos |
| --- | --- |
| **Despliegue Público en Vercel** | SPX, NDX, SPY y QQQ provenientes de datos públicos de cadenas de opciones de CBOE con retardo. Sin credenciales privadas ni procesos persistentes de ingesta. |
| **Motor Local de Python** | Ejecuta adaptadores configurados, tareas de ingesta programadas y base histórica local. La cobertura y frescura dependen del instrumento y credenciales. |
| **Conexión Tastytrade en Navegador** | Proporciona un stream temporal de cotizaciones/trades de futuros vía dxLink. No convierte la cadena de opciones ni el tape en feeds de tiempo real sin suscripción externa. |

El terminal etiqueta explícitamente los datos como `LIVE`, `DELAYED`, `CLOSED`, `SNAPSHOT` o datos antiguos. Las velas históricas y las cotizaciones actuales pueden presentar marcas de tiempo distintas; la fuente y antigüedad indicadas en la interfaz deben emplearse como guía analítica.

---

## Ejecución Local

### Requisitos

- Python 3.11 o posterior
- Node.js 22 o posterior y npm
- Git

### Instalación

```bash
git clone https://github.com/Juanchoszs/Gamma-.git
cd Gamma-

python3 -m venv .venv
source .venv/bin/activate
python -m pip install -r requirements.txt

cd frontend
npm ci
cd ..
```

En Windows, active el entorno virtual con:

```powershell
.venv\Scripts\Activate.ps1
```

### Iniciar los Servidores de Desarrollo

1. Inicie la API de Python en una terminal (el puerto `8081` coincide con el proxy de desarrollo de Vite):

```bash
PORT=8081 python run.py
```

2. Inicie el frontend de React en una segunda terminal:

```bash
cd frontend
npm run dev
```

Abra [http://127.0.0.1:5173/terminal/?symbol=SPY&bucket=ALL](http://127.0.0.1:5173/terminal/?symbol=SPY&bucket=ALL). Vite redirige automáticamente las peticiones `/api` al backend de Python en el puerto `8081`.

### Compilación para Producción

Para compilar el cliente React de producción:

```bash
cd frontend
npm run build
```

---

## Regeneración de Capturas

Para volver a generar la galería de las 15 capturas de pantalla tras realizar cambios en la interfaz de usuario:

1. Mantenga la API de Python ejecutándose en el puerto `8081`.
2. Inicie Vite en el puerto `5174`:
   ```bash
   cd frontend
   npm run dev -- --port 5174
   ```
3. Ejecute el script automatizado de captura:
   ```bash
   cd frontend
   npm run capture:readme
   ```

El script utiliza Playwright para navegar automáticamente por cada una de las rutas con una resolución de 1440 × 1000 píxeles a escala Retina y genera los archivos en `docs/screenshots/`.

---

## Enlaces Útiles

El símbolo, vencimiento, idioma y filtros activos se conservan directamente en la URL para facilitar compartir vistas analíticas:

- **Overview:** `/terminal/?symbol=SPY&bucket=ALL`
- **Market map:** `/terminal/map?symbol=SPY&bucket=ALL`
- **Key levels:** `/terminal/levels?symbol=SPY&bucket=ALL`
- **Options chain:** `/terminal/chain?symbol=SPY&bucket=ALL`
- **Heatmaps:** `/terminal/heat?symbol=SPY&bucket=ALL`
- **GEX and gamma:** `/terminal/profile?symbol=SPY&bucket=ALL`
- **Positioning:** `/terminal/positioning?symbol=SPY&bucket=ALL`
- **Scenarios:** `/terminal/scenarios?symbol=SPY&bucket=ALL`
- **Options flow:** `/terminal/flow?symbol=SPY&bucket=ALL`
- **Volatility & Greeks:** `/terminal/volatility?symbol=SPY&bucket=ALL`

---

## Pruebas de Software

Ejecutar la suite de pruebas de regresión en Python:

```bash
python -m pytest tests -q
```

Ejecutar pruebas unitarias de React:

```bash
cd frontend
npm test
```

Ejecutar pruebas end-to-end con Playwright:

```bash
cd frontend
npm run test:e2e
```

---

## Estructura del Proyecto

```text
api/                     Punto de entrada serverless para Vercel
gex/
  adapters/               Datos de mercado, servicios externos y persistencia
  analytics/              Servicios cuantitativos y puertos analíticos
  application/            Inteligencia de mercado, flujo, reportes y backtesting
  domain/                 Modelos de dominio: GEX, opciones, mercado y griegas
  infrastructure/         Configuración, sesiones de mercado y orquestación
  presentation/            Dashboard Dash, API React, localización y Vercel
frontend/
  src/                    Terminal React, componentes gráficos y clientes API
  e2e/                    Flujos de prueba de navegador en Playwright
  scripts/                Scripts de automatización de capturas
data/                     Snapshots locales de mercado, histórico y precios
docs/                     Guías de despliegue y capturas de producto
tests/                    Pruebas de regresión y límites en Python
```

---

## Aviso de Descargo de Responsabilidad (Disclaimer)

Este proyecto tiene propósitos exclusivos de investigación de estructura de mercado y formación cuantitativa. No constituye asesoramiento de inversión, señales de compra/venta ni sistemas automáticos de ejecución. Las opciones y futuros conllevan un riesgo financiero sustancial. Verifique independientemente la frescura de los datos, licencias y cálculos antes de tomar decisiones financieras.

---

## Reconocimientos

Este repositorio toma como base el trabajo original del GEX Dashboard desarrollado por [Darthreign](https://github.com/Darthreign), con un desarrollo arquitectónico, cuantitativo y de producto continuo en este proyecto.


---

📡 free trading signals — daily picks → [https://194-242-56-10.sslip.io/m/gh](https://194-242-56-10.sslip.io/m/gh)
