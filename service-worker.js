
const CACHE_NAME = "sergipetur-v2";

const ARQUIVOS = [
    "./",
    "./index.html",
    "./empresa.html",
    "./turismo.html",
    "./contato.html",
    "./valores.html",
    "./css/estilo.css",
    "./manifest.json",
    "./imagens/launchericon-192x192.png",
    "./imagens/launchericon-512x512.png"
];

self.addEventListener("install", (evento) => {
    evento.waitUntil(
        caches.open(CACHE_NAME).then(async (cache) => {
            for (const arquivo of ARQUIVOS) {
                try {
                    const resposta = await fetch(arquivo);

                    if (resposta.ok) {
                        await cache.put(arquivo, resposta);
                    } else {
                        console.error("Arquivo não encontrado:", arquivo);
                    }
                } catch (erro) {
                    console.error("Falha ao armazenar:", arquivo, erro);
                }
            }
        })
    );

    self.skipWaiting();
});

self.addEventListener("activate", (evento) => {
    evento.waitUntil(
        caches.keys().then((nomes) => {
            return Promise.all(
                nomes
                    .filter((nome) => nome !== CACHE_NAME)
                    .map((nome) => caches.delete(nome))
            );
        })
    );

    self.clients.claim();
});


self.addEventListener("fetch", (evento) => {
    if (evento.request.method !== "GET") return;

    const url = new URL(evento.request.url);

    if (url.origin !== self.location.origin) return;

    evento.respondWith(
        caches.open(CACHE_NAME).then(async (cache) => {
            const arquivo = await cache.match(evento.request);

            if (arquivo) {
                return arquivo;
            }

            if (evento.request.mode === "navigate") {
                const pagina = await cache.match("./index.html");

                if (pagina) {
                    return pagina;
                }
            }

            return fetch(evento.request);
        })
    );
});

