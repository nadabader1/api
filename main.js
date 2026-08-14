const API_URL = "https://dummyjson.com/products";

const categoriesContainer = document.querySelector(
    ".categories-container"
);

const productsContainer = document.querySelector(
    ".products-container"
);

const categoriesLoader = document.querySelector(
    ".categories-loader"
);

const productsLoader = document.querySelector(
    ".products-loader"
);

const productsError = document.querySelector(
    ".products-error"
);

const categoryTitle = document.querySelector(
    ".category-title"
);

const productsCount = document.querySelector(
    ".products-count"
);

const searchInput = document.querySelector(
    ".search-input"
);

const productModal = document.querySelector(
    "#productModal"
);

const detailsLoader = document.querySelector(
    ".details-loader"
);

const productDetails = document.querySelector(
    ".product-details"
);

const closeModalButton = document.querySelector(
    ".close-modal"
);

const modalOverlay = document.querySelector(
    ".modal-overlay"
);


let currentCategory = "smartphones";
let currentProducts = [];



function formatCategory(category) {
    return category
        .split("-")
        .map(function (word) {
            return word.charAt(0).toUpperCase() + word.slice(1);
        })
        .join(" ");
}




async function getCategories() {
    const response = await axios.get(
        `${API_URL}/category-list`
    );

    return response.data;
}




function displayCategories(categories) {
    const result = categories.map(function (category) {
        const activeClass =
            category === currentCategory ? "active" : "";

        return `
            <button
                class="category-button ${activeClass}"
                data-category="${category}"
                type="button"
            >
                ${formatCategory(category)}
            </button>
        `;
    }).join("");

    categoriesContainer.innerHTML = result;
}



async function loadCategories() {
    try {
        const categories = await getCategories();

        displayCategories(categories);

    } catch (error) {
        console.log(error);

        categoriesContainer.innerHTML = `
            <p>Failed to load categories.</p>
        `;

    } finally {
        categoriesLoader.classList.add("d-none");
    }
}


async function getProducts(category) {
    const response = await axios.get(
        `${API_URL}/category/${category}`
    );

    return response.data.products;
}



function displayProducts(products) {
    const firstTenProducts = products.slice(0, 10);

    productsCount.textContent =
        `${firstTenProducts.length} products`;

    if (firstTenProducts.length === 0) {
        productsContainer.innerHTML = `
            <div class="products-error">
                No products found.
            </div>
        `;

        return;
    }

    const result = firstTenProducts.map(function (product, index) {
        const stockClass =
            product.stock > 0
                ? "product-stock"
                : "product-stock out-of-stock";

        const stockText =
            product.stock > 0
                ? `${product.stock} in stock`
                : "Out of stock";

        return `
            <article class="product-card">

                <div class="product-image">
                    <span class="product-number">
                        ${String(index + 1).padStart(2, "0")}
                    </span>

                    <img
                        src="${product.thumbnail}"
                        alt="${product.title}"
                    >

                    <button
                        class="details-button"
                        data-product-id="${product.id}"
                        type="button"
                        title="View product details"
                    >
                        ↗
                    </button>
                </div>


                <div class="product-info">

                    <div class="product-meta">
                        <span>
                            ${product.brand || formatCategory(product.category)}
                        </span>

                        <span class="product-rating">
                            ★ ${product.rating.toFixed(1)}
                        </span>
                    </div>


                    <h3>${product.title}</h3>


                    <div class="product-bottom">
                        <strong class="product-price">
                            $${product.price.toFixed(2)}
                        </strong>

                        <span class="${stockClass}">
                            ${stockText}
                        </span>
                    </div>

                </div>

            </article>
        `;
    }).join("");

    productsContainer.innerHTML = result;
}



async function loadProducts(category) {
    currentCategory = category;

    categoryTitle.textContent =
        formatCategory(category);

    productsContainer.innerHTML = "";
    productsError.innerHTML = "";

    productsLoader.classList.remove("d-none");

    try {
        const products = await getProducts(category);

        currentProducts = products;

        displayProducts(products);

    } catch (error) {
        console.log(error);

        productsError.innerHTML = `
            <p>
                Failed to load products.
                Please try again.
            </p>
        `;

    } finally {
        productsLoader.classList.add("d-none");
    }
}



