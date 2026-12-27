=== Elementary Tabs – Responsive Tabs & Accordion for FSE ===
Contributors: elementaryagency
Tags: tabs, accordion, block, gutenberg, fse
Requires at least: 6.4
Tested up to: 7.2
Requires PHP: 7.4
Stable tag: 1.0.2
License: GPLv2 or later
License URI: https://www.gnu.org/licenses/gpl-2.0.html

Responsive Tabs and Accordion block for Gutenberg and FSE with independent Desktop, Tablet, and Mobile display modes.

== Description ==

**IMPORTANT — Discontinued & Moved to Elementary Blocks:** Standalone development of **Elementary Tabs** has ended. Active development continues in **[Elementary Blocks](https://wordpress.org/plugins/elementary-blocks/)** ([GitHub Repository](https://github.com/elementary-agency/elementary-blocks)).

To migrate without losing existing tabs, deactivate Elementary Tabs first, then install and activate Elementary Blocks — your existing elementary/tabs blocks are recognized automatically.

**Elementary Tabs** is a lightweight, zero-jQuery Gutenberg and Full Site Editing (FSE) block plugin that lets you display unrestricted `InnerBlocks` content as **Horizontal Tabs**, **Vertical Tabs**, or a **Collapsible Accordion** independently per device breakpoint.

= Key Features =

* **Per-Device Display Modes (D / T / M):** Switch seamlessly between Horizontal Tabs, Vertical Tabs, and Accordion across Desktop (`1025px+`), Tablet (`768px–1024px`), and Mobile (`0–767px`) with zero content duplication in the DOM.
* **Unrestricted InnerBlocks Content:** Insert headings, paragraphs, buttons, images, lists, galleries, or custom containers inside any tab item.
* **Mobile-First Accordion UX:** Start mobile accordions completely collapsed while keeping the first tab active on desktop, choose single or multiple open behavior, and customize left/right `+`, `×`, `−`, or chevron icons.
* **Zero External Dependencies:** Powered by a tiny (~4 KB) accessible Vanilla JS controller with full keyboard navigation (`Arrow`, `Home`, `End`) and optional URL `#hash` deep-linking.
* **FSE & Theme Native:** Supports Theme, Custom, and WordPress Default color palettes with alpha transparency, CSS custom properties, wide/full alignments, and native spacing controls.

= Source Code & Development =

Uncompiled ESNext/JSX and CSS source files along with `@wordpress/scripts` build instructions are publicly available on GitHub:
https://github.com/elementary-agency/elementary-tabs

== Installation ==

1. Upload the `elementary-tabs` folder to `/wp-content/plugins/` or install `elementary-tabs.zip` via **Plugins -> Add New Plugin -> Upload Plugin**.
2. Activate **Elementary Tabs** through the **Plugins** menu in WordPress.
3. Insert the **Elementary Tabs** block from the **Elementary** block category in the Block Editor or Site Editor.

== Changelog ==

= 1.0.2 =
* Discontinued standalone plugin: active development has moved to Elementary Blocks (https://wordpress.org/plugins/elementary-blocks/).
* Added migration guidance and Plugins screen notice directing users to Elementary Blocks (https://github.com/elementary-agency/elementary-blocks).

= 1.0.1 =
* Tested and verified compatibility with WordPress 7.2.
* Moved visual styling panels to the Block Inspector Styles tab while keeping responsive layout and behavior controls under Settings.
* Loaded full Theme, Custom, and WordPress Default color palettes in color controls.
* Enforced instance-scoped CSS specificity for tab and accordion trigger text colors across block themes and custom containers.
* Replaced deprecated `ButtonGroup` usage in editor device preview switcher with an accessible button group.

= 1.0.0 =
* Initial release with Desktop/Tablet/Mobile responsive Horizontal Tabs, Vertical Tabs, and Accordion switching.

== Upgrade Notice ==

= 1.0.2 =
Standalone development has ended. Active development continues as Elementary Blocks (https://wordpress.org/plugins/elementary-blocks/).
