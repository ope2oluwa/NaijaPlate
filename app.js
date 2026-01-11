/* // --- CONFIG & UTILS ---
const API_KEY = "887d7b04c893406db90fba9ce44473cb";
const BASE_URL = "https://api.spoonacular.com/recipes/complexSearch";
let allRecipes = [];
let isInitialLoad = true;
let isSignUpMode = true; // Added for the login toggle logic

// --- RECIPE FETCHING & DISPLAY ---
async function searchNaijaFood() {
  try {
    const localRes = await fetch("recipes.json");
    const localData = await localRes.json();

    allRecipes = [...localData];

    try {
      const apiRes = await fetch(
        `${BASE_URL}?apiKey=${API_KEY}&query=african&number=5`
      );
      if (apiRes.ok) {
        const apiData = await apiRes.json();
        allRecipes = [...allRecipes, ...apiData.results];
      }
    } catch (e) {
      console.warn("API fallback triggered.");
    }

    displayRecipes(allRecipes);
  } catch (error) {
    console.error("Error loading recipes:", error);
  }
}

function displayRecipes(recipes) {
  const grid = document.getElementById("recipe-grid");
  if (!grid) return;
  grid.innerHTML = "";

  if (recipes.length === 0) {
    grid.innerHTML = `
            <div class="col-span-full py-20 text-center animate-fade-in">
                <h3 class="text-2xl font-bold text-green-900">Eyah! No dishes found.</h3>
                <p class="text-gray-500">Try searching for something else or check another tribe.</p>
                <button onclick="filterByRegion('All')" class="mt-6 text-green-600 font-bold underline">Show all recipes</button>
            </div>`;
    return;
  }

  recipes.forEach((recipe, index) => {
    const card = document.createElement("div");
    card.className =
      "bg-white rounded-3xl shadow-lg overflow-hidden border border-green-50 hover:shadow-2xl transition-all animate-fade-in group";
    card.style.animationDelay = `${index * 0.1}s`;

    card.innerHTML = `
            <img src="${
              recipe.image
            }" class="w-full h-52 object-cover group-hover:scale-105 transition-transform duration-500" onerror="this.src='https://images.unsplash.com/photo-1546069901-ba9599a7e63c?q=80&w=800'">
            <div class="p-6">
                <h3 class="text-xl font-bold text-green-900 mb-2">${
                  recipe.title
                }</h3>
                <p class="text-gray-500 text-sm mb-4 line-clamp-2">${
                  recipe.description || "Authentic Nigerian delicacy."
                }</p>
                <div class="flex justify-between items-center">
                    <span class="text-xs font-bold bg-orange-100 text-orange-600 px-3 py-1 rounded-full uppercase">Naija</span>
                    <button onclick="openRecipe('${
                      recipe.id
                    }')" class="text-green-600 font-bold hover:text-green-700">View Recipe →</button>
                </div>
            </div>`;
    grid.appendChild(card);
  });
}

// --- SEARCH & TRIBAL FILTERS ---
const searchInput = document.getElementById("search-input");
if (searchInput) {
  searchInput.addEventListener("input", (e) => {
    const term = e.target.value.toLowerCase();
    const filtered = allRecipes.filter(
      (r) =>
        r.title.toLowerCase().includes(term) ||
        (r.description && r.description.toLowerCase().includes(term))
    );
    displayRecipes(filtered);
  });
}

function filterByRegion(region) {
  const buttons = document.querySelectorAll(".filter-btn");
  buttons.forEach((btn) => {
    btn.classList.remove(
      "active-pill",
      "active-yoruba",
      "active-igbo",
      "active-hausa"
    );
    btn.classList.add("text-gray-500");
    if (btn.id === `btn-${region}`) {
      btn.classList.remove("text-gray-500");
      const activeClass =
        region === "All" ? "active-pill" : `active-${region.toLowerCase()}`;
      btn.classList.add(activeClass, "active-pill");
    }
  });

  if (region === "All") {
    displayRecipes(allRecipes);
  } else {
    const filtered = allRecipes.filter((r) => r.title.includes(`(${region})`));
    displayRecipes(filtered);
  }
}

// --- MODAL WITH STEPS & VIDEO ---
function openRecipe(id) {
  const recipe = allRecipes.find((r) => String(r.id) === String(id));
  if (!recipe) return;

  const modal = document.getElementById("recipe-modal");
  const content = document.getElementById("modal-content");

  content.innerHTML = `
        <div class="flex flex-col gap-6">
            <div class="border-b border-gray-100 pb-6">
                <h2 class="text-3xl md:text-4xl font-black text-green-900 mb-2">${
                  recipe.title
                }</h2>
                <p class="text-gray-500 italic">${recipe.description || ""}</p>
            </div>
            <div class="grid grid-cols-1 lg:grid-cols-2 gap-10">
                <div>
                    <h3 class="font-bold text-xl mb-6 text-green-800 uppercase tracking-widest flex items-center gap-2">
                        <span class="bg-green-100 p-2 rounded-lg text-green-600 text-sm">01</span> Cooking Steps
                    </h3>
                    <div class="space-y-4">
                        ${
                          recipe.steps
                            ? recipe.steps
                                .map(
                                  (step, i) => `
                            <div class="flex gap-4 p-4 rounded-2xl bg-orange-50/50 border border-orange-100">
                                <span class="font-bold text-orange-500">${
                                  i + 1
                                }.</span>
                                <p class="text-gray-700">${step}</p>
                            </div>
                        `
                                )
                                .join("")
                            : '<p class="text-gray-400">Detailed steps coming soon!</p>'
                        }
                    </div>
                </div>
                <div>
                    <h3 class="font-bold text-xl mb-6 text-green-800 uppercase tracking-widest flex items-center gap-2">
                        <span class="bg-green-100 p-2 rounded-lg text-green-600 text-sm">02</span> Video Guide
                    </h3>
                    <div class="aspect-video rounded-3xl overflow-hidden shadow-xl bg-black">
                        <iframe class="w-full h-full" src="https://www.youtube.com/embed/${
                          recipe.youtubeId || ""
                        }" frameborder="0" allowfullscreen></iframe>
                    </div>
                </div>
            </div>
        </div>`;
  modal.classList.remove("hidden");
  document.body.style.overflow = "hidden";
}

function closeModal() {
  document.getElementById("recipe-modal").classList.add("hidden");
  document.body.style.overflow = "auto";
}

// --- AUTHENTICATION ENGINE ---
function initAuth() {
  if (!window.auth || !window.onAuthStateChanged) {
    setTimeout(initAuth, 100);
    return;
  }

  window.onAuthStateChanged(window.auth, (user) => {
    const authModal = document.getElementById("auth-modal");
    const mainContent = document.getElementById("main-content");
    const userArea = document.getElementById("nav-user-area");

    if (user) {
      console.log("Login verified for:", user.email);
      authModal.classList.add("hidden");
      mainContent.classList.remove("hidden");

      if (isInitialLoad) {
        searchNaijaFood();
        isInitialLoad = false;
      }

      const displayName = user.displayName || user.email.split("@")[0];
      userArea.innerHTML = `
                <div class="flex items-center gap-4">
                    <p class="text-sm font-black text-green-900">${displayName}</p>
                    <button onclick="window.logOut(window.auth)" class="text-xs font-bold text-red-500 bg-red-50 px-3 py-1 rounded-full">Logout</button>
                </div>`;
    } else {
      console.log("No user session found. Showing signup.");
      authModal.classList.remove("hidden");
      mainContent.classList.add("hidden");
      isInitialLoad = true;
      userArea.innerHTML = `<button onclick="toggleAuthModal()" class="px-6 py-2 bg-green-600 hover:bg-green-700 text-white font-semibold rounded-full transition-all shadow-md active:scale-95">Sign Up</button>`;
    }
  });
}

// --- NEW AUTH HANDLERS ---
window.handleEmailSignup = async (event) => {
  if (event) event.preventDefault();

  const email = document.getElementById("email-address-input")?.value.trim();
  const password = document.getElementById("password-input")?.value.trim();

  if (!email || !password) {
    alert("Please enter both email and password!");
    return;
  }

  try {
    if (isSignUpMode) {
      await window.createUserWithEmailAndPassword(window.auth, email, password);
    } else {
      await window.signInWithEmailAndPassword(window.auth, email, password);
    }
  } catch (error) {
    console.error("Auth Error:", error.code);
    alert(error.message);
  }
};

window.switchAuthMode = () => {
  isSignUpMode = !isSignUpMode;
  const title = document.getElementById("auth-title");
  const subtitle = document.getElementById("auth-subtitle");
  const submitBtn = document.getElementById("auth-submit-btn");
  const toggleText = document.getElementById("auth-toggle-text");
  const toggleBtn = document.getElementById("auth-toggle-btn");

  if (isSignUpMode) {
    title.innerText = "Join NaijaPlate";
    subtitle.innerText = "Sign up to unlock 16+ authentic recipes.";
    submitBtn.innerText = "Create Account";
    toggleText.innerText = "Already have an account?";
    toggleBtn.innerText = "Login";
  } else {
    title.innerText = "Welcome Back";
    subtitle.innerText = "Login to access your favorite recipes.";
    submitBtn.innerText = "Login to Account";
    toggleText.innerText = "Don't have an account?";
    toggleBtn.innerText = "Sign Up";
  }
};

window.handleGoogleLogin = async () => {
  try {
    await window.signInWithGoogle(window.auth, window.googleProvider);
  } catch (e) {
    console.error("Login failed:", e);
  }
};

// Global Exports
window.toggleAuthModal = () =>
  document.getElementById("auth-modal").classList.toggle("hidden");
window.openRecipe = openRecipe;
window.closeModal = closeModal;
window.filterByRegion = filterByRegion;

initAuth();

// ... [REST OF YOUR ORIGINAL APP.JS CODE UNCHANGED] ...

// Add this function at the very bottom
window.togglePasswordVisibility = () => {
    const passwordInput = document.getElementById("password-input");
    const eyeIcon = document.getElementById("eye-icon");
    
    if (passwordInput.type === "password") {
        passwordInput.type = "text";
        // Update icon to "eye-slash"
        eyeIcon.innerHTML = `
            <path stroke-linecap="round" stroke-linejoin="round" d="M3.98 8.223A10.477 10.477 0 0 0 1.934 12C3.226 16.338 7.244 19.5 12 19.5c.993 0 1.953-.138 2.863-.395M6.228 6.228A10.451 10.451 0 0 1 12 4.5c4.756 0 8.773 3.162 10.065 7.498a10.522 10.522 0 0 1-4.293 5.774M6.228 6.228 3 3m3.228 3.228 3.65 3.65m7.894 7.894L21 21m-3.228-3.228-3.65-3.65m0 0a3 3 0 1 0-4.243-4.243m4.242 4.242L9.88 9.88" />
        `;
    } else {
        passwordInput.type = "password";
        // Update icon back to "eye"
        eyeIcon.innerHTML = `
            <path stroke-linecap="round" stroke-linejoin="round" d="M2.036 12.322a1.012 1.012 0 0 1 0-.639C3.423 7.51 7.36 4.5 12 4.5c4.638 0 8.573 3.007 9.963 7.178.07.207.07.431 0 .639C20.577 16.49 16.64 19.5 12 19.5c-4.638 0-8.573-3.007-9.963-7.177Z" />
            <path stroke-linecap="round" stroke-linejoin="round" d="M15 12a3 3 0 1 1-6 0 3 3 0 0 1 6 0Z" />
        `;
    }
}; */

