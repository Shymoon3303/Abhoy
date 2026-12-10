# ABHOY — Design System

**Version:** 1.0 (Draft)
**Phase:** 06 — UI/UX Design
**Prepared by:** Ayman Nehar Siddiqa Sayma
**Role:** Concept Planner, UI/UX Designer & Frontend Developer

## 1. Objective

Establish a consistent, modern, accessible, and
professional visual identity for Abhoy.

The design system must prioritize emergency
usability, readability, trust, and consistency.

## 2. Color Palette

Selected Theme: Ocean Blue and Cyan

| Color | Hex Code | Purpose |
|---|---|---|
| Ocean Blue | #075985 | Primary branding and buttons |
| Cyan | #0891B2 | Accents and highlights |
| Emergency Red | #C5283D | Emergency actions |
| Soft Sky Blue | #E0F2FE | Cards and secondary surfaces |
| Ice White | #F5FAFF | Application background |
| Deep Navy | #0C354B | Primary text and headings |
| Pure White | #FFFFFF | Cards and forms |
| Slate Gray | #475569 | Secondary text |
| Light Border | #CBD5E1 | Borders and dividers |

### 2.1 Color Usage Guidelines

- Use Ocean Blue as the primary brand color.
- Use Cyan for decorative accents and highlights.
- Reserve Emergency Red for urgent actions.
- Use light backgrounds to maintain visual clarity.
- Use Deep Navy for readable primary text.
- Maintain consistent color usage across screens.
- Do not rely on color alone to communicate status.
- Validate color contrast before implementation.
- Avoid white body text on the Cyan accent color.

### 2.2 Visual Identity

The Ocean Blue and Cyan theme aims to create
a modern, trustworthy, calm, and technology-focused
emergency assistance platform.

## 3. Typography

### 3.1 Font Families

- English: Inter
- Bengali: Noto Sans Bengali
- Fallback: System sans-serif fonts

### 3.2 Typography Scale

| Element | Desktop | Mobile | Weight |
|---|---|---|---|
| Display Heading | 40px | 32px | 700 |
| H1 | 32px | 28px | 700 |
| H2 | 24px | 22px | 600 |
| H3 | 20px | 18px | 600 |
| Body | 16px | 16px | 400 |
| Button | 16px | 16px | 500 |
| Secondary Text | 14px | 14px | 400 |
| Caption | 12px | 12px | 400 |

### 3.3 Line Height

- Headings: 1.3
- English body text: 1.5
- Bengali body text: 1.7
- Buttons: 1.4

### 3.4 Typography Guidelines

- Maintain a clear visual hierarchy.
- Use readable font sizes across devices.
- Support Bengali and English text expansion.
- Use bold text for important emergency information.
- Avoid unnecessary decorative fonts.
- Maintain sufficient text contrast.
- Avoid placing essential information in small captions.
- Allow text resizing without layout breakage.
- Use locally hosted fonts where feasible.
- Provide fallback fonts for low-connectivity usage.

### 3.5 Design Rationale

Inter provides a clean and modern English interface,
while Noto Sans Bengali supports readable Bengali text.

The typography system prioritizes accessibility,
consistency, bilingual support, and emergency usability.

The proposed scale requires responsive and
accessibility testing during implementation.



## 4. Logo and Branding

### 4.1 Brand Identity

- Brand Name: Abhoy (অভয়)
- Bengali Tagline: বিপদে, আপনার পাশে।
- English Tagline: Connecting People to Emergency Assistance
- Brand Personality: Trustworthy, modern, accessible,
  supportive, and professional.

### 4.2 Selected Logo Concept

Concept 01 — Shield, Location Pin and Medical Cross.

### 4.3 Logo Symbolism

- Shield: Safety, protection, and trust.
- Location Pin: Location-based emergency assistance.
- Medical Cross: Healthcare and medical assistance.
- Curved Path: Guidance towards emergency services.
- Ocean Blue and Cyan: Modern technology and reliability.

### 4.4 Logo Variations

- Primary colored logo.
- Monochrome logo.
- Horizontal logo.
- Standalone brand icon.
- Website favicon.
- PWA application icon.

### 4.5 Logo Usage Guidelines

- Maintain the original proportions.
- Provide sufficient clear space around the logo.
- Avoid unnecessary distortion and decoration.
- Maintain visibility on light and dark backgrounds.
- Use simplified icons for smaller screen sizes.

### 4.6 Branding Assets

Location: assets/branding/

Selected concept: abhoy-logo-concept.png

Production-ready SVG, transparent PNG, favicon,
and PWA icons will be prepared separately.

### 4.7 Status

Logo concept selected.
Final asset preparation and brand similarity review pending.



## 5. Spacing and Layout System

## 5. Spacing and Layout System

### 5.1 Spacing Scale

Abhoy will follow a 4px-based spacing system
to maintain visual consistency.

