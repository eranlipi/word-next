# Events

Events for [word-next](https://github.com/eranlipi/word-next) sites, in English and Hebrew.

```bash
npx wn plugin add word-next-plugin-events
npm run db:migrate
```

Turn it on at `/admin/plugins`. You get:

- **Events** in the side menu, with drafts, versions and the block editor, at `/events`
- An **Upcoming events** block. Past events leave it by themselves
- An **Add to calendar** link on every event

It is also an example to learn from: it uses a content type, a block that loads data, its own pages, a settings screen and an address of its own.
