# Design System Strategy: The Celestial Horizon

## 1. Overview & Creative North Star: "The Celestial Horizon"
The North Star for this design system is **"The Celestial Horizon."** This concept moves away from the static, boxy layouts of traditional fintech and adopts an editorial, atmospheric approach. We are not just building a dashboard; we are creating a viewport into the financial cosmos. 

To break the "standard SaaS" look, we leverage **intentional depth and atmospheric perspective.** The interface should feel like a multi-layered glass cockpit. We achieve this through "Atmospheric Stacking"â€”using varying levels of transparency, blur, and tonal shifts rather than rigid lines. Asymmetry is encouraged in data visualization and hero areas to create a sense of movement and professional sophistication.

## 2. Colors & Atmospheric Layering
The palette is rooted in the deep void of space, using high-chroma accents to represent energy and volatility in the market.

### The "No-Line" Rule
**Explicit Instruction:** You are prohibited from using 1px solid borders to section off the UI. Containers must be defined by background shifts or tonal transitions. To separate the Order Book from the Trade History, use a shift from `surface` (#0B0E14) to `surface-container-low` (#10131A).

### Surface Hierarchy & Nesting
Treat the UI as physical layers of frosted material.
*   **Base Layer:** `surface` (#0B0E14) â€“ The infinite void.
*   **Section Layer:** `surface-container` (#161A21) â€“ Large functional areas.
*   **Interactive Layer:** `surface-container-high` (#1C2028) â€“ Cards and active modules.
*   **Floating Layer:** `surface-container-highest` (#22262F) â€“ Modals and pop-overs.

### The "Glass & Gradient" Rule
Standard flat colors lack the "soul" required for a premium trading experience. 
*   **Glassmorphism:** For floating panels, use `surface-variant` at 60% opacity with a `backdrop-filter: blur(12px)`. 
*   **Signature Textures:** Main CTAs (Buy/Sell) should not be flat. Use a subtle linear gradient from `primary` (#99F7FF) to `primary-container` (#00F1FE) at a 135-degree angle to simulate light hitting a crystalline surface.

## 3. Typography: Editorial Authority
We utilize a dual-typeface system to balance technical precision with premium aesthetics.

*   **Display & Headlines (Manrope):** Chosen for its modern, geometric structure. Use `display-lg` (3.5rem) for portfolio totals and `headline-sm` (1.5rem) for section titles. The wide tracking and high x-height convey stability and institutional "weight."
*   **Body & Data (Inter):** The workhorse for traders. Use `body-md` (0.875rem) for standard UI text. For high-density data tables, use `label-sm` (0.6875rem) with `medium` weights to ensure legibility during rapid market moves.
*   **Hierarchy Tip:** Use `on-surface-variant` (#A9ABB3) for secondary metadata to push it back in the visual field, allowing the `primary` (#99F7FF) price data to "pop" forward.

## 4. Elevation & Depth: Tonal Layering
We do not use shadows to mimic light bulbs; we use them to mimic glowing energy and atmospheric depth.

*   **The Layering Principle:** Instead of a shadow, place a `surface-container-lowest` card inside a `surface-container-low` section. The slight darkening of the "inner" layer creates a "recessed" look that feels more integrated than a floating shadow.
*   **Ambient Shadows:** For floating elements like tooltips, use a 24px blur with 6% opacity. The shadow color must be a tinted `secondary` (#BF81FF) rather than black, creating a "Supernova" glow effect.
*   **The "Ghost Border":** If a border is required for accessibility, use the `outline-variant` (#45484F) at **15% opacity**. It should be felt, not seen.
*   **Glow States:** Active input fields or "Live" indicators should use a `0 0 8px` outer glow using the `primary` (#99F7FF) token to simulate a self-illuminating display.

## 5. Components: Precision Engineered

### Buttons (The "Pulse" Variants)
*   **Primary:** Gradient of `primary` to `primary-dim`. `xl` roundedness (1.5rem). No border.
*   **Secondary:** `surface-container-highest` background with a `primary` "Ghost Border" (15% opacity).
*   **Tertiary:** Ghost button using `on-surface` text. No background until hover (then 8% opacity of `primary`).

### Data Cards & Lists
*   **No Dividers:** Forbid the use of horizontal lines. Separate assets using `spacing-4` (0.9rem) and a subtle background hover state shift to `surface-bright` (#282C36).
*   **Interactive States:** On hover, cards should subtly scale (1.02x) and increase their background opacity by 5%.

### Input Fields
*   **Structure:** `surface-container-low` background. `sm` roundedness (0.25rem).
*   **Focus State:** Transition the "Ghost Border" from 15% to 60% opacity using `primary-container`.

### Trading-Specific Components
*   **Price Tickers:** Use `error` (#FF716C) for sell-side and `primary` (#99F7FF) for buy-side. Use a "Glow Pulse" animation on the text when a price updates.
*   **Depth Charts:** Use semi-transparent area fills (`primary` at 20%) with a `px` width stroke on the leading edge for maximum clarity.

## 6. Doâ€™s and Donâ€™ts

### Do:
*   **Use Asymmetric Padding:** Give more room to the "top-left" of a container to guide the eye editorially.
*   **Embrace High Contrast:** Keep the background dark (`surface-dim`) and the data highlights bright (`primary`).
*   **Layer with Purpose:** Only use the `highest` surface container for the most critical user actions.

### Donâ€™t:
*   **Don't use 100% white (#FFFFFF):** It shatters the dark-mode immersion. Use `on-surface` (#ECEDF6) for maximum brightness.
*   **Don't use hard corners:** Even the densest data tables should use `sm` (0.25rem) rounding to maintain the "high-end SaaS" feel.
*   **Don't use standard drop shadows:** They look muddy on dark backgrounds. Use tonal shifts or low-opacity tinted glows.