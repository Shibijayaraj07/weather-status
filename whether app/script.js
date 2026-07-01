const apiKey = "8582fd0db8f0d5abbb47f99a15482b47";

let currentTemp = 0;
let isCelsius = true;

const searchBtn = document.getElementById("searchBtn");
const cityInput = document.getElementById("city");
const locationBtn = document.getElementById("locationBtn");
const loader = document.getElementById("loader");

searchBtn.addEventListener("click", getWeather);
locationBtn.addEventListener("click", getCurrentLocation);

cityInput.addEventListener("keypress", function (e) {
    if (e.key === "Enter") {
        getWeather();
    }
});

// =========================
// Search Weather
// =========================

async function getWeather() {

    const city = cityInput.value.trim();

    if (city === "") {
        document.getElementById("error").innerText =
            "Please enter a city name.";
        return;
    }

    loader.style.display = "block";

    const url =
        `https://api.openweathermap.org/data/2.5/weather?q=${city}&units=metric&appid=${apiKey}`;

    try {

        const response = await fetch(url);
        const data = await response.json();

        loader.style.display = "none";

        if (data.cod != 200) {

            document.getElementById("error").innerText = data.message;

            document.getElementById("cityName").innerText = "Search a City";
            document.getElementById("temperature").innerText = "--°C";
            document.getElementById("description").innerText = "Weather Description";

            return;
        }

        updateWeather(data);

    } catch (error) {

        loader.style.display = "none";

        document.getElementById("error").innerText =
            "Something went wrong!";

    }

}

// =========================
// Current Location
// =========================

function getCurrentLocation() {

    if (!navigator.geolocation) {

        alert("Geolocation is not supported.");
        return;

    }

    navigator.geolocation.getCurrentPosition(
        showPosition,
        function () {

            loader.style.display = "none";

            document.getElementById("error").innerText =
                "Location permission denied.";

        }
    );

}

async function showPosition(position) {

    loader.style.display = "block";

    const lat = position.coords.latitude;
    const lon = position.coords.longitude;

    const url =
        `https://api.openweathermap.org/data/2.5/weather?lat=${lat}&lon=${lon}&appid=${apiKey}&units=metric`;

    try {

        const response = await fetch(url);
        const data = await response.json();

        loader.style.display = "none";

        updateWeather(data);

    } catch (error) {

        loader.style.display = "none";

        document.getElementById("error").innerText =
            "Unable to fetch your location weather.";

    }

}
// =========================
// Update Weather UI
// =========================

function updateWeather(data) {

    document.getElementById("error").innerText = "";

    currentTemp = data.main.temp;
    isCelsius = true;

    document.getElementById("cityName").innerText = data.name;

    document.getElementById("temperature").innerText =
        Math.round(currentTemp) + "°C";

    document.getElementById("description").innerText =
        data.weather[0].description;

    document.getElementById("humidity").innerText =
        data.main.humidity + "%";

    document.getElementById("wind").innerText =
        (data.wind.speed * 3.6).toFixed(1) + " km/h";

    document.getElementById("feelsLike").innerText =
        Math.round(data.main.feels_like) + "°C";

    document.getElementById("visibility").innerText =
        (data.visibility / 1000).toFixed(1) + " km";

    document.getElementById("pressure").innerText =
        data.main.pressure + " hPa";

    document.getElementById("sunrise").innerText =
        new Date(data.sys.sunrise * 1000).toLocaleTimeString([], {
            hour: "2-digit",
            minute: "2-digit"
        });

    document.getElementById("sunset").innerText =
        new Date(data.sys.sunset * 1000).toLocaleTimeString([], {
            hour: "2-digit",
            minute: "2-digit"
        });

    const weatherIcon = document.getElementById("weatherIcon");

    weatherIcon.src =
        `https://openweathermap.org/img/wn/${data.weather[0].icon}@2x.png`;

    weatherIcon.style.display = "block";

    // Change Background
    changeBackground(data.weather[0].main);

    // Load Forecast
    getForecast(data.name);

}



// =========================
// Weather Background
// =========================

