# Jane Rose Marana Tadeo Portfolio

Personal portfolio built with React and Vite.

## Development

```powershell
npm install
npm run dev
```

## Production build

```powershell
npm run build
```

The portfolio is built and deployed to GitHub Pages by
`.github/workflows/deploy-pages.yml` after pushes to `main`. Set the
repository's Pages source to **GitHub Actions** in **Settings → Pages**.

## CASMEC

The CASMEC desktop application is maintained in the separate
[CASMEC repository](https://github.com/jrmtadeo/casmec). Its database schema,
setup instructions, and run script are included there.

The portfolio's CASMEC preview connects to a separate Render API and dedicated
TiDB demo database. It includes fictional demo accounts for Admin / Front
Desk, Doctor, and Patient; do not enter real patient information. The hosted
API is live at `https://casmec-demo-api.onrender.com`, and each role's demo
account is backed by the dedicated database.

## POS

The restaurant point-of-sale project is maintained in the separate
[POS repository](https://github.com/jrmtadeo/POS). The repository includes the
PHP application and the `baigrestau.sql` MySQL database dump. The portfolio
includes a separate interactive UI demo that uses simulated data and does not
connect to the database.

## DASMOM

The portfolio links to the public
[DASMOM demo](https://dasmom-demo.vercel.app/) and its
[demo repository](https://github.com/jrmtadeo/dasmom-demo). The demo uses
fictional data and simulated workflows. The complete DASMOM system is withheld
from public display for privacy and data-protection reasons while it is being
prepared for handoff to CHO III.

## Power BI

The portfolio includes a static preview of the Supply Chain Analysis dashboard
and a downloadable Power BI report at
`public/power-bi/11726 (3) (2).pbix`. Open the report in Power BI Desktop to
interact with its pages and inspect the embedded DAX measures and data model.
