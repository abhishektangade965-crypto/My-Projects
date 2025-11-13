const searchInput = document.getElementById("search-input");
const searchButton = document.getElementById("search-button");
const characterContainer = document.getElementById("character-container");

searchInput.addEventListener("keypress", function (event) {
  if (event.key === "Enter") {
    searchCharacter();
  }
});

searchButton.addEventListener("click", function () {
  searchCharacter();
});

function searchCharacter() {
  const name = searchInput.value.trim();
  if (name) {
    fetchCharacter(name);
  }
}

async function fetchCharacter(name) {
  characterContainer.innerHTML = `
    <div class="text-center my-4">
      <div class="spinner-border text-accent" role="status">
        <span class="visually-hidden">Loading...</span>
      </div>
      <p class="mt-2">Searching for <strong>${name}</strong>...</p>
    </div>
  `;

  const query = `
    query($search: String) {
      Character(search: $search) {
        id
        name {
          full
          native
        }
        image {
          large
        }
        description(asHtml: false)
        siteUrl
      }
    }
  `;

  const variables = { search: name };

  try {
    const response = await fetch(`https://graphql.anilist.co`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Accept": "application/json",
      },
      body: JSON.stringify({
        query: query,
        variables: variables,
      }),
    });

    const result = await response.json();

    if (result.data && result.data.Character) {
      displayCharacter(result.data.Character);
    } else {
      characterContainer.innerHTML = `<p class="text-center text-warning">No character found.</p>`;
    }
  } catch (error) {
    console.error("Error fetching character:", error);
    characterContainer.innerHTML = `<p class="text-danger text-center">Error fetching data.</p>`;
  }
}

function displayCharacter(character) {
  const col = document.createElement("div");
  col.classList.add("col-12", "col-md-6", "col-lg-4", "mb-4");

  const description = character.description
    ? character.description.replace(/<[^>]*>?/gm, "").slice(0, 200) + "..."
    : "No description available.";

  col.innerHTML = `
    <div class="card h-50 text-white">
      <img src="${character.image.large}" class="character-img" alt="${character.name.full}" />
      <div class="card-body">
        <h5 class="card-title">${character.name.full}</h5>
        <h6 class="card-subtitle mb-2">${character.name.native || ""}</h6>
       
        <a href="${character.siteUrl}" target="_blank" class="btn btn-sm btn-primary">More Info</a>
      </div>
    </div>
  `;

  characterContainer.innerHTML = ""; // clear previous
  characterContainer.appendChild(col);
}