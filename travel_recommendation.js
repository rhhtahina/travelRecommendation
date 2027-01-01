const searchForm = document.querySelector("#search-form");
const searchInput = document.querySelector("#search-input");
const resetButton = document.querySelector("#reset-button");
const resultsContainer = document.querySelector("#results");
const searchStatus = document.querySelector("#search-status");

function filterRecommendations(recommendations, query) {
    const categoryKeywords = {
        beach: "Beach",
        beaches: "Beach",
        temple: "Temple",
        temples: "Temple",
        country: "Country",
        countries: "Country",
    };

    const category = categoryKeywords[query];

    if (category === "Country") {
        const seenCountries = new Set();
        return (
            recommendations.filter((recommendation) => {
                if (recommendation.category !== "City" || seenCountries.has(recommendation.countryName)) {
                    return false;
                }

                seenCountries.add(recommendation.countryName);

                return true;
            }).map((recommendation) => ({
                ...recommendation,
                category: recommendation.countryName,
            }))
        );
    }

    if (category) {
        return recommendations.filter(
            (recommendation) => recommendation.category === category,
        );
    }

    return recommendations.filter(
        (recommendation) => recommendation.keywords.toLowerCase().includes(query),
    )
}

function createRecommendations(data) {
    const recommendations = [];

    data.countries.forEach((country) => {
        country.cities.forEach((city) => {
            recommendations.push({
                name: city.name,
                description: city.description,
                imageUrl: city.imageUrl,
                timeZone: city.timeZone,
                countryName: country.name,
                category: "City",
                keywords: `city cities country countries ${country.name} ${city.name} ${city.description}`,
            });
        });
    });

    data.beaches.forEach((beach) => {
        recommendations.push({
            name: beach.name,
            description: beach.description,
            imageUrl: beach.imageUrl,
            timeZone: beach.timeZone,
            category: "Beach",
            keywords: `beach beaches ${beach.name} ${beach.description}`,
        });
    });

    data.temples.forEach((temple) => {
        recommendations.push({
            name: temple.name,
            description: temple.description,
            imageUrl: temple.imageUrl,
            timeZone: temple.imageUrl,
            category: "Temple",
            keywords: `temple temples ${temple.name} ${temple.description}`,
        });
    });

    return recommendations;
}

function renderRecommendations(recommendations) {
    resultsContainer.replaceChildren();

    recommendations.forEach((recommendation) => {
        const card = document.createElement("article");
        card.className = "result-card";

        const image = document.createElement("img");
        image.className = "result-image";

        image.src = recommendation.imageUrl;
        image.alt = `View of ${recommendation.name}`;
        image.loading = "lazy";
        image.decoding = "async";

        const content = document.createElement("div");
        content.className = "result-card-content";

        const category = document.createElement("p");
        category.className = "result-category";
        category.textContent = recommendation.name;

        const name = document.createElement("h3");
        name.textContent = recommendation.name;

        const description = document.createElement("p");
        description.textContent = recommendation.description;

        const localTime = document.createElement("p");
        localTime.className = "result-time";

        const time = new Date().toLocaleTimeString("en-US", {
            timeZone: recommendation.timeZone,
            hour12: true,
            hour: "numeric",
            minute: "2-digit",
            second: "2-digit",
        });

        localTime.textContent = `Local time: ${time}`;

        content.append(category, name, description, localTime);
        card.append(image, content);
        resultsContainer.append(card);
    })
}

function clearResults() {
    searchInput.value = "";
    resultsContainer.replaceChildren();
    searchStatus.textContent = "Search for a place, country, beach, or temple to get started.";
}

searchForm.addEventListener("submit", async (event) => {
    event.preventDefault();

    const query = searchInput.value.trim().toLowerCase();

    if (!query) {
        resultsContainer.replaceChildren();
        searchStatus.textContent = "Enter a destination or keyword to search.";
        searchInput.focus();

        return;
    }

    searchStatus.textContent = "Searching recommendations...";

    try {
        const response = await fetch("travel_recommendation_api.json", {
            cache: "no-store",
        });

        if (!response.ok) {
            throw new Error(
                `Recommendation data could not be loaded (${response.status}).`,
            );
        }

        const data = await response.json();

        console.log("Loaded travel recommendations", data);

        const matches = filterRecommendations(createRecommendations(data), query);

        renderRecommendations(matches);

        searchStatus.textContent = matches.length
            ?
                `Found ${matches.length} recommendation${matches.length === 1 ? "" : "s"}.`
            :
                `No recommendations found for "${searchInput.value.trim()}".`;
    } catch (error) {
        resultsContainer.replaceChildren();

        if (error instanceof TypeError) {
            searchStatus.textContent = 
                Window.location.protocol === "file:"
                    ?
                        "Open this page through a local web server, such as VS Code Live Server, to load recommendation data."
                    :
                        "Could not reach the recommendation data. Make sure your local web server is running and travel_recommendation_api.json is availabel.";

            return;
        }
    }
});

resetButton.addEventListener("click", clearResults);