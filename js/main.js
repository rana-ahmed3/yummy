const sideNav = document.getElementById('side-nav');
const mainContent = document.getElementById('main-content');
const openBtn = document.getElementById('open-btn');
const closeBtn = document.getElementById('close-btn');
const contentArea = document.getElementById('content-area');
const loader = document.getElementById('loader');

// Toggle side nav
openBtn.addEventListener('click', () => {
  sideNav.classList.add('open');
  mainContent.classList.add('shifted');
});

closeBtn.addEventListener('click', () => {
  sideNav.classList.remove('open');
  mainContent.classList.remove('shifted');
});

// Nav link events
document.getElementById('link-search').addEventListener('click', e => { e.preventDefault(); closeNav(); showSearch(); });
document.getElementById('link-categories').addEventListener('click', e => { e.preventDefault(); closeNav(); showCategories(); });
document.getElementById('link-area').addEventListener('click', e => { e.preventDefault(); closeNav(); showArea(); });
document.getElementById('link-ingredients').addEventListener('click', e => { e.preventDefault(); closeNav(); showIngredients(); });
document.getElementById('link-contact').addEventListener('click', e => { e.preventDefault(); closeNav(); showContact(); });

function closeNav() {
  sideNav.classList.remove('open');
  mainContent.classList.remove('shifted');
}

function showLoader() {
  loader.classList.remove('d-none');
}

function hideLoader() {
  loader.classList.add('d-none');
}

async function fetchData(url) {
  showLoader();
  try {
    const res = await fetch(url);
    const data = await res.json();
    return data;
  } catch (err) {
    console.error('Fetch error:', err);
    return null;
  } finally {
    hideLoader();
  }
}

// MEAL CARDS 
function getMealCardsHtml(meals) {
  if (!meals || meals.length === 0) {
    return '<div class="col-12 text-center text-warning py-5"><h3>No meals found.</h3></div>';
  }
  return meals.slice(0, 20).map(meal => `
    <div class="col-md-3 col-sm-6 mb-4">
      <div class="meal-card" data-id="${meal.idMeal}">
        <img src="${meal.strMealThumb}" alt="${meal.strMeal}" loading="lazy" />
        <div class="card-overlay">
          <h5>${meal.strMeal}</h5>
        </div>
      </div>
    </div>`).join('');
}

function attachMealCardEvents() {
  document.querySelectorAll('.meal-card').forEach(card => {
    card.addEventListener('click', () => showMealDetails(card.dataset.id));
  });
}

//  INITIAL LOAD 
async function showInitialMeals() {
  const data = await fetchData('https://www.themealdb.com/api/json/v1/1/search.php?s=');
  contentArea.innerHTML = `<div class="row">${getMealCardsHtml(data ? data.meals : [])}</div>`;
  attachMealCardEvents();
}

//  SEARCH 
function showSearch() {
  contentArea.innerHTML = `
    <div class="search-section row g-4 mb-4 mt-3">
      <div class="col-md-6">
        <input type="text" id="search-name" placeholder="Search By Meal Name" />
      </div>
      <div class="col-md-6">
        <input type="text" id="search-letter" placeholder="Search By First Letter" maxlength="1" />
      </div>
    </div>
    <div id="search-results" class="row"></div>`;

  let nameTimer, letterTimer;

  document.getElementById('search-name').addEventListener('input', e => {
    clearTimeout(nameTimer);
    nameTimer = setTimeout(async () => {
      const val = e.target.value.trim();
      const data = await fetchData(`https://www.themealdb.com/api/json/v1/1/search.php?s=${val}`);
      const results = document.getElementById('search-results');
      if (!results) return;
      results.innerHTML = getMealCardsHtml(data ? data.meals : []);
      attachMealCardEvents();
    }, 500);
  });

  document.getElementById('search-letter').addEventListener('input', e => {
    clearTimeout(letterTimer);
    letterTimer = setTimeout(async () => {
      const val = e.target.value.trim();
      if (!val) return;
      const data = await fetchData(`https://www.themealdb.com/api/json/v1/1/search.php?f=${val}`);
      const results = document.getElementById('search-results');
      if (!results) return;
      results.innerHTML = getMealCardsHtml(data ? data.meals : []);
      attachMealCardEvents();
    }, 500);
  });
}

