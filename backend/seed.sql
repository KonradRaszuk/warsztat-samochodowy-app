-- Hasło dla wszystkich użytkowników: Test1234!
-- (bcrypt hash of 'Test1234!')

-- Admin user
INSERT INTO "user" (id, email, password, "firstName", "lastName", phone, role, "notificationPreference", "isActive", "createdAt", "updatedAt")
VALUES (
  gen_random_uuid(),
  'admin@warsztat.pl',
  '$2b$10$vS1UjFdeCHKDFdDzSyZ6l.J7EB8u.eWh779l11t6cta.iU8xxJhai',
  'Jan',
  'Kowalski',
  '500100200',
  'admin',
  'email',
  true,
  NOW(),
  NOW()
);

-- Regular user
INSERT INTO "user" (id, email, password, "firstName", "lastName", phone, role, "notificationPreference", "isActive", "createdAt", "updatedAt")
VALUES (
  gen_random_uuid(),
  'klient@warsztat.pl',
  '$2b$10$vS1UjFdeCHKDFdDzSyZ6l.J7EB8u.eWh779l11t6cta.iU8xxJhai',
  'Anna',
  'Nowak',
  '600300400',
  'user',
  'email',
  true,
  NOW(),
  NOW()
);

-- Services
INSERT INTO service (id, name, description, "estimatedDuration", price, category, "isActive", "createdAt", "updatedAt") VALUES
(gen_random_uuid(), 'Wymiana oleju', 'Wymiana oleju silnikowego wraz z filtrem oleju', 30, 149.99, 'Serwis podstawowy', true, NOW(), NOW()),
(gen_random_uuid(), 'Wymiana klocków hamulcowych', 'Wymiana klocków hamulcowych przednich lub tylnych', 60, 249.99, 'Hamulce', true, NOW(), NOW()),
(gen_random_uuid(), 'Wymiana tarcz hamulcowych', 'Wymiana tarcz hamulcowych wraz z klockami', 90, 449.99, 'Hamulce', true, NOW(), NOW()),
(gen_random_uuid(), 'Diagnostyka komputerowa', 'Pełna diagnostyka komputerowa pojazdu', 30, 99.99, 'Diagnostyka', true, NOW(), NOW()),
(gen_random_uuid(), 'Wymiana rozrządu', 'Wymiana paska lub łańcucha rozrządu', 240, 899.99, 'Silnik', true, NOW(), NOW()),
(gen_random_uuid(), 'Klimatyzacja - serwis', 'Odgrzybianie i uzupełnienie czynnika klimatyzacji', 60, 199.99, 'Klimatyzacja', true, NOW(), NOW()),
(gen_random_uuid(), 'Geometria kół', 'Ustawienie geometrii zawieszenia', 45, 129.99, 'Zawieszenie', true, NOW(), NOW()),
(gen_random_uuid(), 'Wymiana opon', 'Wymiana i wyważanie 4 opon', 45, 89.99, 'Opony', true, NOW(), NOW()),
(gen_random_uuid(), 'Przegląd techniczny', 'Pełny przegląd techniczny pojazdu', 60, 99.00, 'Diagnostyka', true, NOW(), NOW()),
(gen_random_uuid(), 'Wymiana akumulatora', 'Wymiana akumulatora z utylizacją starego', 20, 79.99, 'Elektryka', true, NOW(), NOW());

-- Workshop settings (Mon-Sat)
INSERT INTO workshop_settings (id, "dayOfWeek", "openingTime", "closingTime", "isOpen", "maxConcurrentBookings") VALUES
(gen_random_uuid(), 1, '08:00', '17:00', true, 3),
(gen_random_uuid(), 2, '08:00', '17:00', true, 3),
(gen_random_uuid(), 3, '08:00', '17:00', true, 3),
(gen_random_uuid(), 4, '08:00', '17:00', true, 3),
(gen_random_uuid(), 5, '08:00', '17:00', true, 3),
(gen_random_uuid(), 6, '09:00', '14:00', true, 2),
(gen_random_uuid(), 0, '00:00', '00:00', false, 0);

-- Partial index for active services (optimized query performance)
DROP INDEX IF EXISTS idx_services_is_active;
CREATE INDEX idx_services_is_active ON services ("isActive") WHERE "isActive" = true;
