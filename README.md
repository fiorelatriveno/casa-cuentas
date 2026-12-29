# Casa y cuentas

Control de la tarjeta BBVA •0117, los S/ 2,500 de la casa y las deudas de la familia.

- **`index.html`**: el dashboard completo en un solo archivo, se abre sin conexión. Tiene tres secciones: Tarjeta de crédito, Casa · S/ 2,500 y Deudas de la familia.
- **`build_data.py`**: los datos (movimientos, abonos, servicios, deudas). Genera los JSON de `data/`.
- **`src/`**: la página por partes (HTML, estilos y cálculos).
- **`make_standalone.py`**: arma `index.html` desde `src/` y `data/`.

Cada moneda se muestra por separado, como la cobra la tarjeta.

Para regenerar: `npm install d3`, luego `python3 build_data.py` y `python3 make_standalone.py`.
