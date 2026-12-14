import "./sequence-ppd.css";
import posthog from "./analytics";
import { primeExponentials } from "extra-bigint";
import { compile, bignumber } from "mathjs";

const MAX_ITERATIONS = 8;
const MAX_VALUE = 100_000_000_000n;

type PrimeFactor = {
    prime: bigint;
    exponent: bigint;
    primitive: boolean;
    firstSeen: number;
};

type Iterate = {
    value: bigint;
    factors: PrimeFactor[];
};

const el = (id: string) => document.getElementById(id)!;
const slider = el("iteration-slider") as HTMLInputElement;
const mapInput = el("map") as HTMLInputElement;

let sequence: Iterate[] = [];
let activeMap = "";

function generateSequence(map: string): Iterate[] {
    const f = compile(map);
    const seen = new Map<bigint, number>();
    const result: Iterate[] = [];
    let x = 0n;

    for (let n = 1; n <= MAX_ITERATIONS; n++) {
        const next = f.evaluate({ x: bignumber(x.toString()) });

        x = BigInt(next.toFixed());
        const absX = x < 0n ? -x : x;

        if (absX > MAX_VALUE) break;

        const factors = absX <= 1n ? [] : primeExponentials(absX)
            .map(([prime, exponent]) => {
                const primitive = !seen.has(prime);

                if (primitive) seen.set(prime, n);

                return {
                    prime,
                    exponent,
                    primitive,
                    firstSeen: seen.get(prime)!
                };
            });

        result.push({ value: x, factors });
    }

    return result;
}

function formatFactors(term: Iterate): string {
    if (term.value === 0n) return "<em>No prime factorization</em>";
    if (!term.factors.length) return "<em>No prime factors</em>";

    const factors = term.factors.map(factor => {
        const { prime, exponent, primitive, firstSeen } = factor;

        const power = exponent === 1n ? "" : `<sup>${exponent}</sup>`;
        const style = primitive ? "primitive" : "previous";

        return `<span class="factor ${style}"
                    title="First appeared at n = ${firstSeen}">
                    ${prime}${power}
                </span>`;
    }).join(" × ");

    return term.value < 0n ? `−1 × ${factors}` : factors;
}

function canPredict(n: number): boolean {
    return n < sequence.length;
}

function renderSequence(n: number): void {
    const current = sequence[n - 1];
    const history = sequence.slice(0, n);

    const newPrimes = current.factors
        .filter(factor => factor.primitive)
        .map(factor => factor.prime);

    el("iteration").textContent = String(n);
    el("current-value").textContent = String(current.value);
    el("current-factors").innerHTML = formatFactors(current);

    el("primitive-status").textContent = current.value === 0n
        ? "Zero has no prime factorization."
        : newPrimes.length
            ? `New primes: ${newPrimes.join(", ")}`
            : "No new primes!";

    el("sequence-history").innerHTML = history.map((term, i) => {
        const exceptional = term.value !== 0n &&
            !term.factors.some(f => f.primitive);

        return `<div class="sequence-row ${exceptional ? "exceptional" : ""}">
                    <span>n = ${i + 1}</span>
                    <span>${term.value}</span>
                    <span>${formatFactors(term)}</span>
                </div>`;
    }).join("");

    el("prediction-result").textContent = "";
    el("predict-new").toggleAttribute("disabled", !canPredict(n));
    el("predict-none").toggleAttribute("disabled", !canPredict(n));
}

function loadSequence(): void {
    try {
        const generated = generateSequence(mapInput.value);

        if (!generated.length) {
            throw new Error("Try a map with smaller integer iterates.");
        }

        sequence = generated;
        activeMap = mapInput.value;

        slider.max = String(sequence.length);
        slider.value = "1";

        renderSequence(1);

        posthog.capture("ppd_sequence_generated", {
            map: activeMap
        });

    } catch (error) {
        alert(String(error));
    }
}

function predict(hasNewPrime: boolean): void {
    const n = Number(slider.value);

    if (!canPredict(n)) return;

    const actual = sequence[n].factors.some(f => f.primitive);
    const correct = actual === hasNewPrime;

    slider.value = String(n + 1);
    renderSequence(n + 1);

    el("prediction-result").textContent = correct
        ? "Correct! Look at the prime factorization."
        : "Not quite! Compare the primes with the earlier iterates.";

    posthog.capture("ppd_prediction", {
        map: activeMap,
        iteration: n + 1,
        prediction: hasNewPrime,
        actual,
        correct
    });
}

mapInput.addEventListener("change", loadSequence);

el("predict-new").addEventListener("click", () => predict(true));
el("predict-none").addEventListener("click", () => predict(false));

slider.addEventListener("input", () => {
    if (sequence.length) renderSequence(Number(slider.value));
});

slider.addEventListener("change", () => {
    if (sequence.length) {
        posthog.capture("ppd_slider_changed", {
            map: activeMap,
            iteration: Number(slider.value)
        });
    }
});

document.querySelectorAll<HTMLButtonElement>("[data-map]")
    .forEach(button => {
        button.addEventListener("click", () => {
            mapInput.value = button.dataset.map!;

            posthog.capture("ppd_preset_selected", {
                map: mapInput.value
            });

            loadSequence();
        });
    });

loadSequence();