const { Client } = require('pg');

const client = new Client({
  host: 'localhost',
  port: 5432,
  user: 'postgres',
  password: 'password',
  database: 'workshop_db',
});

const hash = '$2b$10$vS1UjFdeCHKDFdDzSyZ6l.J7EB8u.eWh779l11t6cta.iU8xxJhai';

async function seed() {
  await client.connect();

  // Admin
  await client.query(`
    INSERT INTO users (id, email, "passwordHash", "firstName", "lastName", phone, role, "notificationPreference", "createdAt", "updatedAt")
    VALUES (gen_random_uuid(), 'admin@warsztat.pl', $1, 'Jan', 'Kowalski', '500100200', 'ADMIN', 'email', NOW(), NOW())
  `, [hash]);

  // Regular user
  await client.query(`
    INSERT INTO users (id, email, "passwordHash", "firstName", "lastName", phone, role, "notificationPreference", "createdAt", "updatedAt")
    VALUES (gen_random_uuid(), 'klient@warsztat.pl', $1, 'Anna', 'Nowak', '600300400', 'USER', 'email', NOW(), NOW())
  `, [hash]);

  // Services
  const services = [
    ['Wymiana oleju', 'Wymiana oleju silnikowego wraz z filtrem oleju', 100, 200, 30],
    ['Wymiana klocków hamulcowych', 'Wymiana klocków hamulcowych przednich lub tylnych', 200, 350, 60],
    ['Wymiana tarcz hamulcowych', 'Wymiana tarcz hamulcowych wraz z klockami', 350, 600, 90],
    ['Diagnostyka komputerowa', 'Pełna diagnostyka komputerowa pojazdu', 80, 150, 30],
    ['Wymiana rozrządu', 'Wymiana paska lub łańcucha rozrządu', 700, 1200, 240],
    ['Klimatyzacja - serwis', 'Odgrzybianie i uzupełnienie czynnika klimatyzacji', 150, 300, 60],
    ['Geometria kół', 'Ustawienie geometrii zawieszenia', 100, 180, 45],
    ['Wymiana opon', 'Wymiana i wyważanie 4 opon', 60, 120, 45],
    ['Przegląd techniczny', 'Pełny przegląd techniczny pojazdu', 80, 150, 60],
    ['Wymiana akumulatora', 'Wymiana akumulatora z utylizacją starego', 50, 100, 20],
  ];

  for (const [name, desc, priceMin, priceMax, duration] of services) {
    await client.query(`
      INSERT INTO services (id, name, description, "priceMin", "priceMax", "durationMinutes", "isActive", "createdAt", "updatedAt")
      VALUES (gen_random_uuid(), $1, $2, $3, $4, $5, true, NOW(), NOW())
    `, [name, desc, priceMin, priceMax, duration]);
  }

  // Workshop settings
  const days = [
    [1, '08:00', '17:00', true, 3],
    [2, '08:00', '17:00', true, 3],
    [3, '08:00', '17:00', true, 3],
    [4, '08:00', '17:00', true, 3],
    [5, '08:00', '17:00', true, 3],
    [6, '09:00', '14:00', true, 2],
    [0, '00:00', '00:00', false, 0],
  ];

  for (const [day, open, close, isOpen, max] of days) {
    await client.query(`
      INSERT INTO workshop_settings (id, "dayOfWeek", "openingTime", "closingTime", "isOpen", "maxConcurrentBookings")
      VALUES (gen_random_uuid(), $1, $2, $3, $4, $5)
    `, [day, open, close, isOpen, max]);
  }

  console.log('Seed completed!');
  await client.end();
}

seed().catch(e => { console.error(e.message); client.end(); });
