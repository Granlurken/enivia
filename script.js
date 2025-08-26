// legge til produkter i handlekurv, thumbnail etc

// ===== HANDLEKURV SYSTEM =====

// Hjelpefunksjoner for localStorage
function getCartItems() {
  const items = localStorage.getItem("cartItems");
  return items ? JSON.parse(items) : [];
}

function saveCartItems(items) {
  localStorage.setItem("cartItems", JSON.stringify(items));
}

function addToCart(product) {
  const cartItems = getCartItems();

  // Sjekk om produktet allerede finnes i kurven
  const existingItem = cartItems.find((item) => item.title === product.title);

  if (existingItem) {
    existingItem.quantity += 1;
  } else {
    cartItems.push({
      title: product.title,
      price: product.price,
      priceNum: product.priceNum, // numerisk verdi for kalkulasjoner
      img: product.img,
      desc: product.desc,
      quantity: 1,
    });
  }

  saveCartItems(cartItems);
  updateCartCount();

  // Vis bekreftelse (valgfritt)
  alert(`${product.title} lagt til i handlekurven!`);
}

// Oppdater antall varer i kurv-ikon (hvis du har det)
function updateCartCount() {
  const cartItems = getCartItems();
  const totalCount = cartItems.reduce((sum, item) => sum + item.quantity, 0);

  // Oppdater kurv-teller hvis den finnes
  const cartCounter = document.querySelector(".cart-count");
  if (cartCounter) {
    cartCounter.textContent = totalCount;
  }
}

// ===== MODAL FUNKTIONER (OPPDATERT) =====

function openModal(card) {
  const modal = document.getElementById("productModal");

  const imgElement = card.querySelector("img");

  document.getElementById("modalImg").src = imgElement.src;
  document.getElementById("modalTitle").textContent = card.dataset.title;
  document.getElementById("modalPrice").textContent = card.dataset.price;
  document.getElementById("modalDesc").textContent = card.dataset.desc;
  document.getElementById("modalLink").href = card.dataset.link;

  const addToCartBtn = document.getElementById("addToCartBtn");
  addToCartBtn.onclick = function () {
    const product = {
      title: card.dataset.title,
      price: card.dataset.price,
      priceNum: parseInt(card.dataset.price.replace(/\D/g, "")),
      img: imgElement.src, // ← Bruk faktisk bilde
      desc: card.dataset.desc,
    };
    addToCart(product);
  };

  modal.style.display = "block";
  modal.classList.add("show");
}

function closeModal() {
  const modal = document.getElementById("productModal");
  modal.classList.remove("show");
  setTimeout(() => {
    modal.style.display = "none";
  }, 400);
}

window.onclick = function (event) {
  const modal = document.getElementById("productModal");
  if (event.target === modal) {
    closeModal();
  }
};

// ===== HANDLEKURV SIDE (cart.html) =====

function displayCartItems() {
  const cartContainer = document.querySelector(".cart-container");
  if (!cartContainer) return; // Vi er ikke på cart.html

  const cartItems = getCartItems();

  // Fjern eksisterende varer (behold heading og summary)
  const existingItems = cartContainer.querySelectorAll(".cart-item");
  existingItems.forEach((item) => item.remove());

  let totalSum = 0;

  if (cartItems.length === 0) {
    const emptyMessage = document.createElement("p");
    emptyMessage.textContent = "Handlekurven din er tom";
    emptyMessage.style.textAlign = "center";
    emptyMessage.style.margin = "20px 0";
    cartContainer.insertBefore(
      emptyMessage,
      cartContainer.querySelector(".cart-summary")
    );
    updateCartSummary(0);
    return;
  }

  cartItems.forEach((item, index) => {
    const itemTotal = item.priceNum * item.quantity;
    totalSum += itemTotal;

    const cartItemHTML = `
            <div class="cart-item">
                <img src="${item.img}" alt="${item.title}" class="thumbnail" />
                <div class="item-details">
                    <h2>${item.title}</h2>
                    <p>Pris: ${item.price}</p>
                    <div class="quantity-controls">
                        <button class="minus" onclick="updateQuantity(${index}, -1)">−</button>
                        <span class="quantity">${item.quantity}</span>
                        <button class="plus" onclick="updateQuantity(${index}, 1)">+</button>
                    </div>
                    <p>Total: kr ${itemTotal}</p>
                    <button class="remove" onclick="removeFromCart(${index})">Slett</button>
                </div>
            </div>
        `;

    cartContainer.insertAdjacentHTML("beforeend", cartItemHTML);
  });

  updateCartSummary(totalSum);
}

function updateQuantity(index, change) {
  const cartItems = getCartItems();
  cartItems[index].quantity += change;

  if (cartItems[index].quantity <= 0) {
    cartItems.splice(index, 1);
  }

  saveCartItems(cartItems);
  displayCartItems();
  updateCartCount();
}

function removeFromCart(index) {
  const cartItems = getCartItems();
  cartItems.splice(index, 1);
  saveCartItems(cartItems);
  displayCartItems();
  updateCartCount();
}

function updateCartSummary(totalSum) {
  const summaryElement = document.querySelector(".cart-summary h3");
  if (summaryElement) {
    summaryElement.textContent = `Sum totalt: kr ${totalSum}`;
  }
}

// Tøm hele handlekurven (valgfritt)
function clearCart() {
  localStorage.removeItem("cartItems");
  displayCartItems();
  updateCartCount();
}

// ===== DINE EKSISTERENDE FUNKSJONER =====

// filtrering av produkter
const priceFilter = document.getElementById("priceFilter");
const materialFilter = document.getElementById("materialFilter");
const cards = document.querySelectorAll(".card");

function applyFilters() {
  if (!priceFilter || !materialFilter) return; // Ikke på produktside

  const priceValue = priceFilter.value;
  const materialValue = materialFilter.value;

  cards.forEach((card) => {
    const price = parseInt(card.dataset.price.replace(/\D/g, "")); // Fjern alt som ikke er tall
    const material = card.dataset.material;
    let show = true;

    // Prisfilter
    if (priceValue) {
      if (priceValue === "0-250" && price > 250) show = false;
      else if (priceValue === "251-500" && (price < 251 || price > 500))
        show = false;
      else if (priceValue === "501-1000" && (price < 501 || price > 1000))
        show = false;
      else if (priceValue === "1000+" && price <= 1000) show = false;
    }

    // Materialfilter
    if (materialValue && material !== materialValue) {
      show = false;
    }

    card.style.display = show ? "block" : "none";
  });
}

// Event listeners (kun hvis elementene finnes)
if (priceFilter) priceFilter.addEventListener("change", applyFilters);
if (materialFilter) materialFilter.addEventListener("change", applyFilters);

// reset filter
const resetButton = document.getElementById("resetFilters");
if (resetButton) {
  resetButton.addEventListener("click", () => {
    document.getElementById("priceFilter").value = "";
    document.getElementById("materialFilter").value = "";
    applyFilters(); // Endret fra filterCards() til applyFilters()
  });
}

// kampanjer og tilbud
window.addEventListener("DOMContentLoaded", () => {
  const params = new URLSearchParams(window.location.search);
  const material = params.get("material");
  if (material) {
    const materialFilter = document.getElementById("materialFilter");
    if (materialFilter) {
      materialFilter.value = material;
      materialFilter.dispatchEvent(new Event("change"));
    }
  }

  // Initialiser handlekurv hvis vi er på cart.html
  displayCartItems();
  updateCartCount();
});
