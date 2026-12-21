# ABHOY — Mobile-first Layout Planning

**Version:** 1.0 (Draft)
**Phase:** 06 — UI/UX Design
**Prepared by:** Ayman Nehar Siddiqa Sayma
**Role:** Concept Planner, UI/UX Designer & Frontend Developer

## 1. Objective

Design a responsive and accessible application
that prioritizes mobile users while supporting
tablet and desktop devices.

## 2. Mobile-first Approach

- Design for smaller screens first.
- Prioritize essential emergency information.
- Minimize unnecessary content.
- Support one-handed interaction.
- Maintain readable text and accessible controls.
- Avoid horizontal scrolling.

## 3. Proposed Responsive Breakpoints

- Mobile: Below 768px.
- Tablet: 768px to 1023px.
- Desktop: 1024px and above.

Breakpoints may be adjusted based on usability
and content requirements.

## 4. Homepage Layout

The proposed mobile homepage contains:

1. Header and branding.
2. Language switcher.
3. Prominent emergency hotline access.
4. Main heading and introductory text.
5. Location selection.
6. Hospital discovery card.
7. Ambulance discovery card.
8. Emergency hotline directory access.
9. Information verification notice.
10. Bottom navigation.

## 5. Hospital and Ambulance Directory Layout

- Page heading.
- Location selection.
- Search and filter controls.
- Service provider cards.
- Verification indicators.
- Contact and direction actions.
- Loading, empty, and error states.

Service cards must clearly distinguish verified
information from unknown service availability.

## 6. Service Details Layout

- Service provider name.
- Address and location information.
- Available service information.
- Verification status and source.
- Last verification date.
- Contact button.
- Directions button.
- Optional information reporting action.

## 7. Map and Directions Layout

- Interactive map area.
- Selected service information.
- Estimated road distance.
- Estimated road travel time.
- Route information.
- Alternative directory access when maps fail.

Travel estimates must not be presented as
guaranteed emergency response times.

## 8. Responsive Layout Strategy

### Mobile

- Single-column content layout.
- Compact header.
- Bottom navigation.
- Large and accessible action buttons.
- Scrollable service directory.

### Tablet

- Adaptive content grid.
- Expanded search and filter controls.
- Flexible navigation.

### Desktop

- Horizontal navigation.
- Multi-column service directory.
- Side-by-side map and directory layouts
  where appropriate.
- Structured content sections.

## 9. Accessibility Guidelines

- Use readable text sizes.
- Target WCAG 2.2 AA accessibility.
- Prefer touch targets of at least 44 by 44 pixels.
- Maintain sufficient color contrast.
- Provide visible keyboard focus indicators.
- Use descriptive labels.
- Avoid relying on color alone.
- Support Bengali and English text expansion.

## 10. Performance and Safety

- Minimize unnecessary animations.
- Optimize images and interface assets.
- Support low-bandwidth usage.
- Display clear offline indicators.
- Maintain access to cached public information.
- Display information freshness warnings.
- Keep emergency hotline access independent
  of login and location permission.
- Disable real calling for synthetic records.
- Verify official hotline information before
  enabling production calling actions.

## 11. Expected Outcome

A consistent, responsive, and emergency-oriented
interface that remains usable across different
screen sizes and connectivity conditions.

## 12. Next Step

Design System Development.

## 13. Document Status

Draft — Pending design and usability review.
