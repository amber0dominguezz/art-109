// keep entry and theme in browser
const ENTRY_KEY = "quiet-page-entry";
const THEME_KEY = "quiet-page-theme";

const entryField = document.querySelector("#entry");
const statusMessage = document.querySelector("#status");
const page = document.body;

// the date
document.querySelector("#today-date").textContent = new Intl.DateTimeFormat(
    undefined,
    { dateStyle: "long" }
).format(new Date());

// restore saved entry
try {
    entryField.value = localStorage.getItem(ENTRY_KEY) || "";
    if (localStorage.getItem(THEME_KEY) === "black") {
        page.classList.add("dark-theme");
    }
} catch (error) {
    statusMessage.textContent = "Your browser could not load saved journal data.";
}

// save writing
document.querySelector("#save-entry").addEventListener("click", () => {
    try {
        localStorage.setItem(ENTRY_KEY, entryField.value);
        statusMessage.textContent = "Entry saved in this browser.";
    } catch (error) {
        statusMessage.textContent = "Unable to save. Check your browser storage settings.";
    }
});

// delete saved copy
document.querySelector("#delete-entry").addEventListener("click", () => {
    try {
        localStorage.removeItem(ENTRY_KEY);
        entryField.value = "";
        statusMessage.textContent = "Entry deleted.";
    } catch (error) {
        statusMessage.textContent = "Unable to delete. Check your browser storage settings.";
    }
});

// remember theme
function setTheme(theme) {
    const isBlack = theme === "black";
    page.classList.toggle("dark-theme", isBlack);

    try {
        localStorage.setItem(THEME_KEY, theme);
        statusMessage.textContent = `Theme changed to ${theme}.`;
    } catch (error) {
        statusMessage.textContent = "Theme changed, but could not be saved for next time.";
    }
}

document.querySelector("#black-theme").addEventListener("click", () => {
    setTheme("black");
});

document.querySelector("#white-theme").addEventListener("click", () => {
    setTheme("white");
});
