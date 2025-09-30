class DataManager {
    constructor(apiUrl) {
        this.apiUrl = apiUrl;
        this.cache = new Map();
    }

    async fetchData(endpoint) {
        if (this.cache.has(endpoint)) return this.cache.get(endpoint);

        const response = await fetch(this.apiUrl + endpoint);
        if (!response.ok) throw new Error("Помилка завантаження");
        const data = await response.json();
        this.cache.set(endpoint, data);
        return data;
    }

    async getPosts() {
        return await this.fetchData("/posts");
    }
}

const manager = new DataManager("https://jsonplaceholder.typicode.com");

let allPosts = [];
let filteredPosts = [];
let currentPage = 1;
const limit = 10;

const postsDiv = document.getElementById("posts");
const pageSpan = document.getElementById("page");
const searchInput = document.getElementById("search");
const sortSelect = document.getElementById("sort");
const clearBtn = document.getElementById("clear");

async function loadPosts() {
    allPosts = await manager.getPosts();
    filteredPosts = allPosts;
    renderPosts();
}

function renderPosts() {
    postsDiv.innerHTML = "";
    const start = (currentPage - 1) * limit;
    const pagePosts = filteredPosts.slice(start, start + limit);

    pagePosts.forEach(post => {
        const div = document.createElement("div");
        div.className = "post";
        div.innerHTML = `<h3>${post.title}</h3><p>${post.body}</p>`;
        postsDiv.appendChild(div);
    });

    pageSpan.textContent = currentPage;
}

searchInput.addEventListener("input", () => {
    const query = searchInput.value.toLowerCase();
    filteredPosts = allPosts.filter(p => p.title.toLowerCase().includes(query));
    currentPage = 1;
    renderPosts();
});

sortSelect.addEventListener("change", () => {
    if (sortSelect.value === "asc") {
        filteredPosts.sort((a, b) => a.title.localeCompare(b.title));
    } else if (sortSelect.value === "desc") {
        filteredPosts.sort((a, b) => b.title.localeCompare(a.title));
    }
    renderPosts();
});

clearBtn.addEventListener("click", () => {
    searchInput.value = "";
    sortSelect.value = "";
    filteredPosts = allPosts;
    currentPage = 1;
    renderPosts();
});

document.getElementById("prev").addEventListener("click", () => {
    if (currentPage > 1) {
        currentPage--;
        renderPosts();
    }
});

document.getElementById("next").addEventListener("click", () => {
    if (currentPage * limit < filteredPosts.length) {
        currentPage++;
        renderPosts();
    }
});

loadPosts();