// ... [ENSURE YOUR handleEmailSignup AND OTHER FUNCTIONS ARE BELOW THIS] ...

// --- CONFIG & UTILS ---
let allRecipes = [];
let isInitialLoad = true;
let isSignUpMode = true;

async function searchNaijaFood() {
  try {
    const res = await fetch("recipes.json");
    allRecipes = await res.json();
    displayRecipes(allRecipes);
  } catch (e) {
    console.error("Error loading recipes:", e);
  }
}

function displayRecipes(recipes) {
  const grid = document.getElementById("recipe-grid");
  if (!grid) return;
  grid.innerHTML = "";
  recipes.forEach((recipe, index) => {
    const card = document.createElement("div");
    card.className =
      "bg-white rounded-3xl shadow-lg overflow-hidden border border-green-50 animate-fade-in group";
    card.style.animationDelay = `${index * 0.05}s`;
    card.innerHTML = `
            <img src="${
              recipe.image
            }" class="w-full h-52 object-cover group-hover:scale-105 transition-transform duration-500">
            <div class="p-6">
                <h3 class="text-xl font-bold text-green-900 mb-2">${
                  recipe.title
                }</h3>
                <p class="text-gray-500 text-sm mb-4 line-clamp-2">${
                  recipe.description || "Authentic Nigerian delicacy."
                }</p>
                <div class="flex justify-between items-center">
                    <span class="text-xs font-bold bg-orange-100 text-orange-600 px-3 py-1 rounded-full">NAIJA</span>
                    <button onclick="openRecipe('${
                      recipe.id
                    }')" class="text-green-600 font-bold hover:text-green-800 transition-colors">View Recipe →</button>
                </div>
            </div>`;
    grid.appendChild(card);
  });
}

