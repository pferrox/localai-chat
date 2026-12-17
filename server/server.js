import 'dotenv/config';

import express from 'express';
import session from 'express-session';

import {
    createAuthorizationUrl,
    authenticateCallback
} from './auth.js';

function requireAuth(req, res, next) {
    if (!req.session.user) {
        return res.status(401).json({
            error: 'Unauthorized'
         });
    }

    next();
}

const app = express();

// middlewares
app.use(express.json());

// session management
app.use(session({
    secret: process.env.SESSION_SECRET,
    resave: false,
    saveUninitialized: false,
    cookie: {
        httpOnly: true,
        secure: false,
        sameSite: 'lax',
        maxAge: 1000 * 60 * 60 * 24
    }
}));

// static files
app.use(express.static('public'));

// auth routes
app.get('/auth/google', async (req, res) => {
    const auth = await createAuthorizationUrl();

    req.session.oauth = {
        codeVerifier: auth.codeVerifier,
        state: auth.state,
        nonce: auth.nonce
    };

    res.redirect(auth.url.href);
});

app.get('/auth/google/callback', async (req, res) => {
    try {
        if (!req.session.oauth) return res.status(400).send('Invalid OAuth session');

        const claims = await authenticateCallback(
            new URL(req.originalUrl, process.env.APP_ORIGIN),
            req.session.oauth
        );

        if (!claims.sub) return res.status(401).send('Invalid identity');

        const user = {
            id: claims.sub,
            email: claims.email,
            name: claims.name,
            picture: claims.picture
        };

        req.session.regenerate((err) => {
            if (err) return res.status(500).send('Error while creating session');

            req.session.user = user;

            req.session.save((err) => {
                if (err) return res.status(500).send('Error while saving session');

                res.redirect('/chat.html');
            });
        });
    } catch (error) {
        console.log('Error in authentication: '+error);
        res.status(401).send('Error in authentication');
    }
});

app.get('/auth/me', (req,res) => {
    if (!req.session.user) return res.status(401).json({authenticated: false});

    res.json({
        authenticated: true,
        user: req.session.user
    });
});

app.post('/auth/logout', (req,res) => {
    req.session.destroy((err) => {
        if (err) return res.status(500).json({ error: 'Logout failed' });

        res.clearCookie('connect.sid');
        res.json({ success: true });
    });
});

// protected routes
app.post('/api/generate', requireAuth, async (req,res) => {
    const { prompt } = req.body;

    if (typeof prompt !== 'string' || !prompt.trim()) {
        return res.status(400).json({
            error: 'Invalid prompt'
        });
    }
    try {
        const response = await fetch('http://192.168.0.7:11434/api/generate', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                model: 'qwen2.5:1.5b',
                prompt: req.body.prompt,
                stream: false
            })
        });

        if (!response.ok) {
            return res.status(502).json({
                error: 'Ollama request failed'
            });
        }

        const result = await response.json();

        res.json(result);
    } catch (error) {
        console.error(error);

        res.status(502).json({
            error: 'Unable to reach Ollama'
        });
    }
});

app.listen(3000, () => {
    console.log('Server running on http://localhost:3000')
})