# PackCalc
Calculadora educativa de consumo y coste de film estirable. Datos de ejemplo ficticios.
**Aplicación web:** [Acceder a PackCalc](https://packcalc-six.vercel.app/)

## Planificación
| Requisito | Decisión |
|---|---|
| Temática | Embalaje industrial y consumo de film estirable |
| Objetivo | Estimar gramos y coste por palet y comparar escenarios de embalaje |
| Target | Estudiantes, técnicos y personal de logística |
| Alcance | Internacional, interfaz en español |
| Nombre | PackCalc |
| Logo | [assets/logo.svg](assets/logo.svg) |
| Paleta | Azul #174B67, verde #147D65, fondo #F1F5F8, texto #152D3B |
| API externa | Frankfurter v2: https://api.frankfurter.dev/v2/rate/eur/usd (y EUR/GBP, EUR/CHF) |
| Tipografía principal | Segoe UI, sans-serif; H1 2rem, H2 1.5rem, H3 1.125rem |
| Tipografía secundaria | Segoe UI, sans-serif; 1rem |
| Repositorio GitHub | https://github.com/AaronSanz/packcalc |
| Despliegue Vercel | https://packcalc-six.vercel.app/ |

## Bocetos previos
![Boceto móvil](assets/boceto-mobile.png)

![Boceto escritorio](assets/boceto-desktop.png)

## Declaración Transparente de IA
Se ha utilizado ChatGPT como herramienta de apoyo para orientar el diseño de bocetos y obtener una propuesta inicial de código HTML, CSS y JavaScript, que he revisado, adaptado y completado. También me ha servido de apoyo para documentar la fórmula y preparar las instrucciones y pruebas.

## Funcionamiento
Abre `index.html` con Live Server (VS Code) o desde la URL pública. No hay dependencias, backend ni claves de API.
1. Selecciona el espesor e introduce ancho, preestiro, longitud aplicada, precio y número de palets. Pulsa Calcular consumo.
2. Añade el resultado a la comparativa; escribe un término en el buscador o elimina filas. Los escenarios no se guardan tras recargar.
3. Activa el modo oscuro y colapsa el menú o la explicación. El menú resalta la sección seleccionada.
4. Selecciona una divisa y consulta Frankfurter. Se muestra el estado de carga, la fecha del último tipo publicado, el importe convertido o un error comprensible.

## Fórmula
Longitud original = longitud aplicada / (1 + preestiro / 100).
Gramos = longitud original (m) × ancho (m) × espesor (µm) × 0,92.
Coste por palet = gramos / 1000 × precio (€/kg). Coste anual = coste por palet × palets/año.
Ahorro teórico = 100 × (1 − 1 / (1 + preestiro / 100)). Se compara con la misma longitud aplicada sin preestiro. No contempla estrechamiento, solapes ni pérdidas. Los valores son ficticios y los resultados no garantizan la estabilidad de la carga.

## Capturas de funcionamiento

Capturas obtenidas durante las pruebas de funcionamiento de PackCalc.

### 1. Calculadora de escritorio
Formulario de entrada de datos y resultados calculados.

![Calculadora](assets/capturas/01-escritorio.png)

### 2. Buscador dinámico y modo oscuro
Filtrado de escenarios y cambio de apariencia visual.

![Buscador y modo oscuro](assets/capturas/02-filtro-oscuro.png)

### 3. Gestión de errores de la API
Simulación de una pérdida de conexión a Internet.

![Error de conexión](assets/capturas/03-api-error.png)

### 4. Versión móvil
Adaptación de la interfaz a dispositivos móviles.

![Diseño responsive](assets/capturas/04-movil.png)

### 5. Consulta real de la API
Conversión de divisas mediante la API Frankfurter.

![Conversión de divisas](assets/capturas/05-api-real.png)

### 6. Comparativa de escenarios
Tabla de comparación de consumos y costes de film.

![Comparativa](assets/capturas/06-comparativa.png)

### 7. Menú colapsado
Control dinámico de la visibilidad del menú.

![Menú oculto](assets/capturas/07-menu-oculto.png)

### 8. Validación del formulario
Prevención de errores en los datos introducidos.

![Validación](assets/capturas/08-validacion.png)

### Calculadora de escritorio
![Formulario y resultados](assets/capturas/01-escritorio.png)

### Filtro dinámico y modo oscuro
![Filtro dinámico](assets/capturas/02-filtro-oscuro.png)

### Gestión de fallos de red (prueba controlada)
![Error API simulado](assets/capturas/03-api-error.png)

### Versión móvil
![Versión móvil](assets/capturas/04-movil.png)

### Consulta externa real
PENDIENTE: realizar la consulta en Vercel y añadir una captura propia de una respuesta correcta, por ejemplo `assets/capturas/05-api-real.png`.

## Pruebas a realizar antes de entregar
| Prueba | Resultado esperado |
|---|---|
| 23 µm, 500 mm, 200 %, 60 m, 2,20 €/kg, 10.000 palets | 211,6 g; 0,47 €/palet; 4.655,20 €/año; 66,7 % |
| Cambiar preestiro a 0 % y calcular | 634,8 g |
| Introducir preestiro negativo | Botón Calcular deshabilitado y aviso de validación |
| Buscar `12 µm` | Solo el ejemplo Film fino (antes de añadir otros) |
| Añadir y eliminar escenario | Tabla actualizada sin recarga |
| Cambiar tema y plegar menú/ayuda | Controles responden sin recarga |
| Seleccionar USD y consultar | Fecha, tipo de cambio e importe convertido |
| Desconectar red o bloquear API y consultar | Mensaje de error y botón recuperado |
| Vista móvil 390 px | No hay desplazamiento horizontal de la página (solo dentro de la tabla) |
| Abrir URL pública en incógnito | Web accesible sin cuenta y recursos correctos |

Se han realizado pruebas de funcionamiento en el entorno
local y en el despliegue público de Vercel.

Se ha comprobado el funcionamiento de los cálculos,
la comparativa, el buscador, el modo oscuro, el diseño
responsive y la conexión a la API externa.
