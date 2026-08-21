import { db } from "./firebase.js";

import {
    collection,
    onSnapshot,
    query,
    orderBy
} from "https://www.gstatic.com/firebasejs/12.2.1/firebase-firestore.js";


const homeworkList = document.getElementById("homeworkList");
const searchInput = document.getElementById("search");
const typeFilter = document.getElementById("typeFilter");
const sortSelect = document.getElementById("sort");
const homeworkCount = document.getElementById("homeworkCount");


let homework = [];


/* =========================
   FIRESTORE
========================= */

const homeworkQuery = query(
    collection(db, "homework"),
    orderBy("dueDate", "asc")
);


onSnapshot(
    homeworkQuery,
    (snapshot) => {

        homework = snapshot.docs.map(doc => ({
            id: doc.id,
            ...doc.data()
        }));

        render();

    },

    (error) => {

        console.error(
            "Firestore error:",
            error
        );

        homeworkList.innerHTML = `
            <div class="empty">
                Gagal memuat tugas.
            </div>
        `;

    }
);


/* =========================
   RENDER
========================= */

function render() {

    let items = [...homework];


    /* SEARCH */

    const search =
        searchInput.value
            .toLowerCase()
            .trim();


    if (search) {

        items = items.filter(item => {

            return (

                String(item.subject || "")
                    .toLowerCase()
                    .includes(search)

                ||

                String(item.title || "")
                    .toLowerCase()
                    .includes(search)

                ||

                String(item.details || "")
                    .toLowerCase()
                    .includes(search)

            );

        });

    }


    /* TYPE FILTER */

    const selectedType =
        typeFilter.value;


    if (selectedType !== "all") {

        items = items.filter(
            item =>
                item.type === selectedType
        );

    }


    /* SORT */

    if (sortSelect.value === "soon") {

        items.sort(
            (a, b) =>
                getDueDate(a) -
                getDueDate(b)
        );

    }


    if (sortSelect.value === "late") {

        items.sort(
            (a, b) =>
                getDueDate(b) -
                getDueDate(a)
        );

    }


    if (sortSelect.value === "subject") {

        items.sort(
            (a, b) =>
                String(a.subject || "")
                    .localeCompare(
                        String(b.subject || "")
                    )
        );

    }


    homeworkCount.textContent =
        `${items.length} tugas`;


    /* EMPTY */

    if (items.length === 0) {

        homeworkList.innerHTML = `
            <div class="empty">
                Tidak ada tugas ditemukan.
            </div>
        `;

        return;

    }


    /* CARDS */

    homeworkList.innerHTML =
        items.map(createCard).join("");

}


/* =========================
   CREATE CARD
========================= */

function createCard(item) {

    const date =
        formatDate(item.dueDate);


    const countdown =
        getCountdown(item);


    return `

        <article class="homework-card">

            <div class="card-top">

                <span class="subject">
                    ${escapeHTML(
                        item.subject ||
                        "Tanpa Mata Pelajaran"
                    )}
                </span>

                <span class="type-label">
                    ${escapeHTML(
                        item.type ||
                        "PR"
                    )}
                </span>

            </div>


            <h3>
                ${escapeHTML(
                    item.title ||
                    "Tugas Tanpa Judul"
                )}
            </h3>


            <p class="homework-details">

                ${escapeHTML(
                    item.details ||
                    "Tidak ada detail tugas."
                )}

            </p>


            <div class="due">

                <span class="due-label">
                    Tenggat
                </span>

                <span class="due-date">
                    ${date}
                </span>

            </div>


            <div class="countdown">

                ${countdown}

            </div>

        </article>

    `;

}


/* =========================
   DATE
========================= */

function getDueDate(item) {

    if (!item.dueDate) {

        return new Date(
            "9999-12-31"
        );

    }


    const date =
        new Date(
            `${item.dueDate}T${
                item.dueTime ||
                "23:59"
            }`
        );


    return date;

}


function formatDate(dateString) {

    if (!dateString) {

        return "Tidak ditentukan";

    }


    const date =
        new Date(
            `${dateString}T00:00:00`
        );


    return date.toLocaleDateString(
        "id-ID",
        {
            day: "numeric",
            month: "long",
            year: "numeric"
        }
    );

}


/* =========================
   COUNTDOWN
========================= */

function getCountdown(item) {

    const due =
        getDueDate(item);


    if (
        isNaN(
            due.getTime()
        )
    ) {

        return "";

    }


    const now =
        new Date();


    const difference =
        due - now;


    if (difference <= 0) {

        return "🔴 Terlambat";

    }


    const days =
        Math.floor(
            difference /
            (1000 * 60 * 60 * 24)
        );


    const hours =
        Math.floor(
            (
                difference %
                (1000 * 60 * 60 * 24)
            ) /
            (1000 * 60 * 60)
        );


    if (days > 0) {

        return `⏳ ${days} hari lagi`;

    }


    if (hours > 0) {

        return `⏳ ${hours} jam lagi`;

    }


    const minutes =
        Math.max(
            1,
            Math.floor(
                difference /
                (1000 * 60)
            )
        );


    return `⏳ ${minutes} menit lagi`;

}


/* =========================
   SEARCH / FILTER
========================= */

searchInput.addEventListener(
    "input",
    render
);


typeFilter.addEventListener(
    "change",
    render
);


sortSelect.addEventListener(
    "change",
    render
);


/* =========================
   SAFETY
========================= */

function escapeHTML(value) {

    return String(value)
        .replaceAll("&", "&amp;")
        .replaceAll("<", "&lt;")
        .replaceAll(">", "&gt;")
        .replaceAll('"', "&quot;")
        .replaceAll("'", "&#039;");

}
