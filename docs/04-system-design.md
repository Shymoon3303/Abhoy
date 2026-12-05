# ABHOY - System Design Document

Document Version: 1.0 Draft
Date: December 5, 2026
Status: Preliminary system design completed

## 1. Design Objective

Define the initial architecture, user interactions,
logical data flows, and domain model of Abhoy.

## 2. Architectural Approach

- Three-tier architecture
- Modular monolith
- REST API communication
- PostgreSQL relational database
- Mobile-first presentation layer
- Progressive Web App architecture
- External mapping and routing integration

## 3. Design Deliverables

| ID | Diagram | Purpose |
|---|---|---|
| SD-01 | Use Case Diagram | Actors and system functionality |
| SD-02 | User Flow Diagram | Emergency assistance workflow |
| SD-03 | System Architecture | Technical component communication |
| SD-04 | DFD Level 0 | External data exchange |
| SD-05 | DFD Level 1 | Internal processes and data stores |
| SD-06 | Sequence Diagram | Emergency service discovery |
| SD-07 | Class Diagram | Domain entities and relationships |

## 4. Design Decisions

- Emergency assistance features support guest access.
- Location access requires explicit user consent.
- Manual location selection is supported.
- Administrative operations require authorization.
- Offline cache contains approved public information only.
- External service failures must be handled gracefully.
- Synthetic and production data remain separate.
- Route estimates do not guarantee ambulance arrival.

## 5. Diagram Management

Editable PlantUML source files and rendered diagrams
are maintained in the docs/diagrams directory.

All diagrams represent proposed system behavior
rather than implemented functionality.

## 6. Pending Refinements

- Improve DFD Level 1 readability.
- Verify data flow balancing.
- Refine authentication use cases.
- Refine GPS permission request sequence.
- Separate backend activation periods in sequence diagrams.
- Finalize role-based administrative authorization.
- Refine location relationship cardinality.
- Extend hotline verification history.
- Validate requirements against primary user feedback.

## 7. Next Milestone

Database Design:

- Entity identification
- Entity Relationship Diagram
- Relational database schema
- Primary and foreign keys
- Database normalization
- Integrity constraints
- Indexing strategy
- Synthetic dataset preparation

## 8. Current Status

Initial system design diagrams completed.

Application implementation has not started.
Production readiness has not been established.
