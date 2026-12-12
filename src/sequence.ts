import { compile } from "mathjs";

function generateSequence(): void {
    const functionInput = document.getElementById("function") as HTMLInputElement;
    const startingInput = document.getElementById("starting-point") as HTMLInputElement;
    const output = document.getElementById("sequence") as HTMLOListElement;

    const expression: string = functionInput.value;
    let x: number = Number(startingInput.value);

    output.innerHTML = "";

    try {
        const f = compile(expression);

        for (let n = 1; n <= 10; n++) {
            x = f.evaluate({ x });

            if (typeof x !== "number" || !Number.isFinite(x)) {
                throw new Error("Result is not a finite real number.");
            }

            const item = document.createElement("li");
            item.textContent = String(x);
            output.appendChild(item);
        }
    } catch (error) {
        output.textContent = `This sequence contains iterates of more than 308 digits!
            Try changing some parameters to see what's possible :) `;
    }
}

document.getElementById("generate")!.addEventListener("click", generateSequence);