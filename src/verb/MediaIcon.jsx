import React from 'react';
import google from '../assets/google-mark.svg';

// Serenity "icon: media" (Figma 8270:91278): the mark of a service in its own colours, never tokenised (chapter 10 § Logos & flags).
// Decorative next to a label, so it carries no alternative text.
const MARKS = { google };

export function MediaIcon({ name = 'google' }) {
  return <img className="vn-media-icon" src={MARKS[name]} alt="" aria-hidden="true" />;
}
