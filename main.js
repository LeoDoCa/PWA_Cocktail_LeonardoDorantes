if ('serviceWorker' in navigator) {
    navigator.serviceWorker.register('sw.js')
        .then(reg => console.log('Service Worker registrado', reg))
        .catch(err => console.error('Error al registrar SW', err));
}

const searchInput = document.getElementById('searchInput');
const searchBtn = document.getElementById('searchBtn');
const results = document.getElementById('results');

async function searchCocktail(name) {
    results.innerHTML = '<div class="col-12 text-center"><p>Buscando...</p></div>';
    
    try {
        const response = await fetch(`https://www.thecocktaildb.com/api/json/v1/1/search.php?s=${encodeURIComponent(name)}`);
        const data = await response.json();
        
        if (data.drinks) {
            displayCocktails(data.drinks);
        } else {
            results.innerHTML = '<div class="col-12 text-center"><p>No se encontraron cócteles</p></div>';
        }
    } catch (error) {
        console.error('Error:', error);
        results.innerHTML = '<div class="col-12 text-center"><p>Error al buscar</p></div>';
    }
}

function displayCocktails(drinks) {
    results.innerHTML = '';
    
    drinks.forEach(drink => {
        const isOffline = drink.strDrink === 'SinConexion';
        
        const col = document.createElement('div');
        col.className = 'col-md-6 col-lg-4 mb-4';
        
        col.innerHTML = `
            <div class="card">
                <img src="${drink.strDrinkThumb}" class="card-img-top" alt="${drink.strDrink}">
                <div class="card-body">
                    ${isOffline ? '<div class="alert alert-warning">Sin conexión</div>' : ''}
                    <h5 class="card-title">${drink.strDrink}</h5>
                    ${!isOffline ? `
                        <p class="card-text">
                            <strong>Categoría:</strong> ${drink.strCategory || 'N/A'}<br>
                            <strong>Tipo:</strong> ${drink.strAlcoholic || 'N/A'}<br>
                            <strong>Vaso:</strong> ${drink.strGlass || 'N/A'}
                        </p>
                    ` : '<p class="card-text">No hay conexión a internet</p>'}
                </div>
            </div>
        `;
        
        results.appendChild(col);
    });
}

searchBtn.addEventListener('click', () => {
    const searchTerm = searchInput.value.trim();
    if (searchTerm) {
        searchCocktail(searchTerm);
    }
});

searchInput.addEventListener('keypress', (e) => {
    if (e.key === 'Enter') {
        const searchTerm = searchInput.value.trim();
        if (searchTerm) {
            searchCocktail(searchTerm);
        }
    }
});
