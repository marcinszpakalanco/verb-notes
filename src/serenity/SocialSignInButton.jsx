import React from 'react';
import { Button as AriaButton } from 'react-aria-components';
import { ProgressCircle } from './ProgressCircle.jsx';
import { MediaIcon } from '../verb/MediaIcon.jsx';

const cx = (...a) => a.filter(Boolean).join(' ');

// Serenity SocialSignInButton over the React Aria Button (get_component "SocialSignInButton"): provider, variant, isSquare, isPending, isDisabled.
// One size, 48 px, filling its container. The provider mark stays while pending; the label gives way to ProgressCircle (Feedback/Pending).
// Hover Feedback/Hover, press Feedback/Press, focus ring Focus/Neutral on keyboard focus only.
export function SocialSignInButton({ provider = 'google', variant = 'solid', isSquare = false, isPending = false, className, children, ...props }) {
  return (
    <AriaButton
      {...props}
      isPending={isPending}
      className={({ isFocusVisible }) =>
        cx('srn-social-button', `srn-social-button--${variant}`, isSquare && 'srn-social-button--square', 'text-label-medium', 'motion-feedback-press', isFocusVisible && 'effect-focus-neutral', className)
      }
    >
      <MediaIcon name={provider} />
      <span className="motion-feedback-pending">
        <span data-motion-part="label" className="srn-button-label">{children}</span>
        <span data-motion-part="spinner"><ProgressCircle label={`${children}, pending`} isHidden={!isPending} /></span>
      </span>
    </AriaButton>
  );
}