categoriesContainer.addEventListener("click", function (event) {
    const button = event.target.closest(".category-button");

    if (!button) {
        return;
    }

    document
        .querySelectorAll(".category-button")
        .forEach(function (categoryButton) {
            categoryButton.classList.remove("active");
        });

    button.classList.add("active");

    const selectedCategory = button.dataset.category;

    searchInput.value = "";

    loadProducts(selectedCategory);

    document
        .querySelector("#products")
        .scrollIntoView({
            behavior: "smooth"
        });
});




searchInput.addEventListener("input", function () {
    const searchValue =
        searchInput.value.toLowerCase().trim();

    const filteredProducts = currentProducts.filter(
        function (product) {
            return product.title
                .toLowerCase()
                .includes(searchValue);
        }
    );

    displayProducts(filteredProducts);
});



async function getProductDetails(productId) {
    const response = await axios.get(
        `${API_URL}/${productId}`
    );

    return response.data;
}




function displayProductDetails(product) {
    const images = product.images.map(function (image, index) {
        return `
            <img
                src="${image}"
                alt="${product.title} image ${index + 1}"
            >
        `;
    }).join("");


    const reviews = product.reviews.map(function (review) {
        const fullStars = "★".repeat(review.rating);
        const emptyStars = "☆".repeat(5 - review.rating);

        return `
            <div class="review">

                <div class="review-stars">
                    ${fullStars}${emptyStars}
                </div>

                <p>${review.comment}</p>

                <small>
                    By ${review.reviewerName}
                </small>

            </div>
        `;
    }).join("");


    productDetails.innerHTML = `
        <div class="details-layout">

            <div class="details-images">

                <img
                    src="${product.images[0]}"
                    alt="${product.title}"
                    class="main-details-image"
                >

                <div class="small-images">
                    ${images}
                </div>

            </div>


            <div class="details-content">

                <p class="small-title">
                    ${product.brand || product.category}
                </p>

                <h2>${product.title}</h2>

                <p class="details-description">
                    ${product.description}
                </p>


                <div class="details-price">
                    <strong>
                        $${product.price.toFixed(2)}
                    </strong>

                    <span>
                        ${product.discountPercentage.toFixed(0)}% OFF
                    </span>
                </div>


                <div class="details-stock">
                    <strong>
                        ${product.availabilityStatus}
                    </strong>

                    <p>
                        ${product.stock} products available
                    </p>
                </div>


                <div class="product-reviews">
                    <h3>Customer Reviews</h3>

                    ${reviews}
                </div>

            </div>

        </div>
    `;
}



async function openProductDetails(productId) {
    productModal.classList.remove("d-none");

    document.body.style.overflow = "hidden";

    productDetails.innerHTML = "";

    detailsLoader.classList.remove("d-none");

    try {
        const product = await getProductDetails(productId);

        displayProductDetails(product);

    } catch (error) {
        console.log(error);

        productDetails.innerHTML = `
            <div class="products-error">
                Failed to load product details.
            </div>
        `;

    } finally {
        detailsLoader.classList.add("d-none");
    }
}




productsContainer.addEventListener("click", function (event) {
    const button = event.target.closest(".details-button");

    if (!button) {
        return;
    }

    const productId = button.dataset.productId;

    openProductDetails(productId);
});




function closeProductModal() {
    productModal.classList.add("d-none");

    document.body.style.overflow = "";

    productDetails.innerHTML = "";
}

closeModalButton.addEventListener(
    "click",
    closeProductModal
);

modalOverlay.addEventListener(
    "click",
    closeProductModal
);

document.addEventListener("keydown", function (event) {
    if (event.key === "Escape") {
        closeProductModal();
    }
});


async function startApp() {
    await loadCategories();

    await loadProducts("smartphones");
}

startApp();