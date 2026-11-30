---
name: release-management
description: Analyze Mockment changes, recommend the next release version using SemVer and project conventions, prepare release notes, and publish releases only when explicitly requested.
---

# Release Management

## Purpose

Manage Mockment releases consistently by analyzing repository changes, recommending appropriate version increments, and preparing release notes following the project's established conventions.

Never assume a new release is necessary. Evaluate the actual changes before recommending a version.

## 1. Inspect Release History

Before preparing a release:

1. Inspect the latest [GitHub releases](https://github.com/arthurmousinho/mockment/releases) and tags.
2. Identify the latest published release and its target commit.
3. Compare the latest release tag against the target branch or commit.
4. Review commits, changed files, and relevant implementation details.
5. Identify new capabilities, improvements, fixes, refactors, and breaking changes.
6. Check for migration requirements and compatibility implications.

Use the published release history as the source of truth for version progression.

Do not assume package versions determine the next release version.

If no meaningful changes exist since the latest release, recommend not publishing a new release.

## 2. Version Assessment

Before generating release notes, determine the most appropriate version increment.

Follow Semantic Versioning principles while respecting Mockment's experimental `0.x` development stage and established release history.

### PATCH — v0.X.Y → v0.X.(Y+1)

Recommend a patch release when changes primarily refine or extend existing functionality without significantly expanding the product's capabilities.

Typical changes include:

- Bug fixes and behavioral corrections.
- UI and usability improvements.
- Documentation updates.
- Internal refactoring and code organization.
- Performance and reliability improvements.
- Small, backward-compatible extensions to existing modules.
- Additional simulation steps for operations already supported by the API.
- Minor improvements to existing API responses or workflows.

A patch release should not introduce substantial new capabilities or require significant changes from existing API consumers.

### MINOR — v0.X.Y → v0.(X+1).0

Recommend a minor release when changes introduce meaningful capabilities or significantly expand existing functionality.

Typical changes include:

- New product modules or major features.
- Significant integrations between existing modules.
- New API resources or important endpoint groups.
- New simulation capabilities or execution behaviors.
- Substantial enhancements to developer workflows.
- Major improvements to existing product experiences.
- Significant data model extensions supporting new functionality.

Prefer a minor release when the changes represent an identifiable milestone in Mockment's evolution.

### MAJOR — v0.X.Y → v1.0.0

Do not recommend a major release solely because breaking changes were introduced while Mockment is still in `0.x`.

Recommend `v1.0.0` only when the project demonstrates readiness for a stable public release, considering:

- Stable and documented public API contracts.
- Established compatibility expectations.
- Reliable core functionality.
- Sufficient automated test coverage.
- Clear installation and operational documentation.
- Explicit maintainer intent to establish a stable release.

Breaking changes during the experimental phase may justify a minor release, but must be clearly documented.

After `v1.0.0`, follow standard SemVer rules for breaking changes.

## 3. Version Recommendation Rules

Evaluate changes based on their actual impact, not simply their commit prefixes or number of commits.

Use the following decision order:

1. If there are no meaningful changes, recommend no release.
2. If the release establishes the first stable public version, consider `MAJOR`.
3. If significant new capabilities or compatibility changes exist, recommend `MINOR`.
4. If changes are limited to fixes, refinements, or small extensions, recommend `PATCH`.

Additional rules:

- A `feat:` commit does not automatically require a minor release.
- Multiple commits do not necessarily justify a larger version increment.
- A new feature inside an existing module may qualify as either patch or minor depending on its significance.
- Breaking changes must be identified even during `0.x` development.
- Prefer the smallest version increment that accurately communicates the release's impact.
- Consider consistency with previously published Mockment releases.
- Do not artificially increase the version to make a release appear more important.
- Never recommend an already published tag.

### Recommendation Output

Before writing the release notes, briefly present:

- **Current version:** Latest published release.
- **Suggested version:** Recommended next version.
- **Release type:** PATCH, MINOR, MAJOR, or NO RELEASE.
- **Main changes:** Most significant additions and improvements.
- **Reasoning:** Why this increment best represents the changes.
- **Compatibility:** Breaking changes or migration requirements, if any.

If multiple version increments are reasonable, explain the tradeoff and recommend one.

Do not ask the user to choose between patch and minor when the repository evidence is sufficient to make a recommendation.

## 4. Write Release Notes

Follow the current Mockment release pattern.

Published releases through `v0.5.0` use:

- **Git tag:** `vX.Y.Z`
- **Release title:** `vX.Y.Z - Init`
- **Markdown heading:** `# Mockment vX.Y.Z - Init`

Open with two brief paragraphs introducing the release and its main themes in the context of Mockment's local-first payment simulator.

### Structure

Use the following sections:

**What's New**

Use `## What's New` for new capabilities. Organize content into descriptive `###` topic headings.

**Improvements**

Use `## Improvements` for refinements, reliability improvements, developer experience changes, and usability enhancements.

Include relevant API, simulation, dashboard, and developer experience changes only when supported by the actual release.

Write concise bullets describing concrete behavior, using the established past-tense style:

- Added
- Introduced
- Improved
- Enhanced
- Expanded
- Refined
- Updated

Avoid repetitive descriptions, generic claims, and unnecessary padding.

### Getting Started

Include `## Getting Started`.

Direct readers to the README and include a shell command block for local setup.

Verify installation commands against the current README rather than copying commands from previous releases.

### Important Notice

Include `## Important Notice` explaining that:

- Mockment remains an experimental development and testing tool.
- It does not process real payments or issue legally valid invoices.
- APIs, data models, and behavior may change as the project evolves.

End with a horizontal rule, a brief thank-you, and an invitation for feedback.

## 5. Review and Release

Before finalizing:

1. Verify the suggested version is not already published.
2. Confirm the release's target commit.
3. Validate significant release note claims against the code.
4. Check for breaking changes and required migrations.
5. Verify setup instructions against the README.
6. Run applicable checks when possible, or report unresolved validation blockers.
7. Ensure the release notes match the changes since the previous release.

Drafting release notes does not authorize creating tags, pushing commits, or publishing GitHub releases.

Perform release publication actions only when explicitly requested.

## 6. Final Response

When the user requests the next release:

1. Inspect the repository and release history.
2. Recommend the next version with a concise justification.
3. Summarize the most important changes.
4. Provide the complete release note in Markdown, following the established format.
5. Identify the suggested tag and release title.
6. Include a GitHub comparison link when available.
7. Mention any compatibility concerns or validation limitations.

If there are no meaningful changes, explain why a new release is not recommended instead of generating artificial release notes.

Prioritize accuracy, consistency, and meaningful version progression over release frequency.
