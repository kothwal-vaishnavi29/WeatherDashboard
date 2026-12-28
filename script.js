
const form = document.getElementById("search-form");

form.addEventListener("submit", function(event) {

    event.preventDefault();

    const city = document.getElementById("city").value.trim();

    if (city === "") {
        alert("Please enter a city name!");
        return;
    }

    document.getElementById("city-name").textContent = city;

});
