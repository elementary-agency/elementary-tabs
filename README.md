> [!IMPORTANT]
> **Obsolete — Continued as Elementary Blocks:** Standalone development of **Elementary Tabs** has ended. Active development continues in **[Elementary Blocks](https://wordpress.org/plugins/elementary-blocks/)**.
> - **WordPress.org:** https://wordpress.org/plugins/elementary-blocks/
> - **GitHub:** https://github.com/elementary-agency/elementary-blocks (`https://github.com/elementary-agency/elementary-blocks.git`)

# Elementary Tabs – Responsive Tabs & Accordion for WordPress FSE

Lightweight, FSE-native WordPress Gutenberg block plugin providing unrestricted **InnerBlocks** tabs that seamlessly transform between **Horizontal Tabs**, **Vertical Tabs**, and **Accordion** per device breakpoint without duplicating DOM content.

## Key Features

- **Independent Breakpoint Modes:** Configure `Horizontal Tabs`, `Vertical Tabs`, or `Accordion` separately for Desktop (`1025px+`), Tablet (`768–1024px`), and Mobile (`0–767px`).
- **Dual-Trigger Single-Content DOM:** Renders inner block content only once on the server while keeping CLS and initial-load flash at zero.
- **Smart Initial States:** Keep Tab 1 active on desktop while starting all accordion items collapsed on mobile.
- **Zero External Libraries:** Accessible WAI-ARIA tabs and smooth CSS grid-row accordion transitions powered by ~2 KB of standalone JavaScript.

## Development & Packaging

    npm install
    npm start       # Watch mode for local development
    npm run build   # Compile production assets
    npm run package # Build & generate clean elementary-tabs.zip

## Author

Developed and maintained by **Elementary Agency** (https://elementary.com.tr).

## License

Released under the GPL-2.0-or-later license.