# NFC company cards

Six standalone mobile tap cards on the existing Dorsey/Kollective site. Brand-specific actions and vCards; no existing routes or forms changed.

| Card | Program URL | Tag prefix |
|---|---|---|
| Dr. Dorsey | https://doctordorsey.com/tap/dorsey.html?tag=DORSEY-001 | DORSEY |
| The Kollective Hospitality Group | https://thekollectivehospitality.com/tap/kollective.html?tag=KHG-001 | KHG |
| S.O.S. — Superheros On Standby | https://thekollectivehospitality.com/tap/sos.html?tag=SOS-001 | SOS |
| American Track & Field | https://thekollectivehospitality.com/tap/atf.html?tag=ATF-001 | ATF |
| GOOD TIMES | https://thekollectivehospitality.com/tap/good-times.html?tag=GT-001 | GT |
| The Sole Exchange | https://thekollectivehospitality.com/tap/sole-exchange.html?tag=SOLE-001 | SOLE |

Use unique tag IDs. The page passes NFC UTM parameters to HTTPS actions (except Instagram). No new analytics database or tap counters are implemented; UTM metadata is available only where destination analytics already capture it. Share removes tag ID. Tags do not establish identity. Sole Exchange custom domain could not be verified; existing Vercel URL must be checked for anonymous access before tag distribution.

Brand assets copied unchanged from existing sources: sos-app/public/brand/sos-logo.webp; Websites/national-track-field/public/ntf-logo.webp; good-times-app/public/good-times-logo-official.png (JPEG bytes); sole-exchange-website/public/brand/sole-logo.png. Dorsey uses existing public/dorsey/logo.png and Kollective uses source emblem from live website.
