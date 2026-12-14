import posthog from "./analytics";

const journals = document.querySelectorAll<HTMLTextAreaElement>(
    ".notepad textarea"
);

journals.forEach(journal => {
    // Restore saved journal entry
    journal.value = localStorage.getItem(journal.id) ?? "";

    // Save locally whenever the user types
    journal.addEventListener("input", () => {
        localStorage.setItem(journal.id, journal.value);
    });

    // Submit journal entry to PostHog
    const button = document.createElement("button");
    button.textContent = "Save Journal";

    button.addEventListener("click", () => {
        if (!journal.value.trim()) return;

        posthog.capture("journal_submitted", {
            section: journal.id,
            response: journal.value
        });

        button.textContent = "Submitted";
    });

    journal.addEventListener("input", () => {
        button.textContent = "Save Journal";
    });

    journal.after(button);
});