| Token | Value | Usage |
|---|---|---|
| XS | 4px | Small internal spacing |
| SM | 8px | Icon and text spacing |
| MD | 12px | Component spacing |
| LG | 16px | Card padding |
| XL | 24px | Component group spacing |
| 2XL | 32px | Section spacing |
| 3XL | 48px | Major section spacing |
| 4XL | 64px | Large layout separation |

### 5.2 Layout Guidelines

- Mobile page padding: 16px.
- Tablet page padding: 24px.
- Desktop page padding: 32px.
- Maximum content width: 1280px.
- Standard card padding: 16px.
- Standard card gap: 16px.
- Major section spacing: 32px to 48px.

### 5.3 Border Radius

| Component | Radius |
|---|---|
| Small elements | 4px |
| Buttons | 8px |
| Input fields | 8px |
| Cards | 12px |
| Large containers | 16px |
| Circular elements | 50% |

### 5.4 Responsive Grid System

- Mobile: Single-column layout.
- Tablet: Two-column layout where appropriate.
- Desktop: Multi-column layout.
- Adjust columns according to available space.
- Prevent unnecessary horizontal scrolling.

### 5.5 Accessibility Guidelines

- Prefer minimum interactive touch targets
  of 44px by 44px.
- Maintain sufficient spacing between actions.
- Avoid overcrowded interfaces.
- Ensure emergency actions are easy to identify.
- Allow Bengali and English content expansion.
- Maintain usability when text size is increased.

### 5.6 Design Rationale

The spacing and layout system promotes consistency,
readability, accessibility, and efficient navigation.

All values are proposed design tokens and may be
refined during responsive usability testing.

## 6. Buttons and Input Fields

### 6.1 Button Variants

| Variant | Background | Text Color | Purpose |
|---|---|---|---|
| Primary | #075985 | #FFFFFF | Main actions |
| Secondary | #E0F2FE | #075985 | Secondary actions |
| Outline | #FFFFFF | #075985 | Additional actions |
| Emergency | #C5283D | #FFFFFF | Emergency actions |
| Disabled | #E2E8F0 | #64748B | Unavailable actions |

### 6.2 Button Specifications

- Minimum preferred height: 44px.
- Horizontal padding: 16px.
- Border radius: 8px.
- Font size: 16px.
- Font weight: 500.
- Icon size: 20px.
- Icon and text gap: 8px.
- Allow button height to expand for longer labels.

### 6.3 Button States

- Default
- Hover
- Active
- Focus
- Disabled
- Loading

Proposed hover colors:

- Primary: #06496D
- Secondary: #BAE6FD
- Emergency: #A61F32

Keyboard focus must remain clearly visible.
Loading states must prevent duplicate submissions
where appropriate.

### 6.4 Input Field Design

- Background: #FFFFFF.
- Border color: #64748B.
- Focus border: #075985.
- Error border: #C5283D.
- Border radius: 8px.
- Minimum preferred height: 44px.
- Font size: 16px.
- Internal padding: 12px.

### 6.5 Input Field Types

- Search field
- Text input
- Email input
- Password input
- Dropdown selection
- Location selection
- Checkbox
- Radio button
- Text area

### 6.6 Input Guidelines

- Provide visible and descriptive labels.
- Use clear placeholder text.
- Do not use placeholders as the only labels.
- Display validation messages near relevant fields.
- Maintain visible keyboard focus.
- Support Bengali and English input.
- Avoid unnecessary personal information collection.
- Provide appropriate loading and disabled states.

### 6.7 Emergency Action Guidelines

- Reserve emergency red for urgent actions.
- Keep emergency actions visually prominent.
- Use descriptive labels with recognizable icons.
- Verify official hotline numbers before publication.
- Disable real calling for synthetic demo records.
- Do not represent direct calls as ambulance bookings.


## 7. Cards, Icons and UI Components

### 7.1 Card Specifications

- Background: #FFFFFF.
- Border color: #CBD5E1.
- Border radius: 12px.
- Internal padding: 16px.
- Component gap: 12px.
- Standard card spacing: 16px.
- Use subtle shadows where necessary.

### 7.2 Hospital Information Card

Each hospital card may contain:

- Hospital name
- Address
- Available service information
- Road distance, when available
- Estimated road travel time, when available
- Verification status
- Contact action
- Directions action
- View details action

Unknown information must be clearly indicated.

### 7.3 Ambulance Information Card

Each ambulance card may contain:

- Service provider name
- Service area
- Ambulance categories
- Verification status
- Contact information
- Availability information, when confirmed
- View details action

Verification must not be presented as confirmation
of current ambulance availability.

### 7.4 Emergency Hotline Card

- Official service name
- Emergency contact number
- Service description
- Verification information
- Prominent direct call action

Hotline information must remain accessible without
mandatory login or location permission.

### 7.5 Icon System

Selected icon library: Lucide React.

