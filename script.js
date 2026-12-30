
// Weather data
const sampleWeather = {
    city: "Pune",

    current: {
        temperature: 30,
        condition: "sunny",
        humidity: 45,
        wind: 12
    },

    daily: [
        { date: "2026-12-30", temp: 31, condition: "sunny" },
        { date: "2026-12-31", temp: 28, condition: "cloudy" },
        { date: "2027-01-01", temp: 27, condition: "rain" },
        { date: "2027-01-02", temp: 29, condition: "sunny" },
        { date: "2027-01-03", temp: 26, condition: "cloudy" },
        { date: "2027-01-04", temp: 30, condition: "sunny" },
        { date: "2027-01-05", temp: 25, condition: "rain" }
    ]
};

let unit = "C";

// Temperature conversion
function toFahrenheit(c) {
    return Math.round((c * 9 / 5) + 32);
}

function formatTemp(c) {
    let temp = unit === "C" ? c : toFahrenheit(c);
    return temp + "°" + unit;
}

// Weather emoji
function getWeatherEmoji(condition) {
    const emojis = {
        sunny: "☀️",
        cloudy: "☁️",
        rain: "🌧️"
    };

    return emojis[condition] || "🌤️";
}

// Render current weather
function renderCurrent(data) {
    document.getElementById("currentCard").innerHTML = `
        <h2>${data.city}</h2>
        <h1>${getWeatherEmoji(data.current.condition)}</h1>
        <h2>${formatTemp(data.current.temperature)}</h2>
        <p>Condition: ${data.current.condition}</p>
        <p>Humidity: ${data.current.humidity}%</p>
        <p>Wind: ${data.current.wind} km/h</p>
    `;
}

// Render forecast
function renderForecast(days) {
    const forecast = document.getElementById("forecast");

    forecast.innerHTML = days.map(day => `
        <div class="weather-card">
            <h3>${new Date(day.date + "T12:00:00")
                .toLocaleDateString("en-IN", {
                    weekday: "short"
                })}</h3>
            <p>${getWeatherEmoji(day.condition)}</p>
            <p>${formatTemp(day.temp)}</p>
            <p>${day.condition}</p>
        </div>
    `).join("");
}

// Render complete dashboard
function renderDashboard() {
    renderCurrent(sampleWeather);
    renderForecast(sampleWeather.daily);

    document.getElementById("unitToggle").textContent =
        unit === "C" ? "Switch to °F" : "Switch to °C";
}

// Celsius/Fahrenheit toggle
document.getElementById("unitToggle")
    .addEventListener("click", function() {

        unit = unit === "C" ? "F" : "C";

        renderDashboard();
    });

// Search form
document.getElementById("searchForm")
    .addEventListener("submit", function(event) {

        event.preventDefault();

        const city = document.getElementById("cityInput")
            .value.trim();

        const message = document.getElementById("message");

        if (city === "") {
            message.textContent = "Please enter a city name!";
            return;
        }

        message.textContent = "";

        sampleWeather.city = city;

        renderDashboard();
    });

// Initial display
renderDashboard();
