import React, { useEffect, useRef, useState } from 'react';
import { Heading, Link } from 'react-aria-components';
import { LogoJewel } from '../verb/Logo.jsx';
import { SocialSignInButton } from '../serenity/SocialSignInButton.jsx';
import collageDesktop from '../assets/login-collage-desktop.png';
import collageTouch from '../assets/login-collage-touch.png';
import appShot from '../assets/login-app-screenshot.png';

// 1. Log in (Figma 1.0 Log in, 1.1 Account without access).
// Continue with Google is the only way in. While Google signs the person in, the button is pending (Feedback/Pending);
// then the person goes on to Onboarding (section 2). A Google account outside the workspace gets 1.1, whose button
// opens the Google account picker again and brings the person back to Log in.
const COPY = {
  default: {
    title: <>Your team&apos;s notes, <br className="vn-login-break" />all in one place</>,
    text: 'Write in markdown, mention teammates and share folders with the right people. Sign in with your Google account.',
    action: 'Continue with Google',
    next: 'onboarding',
  },
  'no-access': {
    title: <>No access for <br />this account</>,
    text: "Verb Notes is open to your team's workspace. Sign in with another account or ask your admin for access.",
    action: 'Use another account',
    next: 'login',
  },
};

const SIGN_IN_TIME = 1600; // how long the prototype shows Google signing in; a stand-in for the real round trip, not a motion value

export function LogIn({ go, variant = 'default', isSigningIn = false }) {
  const copy = COPY[variant];
  const [pending, setPending] = useState(isSigningIn);
  const timer = useRef();
  useEffect(() => () => clearTimeout(timer.current), []);
  const signIn = () => {
    setPending(true);
    timer.current = setTimeout(() => { setPending(false); go(copy.next); }, SIGN_IN_TIME);
  };

  return (
    <main className="vn-login motion-enter-fade">
      <header className="vn-login-header">
        <LogoJewel />
      </header>
      <div className="vn-login-cover" aria-hidden="true">
        <img className="vn-login-cover-bg vn-login-cover-bg--desktop" src={collageDesktop} alt="" />
        <img className="vn-login-cover-bg vn-login-cover-bg--touch" src={collageTouch} alt="" />
        <img className="vn-login-cover-app" src={appShot} alt="" />
        <span className="vn-login-cover-fade" />
      </div>
      <section className="vn-login-content" aria-labelledby="vn-login-title">
        <div className="vn-login-intro">
          <Heading level={1} id="vn-login-title" className="vn-login-title text-title-small">{copy.title}</Heading>
          <p className="vn-login-text text-body-large">{copy.text}</p>
        </div>
        <div className="vn-login-actions">
          <SocialSignInButton provider="google" isPending={pending} onPress={signIn}>{copy.action}</SocialSignInButton>
          <p className="vn-login-legal text-body-small">
            By continuing, you agree to our{' '}
            <Link className={({ isFocusVisible }) => `vn-login-legal-link${isFocusVisible ? ' effect-focus-neutral' : ''}`} href="https://notes.verb.com/terms" target="_blank" rel="noreferrer">Terms and privacy</Link>.
          </p>
        </div>
      </section>
    </main>
  );
}