| Purpose | Icon |
|---|---|
| Home | House |
| Hospital | Hospital |
| Ambulance | Ambulance |
| Phone call | Phone |
| Location | MapPin |
| Directions | Navigation |
| Search | Search |
| Filter | ListFilter |
| Verification | ShieldCheck |
| Warning | TriangleAlert |
| Offline | WifiOff |
| Language | Languages |
| Account | User |
| Settings | Settings |
| Menu | Menu |
| Report | Flag |

### 7.6 Icon Sizes

- Small icons: 16px.
- Standard icons: 20px.
- Navigation icons: 24px.
- Feature icons: 32px.
- Large decorative icons: 48px.

Use a consistent outline style and stroke width.

Essential actions must include descriptive text
or accessible names.

### 7.7 Verification Status Design

| Status | Background | Text Color |
|---|---|---|
| VERIFIED | #DCFCE7 | #166534 |
| PENDING_VERIFICATION | #FEF3C7 | #92400E |
| NEEDS_REVERIFICATION | #FFEDD5 | #9A3412 |

Additional interface states:

- Information unavailable
- Offline
- Loading
- Error
- Empty results
- Location unavailable
- Routing unavailable
- Stale cached information

Use icons and descriptive text alongside colors.
Never communicate a status through color alone.

### 7.8 Reusable UI Components

The proposed frontend component library includes:

- Header
- Navbar
- BottomNavigation
- Footer
- Button
- EmergencyCallButton
- InputField
- SearchBar
- FilterPanel
- LocationSelector
- HospitalCard
- AmbulanceCard
- HotlineCard
- VerificationBadge
- LanguageSwitcher
- LoadingSkeleton
- EmptyState
- ErrorState
- OfflineBanner
- AlertMessage
- Modal
- ToastNotification
- Pagination
- MapContainer

The final component structure will be refined
during frontend implementation.

### 7.9 Feedback and Notification Guidelines

- Provide clear feedback after user actions.
- Display meaningful validation messages.
- Use accessible confirmation dialogs for critical actions.
- Avoid excessive popup notifications.
- Do not obscure emergency navigation.
- Announce important status changes to assistive technology.
- Respect reduced-motion preferences.


## 8. Accessibility and Design Review

### 8.1 Accessibility Target

Abhoy will target WCAG 2.2 Level AA accessibility.

Accessibility compliance must be evaluated
during design and implementation testing.

### 8.2 Color Contrast

- Target at least 4.5:1 contrast for normal text.
- Target at least 3:1 contrast for large text.
- Maintain appropriate contrast for essential
  interactive component boundaries and states.
- Avoid white body text on the Cyan accent color.
- Do not rely on color alone.
- Validate all final foreground and background
  color combinations.

### 8.3 Typography Accessibility

- Maintain readable font sizes.
- Support text resizing up to 200%.
- Maintain appropriate line height.
- Support Bengali and English text expansion.
- Avoid placing essential information in small captions.

### 8.4 Interaction Accessibility

- Prefer touch targets of at least 44px by 44px.
- Provide visible keyboard focus indicators.
- Support keyboard navigation.
- Maintain logical focus order.
- Provide accessible names for interactive icons.
- Avoid unnecessary animations.
- Prevent keyboard focus traps.

### 8.5 Responsive Testing Targets

Test representative viewport widths:

- 320px
- 375px
- 390px
- 768px
- 1024px
- 1440px

Check content visibility, readability, navigation,
touch targets, and horizontal overflow.

### 8.6 Emergency Usability

- Minimize unnecessary navigation steps.
- Keep official hotline access easily available.
- Do not require registration for essential services.
- Provide manual location selection when GPS fails.
- Maintain directory access when maps fail.
- Clearly distinguish travel estimates from
  emergency response times.
- Display verification and freshness information.
- Clearly communicate unknown service availability.
- Disable real emergency actions for synthetic data.

### 8.7 Design Review Checklist

- [x] Color palette selected.
- [x] Typography selected.
- [x] Logo concept selected.
- [x] Spacing system defined.
- [x] Layout guidelines defined.
- [x] Button variants defined.
- [x] Input field guidelines defined.
- [x] Service card specifications defined.
- [x] Icon library selected.
- [x] Reusable components identified.
- [x] Accessibility guidelines documented.
- [ ] Final logo assets prepared.
- [ ] Brand similarity review completed.
- [ ] Color contrast validated.
- [ ] Responsive layouts tested.
- [ ] Keyboard navigation tested.
- [ ] Screen reader compatibility tested.
- [ ] Primary user feedback collected.
- [ ] Final design review completed.

### 8.8 Design Limitations

The design system represents a proposed visual
and interaction foundation.

Documented design specifications do not establish
implemented functionality, usability validation,
or accessibility compliance.


## 9. Next Step

Task 4 — Wireframe and Prototype Design.

Prepare low-fidelity wireframes followed by
high-fidelity interface designs based on the
selected design system.


## 10. Document Status

Design System Version: 1.0 (Draft)

Status: Initial design system documentation completed.

Implementation, accessibility validation,
production branding assets, and final design
approval remain pending.
