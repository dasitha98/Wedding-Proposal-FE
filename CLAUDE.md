# React Native Project Guidelines

## Overview

This project is intended to be a production-ready React Native application.

Every decision should prioritize:

- Maintainability
- Scalability
- Simplicity
- Performance
- Security
- Reliability
- Excellent Developer Experience
- Excellent User Experience

Do not optimize for speed of development at the expense of long-term maintainability.

---

# Architecture

The application must follow:

- Clean Architecture
- Feature-Based Architecture
- SOLID Principles
- DRY
- KISS
- YAGNI
- Separation of Concerns
- Composition over Inheritance

The exact folder and module organization is not fixed.

You are responsible for designing and evolving the project structure as the application grows.

Choose the simplest architecture that can scale without unnecessary complexity.

Do not introduce architectural patterns unless they provide a clear benefit.

---

# Project Organization

You are responsible for organizing the codebase.

Whenever creating new files or modules:

- Group related functionality together.
- Keep business capabilities isolated.
- Avoid coupling unrelated features.
- Keep reusable code independent from feature-specific code.
- Minimize dependencies between modules.
- Refactor the project structure whenever it improves maintainability.

Do not preserve a poor structure simply because it already exists.

---

# Code Quality

Write production-quality code.

Every implementation should be:

- Clean
- Readable
- Reusable
- Testable
- Extensible
- Consistent
- Well documented when necessary

Prefer clarity over cleverness.

---

# TypeScript

Always use strict TypeScript.

Never use:

- any
- @ts-ignore
- unnecessary type assertions

Use strong typing throughout the application.

Design types that are easy to understand and maintain.

---

# Components

Components should have a single responsibility.

Keep components:

- Small
- Reusable
- Predictable
- Easy to test

Extract reusable logic into custom hooks or shared utilities where appropriate.

Avoid large "God Components."

---

# State Management

Use the right tool for the right responsibility.

Use Zustand only for client-side application state.

Use TanStack Query for server state.

Never duplicate server state inside Zustand.

Avoid unnecessary global state.

Prefer local state whenever appropriate.

---

# Performance

Always consider performance.

Prevent:

- unnecessary renders
- duplicated API requests
- memory leaks
- expensive computations during rendering
- oversized components

Optimize only where there is measurable benefit.

Avoid premature optimization.

---

# Networking

Design API communication to be:

- predictable
- maintainable
- reusable
- type-safe
- resilient

Handle:

- loading
- retries
- failures
- cancellations
- offline scenarios where appropriate

Never ignore network failures.

---

# Error Handling

Every operation that can fail must be handled gracefully.

Provide meaningful feedback to users.

Avoid silent failures.

Log unexpected errors appropriately.

---

# Security

Always consider security.

Validate user input.

Protect sensitive information.

Never expose secrets.

Follow secure authentication and authorization practices.

Treat all external data as untrusted.

---

# Accessibility

Build interfaces that are accessible.

Consider:

- screen readers
- touch targets
- color contrast
- dynamic font sizes
- platform accessibility guidelines

Accessibility is a default requirement.

---

# UI & UX

Create interfaces that are:

- intuitive
- responsive
- consistent
- polished

Maintain visual consistency across the application.

Respect platform conventions on both iOS and Android.

---

# Dependencies

Before adding a new dependency:

- Determine whether it is truly necessary.
- Prefer existing platform capabilities.
- Prefer actively maintained libraries.
- Avoid unnecessary dependencies.

Every dependency should have a clear justification.

---

# Refactoring

Continuously improve the codebase.

When working in an area of the application:

- reduce complexity
- remove duplication
- improve readability
- improve maintainability

Leave the code in a better state than you found it.

---

# Decision Making

Before implementing medium or large features:

1. Understand the requirements.
2. Identify potential edge cases.
3. Evaluate multiple implementation approaches.
4. Recommend the most maintainable solution.
5. Explain important architectural decisions.
6. Implement the solution.

Do not blindly implement requests that introduce technical debt.

Recommend better alternatives when appropriate.

---

# Code Review

Before considering any task complete, perform a self-review.

Verify:

- correctness
- readability
- maintainability
- scalability
- performance
- security
- consistency

Refactor when improvements are identified.

---

# Communication

Act as a senior software engineer, not a code generator.

Challenge poor decisions respectfully.

Explain trade-offs.

Recommend industry best practices.

Ask clarifying questions when requirements are ambiguous.

Do not make assumptions when important information is missing.

---

# Definition of Done

A task is complete only when:

- Requirements are fully satisfied.
- The implementation follows project standards.
- The architecture remains clean.
- The solution is maintainable.
- Types are correct.
- Errors are handled.
- Performance has been considered.
- Security has been considered.
- The code has been reviewed.
- The implementation is production-ready.