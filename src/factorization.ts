import { primeExponentials } from "extra-bigint";
import posthog from "./analytics";


// Update Window interface
declare global {
    interface Window {
        MathJax: {
            typesetPromise: (elements: HTMLElement[]) => Promise<void>;
            typesetClear: (elements: HTMLElement[]) => void;
        };
    }
}

function primeFactorization(n: bigint): string {
    const factors = primeExponentials(n);
    return factors.map(([prime, exponent]) => {
        if (exponent === 1n) {
            return String(prime);
        }
        return `${prime}^{${exponent}}`;
    }).join(" \\times ");
}

async function generateFactorization(): Promise<void> {
    const input = document.getElementById("number-input") as HTMLInputElement;
    const output = document.getElementById("factorization-result") as HTMLParagraphElement;

    // Track interaction
    posthog.capture("factorization_requested", {
        number: input.value
    });

    try {
        window.MathJax.typesetClear([output]);
        const n = BigInt(input.value);

        if (n < 2n) {
            output.textContent = "Please enter an integer greater than 1.";
            return;
        }

        if (n > 1_000_000_000_000n) {
            output.textContent = "Try a number no larger than 1 trillion!";
            return;
        }

        output.textContent = `$${n} = ${primeFactorization(n)}$`;
        await window.MathJax.typesetPromise([output]);

    } catch (error) {
        console.error(error);
        output.textContent = "Unable to factorize this number.";
    }
}

document.getElementById("factorize")!.addEventListener("click", generateFactorization);