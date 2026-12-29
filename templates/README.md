# Templates

Each folder is a design with its own blocks and sample content. It is laid over the example site at the root of this repository when `create-word-next` is packed.

- A file replaces the file with the same path in the example site.
- `theme/theme.prepend.css` and `theme/theme.append.css` are added around the example's `theme.css`, so shared fixes reach every template.
- `package.json` holds only extra dependencies.
- `template.json` holds the name and description shown when a site is created.

Blocks that keep a name from the example site must also keep its fields, so content still fits.

Sample content must be plainly sample content: no invented reviews, customers, licenses or numbers presented as facts. Say in the seed's last line what has to be replaced.
