# WeBe Initial Setup

## Database Setup

1. sudo -u postgres psql
2. CREATE USER bitstarknet_db_user WITH PASSWORD 'bitstarknet_db_admin_password';
3. ALTER USER bitstarknet_db_user WITH SUPERUSER;
4. CREATE DATABASE bitstarknet_db OWNER bitstarknet_db_user;
5. GRANT ALL PRIVILEGES ON DATABASE bitstarknet_db TO bitstarknet_db_user;
6. psql -U bitstarknet_db_user -d bitstarknet_db -h localhost
7. npx prisma init
8. npx prisma db pull
9. npx prisma generate or npx prisma db pull && npx prisma generate

pg_dump -U webe_db_user webe_db > webe.sql
psql -h localhost -U bitstarknet_db_user -d bitstarknet_db -f bitstarknet.sql

## Frontend Setup

1. npx rn-new@latest --nativewind

UPDATE listings
SET status = 'AVAILABLE',
updated_at = CURRENT_TIMESTAMP
WHERE status = 'SWAPPED';

## Suggested Color Scheme Usage

- Background: #F0F0F2
- Primary Text / Headers: #293040
- Secondary Elements (cards, icons): #58748C and #8EACBF
- Highlights / Borders: #A7CBD9
- Accent CTA (added): A contrasting warm color (orange/coral)

### Logo Color Scheme

- For the recreated logo, I mapped your Vintage Camera color scheme like this:
- House + Arrows → #8EACBF (Vintage-Camera-4, soft blue-gray)
- "webe" text → #293040 (Vintage-Camera-2, deep navy-gray)
- Tagline ("swap your stay") → #58748C (Vintage-Camera-3, muted blue)

## SERVING

- ng build --configuration=production --output-path=dist
- ngrok http 4200 --host-header="localhost:4200"

## USER FLOW

1. A user lands into our application and is greeted with a login page
2. There is a link showing a modal of how the app works but there is also a link to the signup
3. If the user is not yet registered, they can click the signup page. The signup page also has a link of how the app works
4. The user is redirected to the signup page where they enter some of their information and signs up
5. They are required to verify their email because this is an important step especially in recovery. They are redirected to the verification page where they enter the otp they received in step 4 above
6. Successful verification logs them in
7. When they log in for the first time, the system identifies because they are not associated with any wallets, they are asked to provide a 4 digits pin which will be used to encrypt their private key. Our system stores the pin encrypted using argon2 into the database and checks it everytime there is a transaction
