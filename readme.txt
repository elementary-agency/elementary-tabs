=== Elementary Tabs – Responsive Tabs & Accordion for FSE ===
Contributors: elementaryagency
Tags: tabs, accordion, block, gutenberg, fse
Requires at least: 6.4
Tested up to: 7.1
Requires PHP: 7.4
Stable tag: 1.0.0
License: GPLv2 or later
License URI: https://www.gnu.org/licenses/gpl-2.0.html

Responsive Tabs and Accordion block for Gutenberg and FSE with independent Desktop, Tablet, and Mobile display modes.

== Description ==

**Elementary Tabs** is a lightweight, zero-jQuery Gutenberg and Full Site Editing (FSE) block plugin that lets you display unrestricted `InnerBlocks` content as **Horizontal Tabs**, **Vertical Tabs**, or a **Collapsible Accordion** independently per device breakpoint.

= Key Features =

* **Per-Device Display Modes (D / T / M):** Switch seamlessly between Horizontal Tabs, Vertical Tabs, and Accordion across Desktop (`1025px+`), Tablet (`768px–1024px`), and Mobile (`0–767px`) with zero content duplication in the DOM.
* **Unrestricted InnerBlocks Content:** Insert headings, paragraphs, buttons, images, lists, galleries, or custom containers inside any tab item.
* **Mobile-First Accordion UX:** Start mobile accordions completely collapsed while keeping the first tab active on desktop, choose single or multiple open behavior, and customize left/right `+`, `×`, `−`, or chevron icons.
* **Zero External Dependencies:** Powered by a tiny (~2 KB) accessible Vanilla JS controller with full keyboard navigation (`Arrow`, `Home`, `End`) and optional URL `#hash` deep-linking.
* **FSE & Theme Native:** Supports WordPress theme color palettes, CSS custom properties, wide/full alignments, and native spacing controls.

== Installation ==

1. Upload the `elementary-tabs` folder to `/wp-content/plugins/` or install `elementary-tabs.zip` via **Plugins > Add New Plugin > Upload Plugin**.
2. Activate **Elementary Tabs** through the **Plugins** menu in WordPress.
3. Insert the **Elementary Tabs** block from the **Elementary** block category in the Block Editor or Site Editor.

== Changelog ==

= 1.0.0 =
* Initial release with Desktop/Tablet/Mobile responsive Horizontal Tabs, Vertical Tabs, and Accordion switching.