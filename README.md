# Screenshot Exact Match

Implement exactly the screenshot and nothing else

This project was built with [Lovable](https://lovable.dev).

## Build with Lovable

Continue developing this project in the [Lovable editor](https://lovable.dev/projects/b2014daa-b5aa-4c30-aa03-d5ecf46a0e52).

- **Ship faster**: describe what you want to build and Lovable handles the code.
- **Stay in sync**: every change made in Lovable is committed straight to this repository.
- **Full ownership**: this code is yours. Push to `main` on GitHub and your changes sync back into Lovable, ready for your next prompt.

## Development

Prefer working locally? You need Node.js and npm — [install with nvm](https://github.com/nvm-sh/nvm#installing-and-updating).

```sh
git clone <this-repository-url>
cd <repository-name>
npm i
npm run dev
```

## Vercel deployment

The Vercel build uses Nitro's `vercel` preset and produces `.vercel/output`, including server functions, not just static files. Lovable builds keep their managed preset.

Connect this repository to the existing Vercel project and redeploy the latest commit. The root `vercel.json` supplies the install/build/output settings. Remove any old dashboard override that serves only `dist` or another static directory.

Public reads use `SUPABASE_URL` and `SUPABASE_PUBLISHABLE_KEY` at runtime when configured, with `VITE_SUPABASE_URL` and `VITE_SUPABASE_PUBLISHABLE_KEY` build-time public fallbacks. Never configure privileged keys for public reads. The generated browser auth client also needs the two `VITE_` public values when the project is built externally.

Uploaded images resolve through the published Lovable asset host so Vercel does not need to implement `/__l5e/assets-v1/`.

For sign-in on the external domain, add `https://bravoniccoreteam.site/**` and `https://www.bravoniccoreteam.site/**` under Lovable's More → Users → Auth settings → Advanced → Redirect URLs. These external addresses are not automatically registered by Lovable publishing.

Publishing inside Lovable updates only the Lovable deployment. It does not deploy or reconfigure the separately hosted Vercel project.
