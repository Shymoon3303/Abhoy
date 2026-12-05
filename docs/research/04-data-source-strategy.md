# ABHOY - Data Sources and Verification Strategy

Date: December 5, 2026
Status: Preliminary data governance plan

## 1. Objective

Establish a reliable and traceable data collection,
verification, storage, and maintenance process for Abhoy.

## 2. Primary Data Sources

Bangladesh Police:
https://www.police.gov.bd/en/hot_line_number

Purpose:
Official emergency hotline information.

DGHS Facility Registry:
https://hris.mohfw.gov.bd/public/facility-registry

Purpose:
Health facility names, facility codes, institution
types, and administrative locations.

Official Hospital Websites:

Purpose:
Institutional contact details, addresses, and
documented emergency service information.

Direct Provider Confirmation:

Purpose:
Validate ambulance contact details, service areas,
vehicle types, and operational information.

## 3. Supporting Data Sources

OpenStreetMap:
https://www.openstreetmap.org/

Purpose:
Geographic information and mapping.

DGHS Ambulance Enlistment Notice:
https://old.dghs.gov.bd/index.php/en/home/2551-government-and-non-government-ambulance-enlist-notice

The ambulance enlistment notice is a potential
research source. Current registry accessibility,
data completeness, and reuse permissions require
further investigation.

## 4. Hospital Data Requirements

- Internal hospital identifier
- Bengali and English names
- Official facility code, where available
- Hospital type
- District and area
- Address
- Geographic coordinates
- Public contact number
- Emergency department information
- Ambulance service information
- Original information source
- Verification status
- Last verification timestamp
- Last update timestamp
- Synthetic data indicator

## 5. Ambulance Provider Data Requirements

- Provider identifier
- Provider name
- Public business contact number
- Operating area
- Service location
- Geographic coordinates
- Supported ambulance types
- Documented service capabilities
- Information source
- Verification status
- Last verification timestamp
- Synthetic data indicator

## 6. Verification Status

VERIFIED:
Required published information has been checked
against appropriate sources.

PENDING_VERIFICATION:
Information has been collected but has not yet
completed the verification process.

NEEDS_REVERIFICATION:
Information may be outdated or has been reported
as potentially incorrect.

Verification does not establish real-time availability,
medical suitability, or service quality.

## 7. Verification Workflow

1. Collect information from an appropriate source.
2. Record the original source and collection date.
3. Cross-check relevant information.
4. Confirm operational details with providers when needed.
5. Review information through administrative controls.
6. Assign verification status.
7. Record the verification timestamp.
8. Publish approved public information.
9. Periodically review and update published records.

## 8. Development Data Strategy

Development and testing will initially use synthetic data.

Synthetic records must be clearly labeled.

Demo records must not contain real personal phone numbers.

Demo contact and booking actions must not initiate
actual emergency requests.

Synthetic data must remain separate from production data.

## 9. Data Maintenance

- Record the last verification date.
- Review provider information periodically.
- Provide incorrect information reporting.
- Maintain administrative update records.
- Prevent outdated records from being presented as current.
- Display unknown values instead of inventing information.
- Record the source of each important data field.

## 10. Privacy and Data Protection

- Collect only necessary information.
- Avoid storing precise user locations by default.
- Do not collect medical information in Version 1.0.
- Do not publish private personal contact numbers.
- Do not commit sensitive data to GitHub.
- Respect data source terms and licensing requirements.

## 11. Operational Limitations

- Registration does not guarantee service availability.
- Provider verification does not guarantee medical suitability.
- Hospital proximity does not establish treatment capability.
- Estimated travel time is not guaranteed arrival time.
- Live availability requires direct provider integration.
- Offline data may become outdated.

## 12. Initial Dataset Target

Proposed pilot development dataset:

- 20 synthetic hospital records
- 10 synthetic ambulance provider records
- Officially sourced emergency hotline information
- Representative geographic locations within Dhaka

The dataset size may be adjusted during implementation.

Real provider information will require separate
verification before public operational use.

## 13. Current Status

Potential data sources identified.

Individual hospital and ambulance records have not
yet been collected or independently verified.

Data access permissions and production data availability
remain subject to further assessment.