function openRecipe(id) {
  const recipe = allRecipes.find((r) => String(r.id) === String(id));
  if (!recipe) return;
  const modal = document.getElementById("recipe-modal");
  const content = document.getElementById("modal-content");

  // Keep logic to find steps
  const recipeSteps = recipe.instructions || recipe.steps || [];

  content.innerHTML = `
        <h2 class="text-3xl font-black text-green-900 mb-2">${recipe.title}</h2>
        <span class="inline-block bg-green-100 text-green-700 text-xs font-bold px-3 py-1 rounded-full mb-6">Traditional Recipe</span>
        
        <div class="aspect-video bg-black rounded-2xl overflow-hidden shadow-2xl mb-8">
            <iframe class="w-full h-full" src="https://www.youtube.com/embed/${
              recipe.youtubeId
            }" frameborder="0" allowfullscreen></iframe>
        </div>

        <div class="grid md:grid-cols-2 gap-8">
            <div>
                <h3 class="text-xl font-bold text-green-900 mb-4 flex items-center gap-2">
                    <span class="w-8 h-8 bg-green-100 rounded-lg flex items-center justify-center text-green-600 text-sm">01</span>
                    Description
                </h3>
                <p class="text-gray-600 leading-relaxed mb-6">${
                  recipe.description || "No description available."
                }</p>
            </div>
            <div>
                <h3 class="text-xl font-bold text-green-900 mb-4 flex items-center gap-2">
                    <span class="w-8 h-8 bg-orange-100 rounded-lg flex items-center justify-center text-orange-600 text-sm">02</span>
                    Cooking Steps
                </h3>
                <ul class="space-y-4">
                    ${
                      recipeSteps.length > 0
                        ? recipeSteps
                            .map(
                              (step, i) => `
                        <li class="flex gap-3 text-gray-600 bg-gray-50 p-4 rounded-2xl border border-gray-100">
                            <span class="text-green-600 font-bold">${
                              i + 1
                            }.</span>
                            <span class="text-sm">${step}</span>
                        </li>
                    `
                            )
                            .join("")
                        : '<p class="text-gray-400 italic">Check the video for step-by-step guidance!</p>'
                    }
                </ul>
            </div>
        </div>
    `;
  modal.classList.remove("hidden");
  document.body.style.overflow = "hidden";
}

