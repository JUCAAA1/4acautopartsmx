# 4Ac Autoparts — Sitio web (KO · EN · ES)

Es un sitio estático de una sola página hecho con HTML5, CSS3 y JavaScript. No tiene dependencias ni necesita compilarse.

```
index.html            Estructura y secciones
css/styles.css        Estilos, animaciones y diseño responsive
js/i18n.js            Todas las traducciones (coreano, inglés, español)
js/main.js            CONFIG, precios, carrito, formularios, video y animaciones
assets/img/           Logotipo SVG, favicon e imágenes WebP
```

Secciones: intro con logotipo → inicio → producto (precio de venta y de mayoreo, compra) → compatibilidad → ¿a quiénes suministramos? → video de marca → nosotros → calidad y ruta de exportación → cómo pedir y formas de pago → cotización B2B → preguntas frecuentes → contacto y redes → pie de página.

## 1. Pon los datos reales (lo primero)

Abre `js/main.js` y completa el bloque `CONFIG` que está al inicio:

```js
var CONFIG = {
  email: 'ventas@tuempresa.com',
  phone: '+52 442 123 4567',
  whatsapp: '524421234567',                         // solo dígitos
  instagram: 'https://www.instagram.com/tu_cuenta',
  tiktok: 'https://www.tiktok.com/@tu_cuenta',
  retailMax: 99,                                    // máximo de piezas por pedido al menudeo
  wholesaleMin: 100,                                // mínimo de piezas para mayoreo / cotización
  videos: ['assets/video/4ac-video-1.mp4']          // videos promocionales (ver sección 4)
};
```

Si cambias `retailMax` o `wholesaleMin`, también tienes que cambiar los textos que mencionan «99» y «100» en `js/i18n.js` (claves `price.*`, `shop.*`, `faq.a2`, `quote.estNote`, `err.qtyMin` y `form.qtyPh`) y el atributo `max="99"` de `index.html`.

- Cuando pongas el teléfono, se vuelve un enlace para llamar. Con WhatsApp aparece un botón `wa.me`.
- Instagram y TikTok muestran «Próximamente» hasta que pongas sus URL. Después se vuelven enlaces con el botón «Seguir».
- El aviso de «datos provisionales» desaparece cuando hay teléfono y un correo real.
- La dirección se edita en la clave `footer.address` de `js/i18n.js`, en los tres idiomas.
- El usuario `@4acautoparts` de las tarjetas de redes está en `index.html`. Cámbialo si tu cuenta tiene otro nombre.

## 2. Precios

Están en `PRICES`, dentro de `js/main.js`. KRW va en wones; MXN y USD van en centavos.

| | KRW | MXN | USD |
|---|---|---|---|
| Venta (menudeo) | ₩51,747 | $749.95 | $37.50 |
| Mayoreo | ₩34,776 | $504.00 | $25.20 |

La moneda principal cambia con el idioma: coreano → ₩, inglés → USD, español → MXN. El cotizador B2B calcula con el precio de mayoreo.

## 3. Compra y pagos

El sitio **no tiene pasarela de pago**. El carrito y el checkout juntan los datos de envío y la forma de pago, y luego abren un borrador de correo o descargan el pedido en `.txt`. En todo el proceso se avisa que no se realizó ningún cobro.

Para cobrar en línea, conecta Stripe Checkout, PayPal o Mercado Pago en el `submit` de `#checkout-form` (en `js/main.js`). Después cambia los textos `checkout.*` y `pay.note`.

## 4. Videos promocionales

1. Copia los `.mp4` a `assets/video/`. Usa nombres sin espacios ni acentos, por ejemplo `4ac-video-1.mp4`.
2. Escribe sus rutas en `CONFIG.videos`.

Con eso, la sección «Video de marca» muestra el video con controles. Arranca en silencio cuando el visitante llega a la sección y, si hay más de un video, aparecen botones «Video 1, Video 2…» para cambiar entre ellos. Mientras la lista esté vacía, se ve la secuencia animada de imágenes.

Para la web, procura que cada video pese menos de unos 15 MB (1080p, H.264).

## Verificación de compatibilidad

El formulario de compatibilidad **no** crea una cotización. Junta los datos del vehículo, el nombre y el correo del cliente, y abre un borrador de correo dirigido a `CONFIG.email` para que el equipo responda con la referencia compatible.

## 5. Publicar

Sube la carpeta completa (sin `.claude/`) a un hosting estático:

- **Netlify**: arrastra la carpeta a https://app.netlify.com/drop
- **Vercel**: ejecuta `vercel deploy` dentro de la carpeta
- **GitHub Pages**: Settings → Pages → rama `main`, carpeta `/`
- **Hosting tradicional**: súbela por FTP a `public_html/`

## Imágenes

Todas vienen de Unsplash (Licencia Unsplash):

- Bujías: renders de estudio de ObjectType RAW. Son ilustrativas y no corresponden al inventario real.
- Puerto: Ali Kazal. Es un puerto genérico, no Busan.
- Almacén, exhibidor de autopartes y talleres: fotos de stock.

Cuando tengan fotos propias, reemplaza los archivos y conserva los mismos nombres.
