import "./sequence-ppd.css";
import posthog from "./analytics";
import { primeExponentials } from "extra-bigint";
import { compile, bignumber } from "mathjs";

const MAX_ITERATIONS = 6;
const MAX_VALUE = 1_000_000_000n;

type PrimeFactor = {
    prime: bigint;
    exponent: bigint;
    primitive: boolean;
};

type Iterate = {
    value: bigint;
    factors: PrimeFactor[];
};

const el = (id: string) => document.getElementById(id)!;
const slider = el("iteration-slider") as HTMLInputElement;
const mapInput = el("map") as HTMLInputElement;

let sequence: Iterate[] = [];

function generateSequence(map: string): Iterate[] {
    const f = compile(map);
    const seen = new Set<bigint>();
    const result: Iterate[] = [];
    let x = 0n;

    for (let n = 1; n <= MAX_ITERATIONS; n++) {
        x = BigInt(f.evaluate({ x: bignumber(x.toString()) }).toFixed());
        const absX = x < 0n ? -x : x;

        if (absX > MAX_VALUE) break;

        const factors = absX <= 1n ? [] : primeExponentials(absX)
            .map(([prime, exponent]) => {
                const primitive = !seen.has(prime);
                seen.add(prime);
                return { prime, exponent, primitive };
            });

        result.push({ value: x, factors });
    }

    return result;
}

function formatFactors(term: Iterate): string {
    if (term.value === 0n) return "<em>Zero has no prime factorization</em>";
    if (!term.factors.length) return "<em>No prime factors</em>";

    const factors = term.factors.map(({ prime, exponent, primitive }) => {
        const power = exponent === 1n ? "" : `<sup>${exponent}</sup>`;
        const style = primitive ? "primitive" : "previous";
        return `<span class="factor ${style}">${prime}${power}</span>`;
    }).join(" × ");

    return term.value < 0n ? `−1 × ${factors}` : factors;
}

function renderSequence(n: number): void {
    const current = sequence[n - 1];
    const history = sequence.slice(0, n);
    const zsigmondy: number[] = [];

    el("iteration").textContent = String(n);
    el("current-value").textContent = String(current.value);
    el("current-factors").innerHTML = formatFactors(current);

    el("primitive-status").textContent = current.value === 0n
        ? "The iterate is zero."
        : current.factors.some(f => f.primitive)
            ? "A new prime appears."
            : "No new prime appears.";

    el("sequence-history").innerHTML = history.map((term, i) => {
        if (term.value !== 0n && !term.factors.some(f => f.primitive))
            zsigmondy.push(i + 1);

        return `<div class="sequence-row">
                    <span>n = ${i + 1}</span>
                    <span>${term.value}</span>
                    <span>${formatFactors(term)}</span>
                </div>`;
    }).join("");

    el("zsigmondy-set").textContent = `Zsigmondy set so far: {${zsigmondy.join(", ")}}`;
}

el("generate-sequence").addEventListener("click", () => {
    posthog.capture("ppd_sequence_generated", {
        map: mapInput.value
    });

    try {
        const generated = generateSequence(mapInput.value);
        if (!generated.length) throw new Error("The iterates are too large.");

        sequence = generated;
        slider.max = String(sequence.length);
        slider.value = "1";
        renderSequence(1);
    } catch (error) {
        alert(String(error));
    }
});

slider.addEventListener("input", () => {
    if (sequence.length) renderSequence(Number(slider.value));
});

slider.addEventListener("change", () => {
    if (sequence.length) {
        posthog.capture("ppd_slider_changed", {
            iteration: Number(slider.value)
        });
    }
});