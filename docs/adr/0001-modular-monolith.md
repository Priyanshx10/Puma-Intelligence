# ADR 0001 — Modular monolith for V0

- Status: Accepted
- Date: 2026-12-14

## Context
The portfolio project needs credible enterprise boundaries without introducing distributed-system operations before there is a working product.

## Decision
Start with one Spring Boot deployable and one PostgreSQL database. Keep identity, catalog, inventory, cart, orders and analytics as separate modules with explicit interfaces and persistence ownership.

## Consequences
- Lower operational overhead for V0.
- Local transactions for checkout and inventory reservation.
- Clear module boundaries make later extraction possible where scale or team ownership justifies it.
- No premature microservices, service mesh or distributed transactions.
