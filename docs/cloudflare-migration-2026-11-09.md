# Cloudflare migration – 9 November 2026

Both projects' Lovable commit IDs matched GitHub main at inventory: infoscreen bc1387a7dd030c54ae49b82ff96b92366486871a, Blomkampen 0d7735ae0c25cdaff8525c6b1c04b0ba0da8b6c3.

The infoscreen has 58 image descriptors. 57 still refer to Lovable's /__l5e image service; one already uses a local image. The preservation workflow copies all 57 original PNGs into public/preserved-assets, checks their PNG signatures and original byte sizes, records SHA-256 checksums and only then changes descriptors to local URLs. It retains source URLs as provenance, older pictures, schedules, names and original files. A production build must pass before the workflow saves the images to main. Concurrent changes stop its push. Verify the workflow result; installing this workflow alone is not proof that preservation succeeded.

Active meals are read from the separate alstensskolan-matsedel-api service; weather comes from Open-Meteo/SMHI and name days from sholiday. The browser's active display does not use the archived Supabase backend. Archived MCP tools and Supabase sources remain in the repository; Cloudflare static hosting does not deploy the old MCP endpoint.

Local browser data belongs to each origin: main-screen pause, browser caches and user settings do not migrate with GitHub. The normal TV rotation must remain independent of the overview's main-screen pause. Cloudflare's /oversikt already exposes the screen overview.

Outstanding verification: original image preservation workflow and resulting commit; live Cloudflare build and asset requests; main, TV1–3 and /oversikt; overlays at their scheduled cutoffs. Never treat an HTML 200 response for a missing image as successful image delivery.
