const URL = "https://api.appledb.dev";
const info = document.getElementsByClassName("results")[0];
const input = document.getElementsByClassName("product-input")[0];
const typeFilter = document.getElementsByClassName("type-filter")[0];
const searchButton = document.getElementsByClassName("search-button")[0];

let foundDevices = [];
let images = [];

input.addEventListener("keypress", handleEnter);
searchButton.addEventListener("click", search);
typeFilter.addEventListener("change", filterByType);

function handleEnter(event) {
    if (event.key === "Enter") {
        search();
    }
}

async function search() {
    info.innerHTML = '<p class="no-results">Suche läuft ...</p>';

    try {
        const devices = await getDevices();
        images = await getImages();

        foundDevices = filterDevice(input.value, devices);
        foundDevices.sort((a, b) => a.type.localeCompare(b.type));

        fillTypeFilter(foundDevices);
        showDevices(foundDevices);
    } catch (error) {
        info.innerHTML = '<p class="no-results">Die Suche ist gerade nicht möglich. Bitte prüfe deine Internetverbindung.</p>';
    }
}

function fillTypeFilter(devices) {
    typeFilter.innerHTML = '<option value="">Alle Typen</option>';
    const types = [];

    devices.forEach((device) => {
        if (!types.includes(device.type)) {
            types.push(device.type);
        }
    });

    types.forEach((type) => {
        const option = document.createElement("option");
        option.value = type;
        option.textContent = type;
        typeFilter.appendChild(option);
    });
}

function filterByType() {
    if (typeFilter.value === "") {
        showDevices(foundDevices);
    } else {
        const result = foundDevices.filter((device) => device.type === typeFilter.value);
        showDevices(result);
    }
}

function showDevices(devices) {
    info.innerHTML = "";

    if (devices.length === 0) {
        const noResults = document.createElement("p");
        noResults.className = "no-results";
        noResults.textContent = "Leider wurde kein Produkt gefunden.";
        info.appendChild(noResults);
        return;
    }

    const h3 = document.createElement("h3");
    h3.textContent = "Ihre Produkte:";

    const deviceList = document.createElement("ul");

    devices.forEach((element, index) => {
        const image = findImage(images, element.imageKey);
        const imageUrl = getImage(image);
        const container = displayDevice(element, imageUrl);
        if (index >= 3) {
            container.classList.add("hidden");
        }
        deviceList.appendChild(container);
    })
    info.appendChild(h3);
    info.appendChild(deviceList);

    if (devices.length > 3) {
        const moreButton = document.createElement("button");
        moreButton.className = "more-button";
        moreButton.textContent = "Mehr anzeigen";
        moreButton.addEventListener("click", () => showMore(deviceList, moreButton));
        info.appendChild(moreButton);
    }
}

function filterDevice(inputValue, devices) {
    const result = devices.filter((device) => device.name.toLowerCase().includes(inputValue.toLowerCase()));
    return result;
}

function findImage(images, imageKey) {
    const result = images.find((image) => imageKey === image.key);
    return result;
}

function displayDevice(deviceData, image) {

    const container = document.createElement("li");
    container.className = "deviceList";
    const text = document.createElement("div");
    text.className = "device-text";
    const deviceName = document.createElement("p");
    const deviceType = document.createElement("p");

    if (image) {
        const img = document.createElement("img");
        img.src = image;
        img.alt = deviceData.name;
        container.appendChild(img);
    }

    deviceName.innerHTML = `<span>Name:</span> <b>${deviceData.name}</b>`;
    deviceType.innerHTML = `<span>Typ:</span> ${deviceData.type}`;

    text.appendChild(deviceName);
    text.appendChild(deviceType);

    if (deviceData.arch) {
        const arch = document.createElement("p");
        arch.innerHTML = `<span>Architektur:</span> ${deviceData.arch}`;
        text.appendChild(arch);
    }
    if (deviceData.model.length) {
        const models = document.createElement("p");
        models.innerHTML = `<span>Modelle:</span> ${deviceData.model.join(', ')}`;
        text.appendChild(models);
    }

    container.appendChild(text);
    return container;
}

function showMore(deviceList, moreButton) {
    const items = deviceList.querySelectorAll("li");
    const showAll = moreButton.textContent === "Mehr anzeigen";

    items.forEach((item, index) => {
        if (index >= 3) {
            item.classList.toggle("hidden", !showAll);
        }
    });

    if (showAll) {
        moreButton.textContent = "Weniger anzeigen";
    } else {
        moreButton.textContent = "Mehr anzeigen";
    }
}

async function request(URL) {
    const response = await fetch(URL);
    if (!response.ok) {
        throw new Error(`Fehler bei der Produktensuche: ${response.status}`);
    }

    const data = await response.json();
    return data;
}

async function getDevices() {
    const devicesUrl = `${URL}/device/main.json`;
    const devices = await request(devicesUrl);
    return devices;
}

async function getDevice(device) {
    const deviceUrl = `${URL}/device/${device}.json`;
    const data = await request(deviceUrl);
    return data;
}

async function getImages() {
    const imgUrl = `https://img.appledb.dev/main.json`;
    const data = await request(imgUrl);
    return data;
}

function getImage(image) {
    if (!image || image.index.length === 0) {
        return null;
    }

    return `https://img.appledb.dev/device@preview/${image.key}/${image.index[0].id}.png`;
}
