const googleButton = document.querySelector('.google-button');
const githubButton = document.querySelector('.github-button');

googleButton.addEventListener('click', () => {
    window.location.href = '/auth/google';
});

githubButton.addEventListener('click', () => {
    window.location.href = '/auth/github';
});