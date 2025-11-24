# Contributing to @rownd/cloudflare

Thank you for your interest in contributing! We welcome contributions from the community.

## Development Setup

1. **Fork and clone the repository**
```bash
git clone https://github.com/rownd/cloudflare.git
cd cloudflare
```

2. **Install dependencies**
```bash
npm install
```

3. **Build the project**
```bash
npm run build
```

4. **Run in watch mode during development**
```bash
npm run dev
```

## Project Structure

```
cloudflare/
├── src/
│   ├── index.ts      # Main export file
│   ├── auth.ts       # Core authentication logic
│   ├── jwt.ts        # JWT verification utilities
│   └── types.ts      # TypeScript type definitions
├── examples/         # Example implementations
├── dist/            # Compiled JavaScript (generated)
└── README.md        # Documentation
```

## Making Changes

1. **Create a new branch**
```bash
git checkout -b feature/your-feature-name
```

2. **Make your changes**
   - Write clean, readable code
   - Follow the existing code style
   - Add comments for complex logic
   - Update types as needed

3. **Format your code**
```bash
npm run format
```

4. **Lint your code**
```bash
npm run lint
```

5. **Build and test**
```bash
npm run build
```

## Code Style

- **TypeScript**: Use strict mode and provide explicit types
- **Formatting**: Use Prettier (configured in `.prettierrc`)
- **Naming**: Use camelCase for variables/functions, PascalCase for classes/types
- **Comments**: Add JSDoc comments for public APIs

## Commit Messages

We follow [Conventional Commits](https://www.conventionalcommits.org/):

- `feat:` New features
- `fix:` Bug fixes
- `docs:` Documentation changes
- `refactor:` Code refactoring
- `test:` Adding or updating tests
- `chore:` Maintenance tasks

Examples:
```
feat(auth): add support for ES256 algorithm
fix(jwt): handle missing kid in JWT header
docs(readme): add Auth0 integration example
```

## Pull Request Process

1. **Update documentation** if you're adding/changing features
2. **Add examples** if your change introduces new functionality
3. **Update the README** if needed
4. **Keep PRs focused** - one feature or fix per PR
5. **Write a clear PR description** explaining what and why

## Adding New Features

When adding new features:

1. **Consider backwards compatibility**
2. **Add TypeScript types** for all new APIs
3. **Update the README** with usage examples
4. **Add an example** in the `examples/` directory
5. **Consider performance** - this runs on edge workers

## Testing

Currently, the project uses manual testing. We welcome contributions to add automated tests!

To test manually:
1. Use the examples in `examples/` directory
2. Test with Wrangler: `wrangler dev examples/basic-worker.ts`
3. Test with real JWT tokens from various providers

## Questions or Issues?

- 💬 Join our [Discord community](https://discord.gg/rownd)
- 📧 Email us at support@rownd.io
- 🐛 Open an [issue](https://github.com/rownd/cloudflare/issues)

## License

By contributing, you agree that your contributions will be licensed under the MIT License.
