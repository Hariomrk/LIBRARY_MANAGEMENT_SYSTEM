const API_URL = '/api';

// --- Authentication & Registration ---

const registerForm = document.getElementById('registerForm');
if(registerForm) {
    registerForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        const name = document.getElementById('regName').value;
        const email = document.getElementById('regEmail').value;
        const password = document.getElementById('regPassword').value;
        const rfid_uid = document.getElementById('regRfid').value;

        try {
            const res = await fetch(`${API_URL}/register`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ name, email, password, rfid_uid })
            });
            const data = await res.json();
            alert(data.message);
            if(data.status === 'success') {
                window.location.href = 'login.html';
            }
        } catch (error) {
            console.error(error);
            alert("Error connecting to server. Is it running?");
        }
    });
}

const loginForm = document.getElementById('loginForm');
if(loginForm) {
    loginForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        const email = document.getElementById('email').value;
        const password = document.getElementById('password').value;

        try {
            const res = await fetch(`${API_URL}/login`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ email, password })
            });
            const data = await res.json();
            if(data.status === 'success') {
                localStorage.setItem('student', JSON.stringify(data.student));
                window.location.href = 'dashboard.html';
            } else {
                alert(data.message);
            }
        } catch (error) {
            console.error(error);
            alert("Error connecting to server.");
        }
    });
}

const adminLoginForm = document.getElementById('adminLoginForm');
if(adminLoginForm) {
    adminLoginForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        const username = document.getElementById('adminUser').value;
        const password = document.getElementById('adminPass').value;

        try {
            const res = await fetch(`${API_URL}/admin/login`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ username, password })
            });
            const data = await res.json();
            if(data.status === 'success') {
                localStorage.setItem('admin', JSON.stringify(data.admin));
                window.location.href = 'admin.html';
            } else {
                alert(data.message);
            }
        } catch (error) {
            console.error(error);
            alert("Error connecting to server.");
        }
    });
}

// --- Logout Handlers ---

const logoutBtn = document.getElementById('logoutBtn');
if(logoutBtn) {
    logoutBtn.addEventListener('click', (e) => {
        e.preventDefault();
        localStorage.removeItem('student');
        window.location.href = 'login.html';
    });
}

const adminLogoutBtn = document.getElementById('adminLogoutBtn');
if(adminLogoutBtn) {
    adminLogoutBtn.addEventListener('click', (e) => {
        e.preventDefault();
        localStorage.removeItem('admin');
        window.location.href = 'admin-login.html';
    });
}

// --- Dashboard Functions ---

async function loadBooks() {
    try {
        const res = await fetch(`${API_URL}/books`);
        const data = await res.json();
        const grid = document.getElementById('bookGrid');
        if(!grid) return;
        
        grid.innerHTML = '';
        const books = data.data;
        
        books.forEach(book => {
            const div = document.createElement('div');
            div.className = 'book-card';
            const isAvail = book.status === 'Available';
            div.innerHTML = `
                <h4>${book.title}</h4>
                <p><strong>Author:</strong> ${book.author}</p>
                <p><strong>Category:</strong> ${book.category}</p>
                <span class="badge ${book.status.toLowerCase()}">${book.status}</span>
                <div style="margin-top: auto; padding-top: 15px;">
                    ${isAvail ? `<button style="width: 100%" onclick="reserveBook(${book.id})">Reserve Book</button>` : `<button style="width: 100%" disabled>Not Available</button>`}
                </div>
            `;
            grid.appendChild(div);
        });

        // Setup search functionality
        const searchBook = document.getElementById('searchBook');
        if(searchBook) {
            searchBook.addEventListener('input', (e) => {
                const query = e.target.value.toLowerCase();
                const cards = grid.getElementsByClassName('book-card');
                Array.from(cards).forEach(card => {
                    const text = card.innerText.toLowerCase();
                    if(text.includes(query)) card.style.display = 'flex';
                    else card.style.display = 'none';
                });
            });
        }
    } catch (error) {
        console.error("Error loading books:", error);
    }
}

async function reserveBook(bookId) {
    const student = JSON.parse(localStorage.getItem('student'));
    if(!student) return;

    if(!confirm('Are you sure you want to reserve this book?')) return;

    try {
        const res = await fetch(`${API_URL}/reserve`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ student_id: student.id, book_id: bookId })
        });
        const data = await res.json();
        alert(data.message);
        if(data.status === 'success') {
            loadBooks(); // Refresh UI
        }
    } catch (error) {
        console.error("Reservation failed:", error);
    }
}

async function loadMyReservations() {
    const student = JSON.parse(localStorage.getItem('student'));
    if(!student) {
        window.location.href = 'login.html';
        return;
    }
    
    try {
        const res = await fetch(`${API_URL}/reservations/${student.id}`);
        const data = await res.json();
        const tbody = document.querySelector('#resTable tbody');
        if(!tbody) return;
        
        tbody.innerHTML = '';
        if (data.data.length === 0) {
            tbody.innerHTML = '<tr><td colspan="5" style="text-align: center;">No reservations found</td></tr>';
            return;
        }

        data.data.forEach(r => {
            const row = document.createElement('tr');
            row.innerHTML = `
                <td><strong>${r.title}</strong></td>
                <td>${r.author}</td>
                <td>${new Date(r.reservation_date).toLocaleString()}</td>
                <td>${r.issue_date ? new Date(r.issue_date).toLocaleString() : '-'}</td>
                <td><span class="badge ${r.status.toLowerCase()}">${r.status}</span></td>
            `;
            tbody.appendChild(row);
        });
    } catch (error) {
        console.error("Error loading reservations:", error);
    }
}

// --- Admin Functions ---

async function loadAdminData() {
    try {
        const res = await fetch(`${API_URL}/admin/reservations`);
        const data = await res.json();
        const tbody = document.querySelector('#adminResTable tbody');
        if(!tbody) return;
        
        tbody.innerHTML = '';
        if (data.data.length === 0) {
            tbody.innerHTML = '<tr><td colspan="6" style="text-align: center;">No reservations found</td></tr>';
            return;
        }

        data.data.forEach(r => {
            const row = document.createElement('tr');
            row.innerHTML = `
                <td>#${r.id}</td>
                <td>${r.student_name}</td>
                <td><strong>${r.book_title}</strong></td>
                <td>${new Date(r.reservation_date).toLocaleString()}</td>
                <td>${r.issue_date ? new Date(r.issue_date).toLocaleString() : '-'}</td>
                <td><span class="badge ${r.status.toLowerCase()}">${r.status}</span></td>
            `;
            tbody.appendChild(row);
        });
    } catch (error) {
        console.error("Error loading admin data:", error);
    }
}

const addBookForm = document.getElementById('addBookForm');
if(addBookForm) {
    addBookForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        const title = document.getElementById('bookTitle').value;
        const author = document.getElementById('bookAuthor').value;
        const category = document.getElementById('bookCategory').value;

        try {
            const res = await fetch(`${API_URL}/books`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ title, author, category })
            });
            const data = await res.json();
            alert(data.message);
            if(data.status === 'success') {
                addBookForm.reset();
                // We might want to show the new book, but admin dashboard currently shows reservations
            }
        } catch (error) {
            console.error("Error adding book:", error);
        }
    });
}
