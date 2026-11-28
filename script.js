// Waheguru Industries - vanilla JavaScript (DOM manipulation, events, form handling)

// Business details live in one place so they are easy to change.
const WHATSAPP_NUMBER = "919302222885"; // country code + number, no + or spaces
const BUSINESS_EMAIL = "prakashwaheguru123@gmail.com";

document.addEventListener("DOMContentLoaded", function () {
    setupMenu();
    markActiveLink();
    setupOrderHelper();
    setupContactForm();
    document.querySelectorAll(".year").forEach(function (el) {
        el.textContent = new Date().getFullYear();
    });
});

// Mobile menu
function setupMenu() {
    const toggle = document.querySelector(".nav-toggle");
    const nav = document.querySelector("#site-nav");
    if (!toggle || !nav) return;

    toggle.addEventListener("click", function () {
        const open = nav.classList.toggle("open");
        toggle.setAttribute("aria-expanded", open);
    });
}

// Underline the current page in the nav
function markActiveLink() {
    const current = window.location.pathname.split("/").pop() || "index.html";
    document.querySelectorAll("#site-nav a").forEach(function (link) {
        if (link.getAttribute("href") === current) link.classList.add("active");
    });
}

// Turn the form fields into a plain-text enquiry
function buildMessage(form, withContact) {
    const v = function (name) { return form.elements[name].value.trim(); };
    const bags = Number(v("bags")) || 0;
    const pack = Number(v("pack"));
    const kg = bags * pack;

    const lines = ["Hello Waheguru Industries, I would like a quote.", ""];
    lines.push("Pulse: " + v("product"));
    lines.push("Type: " + v("type"));
    lines.push("Pack brand: " + v("brand"));
    lines.push("Bag size: " + pack + " kg");
    lines.push("Bags: " + bags + " (" + kg.toLocaleString("en-IN") + " kg)");

    if (withContact) {
        lines.push("Name: " + v("name"));
        lines.push("Phone: " + v("phone"));
        if (form.elements["note"] && v("note")) lines.push("Note: " + v("note"));
    }
    return lines.join("\n");
}

// Order helper on the products page: bags in, weight out, ready WhatsApp message
function setupOrderHelper() {
    const form = document.querySelector("#helper-form");
    if (!form) return;

    const kgOut = document.querySelector("#out-kg");
    const tOut = document.querySelector("#out-tonnes");
    const msgOut = document.querySelector("#out-msg");
    const waBtn = document.querySelector("#out-wa");

    function update() {
        const bags = Math.max(0, Math.floor(Number(form.elements["bags"].value) || 0));
        const pack = Number(form.elements["pack"].value);
        const kg = bags * pack;

        kgOut.textContent = kg.toLocaleString("en-IN") + " kg";
        tOut.textContent = (kg / 1000).toFixed(2) + " tonnes  |  " + Math.round(1000 / pack) + " bags make 1 tonne (approx.)";
        msgOut.textContent = buildMessage(form, false);
        waBtn.setAttribute(
            "href",
            "https://wa.me/" + WHATSAPP_NUMBER + "?text=" + encodeURIComponent(buildMessage(form, false))
        );
    }

    // One listener on the form handles every field (event delegation)
    form.addEventListener("input", update);
    form.addEventListener("change", update);
    form.addEventListener("submit", function (e) { e.preventDefault(); });

    // Pre-select from the home page board: products.html?product=Moong&type=Split
    const params = new URLSearchParams(window.location.search);
    if (params.get("product")) form.elements["product"].value = params.get("product");
    if (params.get("type")) form.elements["type"].value = params.get("type");
    if (params.get("brand")) form.elements["brand"].value = params.get("brand");

    update();
}

// Contact page form: validate, then WhatsApp or email
function setupContactForm() {
    const form = document.querySelector("#enquiry-form");
    if (!form) return;

    const status = document.querySelector("#form-status");

    function show(text, isError) {
        status.textContent = text;
        status.classList.toggle("error", isError);
    }

    const params = new URLSearchParams(window.location.search);
    if (params.get("product")) form.elements["product"].value = params.get("product");
    if (params.get("type")) form.elements["type"].value = params.get("type");
    if (params.get("brand")) form.elements["brand"].value = params.get("brand");

    form.addEventListener("submit", function (e) {
        e.preventDefault();
        const phone = form.elements["phone"].value.trim();

        if (!/^[0-9+\s-]{10,15}$/.test(phone)) {
            show("Please enter a valid phone number.", true);
            return;
        }

        const url = "https://wa.me/" + WHATSAPP_NUMBER + "?text=" + encodeURIComponent(buildMessage(form, true));
        window.open(url, "_blank");
        show("WhatsApp is opening with your enquiry. Press send there to finish.", false);
    });

    document.querySelector("#email-btn").addEventListener("click", function () {
        if (!form.reportValidity()) return;

        window.location.href =
            "mailto:" + BUSINESS_EMAIL +
            "?subject=" + encodeURIComponent("Quote request: " + form.elements["product"].value) +
            "&body=" + encodeURIComponent(buildMessage(form, true));
        show("Your email app is opening with the enquiry.", false);
    });
}