//  CATEGORIES 
async function showCategories() {
  const data = await fetchData('https://www.themealdb.com/api/json/v1/1/categories.php');
  if (!data || !data.categories) return;

  let html = '<div class="row">';
  data.categories.forEach(cat => {
    html += `
      <div class="col-md-3 col-sm-6 mb-4">
        <div class="cat-card" data-cat="${cat.strCategory}">
          <img src="${cat.strCategoryThumb}" alt="${cat.strCategory}" loading="lazy" />
          <div class="cat-label"><h5>${cat.strCategory}</h5></div>
        </div>
      </div>`;
  });
  html += '</div>';
  contentArea.innerHTML = html;

  document.querySelectorAll('.cat-card').forEach(card => {
    card.addEventListener('click', async () => {
      const data = await fetchData(`https://www.themealdb.com/api/json/v1/1/filter.php?c=${card.dataset.cat}`);
      contentArea.innerHTML = `<div class="row">${getMealCardsHtml(data ? data.meals : [])}</div>`;
      attachMealCardEvents();
    });
  });
}

//  AREA 
async function showArea() {
  const data = await fetchData('https://www.themealdb.com/api/json/v1/1/list.php?a=list');
  if (!data || !data.meals) return;

  let html = '<div class="row">';
  data.meals.forEach(area => {
    html += `
      <div class="col-md-3 col-sm-6 mb-4">
        <div class="flag-card" data-area="${area.strArea}">
          <i class="fas fa-globe"></i>
          <h5>${area.strArea}</h5>
        </div>
      </div>`;
  });
  html += '</div>';
  contentArea.innerHTML = html;

  document.querySelectorAll('.flag-card').forEach(card => {
    card.addEventListener('click', async () => {
      const data = await fetchData(`https://www.themealdb.com/api/json/v1/1/filter.php?a=${card.dataset.area}`);
      contentArea.innerHTML = `<div class="row">${getMealCardsHtml(data ? data.meals : [])}</div>`;
      attachMealCardEvents();
    });
  });
}

//  INGREDIENTS 
async function showIngredients() {
  const data = await fetchData('https://www.themealdb.com/api/json/v1/1/list.php?i=list');
  if (!data || !data.meals) return;

  let html = '<div class="row">';
  data.meals.slice(0, 20).forEach(ing => {
    const desc = ing.strDescription ? ing.strDescription.slice(0, 90) + '...' : '';
    html += `
      <div class="col-md-3 col-sm-6 mb-4">
        <div class="ing-card" data-ing="${ing.strIngredient}">
          <i class="fas fa-drumstick-bite"></i>
          <h5>${ing.strIngredient}</h5>
          ${desc ? `<p>${desc}</p>` : ''}
        </div>
      </div>`;
  });
  html += '</div>';
  contentArea.innerHTML = html;

  document.querySelectorAll('.ing-card').forEach(card => {
    card.addEventListener('click', async () => {
      const data = await fetchData(`https://www.themealdb.com/api/json/v1/1/filter.php?i=${card.dataset.ing}`);
      contentArea.innerHTML = `<div class="row">${getMealCardsHtml(data ? data.meals : [])}</div>`;
      attachMealCardEvents();
    });
  });
}

//  MEAL DETAILS 
async function showMealDetails(id) {
  const data = await fetchData(`https://www.themealdb.com/api/json/v1/1/lookup.php?i=${id}`);
  if (!data || !data.meals) return;
  const meal = data.meals[0];

  // Ingredients list
  let ingredientsHtml = '<ul class="list-unstyled">';
  for (let i = 1; i <= 20; i++) {
    const ing = meal[`strIngredient${i}`];
    const measure = meal[`strMeasure${i}`];
    if (ing && ing.trim()) {
      ingredientsHtml += `<li><span class="badge bg-warning text-dark me-1">${measure ? measure.trim() : ''}</span> ${ing.trim()}</li>`;
    }
  }
  ingredientsHtml += '</ul>';

  // Tags
  let tagsHtml = '';
  if (meal.strTags) {
    tagsHtml = meal.strTags.split(',').filter(t => t.trim()).map(t =>
      `<span class="badge bg-danger me-1 mb-1">${t.trim()}</span>`
    ).join('');
  }

  contentArea.innerHTML = `
    <div class="meal-detail row g-4 py-3">
      <div class="col-md-4">
        <img src="${meal.strMealThumb}" alt="${meal.strMeal}" />
        <h2 class="mt-3">${meal.strMeal}</h2>
      </div>
      <div class="col-md-8">
        <h3 class="mb-3">Instructions</h3>
        <p class="text-muted" style="font-size:0.88rem;line-height:1.7;">${meal.strInstructions}</p>
        <div class="row my-3">
          <div class="col-md-6 mb-2">
            <h5><span class="text-warning">Area : </span>${meal.strArea || 'N/A'}</h5>
          </div>
          <div class="col-md-6 mb-2">
            <h5><span class="text-warning">Category : </span>${meal.strCategory || 'N/A'}</h5>
          </div>
        </div>
        <h5 class="text-warning">Recipes :</h5>
        ${ingredientsHtml}
        ${tagsHtml ? `<h5 class="text-warning mt-3">Tags :</h5><div class="mb-3">${tagsHtml}</div>` : ''}
        <div class="d-flex gap-3 flex-wrap mt-3">
          ${meal.strSource ? `<a href="${meal.strSource}" target="_blank" class="btn btn-warning">Source</a>` : ''}
          ${meal.strYoutube ? `<a href="${meal.strYoutube}" target="_blank" class="btn btn-danger"><i class="fab fa-youtube me-1"></i>YouTube</a>` : ''}
        </div>
      </div>
    </div>`;
}

