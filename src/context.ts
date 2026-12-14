import "./context.css";
import posthog from "./analytics";

const popup = document.getElementById("context-popup")!;

document.querySelectorAll<HTMLButtonElement>(".context-word")
    .forEach(button => {
        button.addEventListener("click", async () => {
            const article = button.dataset.wiki!;

            popup.textContent = "Loading...";
            popup.showPopover();

            const rect = button.getBoundingClientRect();

            popup.style.top = `${rect.bottom + 8}px`;
            popup.style.left = `${Math.max(8, Math.min(
                rect.left, window.innerWidth - popup.offsetWidth - 8
            ))}px`;

            posthog.capture("prerequisite_opened", {
                article
            });

            try {
                const url = "https://en.wikipedia.org/w/api.php?" +
                    new URLSearchParams({
                        action: "query",
                        prop: "extracts",
                        exintro: "1",
                        explaintext: "1",
                        exsentences: "2",
                        redirects: "1",
                        titles: article,
                        format: "json",
                        origin: "*"
                    });

                const response = await fetch(url);
                const data = await response.json();
                const page = Object.values(data.query.pages)[0] as {
                    title: string;
                    extract: string;
                };

                const title = document.createElement("strong");
                title.textContent = page.title;

                const description = document.createElement("p");
                description.textContent = page.extract;

                const link = document.createElement("a");
                link.href = `https://en.wikipedia.org/wiki/${article}`;
                link.target = "_blank";
                link.rel = "noopener noreferrer";
                link.textContent = "Read more on Wikipedia";

                const credit = document.createElement("small");
                credit.textContent = "Wikipedia contributors · CC BY-SA";

                popup.replaceChildren(title, description, link, credit);

            } catch {
                popup.textContent = "Unable to load Wikipedia.";
            }
        });
    });