function filterByRegion(region) {
  const buttons = document.querySelectorAll(".filter-btn");
  buttons.forEach((btn) => btn.classList.remove("active-pill"));
  const activeBtn = document.getElementById(`btn-${region}`);
  if (activeBtn) activeBtn.classList.add("active-pill");

  if (region === "All") displayRecipes(allRecipes);
  else
    displayRecipes(allRecipes.filter((r) => r.title.includes(`(${region})`)));
}

function initAuth() {
  if (!window.auth || !window.onAuthStateChanged) {
    setTimeout(initAuth, 100);
    return;
  }
  window.onAuthStateChanged(window.auth, (user) => {
    const authModal = document.getElementById("auth-modal");
    const mainContent = document.getElementById("main-content");
    const userArea = document.getElementById("nav-user-area");

    if (user) {
      authModal.classList.add("hidden");
      mainContent.classList.remove("hidden");
      if (isInitialLoad) {
        searchNaijaFood();
        isInitialLoad = false;
      }
      const name = user.displayName || user.email.split("@")[0];

      // Fixed navbar as per previous good styling
      userArea.innerHTML = `
                <div class="flex items-center gap-3 min-w-0">
                    <p class="font-bold text-green-900 text-sm truncate max-w-[120px] md:max-w-none">${name}</p>
                    <button onclick="window.logOut(window.auth)" class="px-4 py-1.5 bg-red-50 text-red-500 font-bold rounded-full text-xs flex-shrink-0">Logout</button>
                </div>`;
    } else {
      authModal.classList.remove("hidden");
      mainContent.classList.add("hidden");
      userArea.innerHTML = `<button onclick="toggleAuthModal()" class="px-6 py-2 bg-green-600 text-white font-bold rounded-full text-sm">Sign Up</button>`;
    }
  });
}

window.handleEmailSignup = async (e) => {
  e.preventDefault();
  const email = document.getElementById("email-address-input").value;
  const password = document.getElementById("password-input").value;
  try {
    if (isSignUpMode)
      await window.createUserWithEmailAndPassword(window.auth, email, password);
    else await window.signInWithEmailAndPassword(window.auth, email, password);
  } catch (err) {
    alert(err.message);
  }
};

window.switchAuthMode = () => {
  isSignUpMode = !isSignUpMode;
  document.getElementById("auth-title").innerText = isSignUpMode
    ? "Join NaijaPlate"
    : "Welcome Back";
  document.getElementById("auth-submit-btn").innerText = isSignUpMode
    ? "Create Account"
    : "Login";
  document.getElementById("auth-toggle-btn").innerText = isSignUpMode
    ? "Login"
    : "Sign Up";
};

window.handleGoogleLogin = () =>
  window.signInWithGoogle(window.auth, window.googleProvider);
window.toggleAuthModal = () =>
  document.getElementById("auth-modal").classList.toggle("hidden");
window.closeModal = () => {
  document.getElementById("recipe-modal").classList.add("hidden");
  document.body.style.overflow = "auto";
};
window.openRecipe = openRecipe;
window.filterByRegion = filterByRegion;

const sInput = document.getElementById("search-input");
if (sInput) {
  sInput.addEventListener("input", (e) => {
    const term = e.target.value.toLowerCase();
    displayRecipes(
      allRecipes.filter((r) => r.title.toLowerCase().includes(term))
    );
  });
}

initAuth();