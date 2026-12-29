# Agent Guidelines

## Runtime Target: Bun 1.5 Only

- **ONLY target Bun 1.5.**
- **NEVER** add compatibility workarounds, fallbacks, shims, or plugin rewrites for Bun 1.4 / 1.4.5 (or any version earlier than Bun 1.5).
- Keep `src/framework/plugins/css.ts` using native `loader: 'css'` directly, and keep standard Bun 1.5 plugin behavior (`onResolve`/`onLoad` returning `undefined` to fall through, etc.).
- If the local environment happens to have an older Bun binary (e.g. 1.4.5), **do not** modify project code to work around it — report the version mismatch and leave the code targeting Bun 1.5.

## Check In Before Deleting or Pivoting

- **NEVER** delete existing components, binaries, or features just because you think a different approach is "better" or simpler.
- If the requested approach hits a blocker or trade-off (for example, a tool isn't packaged the way you expected), **stop and check in with the user** with the concrete facts and options before making changes.
- Do not substitute your own architectural preference for what the user asked for without explicit approval.

## Context Sidebar Discipline

- **NEVER** use the context sidebar (`WindowContext`) for primary content, record details, edit forms, or full inspectors.
- Reserve `WindowContext` strictly for optional, lightweight supplementary metadata — or omit it altogether when a view does not benefit from it.
- Render actual item details, member profiles, editing forms, and event logs inside the **main content area**.
