# @listmarch/config

Shared TypeScript and ESLint settings, so every app and package follows the same rules.

To use them in another package, add `"@listmarch/config": "workspace:*"`, `"eslint": "catalog:"` and
`"typescript": "catalog:"` to its `devDependencies`. Then create these two files.

`tsconfig.json`:

```json
{
  "extends": "@listmarch/config/typescript/base.json",
  "compilerOptions": { "rootDir": "src" },
  "include": ["src"]
}
```

`eslint.config.js`:

```js
export { default } from "@listmarch/config/eslint";
```

The base assumes no browser or Node.js types. Each package adds the ones it needs with `lib` and `types`.
