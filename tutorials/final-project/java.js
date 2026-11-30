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

function wrapEntryText(context, text, maxWidth) {
    const lines = [];

    text.split(/\r\n?|\n/).forEach((paragraph) => {
        if (paragraph.length === 0) {
            lines.push("");
            return;
        }

        let line = "";
        paragraph.split(/(\s+)/).forEach((part) => {
            if (!part) {
                return;
            }

            const candidate = line + part;
            if (context.measureText(candidate).width <= maxWidth) {
                line = candidate;
                return;
            }

            if (line) {
                lines.push(line.trimEnd());
            }
            line = "";
            Array.from(part.trimStart()).forEach((character) => {
                if (line && context.measureText(line + character).width > maxWidth) {
                    lines.push(line);
                    line = character;
                } else {
                    line += character;
                }
            });
        });

        lines.push(line.trimEnd());
    });

    return lines;
}

function downloadEntryAsJpeg() {
    const canvas = document.createElement("canvas");
    const context = canvas.getContext("2d");
    if (!context) {
        return Promise.reject(new Error("Canvas is not available."));
    }

    const width = 1200;
    const padding = 88;
    const fontSize = 32;
    const lineHeight = 52;
    const fontFamily = window.getComputedStyle(entryField).fontFamily;
    const paperColor = window.getComputedStyle(document.querySelector(".journal")).backgroundColor;
    const textColor = window.getComputedStyle(entryField).color;

    context.font = `${fontSize}px ${fontFamily}`;
    const lines = wrapEntryText(context, entryField.value, width - padding * 2);
    const height = Math.max(320, lines.length * lineHeight + padding * 2);

    canvas.width = width * 2;
    canvas.height = height * 2;
    context.scale(2, 2);
    context.fillStyle = paperColor;
    context.fillRect(0, 0, width, height);
    context.font = `${fontSize}px ${fontFamily}`;
    context.fillStyle = textColor;
    context.textBaseline = "top";

    lines.forEach((line, index) => {
        context.fillText(line, padding, padding + index * lineHeight);
    });

    return new Promise((resolve, reject) => {
        canvas.toBlob((blob) => {
            if (!blob) {
                reject(new Error("The browser could not create the JPG."));
                return;
            }

            const downloadLink = document.createElement("a");
            const today = new Date();
            const date = [
                today.getFullYear(),
                String(today.getMonth() + 1).padStart(2, "0"),
                String(today.getDate()).padStart(2, "0")
            ].join("-");
            const imageUrl = URL.createObjectURL(blob);

            downloadLink.href = imageUrl;
            downloadLink.download = `journal-entry-${date}.jpg`;
            downloadLink.click();
            window.setTimeout(() => URL.revokeObjectURL(imageUrl), 1000);
            resolve();
        }, "image/jpeg", 0.95);
    });
}

// save writing and download it as an image
document.querySelector("#save-entry").addEventListener("click", async () => {
    let browserSaveFailed = false;
    try {
        localStorage.setItem(ENTRY_KEY, entryField.value);
    } catch (error) {
        browserSaveFailed = true;
    }

    if (!entryField.value.trim()) {
        statusMessage.textContent = "Write something before downloading a JPG.";
        return;
    }

    statusMessage.textContent = "Creating your JPG...";
    try {
        await downloadEntryAsJpeg();
        statusMessage.textContent = browserSaveFailed
            ? "JPG downloaded. Unable to save a copy in this browser."
            : "JPG downloaded. Entry also saved in this browser.";
    } catch (error) {
        statusMessage.textContent = "Unable to create the JPG. Please try again.";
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
