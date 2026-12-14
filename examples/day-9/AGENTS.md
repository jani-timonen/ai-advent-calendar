# Instructions for AI-agents

## Overview
Tech stack: HTML + JS + CSS + Canvas

This is project is series planned tasks. So don't try to invent next steps.

## Game terminology

Consult [GLOSSARY.md](GLOSSARY.md) when developing the game. Use its terms consistently in code, tests, and documentation. Add a definition when introducing a new game-specific term.

## Development workflow

We are using TDD for development. Development workflow is:

1) Create tests according to specification. If spec isn't clear, ask clarifying questions from the user.
2) Ask user to verify test cases and that they are failing
3) After user has verified correct tests and their failure, implement the changes. At this point don't change tests
4) Ask user to verify that tests are now green.
5) Update [ARCHITECTURE.md](ARCHITECTURE.md) if the change affects the documented game behavior or system interactions.

## Reporting

After each feature is done, give user a report of what has been done in different stages.

Report is in following format
```
# Planning
notes about how things were planned and what needed clarifying from the user

# Implementation
notes about how everything was implemented

# Testing
notes how test cases were planned
```
