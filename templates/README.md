# Built-in templates

`services` and `clinic` come with `create-word-next`. They follow the same rules as anyone else's: see [Make a template](../packages/core/docs/templates.md).

Changes to the example site's `blocks/` and `theme/` reach them too, because a template is laid over it. Run `node packages/core/cli/wn.mjs template check templates/<name>` after a change, and `TEMPLATE=<name> scripts/test-package.sh` to build a site from one.
