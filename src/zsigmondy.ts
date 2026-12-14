
import posthog from "./analytics";

const el = (id: string) => document.getElementById(id)!;

const MAX_ITERATIONS = 6;

let x = 0;
let n = 0;

function nextIterate(): void {
    if (n >= MAX_ITERATIONS) return;

    const previous = x;
    x = x ** 2 - 2;
    n++;

    const factorization = x < 0 ? "−1 × 2" : "2";
    const newPrimes = n === 1 ? "2" : "None";
    const style = n === 1 ? "primitive" : "previous";

    el("zsigmondy-history").insertAdjacentHTML("beforeend", `
        <tr class="${n > 1 ? "exceptional" : ""}">
            <td>${n}</td>
            <td>(${previous})² − 2 = ${x}</td>
            <td>${factorization}</td>
            <td class="${style}">${newPrimes}</td>
        </tr>
    `);

    if (n === 1) {
        el("zsigmondy-prompt").textContent =
            "Will the next iterate introduce a new prime?";
    } else if (n === 2) {
        el("zsigmondy-prompt").textContent =
            "The prime 2 has already appeared. What happens next?";
    } else {
        el("zsigmondy-prompt").textContent =
            "Notice the sequence seems stuck. (It has reached a fixed point). Will we ever get a PPD again?";

        el("zsigmondy-question").hidden = false;
    }

    el("zsigmondy-next").toggleAttribute("disabled", n >= MAX_ITERATIONS);

    posthog.capture("zsigmondy_iterate_revealed", {
        iteration: n,
        value: x
    });
}

function reset(): void {
    x = 0;
    n = 0;

    el("zsigmondy-history").innerHTML = "";
    el("zsigmondy-question").hidden = true;
    el("zsigmondy-explanation").hidden = true;
    el("zsigmondy-next").removeAttribute("disabled");

    el("zsigmondy-prompt").textContent =
        "What will the first iterate be?";
}

el("zsigmondy-next").addEventListener("click", nextIterate);

el("zsigmondy-reset").addEventListener("click", () => {
    reset();
    posthog.capture("zsigmondy_example_reset");
});

el("zsigmondy-reveal").addEventListener("click", () => {
    el("zsigmondy-explanation").hidden = false;

    posthog.capture("zsigmondy_explanation_revealed", {
        iteration: n
    });
});

reset();
