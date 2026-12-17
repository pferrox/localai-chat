import * as oidc from 'openid-client';

const clientId = process.env.GOOGLE_CLIENT_ID;
const clientSecret = process.env.GOOGLE_CLIENT_SECRET;

const issuer = new URL('https://accounts.google.com');

export const config = await oidc.discovery(
    issuer,
    clientId,
    clientSecret
);

export const redirectUri = `${process.env.APP_ORIGIN}/auth/google/callback`;

export async function createAuthorizationUrl() {
    const codeVerifier = oidc.randomPKCECodeVerifier();
    const codeChallenge = await oidc.calculatePKCECodeChallenge(codeVerifier);

    const state = oidc.randomState();
    const nonce = oidc.randomNonce();

    const url = oidc.buildAuthorizationUrl(config, {
        redirect_uri: redirectUri,
        scope: 'openid email profile',
        response_type: 'code',
        code_challenge: codeChallenge,
        code_challenge_method: 'S256',
        state,
        nonce
    });

    return {
        url,
        codeVerifier,
        state,
        nonce
    };
}

export async function authenticateCallback(
    callbackUrl,
    sessionData
) {
    const tokens = await oidc.authorizationCodeGrant(
        config,
        callbackUrl,
        {
            pkceCodeVerifier: sessionData.codeVerifier,
            expectedState: sessionData.state,
            expectedNonce: sessionData.nonce
        }
    );

    const claims = tokens.claims();

    return claims;
}