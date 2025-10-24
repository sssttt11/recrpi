// 1. 初始化DOM元素
const searchInput = document.getElementById("search-input");
const searchBtn = document.getElementById("search-btn");
const mealsContainer = document.getElementById("meals");
const resultHeading = document.getElementById("result-heading");
const errorContainer = document.getElementById("error-container");
const mealDetails = document.getElementById("meal-details");
const mealDetailsContent = document.querySelector(".meal-details-content");
const backBtn = document.getElementById("back-btn");

// 2. 配置API地址
const BASE_URL = "https://www.themealdb.com/api/json/v1/1/";
const SEARCH_URL = `${BASE_URL}search.php?s=`; // 按菜名搜索
const LOOKUP_URL = `${BASE_URL}lookup.php?i=`; // 按ID查详情

// 3. 绑定事件监听
searchBtn.addEventListener("click", searchMeals);
searchInput.addEventListener("keypress", (e) => e.key === "Enter" && searchMeals());
mealsContainer.addEventListener("click", handleMealClick);
backBtn.addEventListener("click", () => mealDetails.classList.add("hidden"));
// 页面加载时读取本地存储的最近搜索
window.addEventListener("load", loadRecentSearch);

// 4. 搜索菜品函数
async function searchMeals() {
    const searchTerm = searchInput.value.trim();

    // 处理空输入
    if (!searchTerm) {
        showError("Please enter a search term");
        return;
    }

    try {
        // 显示加载状态
        resultHeading.textContent = `Searching for "${searchTerm}"...`;
        clearMeals();
        hideError();

        // 异步请求API
        const response = await fetch(`${SEARCH_URL}${searchTerm}`);
        const data = await response.json();

        if (data.meals === null) {
            // 无结果处理
            resultHeading.textContent = "";
            showError(`No recipes found for "${searchTerm}". Try another search term!`);
        } else {
            // 渲染结果并保存最近搜索
            resultHeading.textContent = `Search results for "${searchTerm}":`;
            displayMeals(data.meals);
            saveRecentSearch(searchTerm);
            searchInput.value = "";
        }
    } catch (error) {
        // 网络错误处理
        showError("Something went wrong. Please try again later.");
    }
}

// 5. 渲染菜品列表
function displayMeals(meals) {
    clearMeals();
    meals.forEach((meal) => {
        mealsContainer.innerHTML += `
            <div class="meal" data-meal-id="${meal.idMeal}">
                <img src="${meal.strMealThumb}" alt="${meal.strMeal}">
                <div class="meal-info">
                    <h3 class="meal-title">${meal.strMeal}</h3>
                    ${meal.strCategory ? `<div class="meal-category">${meal.strCategory}</div>` : ""}
                </div>
            </div>
        `;
    });
}

// 6. 处理菜品点击（查看详情）
async function handleMealClick(e) {
    const mealEl = e.target.closest(".meal");
    if (!mealEl) return;

    const mealId = mealEl.getAttribute("data-meal-id");
    try {
        // 异步请求详情
        const response = await fetch(`${LOOKUP_URL}${mealId}`);
        const data = await response.json();

        if (data.meals && data.meals[0]) {
            const meal = data.meals[0];
            // 提取食材（最多20种）
            const ingredients = [];
            for (let i = 1; i <= 20; i++) {
                const ingredient = meal[`strIngredient${i}`]?.trim();
                const measure = meal[`strMeasure${i}`]?.trim();
                if (ingredient) ingredients.push({ ingredient, measure });
            }

            // 渲染详情
            renderMealDetails(meal, ingredients);
            mealDetails.classList.remove("hidden");
            mealDetails.scrollIntoView({ behavior: "smooth" });
        }
    } catch (error) {
        showError("Could not load recipe details. Please try again later.");
    }
}

// 7. 渲染菜品详情
function renderMealDetails(meal, ingredients) {
    mealDetailsContent.innerHTML = `
        <img src="${meal.strMealThumb}" alt="${meal.strMeal}" class="meal-details-img">
        <h2 class="meal-details-title">${meal.strMeal}</h2>
        <div class="meal-details-category">
            <span>${meal.strCategory || "Uncategorized"}</span>
        </div>
        <div class="meal-details-instructions">
            <h3>Instructions</h3>
            <p>${meal.strInstructions || "No instructions available."}</p>
        </div>
        <div class="meal-details-ingredients">
            <h3>Ingredients</h3>
            <ul class="ingredients-list">
                ${ingredients.map(item => `
                    <li><i class="fas fa-check-circle"></i> ${item.measure || ""} ${item.ingredient}</li>
                `).join("")}
            </ul>
        </div>
        ${meal.strYoutube ? `
            <a href="${meal.strYoutube}" target="_blank" class="youtube-link">
                <i class="fab fa-youtube"></i> Watch Video
            </a>
        ` : ""}
    `;
}

// 8. 本地存储最近搜索
function saveRecentSearch(searchTerm) {
    const recentSearches = JSON.parse(localStorage.getItem("recentMealSearches")) || [];
    // 去重并保留最近5条
    const uniqueSearches = [...new Set([searchTerm, ...recentSearches])].slice(0, 5);
    localStorage.setItem("recentMealSearches", JSON.stringify(uniqueSearches));
}

// 9. 加载最近搜索（可选：可在页面添加最近搜索展示区域）
function loadRecentSearch() {
    const recentSearches = JSON.parse(localStorage.getItem("recentMealSearches")) || [];
    // 如需展示，可在此处渲染最近搜索列表（示例：控制台打印）
    console.log("Recent Searches:", recentSearches);
}

// 10. 工具函数：显示/隐藏错误、清空菜品
function showError(message) {
    errorContainer.textContent = message;
    errorContainer.classList.remove("hidden");
}

function hideError() {
    errorContainer.classList.add("hidden");
}

function clearMeals() {
    mealsContainer.innerHTML = "";
}