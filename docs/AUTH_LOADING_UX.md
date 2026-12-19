# Authentication loading experience

Robotics pauses interaction while it checks its local session and, when needed, completes the silent broker sign-in started from Pioneer Clubs. The page stays visible behind a dim layer so the transition has context, but the page is inert until the check finishes. A centered school-color orbit and plain status text show what is happening. A short reveal delay avoids a spinner flash on fast checks. When someone explicitly presses **Sign in** or **Use another account**, the sign-in card appears immediately, before navigation begins.

## Five design references

| Design site | Useful pattern | What Robotics uses |
| --- | --- | --- |
| [IBM Carbon](https://www.carbondesignsystem.com/building-blocks/core/components/loading/guidelines) | A centered large indicator and semi-transparent full-screen overlay when the whole page is unavailable. | A viewport overlay blocks the entire page during authentication. |
| [GitHub Primer](https://primer.style/product/ui-patterns/loading/) | Avoid flashing a spinner for sub-second background work; show immediate feedback for a user action and explain failure. | Automatic checks use a 250 ms reveal delay. Explicit sign-in shows its card immediately and offers Retry if navigation stalls. |
| [Atlassian Design](https://atlassian.design/components/progress-bar/usage) | Use a spinner for short, unknown waits and a progress bar only when progress can be measured. | An orbit spinner avoids a misleading percentage for OIDC redirects. |
| [Material Design 3](https://m3.material.io/components/) | Use a loading indicator for short waits. | A compact centered indicator fits the brief account transition. |
| [Shopify Polaris](https://shopify.dev/docs/api/app-home/latest/web-components/feedback-and-status-indicators/spinner) | Pair a page-size spinner with an accessible description of the pending work. | Visible status text and a polite screen-reader announcement explain the check. |

The underlying site uses the HTML [`inert` attribute](https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Global_attributes/inert), which removes its controls from keyboard focus and pointer interaction. Site-wide keyboard shortcuts are also paused. The spinner is decorative and stops animating when the user prefers reduced motion.

The session request has an eight-second deadline. If it fails, the overlay clears and the public site remains usable; protected Team and editor routes still enforce authentication on the server. During a silent broker redirect, the gate stays up until the browser leaves Robotics. On return, the gate reappears until the new local session is confirmed. A status update announces completion or failure to screen readers.

Other action feedback follows the same principle: the editor shows and disables its sign-out button while the request runs, Team edits confirm what changed and that browser-local changes are not shared, and the online arcade distinguishes connecting from a lost connection and offers Retry.
