JUPITER CONSULTANCY — Static website starter
Open index.html in a browser, or serve the folder using VS Code Live Server.
Internet access is required for Bootstrap, Font Awesome and Google Fonts. Local styles are in assets/css, scripts are in assets/js, and photos and the logo are in assets/images.
Service and company copy is subject to business review. The contact form exports a local text file.

Netlify deployment

For a Git-connected project, Netlify reads netlify.toml and publishes dist. The build uses Netlify's URL variable for the project's primary domain. If your site's primary domain changes, redeploy. Set SITE_URL in Netlify only if the published canonical domain needs to differ from URL.

For Netlify Drop, turn off Pretty URLs in the project's Post processing settings to keep the .html URLs. Run the command below with your actual HTTPS site origin, then upload the generated dist folder to your existing project.

    node scripts/build.mjs https://your-project.netlify.app

The build publishes the home page at / and keeps the other pages at their .html URLs. It generates canonical URLs, social metadata, structured data, robots.txt and sitemap.xml. Netlify previews carry a noindex header. The internal search page carries its own noindex tag.

After publishing, verify your production origin in Google Search Console, submit /sitemap.xml in Sitemaps and inspect the home and services URLs. For local search, verify the Google Business Profile and check that its website and Noida office details match the published site.
