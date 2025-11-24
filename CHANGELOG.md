# Changelog

All notable changes to this project will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.0.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [1.0.0] - 2025-01-XX

### Added
- Initial release of @rownd/cloudflare
- JWT verification using Web Crypto API
- Support for RS256 and ES256 algorithms
- Edge caching for JWKS and verified tokens
- `authenticate()` method for manual auth checking
- `requireAuth()` middleware for protected routes
- `withAuth()` middleware for optional authentication
- TypeScript support with full type definitions
- Cookie-based token extraction
- Custom header support
- Configurable cache TTLs
- Zero external dependencies

### Features
- Blazingly fast JWT verification (<1ms cached)
- Automatic JWKS fetching and caching
- Works with any JWT-based auth provider
- Full TypeScript IntelliSense support
- Clean middleware pattern for easy integration

### Documentation
- Comprehensive README with examples
- Quick start guide
- Multiple example implementations
- Framework integration examples (Hono)
- Contributing guidelines

[1.0.0]: https://github.com/rownd/cloudflare/releases/tag/v1.0.0
