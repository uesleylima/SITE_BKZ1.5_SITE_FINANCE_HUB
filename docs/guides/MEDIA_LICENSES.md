# Media Licenses & Attribution

This document lists the media assets used in the Finance Hub authentication interface, including their sources, license terms, and specifications.

## Background Image

*   **Source:** Unsplash
*   **Asset URL:** [https://images.unsplash.com/photo-1679830238737-5bc41f101bbb](https://images.unsplash.com/photo-1679830238737-5bc41f101bbb)
*   **Description:** Globe/Planet with data connections and network lines on dark background.
*   **License:** Unsplash License (Free to use, Commercial use allowed, No attribution required).
*   **Format:** WebP (Auto-formatted via URL parameters)
*   **Dimensions:** 1920x1080+ (Scaled dynamically)
*   **Size:** Optimized via CDN (<500KB expected)

## Audio Track

*   **Source:** Mixkit (Envato)
*   **Asset:** Tech House Vibes
*   **Local Path:** `/audio/ibiza-track.mp3` (Mapped to remote URL for demo)
*   **Remote URL:** `https://assets.mixkit.co/music/preview/mixkit-tech-house-vibes-130.mp3`
*   **Description:** House/EDM - Ibiza-style ambient track. Upbeat but not intrusive.
*   **License:** Mixkit Stock Music Free License (Royalty-free, Commercial use allowed with some restrictions, No attribution required).
*   **Format:** MP3
*   **Duration:** ~30-60s loop
*   **BPM:** 120-130
*   **Specs:** Loop enabled, Volume set to 12% (0.12).

## Note on Usage

Both files are optimized for fast loading. The background image uses URL parameters (`q=80`, `auto=format`) to ensure efficient delivery. The audio track is initialized in a muted state to comply with modern browser autoplay policies and requires user gesture interaction to unmute.