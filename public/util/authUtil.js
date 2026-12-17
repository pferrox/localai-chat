export async function checkAuthentication() {
    try {
        const authResponse = await fetch('/auth/me');

        if (authResponse.status === 401) {
            window.location.href = '/login.html';
            return false;
        }

        if (!authResponse.ok) {
            throw new Error(`Authentication error: ${authResponse.status}`);
        }

        return true
    } catch(error) {
        console.error(error);
        return false;
    }
}