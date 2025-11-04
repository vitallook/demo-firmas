## demo-firmas

Este proyecto es una demostración práctica del funcionamiento de las firmas con billeteras de Ethereum.

En sólo 4 pasos y menos de 1 minuto, podrás firmar **_cualquier mensaje_** y publicarlo en la blockchain **_permanentemente_**.

En el último paso, se genera un enlace que al acceder, se ejecutará una verificación con los datos disponibles de la transacción que has enviado:
- La URL `/verificar`, toma dos parámetros:
  - `hash`: Este es el fragmento único de 32 bytes que representa la transacción que has enviado.
  - `chainId`: El identificador de la red donde se envió la transacción:
    - Hay soporte para la red de **Ethereum** (`1`) y su red de pruebas **Hoodi** (`560048`).

La aplicación funciona tanto en un entorno real (Ethereum) como el entorno de desarrollo (Hoodi):
- Las firmas **serán las mismas**, sin importar la red que selecciones.

### Requisitos

Este proyecto se creó con [pnpm](https://pnpm.io/es/installation) v10.20.0 y [node](https://nodejs.org/es/download) v24.11.0

Instalar ambas garantiza reproducir las condicionales de desarrollo.

Otra forma más sencilla de ejecutar el proyecto es con [Docker](https://www.docker.com/).

#### Docker

Una vez se instale Docker, puedes ejecutar el proyecto **sólo** con este comando:

```bash
docker compose up -d
```

Se crearán dos contenedores, uno para [Caddy](https://caddyserver.com/) y otro para la aplicación.

Es necesario configurar las _variables de entorno_ para que el proyecto se compile correctamente.

##### Variables de entorno

El projecto tiene 6 variables de entorno necesarias para su ejecución:

- `CF_DNS_TOKEN` es el token DNS de Cloudflare para Caddy:
  - Esta variable es _opcional_, sólo necesaria si utilizas Docker.

- `SSL_EMAIL` es el correo de tu cuenta de Cloudflare, donde se configuró el dominio a utilizar:
  - Esta variable es _opcional_, sólo necesaria si utilizas Docker.

- `ETHERSCAN_API_KEY` es una API Key creada en [Etherscan](https://etherscan.io/):
  - Esto permite obtener el historial de transacciones recientes para una billetera.

- `NEXT_PUBLIC_INFURA_API_KEY` es una API Key creada en [Infura](https://www.infura.io/):
  - Esto permite tener una URL [JSON-RPC](https://ethereum.org/es/developers/docs/apis/json-rpc/) para Ethereum y su red de pruebas Hoodi.

- `NEXT_PUBLIC_PROJECT_ID` es un ID de proyecto creado en [WalletConnect Cloud](https://cloud.walletconnect.com/):
  - Permite la conexión mediante la billetera de WalletConnect. Útil para dispositivos móviles.

- `NEXT_PUBLIC_APP_DOMAIN` este será el dominio para mostrar las URLs en el último paso.
  - En desarrollo (`pnpm dev`), se utilizará `http://localhost:3000`

Las variables deben aparecer en un archivo `.env` en el directorio principal (donde se encuentra este archivo README)

Utiliza y modifica el ejemplo `.env.example`, renombrándolo a `.env`

### Cómo ejecutar localmente

Primero hay que instalar las dependencias, ejecutando:

```bash
pnpm install
```

Luego iniciar el servidor, ejecutando:

```bash
pnpm dev
```

Abre [http://localhost:3000](http://localhost:3000) en tu navegador.

En la página principal podrás iniciar la demostración guiada.

##### NEXT_PUBLIC_APP_DOMAIN

Para utilizar tu dominio `NEXT_PUBLIC_APP_DOMAIN`, se tiene que compilar la aplicación en producción.

Para ello se ejecuta:

```bash
pnpm build
```

Una vez compilada, se puede servir con el comando:

```bash
pnpm start
```

### ¿Cómo funcionan las firmas digitales?

Las [firmas digitales](https://ethereum.org/es/glossary/#digital-signatures) en Ethereum siguen la criptografía **ECDSA**:
- [ECDSA - Wikipedia](https://es.wikipedia.org/wiki/ECDSA)
- [¿Qué es el algoritmo de firma ECDSA? - bit2me](https://academy.bit2me.com/que-es-ecdsa-curva-eliptica/)

Esta demostración usa librerías reconocidas como [Wagmi](https://wagmi.sh/) y [Viem](https://viem.sh/) que siguen la especificación de Ethereum y por tanto usan ECDSA para la generación de las firmas.

En dichas librerías se implementan los métodos y funciones para firmar y verificar mensajes con tu billetera.

También están implementadas las funcionas que permiten obtener y enviar transacciones a la blockchain.

#### Más información

- [Introducción a Ethereum - ethereum.org](https://ethereum.org/es/developers/docs/intro-to-ethereum/)
- [Transacciones - ethereum.org](https://ethereum.org/es/developers/docs/transactions/)
- [Bloques - ethereum.org](https://ethereum.org/es/developers/docs/blocks/)

#### Créditos

- Framework: [NextJS v16](https://nextjs.org)
- Componentes de [ShadCN](https://ui.shadcn.com/) y [Kibo UI](https://www.kibo-ui.com/).
- Icono de Ethereum por [Font Awesome](https://fontawesome.com/icons/ethereum?f=brands&s=solid)
- Precios de ETH/EUR por [CoinGecko](https://www.coingecko.com/es/api).