function changeBackground(weather) {

    switch (weather) {

        case "Clear":
            document.body.style.background =
                "linear-gradient(135deg,#56CCF2,#2F80ED)";
            break;

        case "Clouds":
            document.body.style.background =
                "linear-gradient(135deg,#BDC3C7,#2C3E50)";
            break;

        case "Rain":
        case "Drizzle":
            document.body.style.background =
                "linear-gradient(135deg,#4B79A1,#283E51)";
            break;

        case "Thunderstorm":
            document.body.style.background =
                "linear-gradient(135deg,#232526,#414345)";
            break;

        case "Snow":
            document.body.style.background =
                "linear-gradient(135deg,#E6DADA,#274046)";
            break;

        case "Mist":
        case "Fog":
        case "Haze":
            document.body.style.background =
                "linear-gradient(135deg,#757F9A,#D7DDE8)";
            break;

        default:
            document.body.style.background =
                "linear-gradient(135deg,#4FACFE,#00F2FE)";
    }

}



// =========================
// 5-Day Forecast
// =========================

async function getForecast(city) {

    const url =
        `https://api.openweathermap.org/data/2.5/forecast?q=${city}&units=metric&appid=${apiKey}`;

    try {

        const response = await fetch(url);

        const data = await response.json();

        displayForecast(data);

    } catch (error) {

        console.log(error);

    }

}



function displayForecast(data) {

    if (!data.list) return;

    const container =
        document.getElementById("forecastContainer");

    container.innerHTML = "";

    const daily =
        data.list.filter(item =>
            item.dt_txt.includes("12:00:00")
        );

    daily.forEach(day => {

        const date = new Date(day.dt_txt);

        container.innerHTML += `

<div class="forecast-card">

    <h4>${date.toLocaleDateString("en-US", {
        weekday: "short"
    })}</h4>

    <img src="https://openweathermap.org/img/wn/${day.weather[0].icon}@2x.png">

    <p>${Math.round(day.main.temp)}°C</p>

    <p>${day.weather[0].main}</p>

</div>

`;

    });

}
// =========================
// Theme Toggle
// =========================

const themeBtn = document.getElementById("themeBtn");

themeBtn.addEventListener("click", () => {

    document.body.classList.toggle("dark");

    if (document.body.classList.contains("dark")) {

        themeBtn.innerHTML = "☀️ Light Mode";
        localStorage.setItem("theme", "dark");

    } else {

        themeBtn.innerHTML = "🌙 Dark Mode";
        localStorage.setItem("theme", "light");

    }

});

// =========================
// Load Saved Theme
// =========================

if (localStorage.getItem("theme") === "dark") {

    document.body.classList.add("dark");
    themeBtn.innerHTML = "☀️ Light Mode";

}

// =========================
// Temperature Toggle
// =========================

const unitBtn = document.getElementById("unitBtn");

unitBtn.addEventListener("click", () => {

    if (isCelsius) {

        const fahrenheit = (currentTemp * 9 / 5) + 32;

        document.getElementById("temperature").innerText =
            Math.round(fahrenheit) + "°F";

        document.getElementById("feelsLike").innerText =
            Math.round((parseFloat(currentTemp) * 9 / 5) + 32) + "°F";

        isCelsius = false;

    } else {

        document.getElementById("temperature").innerText =
            Math.round(currentTemp) + "°C";

        document.getElementById("feelsLike").innerText =
            Math.round(currentTemp) + "°C";

        isCelsius = true;

    }

});

// =========================
// Save Last Searched City
// =========================

searchBtn.addEventListener("click", () => {

    const city = cityInput.value.trim();

    if (city !== "") {

        localStorage.setItem("lastCity", city);

    }

});

// =========================
// Auto Load
// =========================

window.onload = () => {

    // Theme
    if (localStorage.getItem("theme") === "dark") {

        document.body.classList.add("dark");
        themeBtn.innerHTML = "☀️ Light Mode";

    }

    // Last City
    const lastCity = localStorage.getItem("lastCity");

    if (lastCity) {

        cityInput.value = lastCity;
        getWeather();

    } else {

        getCurrentLocation();

    }

};

// =========================
// Console Message
// =========================

console.log("✅ Weather App Loaded Successfully");