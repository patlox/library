let books = [], filter = "all", search = null;

const $ = id => document.getElementById(id);
const list = $("booksList"), form = $("addBookForm"),
      titleIn = $("title"), authorIn = $("author"), yearIn = $("year"), coverIn = $("cover"),
      formError = $("formError"), searchIn = $("searchInput"), searchMsg = $("searchMessage");

const API = "api/";

async function api(url, data) {
    const res = await fetch(API + url, {
        method: data ? "POST" : "GET",
        headers: { "Content-Type": "application/json" },
        body: data ? JSON.stringify(data) : undefined
    });
    const json = await res.json();
    if (!res.ok) throw new Error(json.error || "Ошибка запроса");
    return json;
}

async function loadBooks() {
    try {
        books = await api("get_books.php");
        update();
    } catch (e) {
        list.innerHTML = `<p class="empty-message">Ошибка загрузки: ${e.message}</p>`;
    }
}

function show(arr) {
    list.innerHTML = "";
    if (!arr.length) {
        const p = document.createElement("p");
        p.className = "empty-message";
        p.textContent = search ? "Книги по запросу не найдены." : "В этом разделе книг нет.";
        list.appendChild(p);
        return;
    }
    arr.forEach(b => {
        const card = document.createElement("div");
        card.className = "book-card";
        card.innerHTML = `
            <img class="book-cover" src="${b.cover || 'media/логотип белый.png'}" alt="${b.title}">
            <div class="book-title">${b.title}</div>
            <div class="book-author">${b.author}</div>
            <div class="book-year">Год: ${b.year}</div>
            <span class="book-status ${b.available ? 'status-available' : 'status-issued'}">
                ${b.available ? 'В наличии' : 'Выдана'}
            </span>
            <div class="book-actions">
                <button class="btn ${b.available ? 'btn-warning' : 'btn-success'} toggle">${b.available ? 'Выдать' : 'Вернуть'}</button>
                <button class="btn btn-danger remove">Удалить</button>
            </div>`;
        card.querySelector(".toggle").onclick = async () => {
            await api("toggle_book.php", { id: b.id });
            loadBooks();
        };
        card.querySelector(".remove").onclick = async () => {
            await api("delete_book.php", { id: b.id });
            loadBooks();
        };
        list.appendChild(card);
    });
}

function update() {
    let arr = books;
    if (filter === "available") arr = arr.filter(b => b.available);
    if (filter === "issued") arr = arr.filter(b => !b.available);
    if (search) arr = arr.filter(b => b.title.toLowerCase().includes(search.toLowerCase()));
    show(arr);
    $("totalCount").textContent = books.length;
    $("availableCount").textContent = books.filter(b => b.available).length;
    $("issuedCount").textContent = books.filter(b => !b.available).length;
}

form.onsubmit = async e => {
    e.preventDefault();
    const title = titleIn.value.trim(), author = authorIn.value.trim(), year = +yearIn.value;
    const maxYear = new Date().getFullYear();
    if (!title) return formError.textContent = "Введите название книги.";
    if (!author) return formError.textContent = "Введите автора книги.";
    if (!Number.isInteger(year) || year < 1000 || year > maxYear)
        return formError.textContent = `Введите корректный год (1000–${maxYear}).`;
    try {
        await api("add_book.php", { title, author, year, cover: coverIn.value.trim() });
        form.reset();
        formError.textContent = "";
        loadBooks();
    } catch (err) {
        formError.textContent = err.message;
    }
};

const doSearch = () => {
    const q = searchIn.value.trim();
    if (!q) { search = null; searchMsg.textContent = ""; searchMsg.className = "search-message"; return update(); }
    const found = books.find(b => b.title.toLowerCase().includes(q.toLowerCase()));
    if (found) {
        search = q;
        searchMsg.textContent = `Найдена книга: «${found.title}» — ${found.author} (${found.year}).`;
        searchMsg.className = "search-message success";
    } else {
        search = null;
        searchMsg.textContent = `Книга «${q}» не найдена.`;
        searchMsg.className = "search-message error";
    }
    update();
};

$("searchBtn").onclick = doSearch;
searchIn.onkeydown = e => e.key === "Enter" && doSearch();
$("resetSearchBtn").onclick = () => { searchIn.value = ""; search = null; searchMsg.textContent = ""; searchMsg.className = "search-message"; update(); };
$("showAllBtn").onclick = () => { filter = "all"; update(); };
$("showAvailableBtn").onclick = () => { filter = "available"; update(); };
$("showIssuedBtn").onclick = () => { filter = "issued"; update(); };

loadBooks();