//  CONTACT US 
function showContact() {
  contentArea.innerHTML = `
    <div class="row justify-content-center py-4">
      <div class="col-md-10">
        <div class="row g-3">
          <div class="col-md-6">
            <input type="text" class="contact-input" id="c-name" placeholder="Enter Your Name" />
            <span class="err-text" id="err-name"></span>
          </div>
          <div class="col-md-6">
            <input type="email" class="contact-input" id="c-email" placeholder="Enter Your Email" />
            <span class="err-text" id="err-email"></span>
          </div>
          <div class="col-md-6">
            <input type="tel" class="contact-input" id="c-phone" placeholder="Enter Your Phone" />
            <span class="err-text" id="err-phone"></span>
          </div>
          <div class="col-md-6">
            <input type="number" class="contact-input" id="c-age" placeholder="Enter Your Age" />
            <span class="err-text" id="err-age"></span>
          </div>
          <div class="col-md-6">
            <input type="password" class="contact-input" id="c-password" placeholder="Enter Your Password" />
            <span class="err-text" id="err-password"></span>
          </div>
          <div class="col-md-6">
            <input type="password" class="contact-input" id="c-repassword" placeholder="Reenter Your Password" />
            <span class="err-text" id="err-repassword"></span>
          </div>
          <div class="col-12 text-center mt-3">
            <button id="submit-btn" class="btn btn-warning px-5 fw-bold" disabled>Submit</button>
          </div>
        </div>
      </div>
    </div>`;

  const rules = {
    name:       { regex: /^[a-zA-Z\s]{3,}$/,                     msg: 'Special characters and numbers not allowed' },
    email:      { regex: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,           msg: 'Email not valid *exemple@yyy.zzz' },
    phone:      { regex: /^[\+]?[0-9]{10,15}$/,                  msg: 'Enter valid Phone Number' },
    age:        { regex: /^(1[0-9]|[2-9][0-9]|1[01][0-9]|120)$/, msg: 'Enter valid age' },
    password:   { regex: /^(?=.*[A-Za-z])(?=.*\d).{8,}$/,       msg: 'Enter valid password *Minimum eight characters, at least one letter and one number' },
    repassword: { regex: null,                                     msg: 'Enter valid repassword' }
  };

  const submitBtn = document.getElementById('submit-btn');

  function validateAll() {
    let allValid = true;
    for (const key in rules) {
      const input = document.getElementById(`c-${key}`);
      const errEl = document.getElementById(`err-${key}`);
      const val = input.value;

      let valid;
      if (key === 'repassword') {
        valid = val === document.getElementById('c-password').value && val !== '';
      } else {
        valid = rules[key].regex.test(val);
      }

      if (val === '') {
        input.classList.remove('is-valid-field', 'is-invalid-field');
        errEl.textContent = '';
        allValid = false;
      } else if (valid) {
        input.classList.add('is-valid-field');
        input.classList.remove('is-invalid-field');
        errEl.textContent = '';
      } else {
        input.classList.add('is-invalid-field');
        input.classList.remove('is-valid-field');
        errEl.textContent = rules[key].msg;
        allValid = false;
      }
    }
    submitBtn.disabled = !allValid;
  }

  for (const key in rules) {
    const input = document.getElementById(`c-${key}`);
    input.addEventListener('input', validateAll);
  }
}

showInitialMeals();
