# Agents

## Background
- Read the README.md for background information.

## Specifications
- See [docs/specs/spec.md](docs/specs/spec.md) for the specification.

## Human Intervention
- If the plan changes, propose a new plan and ask for human approval.
- If your code changes cause the error count increases, it doesn't always mean that the solution is worse - it might mean that there are more changes to be made and cascaded. Do not immediately undo a change without assessing for a larger problem - and then ask for human approval.
- Never perform a git operation (stash, checkout, commit, push, etc.) without human approval.

## Code Standards
- Use TypeScript's built-in types and utilities where possible.
- Always reuse types and functions from other files if possible.
- Use the most simple and clear implementation possible.
- Avoid using the `any` type unless absolutely necessary.
- Do not cast unless absolutely necessary.
- If a double cast via `unknown` is required, reconsider if it's really necessary and if there is a better way.

## Verification
- Always verify that the code compiles by running `tsc` and checking the outputs. Ensure you run this correctly and that there are no errors.
- Always verify that the tests pass by running `npm run test` and checking the output.
- Do not ever tell me you have finished unless the code compiles and the tests pass. Double check this every time.

## Documentation
- Always add doc-comments with accurate and useful information to public functions.
- For non-public functions, always at least add an empty doc-comment to provide visual vertical spacing between functions (unless they are overload definitions).
