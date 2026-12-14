
import { primeExponentials } from "extra-bigint";
import posthog from "./analytics";

const MAX_VALUE = 1_000_000_000_000n;

const firstInput = document.getElementById("number-input") as HTMLInputElement;
const secondInput = document.getElementById("compare-input") as HTMLInputElement;
const output = document.getElementById("factorization-result")!;

function formatFactors(
    factors: [bigint, bigint][],
    previous = new Set<bigint>(),
    compare = false
): string {
    return factors.map(([prime, exponent]) => {
        const power = exponent === 1n ? "" : `<sup>${exponent}</sup>`;

        const style = compare
            ? previous.has(prime) ? "previous" : "primitive"
            : "";

        return `<span class="${style}">${prime}${power}</span>`;
    }).join(" × ");
}

function parseNumber(value: string): bigint {
    const n = BigInt(value);

    if (n < 2n || n > MAX_VALUE) {
        throw new Error("Enter an integer between 2 and 1 trillion.");
    }

    return n;
}

function generateFactorization(): void {
    posthog.capture("factorization_requested", {
        number: firstInput.value,
        comparison: secondInput.value
    });

    try {
        const a = parseNumber(firstInput.value);
        const first = [...primeExponentials(a)];

        output.innerHTML = `<p>${a} = ${formatFactors(first)}</p>`;

        if (!secondInput.value.trim()) return;

        const b = parseNumber(secondInput.value);
        const second = [...primeExponentials(b)];

        const previous = new Set(first.map(([prime]) => prime));
        const newPrimes = second
            .map(([prime]) => prime)
            .filter(prime => !previous.has(prime));

        output.innerHTML += `
            <p>${b} = ${formatFactors(second, previous, true)}</p>
            <p>New primes: ${newPrimes.join(", ") || "None"}</p>
        `;

    } catch (error) {
        output.textContent = String(error);
    }
}

document.getElementById("factorize")!
    .addEventListener("click", generateFactorization);

document.querySelectorAll<HTMLButtonElement>("[data-number]")
    .forEach(button => {
        button.addEventListener("click", () => {
            firstInput.value = button.dataset.number!;
            secondInput.value = button.dataset.compare || "";

            posthog.capture("factorization_preset_selected", {
                number: firstInput.value,
                comparison: secondInput.value
            });

            generateFactorization();
        });
    });
