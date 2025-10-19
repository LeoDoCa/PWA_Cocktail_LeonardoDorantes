const CACHE_NAME = "app-shell-v1";
const ASSETS_APP_SHELL = [
  "/",
  "/index.html",
  "/main.js",
  "/assets/img/placeholder.png",
];

self.addEventListener("install", (event) => {
  console.log("Service Worker: Instalando...");
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => {
      console.log('Service Worker: Cacheando App Shell');
      return cache.addAll(ASSETS_APP_SHELL);
    })
  );
});

self.addEventListener("activate", (event) => {
  console.log("Service Worker: Activando...");
  event.waitUntil(
    caches
      .keys()
      .then((cacheNames) => {
        return Promise.all(
          cacheNames.map((cache) => {
            if (cache !== CACHE_NAME) {
              console.log("Service Worker: Eliminando caché antiguo:", cache);
              return caches.delete(cache);
            }
          })
        );
      })
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', event => {
    const { request } = event;
    const url = new URL(request.url);

    // PRIMER RESPONDWITH: Si es un recurso del App Shell, usar ONLY CACHE
    const isAppShell = ASSETS_APP_SHELL.some(resource => url.pathname === resource);
    
    if (isAppShell) {
        event.respondWith(
            caches.match(request)
                .then(response => {
                    console.log('Service Worker: Sirviendo desde caché (App Shell):', request.url);
                    return response;
                })
        );
        return;
    }

    // SEGUNDO RESPONDWITH: Para peticiones a la API
    if (url.hostname === 'www.thecocktaildb.com') {
        event.respondWith(
            fetch(request)
                .catch(error => {
                    console.log('Service Worker: Sin conexión, usando fallback:', error);
                    
                    const fallbackResponse = {
                        drinks: [{
                            strDrink: 'SinConexion',
                            strDrinkThumb: '/assets/img/placeholder.png',
                            strCategory: 'Offline',
                            strAlcoholic: 'N/A',
                            strGlass: 'N/A'
                        }]
                    };

                    return new Response(
                        JSON.stringify(fallbackResponse),
                        {
                            headers: {
                                'Content-Type': 'application/json'
                            }
                        }
                    );
                })
        );
    }
});