let allDigimons = [];
let filteredDigimons = [];

let page = 1;
let limit = 8; // padrão
let levelFilter = "";
let searchTerm = "";

// ======================
// 1) CARREGAR DA API
// ======================
async function loadDigimons() {
  const url = "https://digimon-api.vercel.app/api/digimon";
  try {
    const resp = await fetch(url);
    if (!resp.ok) throw new Error("Erro na API");
    const data = await resp.json();
    return data;
  } catch (e) {
    console.error(e);
    return [];
  }
}

// ======================
// 2) HTML DO CARD
// ======================
function cardHTML(item) {
  const img = item.img || "https://via.placeholder.com/300?text=Sem+Imagem";
  const level = item.level || "Desconhecido";

  return `
    <div class="col-md-4 col-lg-3">
      <div class="card h-100 shadow-sm"
           style="cursor:pointer"
           data-bs-toggle="modal"
           data-bs-target="#digimonModal"
           data-digimon-name="${item.name}">
           
        <img src="${img}" class="card-img-top" alt="${item.name}">
        
        <div class="card-body">
          <h5 class="card-title">${item.name}</h5>
          <p class="card-text"><strong>Nível:</strong> ${level}</p>
        </div>
      </div>
    </div>
  `;
}

// ======================
// 3) ATUALIZAÇÃO DA LISTA
// ======================
function render() {
  let list = [...allDigimons];

  // 🔍 APLICAR BUSCA
  if (searchTerm !== "") {
    list = list.filter((d) =>
      d.name.toLowerCase().includes(searchTerm.toLowerCase())
    );
  }

  // 🎚️ FILTRO POR NÍVEL
  if (levelFilter !== "") {
    list = list.filter((d) => d.level === levelFilter);
  }

  filteredDigimons = list;

  // CONTAGEM
  document.getElementById("count").textContent = `${list.length} resultados`;

  // PAGINAÇÃO
  const start = (page - 1) * limit;
  const end = start + limit;
  const paginated = list.slice(start, end);

  const cardsEl = document.getElementById("cards");
  cardsEl.innerHTML = paginated.map(cardHTML).join("");

  document
    .getElementById("empty")
    .classList.toggle("d-none", paginated.length > 0);

  renderPagination(list.length);
}

// ======================
// 4) PAGINAÇÃO
// ======================
function renderPagination(total) {
  const totalPages = Math.ceil(total / limit);
  const container = document.getElementById("pagination");

  let html = "";

  for (let i = 1; i <= totalPages; i++) {
    html += `
      <li class="page-item ${i === page ? "active" : ""}">
        <button class="page-link" onclick="goToPage(${i})">${i}</button>
      </li>
    `;
  }

  container.innerHTML = html;
}

function goToPage(i) {
  page = i;
  render();
}

// ======================
// 5) MODAL
// ======================
document.addEventListener("show.bs.modal", (event) => {
  const modal = event.target;
  if (modal.id !== "digimonModal") return;

  const button = event.relatedTarget;
  const name = button.getAttribute("data-digimon-name");

  const digimon = allDigimons.find((d) => d.name === name);

  if (digimon) {
    document.getElementById("modalDigimonImage").src = digimon.img;
    document.getElementById("modalDigimonName").textContent = digimon.name;
    document.getElementById(
      "modalDigimonLevel"
    ).textContent = `Nível: ${digimon.level}`;
  }
});

// ======================
// 6) Inicialização
// ======================
document.addEventListener("DOMContentLoaded", async () => {
  allDigimons = await loadDigimons();

  // Filtro por texto
  document.getElementById("search").addEventListener("input", (e) => {
    searchTerm = e.target.value;
    page = 1;
    render();
  });

  // Filtro por nível
  document.getElementById("filter").addEventListener("change", (e) => {
    levelFilter = e.target.value;
    page = 1;
    render();
  });

  // Limite por página
  document.getElementById("limit").addEventListener("change", (e) => {
    limit = Number(e.target.value);
    page = 1;
    render();
  });

  render();
});
