
import { compile } from "mathjs";
import posthog from "./analytics";

const MAX_ITERATIONS = 10;

const functionInput = document.getElementById("function") as HTMLInputElement;
const startingInput = document.getElementById("starting-point") as HTMLInputElement;
const output = document.getElementById("sequence") as HTMLOListElement;
const nextButton = document.getElementById("next-iterate") as HTMLButtonElement;

let expression = "";
let x = 0;
let n = 0;

function resetSequence(): void {
    expression = functionInput.value;
    x = Number(startingInput.value);
    n = 0;

    output.innerHTML = "";
    nextButton.disabled = false;
}

function nextIterate(): void {
    if (n >= MAX_ITERATIONS) return;

    try {
        const previous = x;
        const f = compile(expression);
        const next = f.evaluate({ x });

        if (typeof next !== "number" || !Number.isFinite(next)) {
            throw new Error("Result is not a finite real number.");
        }

        x = next;
        n++;

        const item = document.createElement("li");
        item.textContent = `f(${previous}) = ${x}`;
        output.appendChild(item);

        posthog.capture("sequence_iterate_revealed", {
            map: expression,
            iteration: n,
            value: x
        });

        nextButton.disabled = n >= MAX_ITERATIONS;

    } catch (error) {
        const item = document.createElement("li");
        item.textContent = "This iterate has more than 309 digits! Unfortunately, we cannot display it.";
        output.appendChild(item);

        nextButton.disabled = true;
    }
}

function generateSequence(): void {
    resetSequence();

    posthog.capture("sequence_generated", {
        map: expression,
        starting_point: Number.isFinite(x) ? x : null
    });

    while (n < MAX_ITERATIONS && !nextButton.disabled) {
        nextIterate();
    }
}

document.getElementById("generate")!
    .addEventListener("click", generateSequence);

nextButton.addEventListener("click", nextIterate);

document.getElementById("reset-sequence")!
    .addEventListener("click", resetSequence);

functionInput.addEventListener("input", resetSequence);
startingInput.addEventListener("input", resetSequence);

document.querySelectorAll<HTMLButtonElement>("[data-function]")
    .forEach(button => {
        button.addEventListener("click", () => {
            functionInput.value = button.dataset.function!;
            resetSequence();

            posthog.capture("sequence_preset_selected", {
                map: functionInput.value
            });
        });
    });

resetSequence();
