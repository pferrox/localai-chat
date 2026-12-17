import { checkAuthentication } from "./util/authUtil.js";

const form = document.getElementById("sentence");
const responseArea = document.getElementById("response");

async function sendPrompt(event) {
    event.preventDefault();

    const authenticated = await checkAuthentication();

    if (!authenticated) return;

    const modelRequest = {
        model: 'qwen2.5:1.5b',
        prompt: document.getElementById('prompt').value,
        stream: false
    }

    try {
        const response = await fetch("/api/generate", {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(modelRequest)
        });

        if (!response.ok) {
            throw new Error(`Error: ${response.status} ${response.statusText}`);
        }

        const result = await response.json();

        responseArea.textContent = `${result.response}`;
    } catch (error) {
        console.error(`Error while generating response: ${error.message}`);
    }
}
const authenticated = await checkAuthentication();

if (authenticated) {
    form.addEventListener('submit', sendPrompt);
}