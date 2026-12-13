# The Countryside Marigat: site plus admin

The public pages are your original design (Bootstrap, public/index.template.html, public/styles.css, public/script.js). A small Node server fills them with content you manage at /admin: logo, photos, rooms, dishes, experiences, destinations, campaigns, enquiries, and Facebook/Instagram posting.

## Run on your computer
1. `npm install`
2. Copy `.env.example` to `.env` and set ADMIN_PASSWORD (SITE_URL=http://localhost:3000 for testing)
3. `npm run build` (builds the admin screens)
4. `npm run seed` (first time only: loads your original photos and content into `data/`)
5. `npm start`, open http://localhost:3000 and http://localhost:3000/admin

## Where things are
- public/: the website (edit styles and layout here; page text and images come from the admin)
- server/: backend (data in `data/db.json`, photos in `data/uploads`)
- src/admin.jsx: the React admin screens
