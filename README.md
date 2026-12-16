# GitHub Pages software catalogue

A static software catalogue built with HTML, CSS, JavaScript modules and JSON. GitHub Pages hosts the website; GitHub Releases hosts APKs, ZIPs and other binaries.

## 1. Configure the sample data

Before publishing, replace every `USERNAME` and sample repository URL in:

- `data/products.json`
- `updates/file-manager/version.json`

Replace the sample application names, descriptions, versions and feature lists with your actual information.

If you do not have an icon yet, leave `icon` as an empty string. The app will show its text symbol instead. If you add an icon, place it in `assets/images/` and set its relative path in `products.json`.

## 2. Publish with GitHub Pages

1. Create a GitHub repository for this website.
2. Upload the contents of this folder to the repository root. `index.html` must be at the root.
3. Open the repository's **Settings → Pages**.
4. Under **Build and deployment**, choose **Deploy from a branch**.
5. Select your publishing branch (usually `main`) and folder `/ (root)`, then save.
6. Wait for GitHub Pages to publish the site.

The site uses relative paths, so it works both at `https://USERNAME.github.io/REPOSITORY/` and on a custom domain.

## 3. Publish an application

1. Open the application's GitHub repository.
2. Create a Release and upload the binary, such as an APK or ZIP.
3. Copy the release page URL.
4. Add or update the application entry in `data/products.json`.
5. Commit and push the JSON change.

To add a new application, duplicate one object inside the `products` array and give it a unique `id`. Add the new category to `data/categories.json` if you want it listed in the category data. The platform filter is generated from the platforms in the product entries.

## 4. Publish an update manifest

For an application with update checking enabled:

1. Create `updates/APP-ID/version.json` (the `APP-ID` folder should match the product ID).
2. Add its relative path to that product's `versionUrl`, for example `updates/file-manager/version.json`.
3. Update the manifest whenever you publish a new release.

Example:

```json
{
  "appId": "file-manager",
  "version": "1.1.0",
  "versionCode": 2,
  "minimumVersion": "1.0.0",
  "releaseDate": "2026-12-20",
  "releaseNotes": ["Improved file browsing.", "Fixed several issues."],
  "downloadUrl": "https://github.com/USERNAME/FILE-MANAGER/releases/download/v1.1.0/app-release.apk"
}
```

The website's **Check for updates** button reads this manifest and displays its version and download link. The browser does not install updates automatically.

## 5. Important notes

- GitHub Pages is static hosting; it does not provide user accounts, a database or private admin dashboard.
- Anyone can read the JSON files and see public download URLs. Do not put secrets, private tokens or private user information in this repository.
- Use public GitHub Releases for public downloads.
- For Android in-app update checking, your Android app can fetch the same `version.json`. Validate the response and compare `versionCode` values in the app.
- A version manifest is informational, not a security guarantee. For stronger update integrity, publish checksums and verify them in the client before installing a downloaded file.
- GitHub Pages and browsers may cache content. The site requests JSON with `no-store` and adds a cache-busting query parameter when checking an update manifest, but a newly pushed site change can still take a short time to publish.
