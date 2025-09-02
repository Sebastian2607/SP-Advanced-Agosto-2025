const baseUrl = "https://pokeapi.co/api/v2";
const form = document.querySelector(".pokemons-form")

function createElement(tagName, className, content) {
    const element = document.createElement(tagName)
    element.classList.add(className)

    if (content) {
        element.textContent = content;
    }

    return element;
}

function createImg(className, src, alt) {
    const element = document.createElement("img")
    element.classList.add(className)

    element.src = src

    if (alt) {
        element.alt = alt;
    }

    return element;
}

function getPokemonType() {
    const formData = new FormData(form)

    return formData.get("pokemons-list")
}


async function getCharacters() {
  try {
    const formData = getPokemonType();
    const response = await fetch(`${baseUrl}/pokemon?limit=100`);
    if (!response.ok) throw new Error(response.status);

    const pokemonsJSON = await response.json()
    const pokemonsResult = pokemonsJSON.results

    const pokemonsData = await Promise.all(
      pokemonsResult.map(pokemon => fetch(pokemon.url).then(res => res.json()))
    );
 
    const filteredPokemons = formData === "pokemon-all" 
        ? pokemonsData 
        : pokemonsData.filter(pokemon => pokemon.types.map(t => t.type.name).includes(formData));

    console.log(filteredPokemons);
    return filteredPokemons;

  } catch (error) {
    console.error(error.message);
  }
}

async function filterCharactersTypes(containerId) {
    const pokemonsContainer = document.querySelector(containerId);

    pokemonsContainer.innerHTML = "";

    const pokemonsData = await getCharacters();

    for (const pokemon of pokemonsData) {
        const pokemonCard = createElement("div", "pokemon-card");
        const types = pokemon.types.map(t => t.type.name)

        const info = [
            ["Name", pokemon.name],
            ["Weight", pokemon.weight],
            ["Height", pokemon.height],
            ["Types", types.join(", ")]
        ];

        const image = createImg("pokemon-image", pokemon.sprites.front_default, `Foto frontal del pokemon ${pokemon.name}`);
        pokemonCard.append(image);

        for (const [key, value] of info) {
            const description = createElement("p", "pokemon-description", `${key}: ${value}`);
            pokemonCard.append(description);
        }

        pokemonsContainer.append(pokemonCard);
    }

}

form.addEventListener("submit", (event) => {
    event.preventDefault(); 
    filterCharactersTypes(".pokemons-container");
});