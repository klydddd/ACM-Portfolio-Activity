
const container = document.getElementById("pageContainer");
const searchInput = document.getElementById("searchInput");
const folderButton = document.getElementById("folderButton");
const statusText = document.getElementById("status");

let pages = [];
let objectUrls = [];

// ==================================
// SELECT FOLDER
// ==================================

folderButton.addEventListener("click", async () => {

    try {

        // Open folder picker
        const directory = await window.showDirectoryPicker();

        // Clear previous files
        objectUrls.forEach(url => URL.revokeObjectURL(url));
        objectUrls = [];
        pages = [];

        statusText.textContent = "Scanning folder...";

        // Read all files inside selected folder
        for await (const entry of directory.values()) {

            if (
                entry.kind === "file" &&
                entry.name.toLowerCase().endsWith(".html")
            ) {

                const file = await entry.getFile();

                const url = URL.createObjectURL(file);

                objectUrls.push(url);

                pages.push({
                    name: entry.name.replace(/\.html$/i, ""),
                    file: url
                });
            }
        }

        // Sort alphabetically
        pages.sort((a, b) =>
            a.name.localeCompare(b.name)
        );

        statusText.textContent =
            `${pages.length} HTML file(s) found.`;

        renderPages();

    } catch (error) {

        if (error.name !== "AbortError") {
            console.error(error);
            statusText.textContent = "Unable to access folder.";
        }
    }

});

// ==================================
// DISPLAY PAGES
// ==================================

function renderPages() {

    const keyword = searchInput.value.toLowerCase();

    container.innerHTML = "";

    const filteredPages = pages.filter(page =>
        page.name.toLowerCase().includes(keyword)
    );

    if (filteredPages.length === 0) {

        container.innerHTML = "<p>No HTML pages found.</p>";
        return;

    }

    filteredPages.forEach(page => {

        const card = document.createElement("div");
        card.className = "page-card";

        const header = document.createElement("div");
        header.className = "page-header";

        const title = document.createElement("h3");
        title.textContent = page.name;

        const button = document.createElement("button");
        button.textContent = "Expand";

        button.onclick = () => {
            openModal(page.file, page.name);
        };

        const iframe = document.createElement("iframe");
        iframe.src = page.file;
        iframe.loading = "lazy";
        iframe.title = page.name;

        header.appendChild(title);
        header.appendChild(button);

        card.appendChild(header);
        card.appendChild(iframe);

        container.appendChild(card);

    });

}

// ==================================
// SEARCH
// ==================================

searchInput.addEventListener("input", renderPages);

// ==================================
// FULLSCREEN PREVIEW
// ==================================

function openModal(file, name) {

    document.getElementById("modalTitle").textContent = name;

    document.getElementById("modalFrame").src = file;

    document.getElementById("modal").style.display = "block";

}

function closeModal() {

    document.getElementById("modal").style.display = "none";

    document.getElementById("modalFrame").src = "about:blank";

}

// ==================================
// CLEANUP
// ==================================

window.addEventListener("beforeunload", () => {

    objectUrls.forEach(url => URL.revokeObjectURL(url));

});
