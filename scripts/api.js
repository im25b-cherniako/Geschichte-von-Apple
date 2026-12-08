const URL = "https://api.appledb.dev";
const info = document.getElementsByClassName("info-card")[0];
const input = document.getElementsByClassName("product-input")[0];

async function handleEnter(event) {
    if (event.key === "Enter") {
        [...info.children].forEach((el) => {
            if (el !== input) el.remove();
        });
        
        const devices = await getDevices();
        const images = await getImages();
        const value = event.target.value;

        const filteredDevices = filterDevice(value, devices);

        
        const h3 = document.createElement("h3");
        h3.style.marginTop = "15px";
        h3.textContent = "Ihre Produkte:";

        const deviceList = document.createElement("ul");

        filteredDevices.forEach((element) => {
            const image = findImage(images, element.imageKey);
            const imageUrl = getImage(image);
            const container = displayDevice(element, imageUrl);
            deviceList.appendChild(container);
        })
        info.appendChild(h3);
        info.appendChild(deviceList);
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
    const h4 = document.createElement("h4");
    const deviceName = document.createElement("p");
    const deviceType = document.createElement("p");
    const img = document.createElement("img");

    img.src = image;
    img.alt = deviceData.name;
    container.appendChild(img);
    console.log(img.src);

    deviceName.textContent = deviceData.name;
    deviceType.textContent = `Typ: ${deviceData.type}`;

    container.appendChild(h4);
    container.appendChild(deviceName);

    if (deviceData.arch) {
        const arch = document.createElement("p");
        arch.textContent = `Architektur: ${deviceData.arch}`;
        container.appendChild(arch);
    }
    if (deviceData.model.length) {
        const models = document.createElement("p");
        models.textContent = `Modelle: ${deviceData.model.join(', ')}`;
        container.appendChild(models);
    }

    return container;
}

input.addEventListener("keypress", handleEnter);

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
