# Driver theme and icons

Set IMAGEKIT_URL_ENDPOINT=https://ik.imagekit.io/wahano/ once in the repository root .env and restart Expo with npx expo start --clear from apps/mobile. Rebuild web after an endpoint change. Keep private credentials on the server.

The first wahano is the ImageKit ID. The second is the Media Library folder. Upload monochrome SVGs with the exact icon name, including suffixes. For example, home-outline uses /wahano/icons/navigation/home-outline.svg in Media Library. See iconPath in packages/theme/driver.ts for folder mapping. Check the public URL in a browser before testing in Expo. Missing icons use a bundled fallback.

Run node --test theme.test.mjs and npx tsc --noEmit from apps/mobile. Check font loading, narrow screens and missing icons on a device.
