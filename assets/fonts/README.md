# Fonts for generated images

Used only at build time by `app/opengraph-image.tsx` and `app/apple-icon.tsx`
(the image generator needs TTF files; the site itself loads its fonts with
`next/font`).

- `Fraunces-SemiBold-subset.ttf`: Fraunces, opsz 144, weight 600
- `Inter-Regular-subset.ttf`: Inter, weight 400

Both are subsets (printable ASCII plus ₹ ‘ ’ “ ” – — … · ×) downloaded from
Google Fonts. Both are licensed under the SIL Open Font License 1.1 with no
Reserved Font Name; licence texts are alongside. IBM Plex Mono is not
included: its licence reserves the name "Plex" for modified copies, and a
subset is a modified copy.
