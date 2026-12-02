# Haven & Key — real estate showcase
Independent portfolio demo by [Dyvona](https://dyvona.in/), built for prospective real estate clients. Search and sort twelve fictional properties, build a saved shortlist, deep-link to a property, and try a viewing enquiry.

Run locally with `python3 -m http.server 8000` from this directory. The site requires no package manager, build step, API key, or database; deploy directly to a static host. Intended for current browsers.

Saving a property stores only the property ID in the current browser. The demo does not collect names, emails, or phone numbers, and sends no enquiries. Properties, prices, and descriptions are examples. Photos illustrate the UI and are not photographs of advertised listings. A real agency deployment would need verified inventory and a protected, monitored lead intake integration.

## Image credits
Images are illustrative photos served from local copies of Unsplash originals. See `assets/SOURCES.md` for the image URLs.

## Buyer tools
Try a minimum-bedroom search and sample price snapshot, switch to compact view, compare up to three listings, estimate a monthly payment, or save a named search. The detail panel includes home-specific amenities and an address you can share. Viewing previews let you choose a tentative date/window and optionally add the visit to a private browser-local viewing plan. No booking, message, or lead is sent.

Shortlist notes stay in your browser. A comparison link shares only public property IDs. The viewing plan can export a tentative calendar file; importing it is optional and no viewing is booked.

## Expanded sample catalogue
The catalogue includes 12 fictional homes across Marin, San Francisco, Sonoma and Oakland. The supplied photo references are editorial illustrations, not photos of advertised properties. Each home has its own suggested tour starting point, a layout consideration and fictional area context. No addresses, availability claims, or real market estimates are supplied.

For a direct demonstration, open [Willow Ridge’s illustrative 3D floor plan](https://dyvona-haven-key.vercel.app/?preview=floor#property=willow-ridge). This is a fictional plan; dimensions and scale are not represented.
